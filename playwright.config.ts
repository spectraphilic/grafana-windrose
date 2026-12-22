import { defineConfig, devices } from '@playwright/test';
import type { PluginOptions } from '@grafana/plugin-e2e';

// The dev Grafana container is started with anonymous admin access
// (see .config/docker-compose-base.yaml), so no auth project is needed.
export default defineConfig<PluginOptions>({
  testDir: './tests',
  reporter: 'list',
  use: {
    baseURL: process.env.GRAFANA_URL || 'http://localhost:3001',
    ...devices['Desktop Chrome'],
  },
});
