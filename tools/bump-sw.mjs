/* Sets VERSION in sw.js from the contents of the files the offline copy keeps (models, libraries, fonts, pictures).
   Run before publishing:  node tools/bump-sw.mjs
   If none of those files changed, VERSION stays the same, so installed apps don't download the models again. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const KEEP = ['lib', 'models', 'fonts', 'icons', 'svg', 'sakuga', 'image-model.js', 'example.jpg', 'manifest.webmanifest'];

const files = [];
const walk = (p) => statSync(p).isDirectory() ? readdirSync(p).sort().forEach((n) => walk(join(p, n))) : files.push(p);
KEEP.map((k) => join(root, k)).filter(existsSync).forEach(walk);

const hash = createHash('sha256');
for (const f of files) hash.update(relative(root, f).split(sep).join('/')).update('|').update(readFileSync(f));
const version = 'trashy-' + hash.digest('hex').slice(0, 10);

const swPath = join(root, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
const old = sw.match(/const VERSION = '([^']*)'/)?.[1];
if (!old) throw new Error('VERSION line not found in sw.js');
if (old === version) console.log(`sw.js VERSION unchanged (${version}, ${files.length} files)`);
else { writeFileSync(swPath, sw.replace(`const VERSION = '${old}'`, `const VERSION = '${version}'`)); console.log(`sw.js VERSION ${old} -> ${version} (${files.length} files)`); }
