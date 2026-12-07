#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const contents = fs.readFileSync(path.resolve(__dirname, '../yarn.lock')).toString();

if (/resolved\s".*(artifactory).*\n/.test(contents)) {
  console.error(
    `This 'yarn.lock' file contains resolved urls that are not allowed. This usually happens if you're trying to install npm packages through a proxy like Artifactory. Make sure your npm registry is set to one that is publicly available and try running 'yarn install' again.`
  );
  process.exit(1);
}

if (/@workday\/canvas-kit/.test(contents)) {
  console.error(
    `This 'yarn.lock' file contains references to Canvas Kit. If the monorepo versions are set correctly, this should never happen. Find the version listed in yarn.lock within the repo and adjust this dependency to the correct version.`
  );
  process.exit(1);
}

// CVE-2026-140238: node-tar path traversal, fixed in tar 8.0.0
const vulnerableTar = [...contents.matchAll(/^"?tar@[^\n]*:\n\s+version "(\d+)\.[^"]*"/gm)].filter(
  ([, major]) => Number(major) < 8
);
if (vulnerableTar.length) {
  console.error(
    `This 'yarn.lock' file resolves 'tar' below 8.0.0, which is vulnerable to CVE-2026-140238 (path traversal). Keep the 'tar' entry in the root package.json "resolutions" at "^8.0.0" or later.`
  );
  process.exit(1);
}
