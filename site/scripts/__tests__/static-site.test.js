import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { get as httpGet } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import express from 'express';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mountStaticSite } from '../../lib/static-site';

let dir;
let server;
let origin;

// node:http, not fetch: the suite's DOM environment replaces fetch.
const get = (path) =>
  new Promise((done, fail) => {
    httpGet(origin + path, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => done({ status: res.statusCode, headers: res.headers, body }));
    }).on('error', fail);
  });

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'static-site-'));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'index.html'), '<p>home</p>');
  writeFileSync(join(dir, '404.html'), '<p>missing</p>');
  writeFileSync(join(dir, 'assets', 'main.js'), 'console.log(1)');
  mkdirSync(join(dir, 'modules'));
  writeFileSync(join(dir, 'modules.html'), '<p>modules</p>');

  const app = express();
  mountStaticSite(app, dir, '/moon/');
  await new Promise((done) => {
    server = app.listen(0, '127.0.0.1', done);
  });
  origin = `http://127.0.0.1:${server.address().port}`;
});

afterAll(() => {
  server.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('mountStaticSite', () => {
  it('serves the build under the base URL', async () => {
    const res = await get('/moon/assets/main.js');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('javascript');
    expect(res.body).toBe('console.log(1)');
  });

  it('serves a page without its extension, even beside a folder of that name', async () => {
    const res = await get('/moon/modules?x=1');
    expect(res.status).toBe(200);
    expect(res.body).toBe('<p>modules</p>');
  });

  it('redirects the root to the base URL', async () => {
    const res = await get('/');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/moon/');
  });

  it('answers 404 for a missing asset instead of the home page', async () => {
    const res = await get('/moon/assets/gone.js');
    expect(res.status).toBe(404);
    expect(res.body).toBe('<p>missing</p>');
  });
});
