import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { planAsset, loadCacheIndex, saveCacheIndex, writeFileAtomic, runWithConcurrency } = require('../lib/asset-manager');

let dir;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-manager-'));
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

describe('planAsset', () => {
  it('generates when the output is missing', () => {
    expect(planAsset('h', path.join(dir, 'x.jpg'), { sourceHash: 'h' })).toBe('generate');
  });

  it('adopts an existing output that has no cache entry', () => {
    const out = path.join(dir, 'x.jpg');
    fs.writeFileSync(out, 'jpeg');
    expect(planAsset('h', out, undefined)).toBe('adopt');
  });

  it('generates when the recorded source hash changed', () => {
    const out = path.join(dir, 'x.jpg');
    fs.writeFileSync(out, 'jpeg');
    expect(planAsset('new', out, { sourceHash: 'old' })).toBe('generate');
  });

  it('skips a current output', () => {
    const out = path.join(dir, 'x.jpg');
    fs.writeFileSync(out, 'jpeg');
    expect(planAsset('h', out, { sourceHash: 'h' })).toBe('skip');
  });
});

describe('cache index', () => {
  it('treats a missing file as empty', () => {
    expect(loadCacheIndex(path.join(dir, '.cache.json'))).toEqual({});
  });

  it('throws on a file with merge-conflict markers', () => {
    const file = path.join(dir, '.cache.json');
    fs.writeFileSync(file, '{\n<<<<<<< HEAD\n  "a": 1\n=======\n  "a": 2\n>>>>>>> other\n}\n');
    expect(() => loadCacheIndex(file)).toThrow(/not valid JSON/);
  });

  it('round-trips and leaves no temp file', () => {
    const file = path.join(dir, '.cache.json');
    saveCacheIndex(file, { a: { sourceHash: 'h' } });
    expect(loadCacheIndex(file)).toEqual({ a: { sourceHash: 'h' } });
    expect(fs.readdirSync(dir)).toEqual(['.cache.json']);
  });
});

describe('writeFileAtomic', () => {
  it('leaves the previous file intact when the write fails', () => {
    const file = path.join(dir, 'x.jpg');
    fs.writeFileSync(file, 'old');
    expect(() => writeFileAtomic(file, { not: 'a buffer' })).toThrow();
    expect(fs.readFileSync(file, 'utf8')).toBe('old');
  });
});

describe('runWithConcurrency', () => {
  it('does not retry an error that is not marked retryable', async () => {
    let calls = 0;
    const [result] = await runWithConcurrency([async () => { calls++; throw new Error('write failed'); }], { initialDelayMs: 0 });
    expect(calls).toBe(1);
    expect(result.error.message).toBe('write failed');
  });

  it('retries a retryable error up to maxRetries', async () => {
    let calls = 0;
    const fail = async () => {
      calls++;
      throw Object.assign(new Error('429'), { retryable: true, retryAfterMs: 0 });
    };
    const retries = [];
    const [result] = await runWithConcurrency([fail], { maxRetries: 2, onRetry: (e, n) => retries.push(n) });
    expect(calls).toBe(3);
    expect(retries).toEqual([1, 2]);
    expect(result.error.message).toBe('429');
  });
});
