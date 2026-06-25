import { execSync } from 'node:child_process';
import { test, expect } from '@playwright/test';

const runCommand = (command: string) => {
  execSync(command, { stdio: 'ignore' });
};

test('dev server serves the React app', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /todo app/i })).toBeVisible();
});

test('build completes without TypeScript errors', () => {
  expect(() => runCommand('npm run build')).not.toThrow();
});

test('test script executes smoke test suite', () => {
  expect(() => runCommand('npm run test -- --run')).not.toThrow();
});

test('lint script executes', () => {
  expect(() => runCommand('npm run lint')).not.toThrow();
});

test('app renders without horizontal overflow', async ({ page }) => {
  for (const [width, height] of [
    [1360, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');

    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return Math.max(doc.scrollWidth - doc.clientWidth, 0);
    });

    expect(overflow).toBe(0);
  }
});
