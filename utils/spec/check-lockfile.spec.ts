import fs from 'fs';
import path from 'path';

const lockfile = fs.readFileSync(path.resolve(__dirname, '../../yarn.lock'), 'utf8');

describe('yarn.lock', () => {
  it('should resolve every tar entry to 8.0.0 or later (CVE-2026-140238)', () => {
    const tarVersions = [...lockfile.matchAll(/^"?tar@[^\n]*:\n\s+version "([^"]+)"/gm)].map(
      ([, version]) => version
    );

    expect(tarVersions.length).toBeGreaterThan(0);
    tarVersions.forEach(version => {
      expect(Number(version.split('.')[0])).toBeGreaterThanOrEqual(8);
    });
  });
});
