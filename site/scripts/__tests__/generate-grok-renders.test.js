import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { main } = require('../generate-grok-renders');

const SVG = '<svg><rect fill="#0a0a18"/><polygon points="10,10 50,10 30,40" fill="#ffffff"/></svg>';
const MANIFEST = [
  { id: 'alpha', prompt: 'alpha prompt' },
  { id: 'beta', prompt: 'beta prompt' },
];

function response(status, body, retryAfter) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (h) => (h.toLowerCase() === 'retry-after' ? retryAfter : null) },
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  };
}
const IMAGE = response(200, { data: [{ b64_json: Buffer.from('new-jpeg').toString('base64') }] });

let root, rendersDir, thumbsDir, calls;
const fetchWith = (...replies) => async () => {
  calls++;
  return replies.length > 1 ? replies.shift() : replies[0];
};
const run = (fetchImpl, extra = {}) =>
  main({
    apiKey: 'test-key',
    fetchImpl,
    rendersDir,
    thumbsDir,
    manifest: MANIFEST,
    log: () => {},
    retry: { maxRetries: 3, initialDelayMs: 0, backoffFactor: 2 },
    ...extra,
  });
const cacheFile = () => path.join(rendersDir, '.cache.json');

beforeEach(() => {
  // Any real network call fails the test instead of reaching the paid API.
  vi.stubGlobal('fetch', () => {
    throw new Error('real fetch called');
  });
  calls = 0;
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'grok-renders-'));
  rendersDir = path.join(root, 'renders');
  thumbsDir = path.join(root, 'thumbs');
  fs.mkdirSync(rendersDir);
  fs.mkdirSync(thumbsDir);
  for (const { id } of MANIFEST) {
    fs.writeFileSync(path.join(thumbsDir, `${id}.svg`), SVG);
    fs.writeFileSync(path.join(rendersDir, `${id}.jpg`), 'old-jpeg');
  }
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fs.rmSync(root, { recursive: true, force: true });
});

describe('generate-grok-renders', () => {
  it('makes no API call without a key', async () => {
    vi.stubEnv('XAI_API_KEY', '');
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg')); // would need a render if a key were used
    expect(await run(fetchWith(IMAGE), { apiKey: undefined })).toBe(0);
    expect(calls).toBe(0);
  });

  it('adopts existing renders when .cache.json is missing: zero API calls', async () => {
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(0);
    expect(Object.keys(JSON.parse(fs.readFileSync(cacheFile(), 'utf8')))).toHaveLength(2);

    // A second run is a pure cache hit.
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(0);
  });

  it('aborts on a conflicted .cache.json: zero API calls', async () => {
    fs.writeFileSync(cacheFile(), '{\n<<<<<<< HEAD\n}\n');
    await expect(run(fetchWith(IMAGE))).rejects.toThrow(/not valid JSON/);
    expect(calls).toBe(0);
  });

  it('renders only the missing JPEG and records it', async () => {
    await run(fetchWith(IMAGE));
    fs.unlinkSync(path.join(rendersDir, 'beta.jpg'));
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(1);
    expect(fs.readFileSync(path.join(rendersDir, 'beta.jpg'), 'utf8')).toBe('new-jpeg');
    expect(fs.readFileSync(path.join(rendersDir, 'alpha.jpg'), 'utf8')).toBe('old-jpeg');
  });

  it('re-renders when the source thumbnail changed', async () => {
    await run(fetchWith(IMAGE));
    fs.writeFileSync(path.join(thumbsDir, 'alpha.svg'), SVG.replace('#ffffff', '#ff0000'));
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(1);
  });

  it('retries a 429 and then succeeds', async () => {
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    const tooMany = response(429, { error: { message: 'slow down' } }, '0');
    expect(await run(fetchWith(tooMany, IMAGE), { manifest: MANIFEST.slice(0, 1) })).toBe(0);
    expect(calls).toBe(2);
  });

  it('does not retry a 400, reports the status, and exits 1', async () => {
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    const lines = [];
    const bad = response(400, '<html>bad request</html>');
    expect(await run(fetchWith(bad), { manifest: MANIFEST.slice(0, 1), log: (l) => lines.push(l) })).toBe(1);
    expect(calls).toBe(1);
    expect(lines.join('\n')).toMatch(/HTTP 400/);
  });

  it('keeps the cache entry of a render that finished before another failed', async () => {
    await run(fetchWith(IMAGE));
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    fs.unlinkSync(path.join(rendersDir, 'beta.jpg'));
    fs.unlinkSync(cacheFile());
    const fail = response(400, { error: { message: 'rejected' } });
    expect(await run(fetchWith(IMAGE, fail))).toBe(1);
    const cache = JSON.parse(fs.readFileSync(cacheFile(), 'utf8'));
    expect(Object.keys(cache)).toHaveLength(1);
  });

  it('retries a 429 whose Retry-After is an HTTP date', async () => {
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    const tooMany = response(429, {}, new Date(Date.now() - 1000).toUTCString());
    expect(await run(fetchWith(tooMany, IMAGE), { manifest: MANIFEST.slice(0, 1) })).toBe(0);
    expect(calls).toBe(2);
  });

  it('does not retry when Retry-After exceeds the cap', async () => {
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    const lines = [];
    const tooMany = response(429, {}, '86400');
    expect(await run(fetchWith(tooMany, IMAGE), { manifest: MANIFEST.slice(0, 1), log: (l) => lines.push(l) })).toBe(1);
    expect(calls).toBe(1);
    expect(lines.join('\n')).toMatch(/exceeds the 120 s cap/);
  });

  it('retries a failure to connect, but not a reset after sending', async () => {
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    const netError = (code) => Object.assign(new TypeError('fetch failed'), { cause: { code } });
    let replies = [netError('ECONNREFUSED')];
    const flaky = async () => {
      calls++;
      const next = replies.shift();
      if (next instanceof Error) throw next;
      return IMAGE;
    };
    expect(await run(flaky, { manifest: MANIFEST.slice(0, 1) })).toBe(0);
    expect(calls).toBe(2);

    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    calls = 0;
    replies = [netError('ECONNRESET')];
    expect(await run(flaky, { manifest: MANIFEST.slice(0, 1) })).toBe(1);
    expect(calls).toBe(1);
  });

  it('keeps re-rendering after a prompt edit until a render succeeds', async () => {
    await run(fetchWith(IMAGE)); // adopt both under the original prompts
    const edited = [{ id: 'alpha', prompt: 'alpha prompt v2' }];
    const fail = response(400, { error: { message: 'rejected' } });
    expect(await run(fetchWith(fail), { manifest: edited })).toBe(1);
    calls = 0;
    expect(await run(fetchWith(IMAGE), { manifest: edited })).toBe(0);
    expect(calls).toBe(1);
    expect(fs.readFileSync(path.join(rendersDir, 'alpha.jpg'), 'utf8')).toBe('new-jpeg');
  });

  it('prunes cache entries for modules no longer in the manifest', async () => {
    fs.writeFileSync(cacheFile(), JSON.stringify({ 'gone:abc': { sourceHash: 'x' } }));
    await run(fetchWith(IMAGE));
    expect(Object.keys(JSON.parse(fs.readFileSync(cacheFile(), 'utf8')))).not.toContain('gone:abc');
  });

  it('re-renders after a prompt edit and prunes the old entry', async () => {
    fs.writeFileSync(cacheFile(), JSON.stringify({ 'alpha:old-prompt': { sourceHash: 'x' } }));
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(1); // alpha re-rendered; beta (no entry at all) adopted
    expect(Object.keys(JSON.parse(fs.readFileSync(cacheFile(), 'utf8')))).not.toContain('alpha:old-prompt');
  });
});
