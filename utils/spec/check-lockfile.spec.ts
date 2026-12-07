import {spawnSync} from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const script = path.resolve(__dirname, '../check-lockfile.js');

const runCheck = (lockfile?: string) =>
  spawnSync(process.execPath, lockfile ? [script, lockfile] : [script], {encoding: 'utf8'});

const writeLockfile = (
  version: string,
  {eol = '\n', header = 'ws@^8.2.3:', fieldsBeforeVersion = [] as string[]} = {}
) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lockfile-')), 'yarn.lock');
  fs.writeFileSync(
    file,
    [
      header,
      ...fieldsBeforeVersion.map(field => `  ${field}`),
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

  it.each([
    ['a CRLF lockfile', {eol: '\r\n'}],
    ['an entry with an alias selector first', {header: '"ws-alias@npm:ws@^8.2.3", ws@^8.2.3:'}],
    ['an entry listing ws after another selector', {header: 'other@^1.0.0, "ws@^8.2.3":'}],
    ['an entry with version below another field', {fieldsBeforeVersion: ['uid "abc"']}],
  ])('should fail for a vulnerable ws version in %s', (_, options) => {
    const result = runCheck(writeLockfile('8.18.3', options));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('CVE-2026-140009');
  });

  it.each(['@types/ws@^8.5.3:', 'isomorphic-ws@^4.0.1:'])(
    'should ignore non-ws packages like %s',
    header => {
      expect(runCheck(writeLockfile('8.5.0', {header})).status).toBe(0);
    }
  );

  it.each(['8.23.0', '8.23.1', '7.5.14'])('should pass when ws resolves to %s', version => {
    expect(runCheck(writeLockfile(version)).status).toBe(0);
  });
});
