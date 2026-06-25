import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const workflow = readFileSync('.github/workflows/astra-ci.yml', 'utf8');
const gateScript = readFileSync('.github/scripts/astra-ci-quality-gate.sh', 'utf8');

describe('Astra CI workflow triggers', () => {
  it('runs on pull_request and push events', () => {
    assert.match(workflow, /pull_request:/, 'pull_request trigger missing');
    assert.match(workflow, /push:/, 'push trigger missing');
  });

  it('covers main and astra/** push branches', () => {
    assert.match(workflow, /- main/, 'main branch filter missing');
    assert.match(workflow, /- "astra\/\*\*"/, 'astra/** branch filter missing');
  });
});

describe('Astra CI workflow quality-gates', () => {
  it('uses Node.js 20', () => {
    assert.match(workflow, /node-version:\s*"20"/, 'Node.js version is not pinned to 20');
  });

  it('calls the shared quality gate script', () => {
    assert.match(workflow, /bash \.github\/scripts\/astra-ci-quality-gate\.sh/, 'quality gate script call missing');
  });

  it('exits early when package.json is missing', () => {
    assert.match(
      gateScript,
      /No package\.json found; skipping quality gates for repository bootstrap\./,
      'bootstrap skip message missing'
    );
  });

  it('installs dependencies with npm ci when lockfile exists and npm install otherwise', () => {
    assert.match(
      gateScript,
      /if \[ -f "package-lock\.json" \]; then\n\s*npm ci\n\s*else\n\s*npm install/s,
      'dependency install branching missing'
    );
  });

  it('runs lint, build, and configured tests', () => {
    assert.match(gateScript, /npm run lint --if-present/, 'lint command missing');
    assert.match(gateScript, /npm run build --if-present/, 'build command missing');
    assert.match(gateScript, /No test script configured; skipping tests\./, 'test-script absence guard missing');
  });
});
