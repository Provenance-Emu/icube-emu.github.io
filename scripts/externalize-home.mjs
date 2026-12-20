// Static App Router export. Keep the bootstrap at its original parser position
// and group adjacent Flight pushes into a single ordered, same-origin script.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { Script } from 'node:vm';

const root = process.argv[2] || 'out';
const file = join(root, 'index.html');
const source = readFileSync(file, 'utf8');
if (!source.includes('https://static.cloudflareinsights.com')) {
  throw Error('Cloudflare Analytics missing from the exported homepage CSP');
}
const dir = 'page-scripts';
mkdirSync(join(root, dir), { recursive: true });
function external(js, attrs = '') {
  new Script(js); // syntax check only
  const name = createHash('sha256').update(js).digest('hex').slice(0, 32) + '.js';
  writeFileSync(join(root, dir, name), js);
  return '<script' + attrs + ' src="/' + dir + '/' + name + '"></script>';
}
let flight = false;
const output = source.replace(/<script id="_R_">([^]*?)<\/script>/g,
  (_, js) => external(js, ' id="_R_"')
).replace(/(?:<script>(?:(?!<\/script>)[^])*<\/script>)+/g, block => {
  const chunks = Array.from(block.matchAll(/<script>([^]*?)<\/script>/g), m => m[1]);
  if (!chunks.every(js => /^(?:\(self\.__next_f=|self\.__next_f\.push\()/.test(js))) {
    throw Error('Unexpected inline script in the Next export. Review before publishing.');
  }
  flight = true;
  return external(chunks.join('\n;\n'));
});
for (const [tag, attrs] of output.matchAll(/<script\b([^>]*)>/gi)) {
  if (!/\ssrc="\/[^/]/.test(attrs) && !attrs.includes('type="application/ld+json"')) {
    throw Error('Unexpected script tag in the homepage: ' + tag);
  }
}
if (!flight) throw Error('Missing Next Flight data. Check the exported HTML.');
writeFileSync(file, output);
