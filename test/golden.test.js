import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { goldenHashes, FILE } from './golden-set.mjs';

test('the golden runs end as they did', async () => {
  assert.deepEqual(await goldenHashes(), JSON.parse(readFileSync(FILE, 'utf8')));
});
