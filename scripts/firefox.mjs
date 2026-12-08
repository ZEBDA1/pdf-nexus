import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { zipSync } from 'fflate';

const files = {};
async function walk(dir, prefix = '') {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const name = prefix + e.name;
    if (e.isDirectory()) await walk(join(dir, e.name), name + '/');
    else files[name] = new Uint8Array(await readFile(join(dir, e.name)));
  }
}
await walk('dist');
const manifest = JSON.parse(new TextDecoder().decode(files['manifest.json']));
delete manifest.minimum_chrome_version;
manifest.background = { scripts: ['background.js'], type: 'module' };
manifest.browser_specific_settings = {
  gecko: {
    id: 'pdf-nexus@zebda',
    strict_min_version: '128.0',
    data_collection_permissions: { required: ['none'] },
  },
};
files['manifest.json'] = new TextEncoder().encode(JSON.stringify(manifest, null, 2) + '\n');
await mkdir('release', { recursive: true });
const out = `release/pdf-nexus-firefox-${manifest.version}.zip`;
await writeFile(out, zipSync(files, { level: 6 }));
console.log(`Paquet Firefox prêt : ${out}`);
