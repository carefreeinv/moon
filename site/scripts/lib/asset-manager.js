/**
 * Shared asset generation utilities for build scripts.
 * Provides: hash-based cache validation, concurrent API calls with backoff, logging.
 */

'use strict';

const fs = require('fs');
const path = require('path');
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
 * Load or create a cache metadata file that tracks source/output hashes
 */
function loadCacheIndex(cacheFile) {
  if (!fs.existsSync(cacheFile)) return {};
  try {
    return JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  } catch {
    return {};
  }
}

/**
 * Save cache metadata file
 */
function saveCacheIndex(cacheFile, index) {
  fs.writeFileSync(cacheFile, JSON.stringify(index, null, 2), 'utf8');
}

/**
 * Determine if regeneration is needed by comparing source/output hashes
 * @param {string} sourceHash - hash of the source file (e.g., SVG)
 * @param {string} outputPath - path to the output file (e.g., JPEG)
 * @param {object} cacheEntry - cached metadata { sourceHash, timestamp }
 * @returns {boolean} true if generation is needed
 */
function shouldRegenerate(sourceHash, outputPath, cacheEntry) {
  // No cache entry: must regenerate
  if (!cacheEntry) return true;
  // Source hash changed: must regenerate
  if (cacheEntry.sourceHash !== sourceHash) return true;
  // Output file missing despite cache entry: must regenerate
  if (!fs.existsSync(outputPath)) return true;
  // Cache valid: skip
  return false;
}

/**
 * Run promises with bounded concurrency and exponential backoff on failures
 * @param {array} tasks - array of async functions () => Promise<result>
 * @param {object} options - { concurrency, maxRetries, initialDelayMs, backoffFactor }
 * @returns {Promise<array>} results in same order as tasks
 */
async function runWithConcurrency(tasks, options = {}) {
  const {
    concurrency = 5,
    maxRetries = 3,
    initialDelayMs = 100,
    backoffFactor = 2,
  } = options;

  const results = new Array(tasks.length);
  const queue = tasks.map((fn, i) => ({ fn, index: i }));

  async function executeWithRetry(task) {
    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await task.fn();
      } catch (err) {
        lastError = err;
        if (attempt < maxRetries) {
          const delayMs = initialDelayMs * Math.pow(backoffFactor, attempt);
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
    }
    throw lastError;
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
  shouldRegenerate,
  runWithConcurrency,
  summarizeResults,
};
