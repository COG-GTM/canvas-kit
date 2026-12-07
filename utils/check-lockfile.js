#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import semver from 'semver';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const lockfilePath = process.argv[2] || path.resolve(__dirname, '../yarn.lock');
const contents = fs.readFileSync(lockfilePath).toString();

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

// CVE-2026-140009: ws memory exhaustion, fixed in 8.23.0 / 7.5.14 / 6.2.7 / 5.2.8
const vulnerableWs = [...contents.matchAll(/^"?ws@[^\r\n]*:\r?\n\s+version "([^"]+)"/gm)].filter(
  ([, version]) => !semver.satisfies(version, '^8.23.0 || ~7.5.14 || ~6.2.7 || ~5.2.8')
);

if (vulnerableWs.length) {
  const versions = vulnerableWs.map(([, version]) => version).join(', ');
  console.error(
    `This 'yarn.lock' file resolves 'ws' to a version vulnerable to CVE-2026-140009 (${versions}). Keep the 'ws' entry in the root package.json 'resolutions' at '^8.23.0' or later.`
  );
  process.exit(1);
}
