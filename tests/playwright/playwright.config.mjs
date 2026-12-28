// The checks in real browsers: desktop Chrome, an Android phone, an iPhone and an iPad. Needs @playwright/test and its browsers.
import { defineConfig, devices } from '@playwright/test';

// so WebGL 2 works on a machine with no graphics card
const gl = { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } };
// GitHub's machines have no graphics card: fewer pixels there, full sharpness anywhere else
const plain = process.env.CI ? { deviceScaleFactor: 1 } : {};

export default defineConfig({
  testDir: '.',
  timeout: 90_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  forbidOnly: !!process.env.CI,
  outputDir: '../../test-results',
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...gl, ...plain, viewport: { width: 960, height: 640 } } },
    { name: 'touch', use: { ...devices['Pixel 7'], ...gl, ...plain } },
    { name: 'iphone', use: { ...devices['iPhone 15'], ...plain } },
    { name: 'ipad', use: { ...devices['iPad Pro 11'], ...plain } },
  ],
});
