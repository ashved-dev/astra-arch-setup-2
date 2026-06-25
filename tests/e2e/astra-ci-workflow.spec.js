const { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } = require('node:fs');
const { execSync } = require('node:child_process');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { test, expect } = require('@playwright/test');

const scriptPath = path.resolve('.github/scripts/astra-ci-quality-gate.sh');
const workflow = readFileSync('.github/workflows/astra-ci.yml', 'utf8');

function withTempDir(testFn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'astra-ci-e2e-'));
  try {
    return testFn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runQualityGate(dir) {
  return execSync(`bash ${scriptPath}`, {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

test('PR validation trigger is configured', async () => {
  expect(workflow).toContain('pull_request:');
});

test('astra branch push trigger is configured', async () => {
  expect(workflow).toContain('astra/**');
});

test('bootstrap repository without package.json exits successfully', async () => {
  withTempDir((dir) => {
    mkdirSync(path.join(dir, '.github'), { recursive: true });

    const output = runQualityGate(dir);
    expect(output).toContain('No package.json found; skipping quality gates for repository bootstrap.');
  });
});

test('package.json repo runs lint, build, and test scripts', async () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify(
        {
          name: 'fixture',
          private: true,
          scripts: {
            lint: "node -e \"require('fs').writeFileSync('quality-gate-lint.txt', 'ok')\"",
            build: "node -e \"require('fs').writeFileSync('quality-gate-build.txt', 'ok')\"",
            test: "node -e \"require('fs').writeFileSync('quality-gate-test.txt', 'ok')\"",
          },
        },
        null,
        2
      ) + '\n'
    );

    runQualityGate(dir);
    expect(readFileSync(path.join(dir, 'quality-gate-lint.txt'), 'utf8')).toBe('ok');
    expect(readFileSync(path.join(dir, 'quality-gate-build.txt'), 'utf8')).toBe('ok');
    expect(readFileSync(path.join(dir, 'quality-gate-test.txt'), 'utf8')).toBe('ok');
  });
});

test('failing lint command causes quality gates to fail', async () => {
  withTempDir((dir) => {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify(
        {
          name: 'fixture',
          private: true,
          scripts: {
            lint: "node -e \"process.exit(1)\"",
            build: "node -e \"console.log('build')\"",
            test: "node -e \"console.log('test')\"",
          },
        },
        null,
        2
      ) + '\n'
    );

    expect(() => runQualityGate(dir)).toThrow();
  });
});
