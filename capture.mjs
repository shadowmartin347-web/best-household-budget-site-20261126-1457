// Screenshot driver for NestBudget (Node 22, standard library only).
// Reads shots.json, serves app/ on a local port, captures each view with the
// Playwright-cached chrome-headless-shell, and converts the PNG captures to
// JPEG (quality 82, re-trying lower when a file would pass 256 KiB) with PIL.
// Every run starts from a fresh browser profile, so the seed data is identical
// every time: screenshots are deterministic.
//
//   node capture.mjs
import { spawn } from 'node:child_process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const PORT = 8123;
const CHROME = process.env.CHROME_PATH ??
  join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const TMP = join(here, '.shots-tmp');
mkdirSync(TMP, { recursive: true });
mkdirSync(join(here, 'screenshots'), { recursive: true });

const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf-8'));

function waitForServer(port, tries = 40) {
  return new Promise((resolve, reject) => {
    const tryOnce = (n) => {
      fetch('http://127.0.0.1:' + port + '/')
        .then((r) => (r.ok ? resolve() : setTimeout(() => tryOnce(n - 1), 250)))
        .catch(() => {
          if (n <= 0) reject(new Error('server did not come up'));
          else setTimeout(() => tryOnce(n - 1), 250);
        });
    };
    tryOnce(tries);
  });
}

async function toJpeg(pngPath, jpgPath) {
  // PIL does the conversion; step quality down until the file fits the cap.
  const script =
    "import sys\n" +
    "from PIL import Image\n" +
    "src, dst = sys.argv[1], sys.argv[2]\n" +
    "im = Image.open(src).convert('RGB')\n" +
    "for q in (82, 75, 68, 60, 50):\n" +
    "    im.save(dst, 'JPEG', quality=q, optimize=True)\n" +
    "    import os\n" +
    "    if os.path.getsize(dst) <= 262144:\n" +
    "        print(f'quality={q}'); break\n" +
    "print(im.size)\n";
  const out = await execFileAsync('python3', ['-c', script, pngPath, jpgPath]);
  console.log(' ', jpgPath.split('/').pop(), out.stdout.trim().replace(/\n/g, ' '));
}

const server = spawn('node', [join(here, 'serve.ts'), '--port', String(PORT)], {
  cwd: here, stdio: 'ignore',
});
try {
  await waitForServer(PORT);
  console.log('server up on', PORT);
  for (const shot of shots) {
    const url = 'http://127.0.0.1:' + PORT + '/' + shot.path.replace(/^#/, '#');
    const png = join(TMP, shot.file.replace(/\.jpe?g$/i, '.png'));
    const jpg = join(here, 'screenshots', shot.file);
    const args = [
      '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--window-size=' + shot.viewport.width + ',' + shot.viewport.height,
      '--virtual-time-budget=5000',
      '--screenshot=' + png,
      url,
    ];
    await execFileAsync(CHROME, args, { timeout: 60000 });
    if (!existsSync(png)) throw new Error('no capture for ' + shot.file);
    await toJpeg(png, jpg);
  }
  console.log('done');
} finally {
  server.kill('SIGTERM');
}
