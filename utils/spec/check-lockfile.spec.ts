import {spawnSync} from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const script = path.resolve(__dirname, '../check-lockfile.js');

const runCheck = (lockfile?: string) =>
  spawnSync(process.execPath, lockfile ? [script, lockfile] : [script], {encoding: 'utf8'});

const writeLockfile = (version: string, eol = '\n') => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lockfile-')), 'yarn.lock');
  fs.writeFileSync(
    file,
    [
      'ws@^8.2.3:',
      `  version "${version}"`,
      `  resolved "https://registry.yarnpkg.com/ws/-/ws-${version}.tgz"`,
      '',
    ].join(eol)
  );
  return file;
};

describe('check-lockfile', () => {
  it('should pass for the repository yarn.lock', () => {
    const result = runCheck();

    expect(result.stderr).not.toContain('CVE-2026-140009');
    expect(result.status).toBe(0);
  });

  it.each(['8.5.0', '8.18.3', '8.22.2', '7.5.13'])(
    'should fail when ws resolves to %s (CVE-2026-140009)',
    version => {
      const result = runCheck(writeLockfile(version));

      expect(result.status).toBe(1);
      expect(result.stderr).toContain('CVE-2026-140009');
    }
  );

  it('should fail for a vulnerable ws version in a CRLF lockfile', () => {
    const result = runCheck(writeLockfile('8.18.3', '\r\n'));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('CVE-2026-140009');
  });

  it.each(['8.23.0', '8.23.1', '7.5.14'])('should pass when ws resolves to %s', version => {
    expect(runCheck(writeLockfile(version)).status).toBe(0);
  });
});
