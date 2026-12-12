'use strict';

// Run after pnpm build on Windows. Verify the actual portable distribution
// input rather than inferring its contents from electron-builder's glob list.
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const pkg = require('../package.json');
const dir = path.resolve(root, process.argv[2] || pkg.build.directories.output);
const asar = fs.readFileSync(path.join(dir, 'win-unpacked/resources/app.asar'));
const header = JSON.parse(asar.toString('utf8', 16, 16 + asar.readUInt32LE(12)));
const dataOffset = 8 + asar.readUInt32LE(4);
const packed = new Map();
function visit(node, file) {
  if (node.files) {
    for (const [key,value] of Object.entries(node.files)) visit(value,file ? file+'/'+key : key);
    return;
  }
  assert.ok(!node.unpacked && typeof node.offset === 'string', file);
  const start = dataOffset + Number(node.offset);
  packed.set(file,asar.subarray(start, start + node.size));
}
visit(header, '');
const expected = ['LICENSE','ASSETS_LICENSE.md','main.js','dock-geometry.js','walk.js','preload.js','package.json'];
for (const directory of ['assets/mini','renderer']) {
  const dir = path.join(root,directory);
  for (const entry of fs.readdirSync(dir,{recursive:true,withFileTypes:true})) {
    if (entry.isFile()) expected.push(path.relative(root,path.join(entry.parentPath,entry.name)).split(path.sep).join('/'));
  }
}
assert.deepEqual([...packed.keys()].sort(),expected.sort());
for (const [file,blob] of packed) {
  if (file === 'package.json') {
    const manifest = JSON.parse(blob);
    assert.equal(manifest.version,pkg.version);
    assert.equal(manifest.main,pkg.main);
    assert.equal(manifest.license,pkg.license);
    continue;
  }
  assert.ok(blob.equals(fs.readFileSync(path.join(root,file))),file+' mismatched');
}
console.log(packed.size, 'verified packaged files.');
const portable = pkg.build.win.artifactName.replace('${arch}','x64').replace('${ext}','exe');
const exe = fs.readFileSync(path.join(dir,portable));
assert.equal(exe.readUInt16LE(0),0x5a4d);
const hash = crypto.createHash('sha256').update(exe).digest('hex');
const checksum = 'SHA256SUMS.txt';
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const base = 'https://github.com/Alec-Courtney/Roxy-Migurdia-desktop-pet/releases/download/v' + pkg.version + '/';
for (const name of [portable, checksum]) {
  assert.ok(readme.includes('](' + base + name + ')'), 'README download does not match the build: ' + name);
}
fs.writeFileSync(path.join(dir,checksum), hash + '  ' + portable + '\n');
console.log(portable,exe.length,'bytes',hash);
