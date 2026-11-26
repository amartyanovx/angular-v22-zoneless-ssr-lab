import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import request from 'supertest';

const packageJson = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
);

const serverModule = await import(
  new URL(`../dist/${packageJson.name}/server/server.mjs`, import.meta.url).href
);

test('SSR renders the profile form', async () => {
  const response = await request(serverModule.reqHandler)
    .get('/')
    .expect(200)
    .expect('Content-Type', /html/);

  assert.match(response.text, /<app-profile-form/);
  assert.match(response.text, /Hello, angular-v22-zoneless-ssr-lab/);
  assert.match(response.text, /Profile summary/);
  assert.match(response.text, /name="profile\.fullName"/);
  assert.match(response.text, /name="profile\.username"/);
  assert.match(response.text, /name="profile\.email"/);
  assert.match(response.text, /min="18"/);
  assert.match(response.text, /max="120"/);
});
