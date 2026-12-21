import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = file => JSON.parse(readFileSync(file, 'utf8'));
const builds = json('data/nightlies.json');
const page = readFileSync('out/downloads/index.html', 'utf8');
assert.ok(builds.length > 0 && builds.length <= 100);
for (const [i, build] of builds.entries()) {
  const n = Number(build.buildVersion);
  assert.ok(Number.isSafeInteger(n) && n > 0);
  if (i) assert.ok(n < Number(builds[i - 1].buildVersion), 'Expected newest build first');
  const base = 'https://github.com/Provenance-Emu/iCube/releases/download';
  assert.ok([`${base}/alpha/Non-Jailbroken-${n}.ipa`, `${base}/alpha-${n}/Non-Jailbroken.ipa`].includes(build.downloadURL));
  assert.ok(page.includes(`href="${build.downloadURL}"`), `Missing download for #${n}`);
}
for (const store of ['altstore', 'sidestore']) {
  for (const suffix of ['.json', '/index.html']) {
    const { versions } = json(`out/api/${store}${suffix}`).apps[0];
    assert.deepEqual(versions.slice(0, builds.length), builds);
    assert.equal(new Set(versions.map(v => v.version + '|' + v.buildVersion)).size, versions.length);
  }
}
console.log(`Verified ${builds.length} nightlies on Downloads and both store feeds`);
