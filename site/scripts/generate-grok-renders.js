#!/usr/bin/env node
/**
 * generate-grok-renders.js
 *
 * Calls the xAI Grok image-edits API to make a photorealistic render for every
 * mode of every 3D viewer. The prompts are the pages' `imaginePrompt` values and
 * the reference image is a snapshot of the model from the viewer's camera.
 * Renders are saved as JPEGs to site/static/img/grok-renders/.
 *
 * Paid. Run locally via `npm --prefix site run regenerate-images`, `renders` or
 * `build-images`. Never wire it into prebuild, build or CI. No paid call is made
 * until someone answers "y" or passes --yes.
 *
 * Without --page (missing-only), caching is static/img/grok-renders/.cache.json,
 * keyed by render id + prompt hash:
 *   - Generates a render when its JPEG is missing, its prompt was edited, or its
 *     model, mode or camera changed.
 *   - An existing JPEG with no current entry is adopted, not re-rendered. A
 *     .cache.json that does not parse aborts the run.
 * With --page, every render of those pages is made again.
 * The cache is saved after every successful render; each JPEG and the cache are
 * written via temp file + rename, so a failure keeps the old image.
 *
 * Requests:
 *   - Up to 5 concurrent API calls
 *   - Retries only HTTP 429/5xx and failures to connect, at most 3 times,
 *     honouring Retry-After up to 120 s. A request that may have reached the
 *     server (reset, timeout) or got any other response is not repeated.
 *   - Exits 1 if any render failed.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const {
  hashString,
  loadCacheIndex,
  saveCacheIndex,
  writeFileAtomic,
  planAsset,
  runWithConcurrency,
  summarizeResults,
} = require('./lib/asset-manager');
const { loadViewerManifest, PROMPT_LIMIT } = require('./lib/viewer-manifest');
const { snapshot: modelSnapshot } = require('./lib/model-snapshot');

const RENDERS_DIR = path.join(__dirname, '../static/img/grok-renders');
// The viewer cannot list the folder at run time, so it opens on a mode that has
// a render by reading this list, which the script keeps equal to the folder.
const RENDER_IDS_FILE = path.join(__dirname, '../src/components/JscadViewer/renderIds.json');

function writeRenderIds(idsFile, rendersDir) {
  const ids = fs.readdirSync(rendersDir).filter((f) => f.endsWith('.jpg')).map((f) => f.slice(0, -4)).sort();
  const text = `${JSON.stringify(ids, null, 2)}\n`;
  if (!fs.existsSync(idsFile) || fs.readFileSync(idsFile, 'utf8') !== text) writeFileAtomic(idsFile, text);
}
const CACHE_VERSION = 2;

const HELP = `generate-grok-renders — photoreal renders for the 3D viewers (paid; needs XAI_API_KEY)

  (no options)          make only missing or out-of-date renders
  --page=*              remake every render ('*' needs quoting in a shell)
  --page=starbay,starhome
                        remake those pages' renders
  --primary             only each page's first-mode render (<page>.jpg), not its
                        other modes; with --page=a,b that page's first render is
                        remade even if cached
  --dry-run             list what would be made; no API call, nothing written
  --save-references=DIR with --dry-run, write the reference PNGs to DIR
  --yes                 do not ask before the paid calls
`;

// ---------------------------------------------------------------------------
// xAI API call
// ---------------------------------------------------------------------------

const MAX_RETRY_AFTER_MS = 120 * 1000;

// Errors raised before the request could reach the server. Anything else
// (reset, timeout) may have been received and billed, so it is not retried.
const PRE_CONNECT_CODES = new Set(['ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'UND_ERR_CONNECT_TIMEOUT']);

/** Seconds or HTTP-date in a Retry-After header → milliseconds, or undefined. */
function parseRetryAfter(value) {
  if (!value) return undefined;
  const secs = Number(value);
  if (Number.isFinite(secs)) return Math.max(0, secs * 1000);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, at - Date.now());
}

async function callEdits({ fetchImpl, apiKey }, pngBase64, prompt) {
  let res;
  try {
    res = await fetchImpl('https://api.x.ai/v1/images/edits', {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({
        model:           'grok-imagine-image',
        prompt:          prompt.slice(0, PROMPT_LIMIT),
        image:           { url: `data:image/png;base64,${pngBase64}`, type: 'image_url' },
        response_format: 'b64_json',
      }),
    });
  } catch (err) {
    err.retryable = PRE_CONNECT_CODES.has(err.cause?.code ?? err.code);
    throw err;
  }

  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = undefined; }

  if (!res.ok) {
    const detail = data?.error?.message ?? text.slice(0, 200);
    const err = new Error(`HTTP ${res.status}: ${detail}`);
    err.retryable = res.status === 429 || res.status >= 500;
    err.retryAfterMs = parseRetryAfter(res.headers?.get?.('retry-after'));
    if (err.retryAfterMs > MAX_RETRY_AFTER_MS) {
      err.message += ` (Retry-After ${Math.round(err.retryAfterMs / 1000)} s exceeds the 120 s cap; not retried)`;
      err.retryable = false;
    }
    throw err;
  }

  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('xAI returned no image data');
  return b64;
}

// ---------------------------------------------------------------------------
// Selection and confirmation
// ---------------------------------------------------------------------------

/** @returns {Set<string>|null} requested pages, or throws naming unknown ones */
function selectPages(page, manifest) {
  if (page === undefined) return null;
  const known = [...new Set(manifest.map((m) => m.page))].sort();
  const wanted = page.split(',').map((p) => p.trim()).filter(Boolean);
  if (wanted.includes('*')) return new Set(known);
  const unknown = wanted.filter((p) => !known.includes(p));
  if (unknown.length || !wanted.length) {
    const close = known.filter((k) => unknown.some((u) => k.includes(u) || u.includes(k) || k.slice(0, 6) === u.slice(0, 6)));
    throw new Error(
      `unknown page: ${unknown.join(', ') || '(none given)'}. ` +
        (close.length ? `Close matches: ${close.join(', ')}` : `Pages: ${known.join(', ')}`),
    );
  }
  return new Set(wanted);
}

/** Ask on a terminal. null means there is nobody to ask. */
async function askOperator(count) {
  if (!process.stdin.isTTY) return null;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise((resolve) => rl.question(`Make ${count} paid renders? [y/N] `, resolve));
  rl.close();
  return /^y(es)?$/i.test(answer.trim());
}

// ---------------------------------------------------------------------------
// Main — concurrent generation with hash-based caching
// ---------------------------------------------------------------------------

/**
 * @param {object} [options]
 * @returns {Promise<number>} exit code: 0 when every needed render succeeded
 */
async function main({
  apiKey         = process.env.XAI_API_KEY,
  fetchImpl      = globalThis.fetch,
  rendersDir     = RENDERS_DIR,
  // Only the committed folder feeds the viewer's list; a scratch folder does not.
  idsFile        = rendersDir === RENDERS_DIR ? RENDER_IDS_FILE : null,
  manifest       = null,
  snapshot       = modelSnapshot,
  page           = undefined,
  primary        = false,
  yes            = false,
  dryRun         = false,
  saveReferences = undefined,
  confirm        = askOperator,
  log            = console.log,
  retry          = { maxRetries: 3, initialDelayMs: 2000, backoffFactor: 2 },
} = {}) {
  const forced = page !== undefined;
  if (!apiKey && !dryRun) {
    log('generate-grok-renders: XAI_API_KEY not set — skipped.');
    return forced ? 1 : 0;
  }

  const entries = manifest ?? loadViewerManifest();
  const pages = selectPages(page, entries);
  const cacheFile = path.join(rendersDir, '.cache.json');
  const cacheIndex = loadCacheIndex(cacheFile);
  const before = JSON.stringify(cacheIndex);

  // Drop entries for renders no longer in the manifest.
  const ids = new Set(entries.map((m) => m.id));
  for (const key of Object.keys(cacheIndex)) {
    if (!ids.has(key.slice(0, key.indexOf(':')))) delete cacheIndex[key];
  }

  const record = (meta, sourceHash = meta.sourceHash) => {
    for (const key of meta.earlierKeys) delete cacheIndex[key];
    cacheIndex[meta.cacheKey] = {
      v: CACHE_VERSION,
      sourceHash,
      promptHash: meta.promptHash,
      timestamp: new Date().toISOString(),
    };
  };

  const wanted = [];
  for (const entry of entries) {
    if (pages && !pages.has(entry.page)) continue;
    if (primary && entry.id !== entry.page) continue;
    const outPath = path.join(rendersDir, `${entry.id}.jpg`);
    const promptHash = hashString(entry.prompt);
    const cacheKey = `${entry.id}:${promptHash}`;
    const own = Object.keys(cacheIndex).filter((k) => k.startsWith(`${entry.id}:`));
    const meta = {
      entry,
      outPath,
      cacheKey,
      promptHash,
      sourceHash: hashString(entry.source),
      earlierKeys: own.filter((k) => k !== cacheKey),
    };
    if (!forced) {
      // Entries from before CACHE_VERSION hashed thumbnails and other prompts:
      // keep those images rather than paying for them again.
      const current = own.filter((k) => cacheIndex[k].v === CACHE_VERSION);
      let action;
      if (fs.existsSync(outPath) && !current.length) action = 'adopt';
      else if (current.length && !cacheIndex[cacheKey]) action = 'generate'; // prompt edited
      else action = planAsset(meta.sourceHash, outPath, cacheIndex[cacheKey]);
      if (action === 'skip') continue;
      if (action === 'adopt') {
        log(`  ${entry.id}: adopted existing render into cache`);
        record(meta);
        continue;
      }
    }
    wanted.push(meta);
  }

  if (dryRun) {
    for (const { entry } of wanted) {
      log(`  would make ${entry.id}.jpg`);
      if (saveReferences) {
        fs.mkdirSync(saveReferences, { recursive: true });
        fs.writeFileSync(path.join(saveReferences, `${entry.id}.png`), snapshot(entry));
      }
    }
    log(`generate-grok-renders: dry run, ${wanted.length} renders. No API call made.`);
    return 0;
  }

  fs.mkdirSync(rendersDir, { recursive: true });
  const save = () => {
    saveCacheIndex(cacheFile, cacheIndex);
    if (idsFile) writeRenderIds(idsFile, rendersDir);
  };
  if (JSON.stringify(cacheIndex) !== before) save();
  else if (idsFile) writeRenderIds(idsFile, rendersDir);

  if (!wanted.length) {
    log('generate-grok-renders: all renders cached.');
    return 0;
  }

  if (!yes) {
    log(`generate-grok-renders: ${wanted.length} paid renders needed: ${wanted.map((m) => m.entry.id).join(', ')}`);
    const answer = await confirm(wanted.length);
    if (answer !== true) {
      log(answer === null ? 'generate-grok-renders: no terminal to ask; run again with --yes. Nothing made.' : 'generate-grok-renders: cancelled.');
      return forced ? 1 : 0;
    }
  }

  log(`  generating ${wanted.length} renders with concurrency=5…`);
  const tasks = wanted.map((meta) => async () => {
    const png = snapshot(meta.entry).toString('base64');
    const b64 = await callEdits({ fetchImpl, apiKey }, png, meta.entry.prompt);
    writeFileAtomic(meta.outPath, Buffer.from(b64, 'base64'));
    record(meta);
    save();
    return { id: meta.entry.id, success: true };
  });
  const onRetry = (err, attempt, delayMs) => log(`  retry ${attempt} in ${Math.round(delayMs / 1000)} s: ${err.message}`);
  const results = await runWithConcurrency(tasks, { concurrency: 5, onRetry, ...retry });

  results.forEach((result, i) => {
    const meta = wanted[i];
    if (!result?.error) {
      log(`  ${meta.entry.id}: ok`);
      return;
    }
    log(`  ${meta.entry.id}: ERROR — ${result.error.message}`);
    // The old image stays; mark it out of date so a missing-only run retries.
    if (fs.existsSync(meta.outPath)) record(meta, 'failed');
  });
  if (results.some((r) => r?.error)) save();

  const summary = summarizeResults(results);
  log(`generate-grok-renders: ${summary.summary}`);
  return summary.failed > 0 ? 1 : 0;
}

/** Command-line options → main() options. A mistyped option must not run. */
function parseArgs(argv) {
  const options = {};
  for (const arg of argv) {
    const [flag, ...rest] = arg.split('=');
    const value = rest.join('=');
    if (flag === '--page' && value) options.page = value;
    else if (flag === '--save-references' && value) options.saveReferences = value;
    else if (arg === '--primary') options.primary = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--yes') options.yes = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

module.exports = { main, parseArgs, selectPages };

if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '../.env') });
  (async () => {
    const { help, ...options } = parseArgs(process.argv.slice(2));
    if (help) {
      process.stdout.write(HELP);
      return 0;
    }
    return main(options);
  })().then(
    (code) => process.exit(code),
    (err) => {
      console.error('generate-grok-renders:', err.message);
      process.exit(1);
    },
  );
}
