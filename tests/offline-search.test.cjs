const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');

function service(path, deps) {
  const source = readFileSync(path, 'utf8').replace(/^import .*;\s*$/gm, '')
    .replace(/export default new (\w+)\(\);/, 'globalThis.instance = new $1();');
  const sandbox = {...deps, console};
  vm.runInNewContext(source, sandbox);
  return sandbox.instance;
}
const fixture = {
  a: JSON.stringify({paragraphs: [{text:'Solar energy warms water.', subject:'Science'},{text:'Water freezes when cold.'},{text:'Pine trees grow.'}]}),
  b: JSON.stringify({paragraphs: [{text:'Only apple trees grow here.'}]}),
  bad: JSON.stringify({paragraphs: [{embedding:[1,2]}]})
};
const FileSystem = {readAsStringAsync: async (path) => fixture[path]};
const search = () => service('src/services/SimpleSearchService.js', {FileSystem});
test('screen-used service ranks exact query terms and rejects unrelated results', async () => {
  const s = search();
  await s.initialize('a');
  const results = await s.search('What is solar energy?');
  assert.equal(results.length,1);
  assert.equal(results[0].score,1);
  assert.equal((await s.search('unknown topic')).length,0);
  assert.equal((await s.search('what is')).length,0);
});
test('selection and initialization failure cannot preserve stale sample', async () => {
  const s = search();
  await s.initialize('a'); await s.initialize('b');
  assert.equal((await s.search('solar')).length,0);
  assert.equal((await s.search('apple')).length,1);
  await assert.rejects(s.initialize('bad'));
  await assert.rejects(s.search('apple'));
});
test('query limits, topK and normalization', async () => {
  const s = search(); await s.initialize('a');
  await assert.rejects(s.search('x'.repeat(501)));
  await assert.rejects(s.search('water', -1));
  assert.equal((await s.search('WATER',1)).length,1);
  assert.equal((await s.search('water water'))[0].score,1);
});
test('offline-only storage writes strings and selection invalidates previous readiness', async () => {
  const values = new Map();
  const AsyncStorage = {
    multiSet: async pairs => { for (const [key,value] of pairs) { assert.equal(typeof value,'string'); values.set(key,value); } },
    multiGet: async keys => keys.map(key => [key,values.get(key) ?? null]),
    getItem: async key => values.get(key) ?? null,
    setItem: async (key,value) => values.set(key,value)
  };
  const s = service('src/services/StorageService.js',{AsyncStorage,FileSystem});
  await s.saveFilePaths(null,null,'a');
  assert.equal((await s.getFilePaths()).dataPath,'a');
  await s.markDownloadComplete();
  assert.equal(await s.isDownloaded(),true);
  await s.saveSelection('7','cbse');
  assert.equal(await s.isDownloaded(),false);
  await s.markDownloadComplete(); await s.invalidateDownload();
  assert.equal(await s.isDownloaded(),false);
});
