// Opens each URL in urls.json and sends its DOM to SmartUI, so DOM features such as RCA work on the result.
// Run it through the CLI: npx smartui --config .smartui.json exec -- node snapshot-urls.mjs urls.json
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { smartuiSnapshot } from '@lambdatest/playwright-driver';

// Same format as `smartui config:create-web-static`: [{ "name": "Home", "url": "http://localhost:3000", "waitForTimeout": 1000 }]
const urls = JSON.parse(readFileSync(process.argv[2] ?? 'urls.json', 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage();
try {
  for (const { name, url, waitForTimeout } of urls) {
    await page.goto(url, { waitUntil: 'networkidle' });
    if (waitForTimeout) await page.waitForTimeout(waitForTimeout);
    await smartuiSnapshot(page, name);
  }
} finally {
  await browser.close();
}
