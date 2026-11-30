import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const sourceDirectory = new URL('../src/', import.meta.url);
const testFiles = readdirSync(sourceDirectory)
  .filter(name => name.endsWith('.test.js'))
  .map(name => fileURLToPath(new URL(name, sourceDirectory)));

const result = spawnSync(process.execPath, ['--test', ...testFiles], {stdio:'inherit'});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
