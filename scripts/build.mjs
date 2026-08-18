/**
 * Node runner: reads the committed local input and the pinned upstream input,
 * verifies the upstream sha256 matches rederive.json, runs the shared
 * transform, and writes the outputs. Zero dependencies.
 */

import { readFile, writeFile } from 'node:fs/promises';
import { derive } from './transform.mjs';

const manifest = JSON.parse(await readFile('rederive.json', 'utf8'));

const inputs = {};
for (const input of manifest.inputs) {
  if (input.repo) {
    const url = `https://raw.githubusercontent.com/${input.repo}/${input.commit}/${input.path}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} for ${url}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const sha256 = [...new Uint8Array(digest)].map((n) => n.toString(16).padStart(2, '0')).join('');
    if (input.sha256 && sha256 !== input.sha256) {
      throw new Error(`sha256 mismatch for ${input.name}: recorded ${input.sha256}, got ${sha256}`);
    }
    inputs[input.name] = bytes;
  } else {
    inputs[input.name] = new Uint8Array(await readFile(input.path));
  }
}

const outputs = await derive(inputs);
for (const [path, value] of Object.entries(outputs)) {
  await writeFile(path, value);
  console.log(`wrote ${path}`);
}
