import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { crc32, zipStore } from './zip';

test('crc32 matches the known PNG checksum vector', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('zipStore round-trips through a standard unzipper', () => {
  const packed = zipStore([
    { name: 'notes/readme.txt', data: new TextEncoder().encode('stix') },
    { name: 'sticker/dot.png', data: Uint8Array.from([137, 80, 78, 71, 1, 2, 3]) },
  ]);
  const dir = mkdtempSync(join(tmpdir(), 'stix-zip-'));
  const file = join(dir, 'pack.zip');
  writeFileSync(file, packed);
  const listed = execFileSync('python3', ['-m', 'zipfile', '-l', file], { encoding: 'utf8' });
  assert.match(listed, /notes\/readme.txt/);
  assert.match(listed, /sticker\/dot.png/);
  const text = execFileSync('python3', ['-c', 'import zipfile,sys; print(zipfile.ZipFile(sys.argv[1]).read("notes/readme.txt").decode())', file], {
    encoding: 'utf8',
  });
  assert.equal(text.trim(), 'stix');
});
