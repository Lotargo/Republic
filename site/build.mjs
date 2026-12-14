import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = join(root, '_site');

// Git ignores do not protect the Pages artifact. Only copy named landing assets.
const files = [
  'index.html',
  'site/style.css',
  'site/theme.css',
  'site/theme.js',
  'site/images/ordering-saas.webp',
  'site/fonts/inter-cyrillic-ext-wght-normal.woff2',
  'site/fonts/inter-cyrillic-wght-italic.woff2',
  'site/fonts/jetbrains-mono-cyrillic-wght-normal.woff2',
  'site/fonts/jetbrains-mono-latin-wght-normal.woff2',
  'site/fonts/mono-license.txt',
  'site/fonts/OpenAISans-BoldItalic.woff2',
  'site/fonts/OpenAISans-MediumItalic.woff2',
  'site/fonts/OpenAISans-RegularItalic.woff2',
  'site/fonts/OpenAISans-SemiboldItalic.woff2',
  'site/fonts/inter-license.txt',
  'site/fonts/inter-cyrillic-wght-normal.woff2',
  'site/fonts/inter-latin-wght-normal.woff2',
  'site/fonts/OpenAISans-Regular.woff2',
  'site/fonts/OpenAISans-Medium.woff2',
  'site/fonts/OpenAISans-Semibold.woff2',
  'site/fonts/OpenAISans-Bold.woff2'
];

mkdirSync(out, { recursive: true });
function checkOutput(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    const name = relative(out, path).split(sep).join('/');
    if (entry.isDirectory() && files.some(f => f.startsWith(name + '/'))) {
      checkOutput(path);
    } else if (!entry.isFile() || !files.includes(name)) {
      throw new Error('Unexpected item in _site: ' + name + '. Move it outside the landing output before building.');
    }
  }
}

checkOutput(out);
for (const name of files) {
  const target = join(out, name);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(root, name), target);
}
console.log('Landing page built in _site (' + files.length + ' files).');
