import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { main, parseArgs } = require('../generate-grok-renders');

const MANIFEST = [
  { id: 'alpha', page: 'alpha', prompt: 'alpha prompt', source: 'alpha model' },
  { id: 'beta', page: 'beta', prompt: 'beta prompt', source: 'beta model' },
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

let root, rendersDir, calls;
const fetchWith = (...replies) => async () => {
  calls++;
  return replies.length > 1 ? replies.shift() : replies[0];
};
const run = (fetchImpl, extra = {}) =>
  main({
    apiKey: 'test-key',
    fetchImpl,
    rendersDir,
    manifest: MANIFEST,
    snapshot: () => Buffer.from('png'),
    yes: true,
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
  fs.mkdirSync(rendersDir);
  for (const { id } of MANIFEST) {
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

  it("keeps the viewer's list of render ids equal to the folder, and leaves it alone on a scratch folder or a dry run", async () => {
    const idsFile = path.join(root, 'renderIds.json');
    fs.unlinkSync(path.join(rendersDir, 'beta.jpg'));
    expect(await run(fetchWith(IMAGE), { idsFile, dryRun: true })).toBe(0);
    expect(fs.existsSync(idsFile)).toBe(false);
    expect(await run(fetchWith(IMAGE), { idsFile })).toBe(0);
    expect(JSON.parse(fs.readFileSync(idsFile, 'utf8'))).toEqual(['alpha', 'beta']);
    fs.unlinkSync(path.join(rendersDir, 'alpha.jpg'));
    expect(await run(fetchWith(IMAGE), { idsFile })).toBe(0);
    expect(JSON.parse(fs.readFileSync(idsFile, 'utf8'))).toEqual(['alpha', 'beta']);
  });

  it('re-renders when the model changed', async () => {
    await run(fetchWith(IMAGE));
    const changed = [{ ...MANIFEST[0], source: 'alpha model v2' }, MANIFEST[1]];
    expect(await run(fetchWith(IMAGE), { manifest: changed })).toBe(0);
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
    const edited = [{ ...MANIFEST[0], prompt: 'alpha prompt v2' }];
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
    fs.writeFileSync(cacheFile(), JSON.stringify({ 'alpha:old-prompt': { v: 2, sourceHash: 'x' } }));
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(1); // alpha re-rendered; beta (no entry at all) adopted
    expect(Object.keys(JSON.parse(fs.readFileSync(cacheFile(), 'utf8')))).not.toContain('alpha:old-prompt');
  });

  it('adopts images recorded by the earlier cache format instead of paying again', async () => {
    fs.writeFileSync(cacheFile(), JSON.stringify({ 'alpha:old-prompt': { sourceHash: 'thumb' } }));
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(0);
    expect(Object.keys(JSON.parse(fs.readFileSync(cacheFile(), 'utf8')))).not.toContain('alpha:old-prompt');
  });

  it('remakes only the requested pages, even when cached', async () => {
    await run(fetchWith(IMAGE));
    expect(await run(fetchWith(IMAGE), { page: 'beta' })).toBe(0);
    expect(calls).toBe(1);
    expect(fs.readFileSync(path.join(rendersDir, 'beta.jpg'), 'utf8')).toBe('new-jpeg');
    expect(fs.readFileSync(path.join(rendersDir, 'alpha.jpg'), 'utf8')).toBe('old-jpeg');
  });

  it("remakes everything with page '*'", async () => {
    expect(await run(fetchWith(IMAGE), { page: '*' })).toBe(0);
    expect(calls).toBe(2);
  });

  it('refuses an unknown page without calling the API', async () => {
    await expect(run(fetchWith(IMAGE), { page: 'alpha,alph' })).rejects.toThrow(/unknown page: alph\./);
    expect(calls).toBe(0);
  });

  it('fails a page request without a key', async () => {
    expect(await run(fetchWith(IMAGE), { apiKey: '', page: '*' })).toBe(1);
    expect(calls).toBe(0);
  });

  it('makes no call and writes nothing on a dry run', async () => {
    const lines = [];
    expect(await run(fetchWith(IMAGE), { page: '*', dryRun: true, apiKey: '', log: (l) => lines.push(l) })).toBe(0);
    expect(calls).toBe(0);
    expect(fs.existsSync(cacheFile())).toBe(false);
    expect(lines.join('\n')).toMatch(/dry run, 2 renders/);
  });

  it('pays nothing unless the operator confirms', async () => {
    expect(await run(fetchWith(IMAGE), { page: '*', yes: false, confirm: async () => false })).toBe(1);
    expect(await run(fetchWith(IMAGE), { page: '*', yes: false, confirm: async () => null })).toBe(1);
    expect(calls).toBe(0);
    expect(await run(fetchWith(IMAGE), { page: '*', yes: false, confirm: async () => true })).toBe(0);
    expect(calls).toBe(2);
  });

  it('keeps the old image after a failed remake and retries it on a missing-only run', async () => {
    await run(fetchWith(IMAGE));
    const fail = response(400, { error: { message: 'rejected' } });
    expect(await run(fetchWith(fail), { page: 'alpha' })).toBe(1);
    expect(fs.readFileSync(path.join(rendersDir, 'alpha.jpg'), 'utf8')).toBe('old-jpeg');
    calls = 0;
    expect(await run(fetchWith(IMAGE))).toBe(0);
    expect(calls).toBe(1);
  });

  describe('--primary', () => {
    const WITH_MODES = [...MANIFEST, { id: 'alpha--interior', page: 'alpha', prompt: 'interior', source: 'alpha interior' }];

    it('makes only the first-mode render of each page', async () => {
      fs.unlinkSync(path.join(rendersDir, 'beta.jpg'));
      expect(await run(fetchWith(IMAGE), { manifest: WITH_MODES, primary: true })).toBe(0);
      expect(calls).toBe(1);
      expect(fs.existsSync(path.join(rendersDir, 'beta.jpg'))).toBe(true);
      expect(fs.existsSync(path.join(rendersDir, 'alpha--interior.jpg'))).toBe(false);
    });

    it('lists only primaries on a dry run', async () => {
      fs.unlinkSync(path.join(rendersDir, 'beta.jpg'));
      const lines = [];
      expect(await run(fetchWith(IMAGE), { manifest: WITH_MODES, primary: true, dryRun: true, log: (l) => lines.push(l) })).toBe(0);
      expect(lines.join('\n')).toMatch(/would make beta\.jpg/);
      expect(lines.join('\n')).not.toMatch(/--interior/);
      expect(lines.join('\n')).toMatch(/dry run, 1 renders/);
      expect(calls).toBe(0);
    });

    it('with --page remakes only that page\'s first-mode render', async () => {
      expect(await run(fetchWith(IMAGE), { manifest: WITH_MODES, primary: true, page: 'alpha' })).toBe(0);
      expect(calls).toBe(1);
      expect(fs.readFileSync(path.join(rendersDir, 'alpha.jpg'), 'utf8')).toBe('new-jpeg');
      expect(fs.readFileSync(path.join(rendersDir, 'beta.jpg'), 'utf8')).toBe('old-jpeg');
    });
  });

  it('rejects a mistyped option', () => {
    expect(() => parseArgs(['--pages=*'])).toThrow(/unknown option/);
    expect(parseArgs(['--page=*', '--dry-run', '--yes'])).toEqual({ page: '*', dryRun: true, yes: true });
    expect(parseArgs(['--primary'])).toEqual({ primary: true });
  });
});
