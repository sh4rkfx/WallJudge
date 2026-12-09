/* Versionierung: Jede Version im Changelog wird nach dem Merge auf main zu Tag und GitHub-Release. */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { describe, it, expect } from 'vitest';

const read = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');

describe('Versionierung', () => {
  it('[REL-AC1] Die oberste Version im Changelog entspricht package.json', () => {
    const top = read('CHANGELOG.md').match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1];
    expect(top).toBe(JSON.parse(read('package.json')).version);
  });

  it('[REL-AC2] Release-Workflow: nur bei main, Tag aus dem Changelog, Text aus dessen Abschnitt, ohne Secrets', () => {
    const wf = read('.github/workflows/release.yml');
    expect(wf).toMatch(/push:\n {4}branches: \[main\]/);
    expect(wf).toMatch(/permissions:\n {2}contents: write/);
    expect(wf).toContain('gh release create "v$VERSION" --target "$GITHUB_SHA"');
    expect(wf).not.toMatch(/secrets\./);
  });

  it('[REL-AC2] Die Auswertung im Workflow liefert Version und Release-Text des obersten Abschnitts', () => {
    const version = execSync(`grep -m1 -oP '^## \\[\\K[0-9]+\\.[0-9]+\\.[0-9]+(?=\\])' CHANGELOG.md`).toString().trim();
    const notes = execSync(`awk -v v="${version}" 'index($0, "## [" v "]") == 1 {f = 1; next} /^## \\[/ {if (f) exit} f' CHANGELOG.md`).toString();
    expect(version).toBe(JSON.parse(read('package.json')).version);
    expect(notes.trim().length).toBeGreaterThan(20);
    expect(notes).not.toMatch(/^## \[/m);
  });
});
