// shoot.mjs — screenshot the four staged ?shot= scenes of Signal Islands.
// Usage: NODE_PATH=$(npm root -g) node shoot.mjs <port> <outdir>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const port = process.argv[2] ?? '8135';
const outDir = process.argv[3] ?? 'shots';
mkdirSync(outDir, { recursive: true });

const shots = [
  ['crossing', '1-golden-crossing'],
  ['overview', '2-aerial-archipelago'],
  ['task', '3-salvage-wreck'],
  ['progress', '4-beacons-progress'],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
for (const [shot, name] of shots) {
  const url = `http://localhost:${port}/?shot=${shot}`;
  console.log(`shooting ${shot} -> ${name}.jpg`);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction('window.__shotDone === true', { timeout: 15000 });
  await page.screenshot({ path: `${outDir}/${name}.jpg`, type: 'jpeg', quality: 88 });
}
await browser.close();
console.log('done');
