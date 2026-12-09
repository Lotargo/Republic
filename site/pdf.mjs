import { chromium } from 'playwright-core';
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

process.chdir(import.meta.dirname + '/../_site');
mkdirSync('pdf', { recursive: true });
const executablePath = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
const browser = await chromium.launch({ executablePath });
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });
  for (const file of readdirSync('.').filter(f => f.endsWith('.html') && f !== 'demo.html')) {
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(async () => {
      for (const a of document.querySelectorAll('article a[href]')) {
        a.href = new URL(a.getAttribute('href'), 'https://lotargo.github.io/Republic/').href;
      }
      await Promise.all([
        document.fonts.load('400 16px "OpenAI Sans"'),
        document.fonts.load('600 16px "OpenAI Sans"'),
        document.fonts.load('400 16px "Inter"'),
        document.fonts.load('600 16px "Inter"'),
        document.fonts.load('400 14px "JetBrains Mono"'),
        ...[...document.querySelectorAll('article img')].map(img => img.decode().catch(() => {}))
      ]);
      await document.fonts.ready;
    });
    await page.pdf({ path: 'pdf/' + file.replace('.html', '.pdf'), preferCSSPageSize: true, tagged: true });
  }
} finally {
  await browser.close();
}
