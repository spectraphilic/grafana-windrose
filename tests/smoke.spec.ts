import { test, expect } from '@grafana/plugin-e2e';

// Provisioned by provisioning/dashboards/test-dashboard.json and served by
// the testdata datasource from provisioning/datasources/testdata.yaml.
const DASHBOARD_URL = '/d/e5680d15-4155-42f4-abdc-68d7886e7ebd/test-dashboard';

test('windrose panel renders on the provisioned dashboard', async ({ page }) => {
  await page.goto(DASHBOARD_URL);

  // The panel draws an SVG legend with this class; it only exists when the
  // plugin received data and rendered (our own markup, stable across
  // Grafana versions).
  await expect(page.locator('svg g.legend-group')).toBeVisible();

  // With no series the plugin shows Grafana's standard "No data" state
  // instead of crashing (SimplePanel.tsx).
  await expect(page.getByText('No data')).toHaveCount(0);
});
