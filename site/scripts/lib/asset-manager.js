/**
 * Shared asset generation utilities for build scripts.
 * Provides: hash-based cache validation, concurrent API calls with backoff, logging.
 */

'use strict';

const fs = require('fs');
const crypto = require('crypto');

/**
 * Compute SHA256 hash of a file on disk
 */
function hashFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Compute hash of a string (e.g., prompt or params)
 */
function hashString(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

/**
 * Load the cache index. A missing file is an empty index; a file that does not
 * parse (truncated, or left with merge-conflict markers) throws, because
 * treating it as empty would make every output look uncached.
 */
function loadCacheIndex(cacheFile) {
  if (!fs.existsSync(cacheFile)) return {};
  const text = fs.readFileSync(cacheFile, 'utf8');
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(`cache index ${cacheFile} is not valid JSON (${err.message}); fix or restore it before regenerating`);
  }
}

/**
 * Write a file via temp file + rename, so an interrupted write never leaves a
 * partial file at `file` that a later run could mistake for a finished one.
 */
function writeFileAtomic(file, data) {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

/** Save the cache index atomically. */
function saveCacheIndex(cacheFile, index) {
  writeFileAtomic(cacheFile, JSON.stringify(index, null, 2) + '\n');
}

/**
 * Decide what to do with one generated asset. The output file is checked first:
 * an existing output is never regenerated just because its cache entry is gone.
 * @param {string} sourceHash - hash of the source file (e.g., SVG)
 * @param {string} outputPath - path to the output file (e.g., JPEG)
 * @param {object} cacheEntry - cached metadata { sourceHash, ... } or undefined
 * @returns {'generate'|'adopt'|'skip'}
 *   generate: output missing, or its recorded source changed
 *   adopt:    output exists with no cache entry; record it, do not regenerate
 *   skip:     output exists and matches its recorded source
 */
function planAsset(sourceHash, outputPath, cacheEntry) {
  if (!fs.existsSync(outputPath)) return 'generate';
  if (!cacheEntry) return 'adopt';
  if (cacheEntry.sourceHash !== sourceHash) return 'generate';
  return 'skip';
}

/**
 * Run promises with bounded concurrency. A failed task is retried only when its
 * error has `retryable: true` (e.g. HTTP 429/5xx); every other error fails the
 * task at once. The wait before a retry is `err.retryAfterMs` when set, else
 * exponential backoff.
 * @param {array} tasks - array of async functions () => Promise<result>
 * @param {object} options - { concurrency, maxRetries, initialDelayMs,
 *   backoffFactor, onRetry(err, attempt, delayMs) }
 * @returns {Promise<array>} results in same order as tasks; a failed task's
 *   result is { error }
 */
async function runWithConcurrency(tasks, options = {}) {
  const {
    concurrency = 5,
    maxRetries = 3,
    initialDelayMs = 100,
    backoffFactor = 2,
    onRetry = () => {},
  } = options;

  const results = new Array(tasks.length);
  const queue = tasks.map((fn, i) => ({ fn, index: i }));

  async function executeWithRetry(task) {
    for (let attempt = 0; ; attempt++) {
      try {
        return await task.fn();
      } catch (err) {
        if (!err || !err.retryable || attempt >= maxRetries) throw err;
        const delayMs = err.retryAfterMs ?? initialDelayMs * Math.pow(backoffFactor, attempt);
        onRetry(err, attempt + 1, delayMs);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }

  async function worker() {
    while (queue.length > 0) {
      const task = queue.shift();
      try {
        results[task.index] = await executeWithRetry(task);
      } catch (err) {
        results[task.index] = { error: err };
      }
    }
  }

  const workers = Array(Math.min(concurrency, tasks.length))
    .fill(null)
    .map(() => worker());

  await Promise.all(workers);
  return results;
}

/**
 * Pretty-print results from runWithConcurrency for logging
 */
function summarizeResults(results) {
  const succeeded = results.filter((r) => r && !r.error).length;
  const failed = results.filter((r) => r && r.error).length;
  const skipped = results.filter((r) => r === null || r === undefined).length;
  return {
    succeeded,
    failed,
    skipped,
    total: results.length,
    summary: `${succeeded} succeeded, ${failed} failed, ${skipped} skipped (${results.length} total)`,
  };
}

module.exports = {
  hashFile,
  hashString,
  loadCacheIndex,
  saveCacheIndex,
  writeFileAtomic,
  planAsset,
  runWithConcurrency,
  summarizeResults,
};
