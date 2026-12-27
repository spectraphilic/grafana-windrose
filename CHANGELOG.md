# Changelog

## Unreleased

- Find the speed and direction fields by field name, legend or query name, in any
  order.
- Fix a crash when every speed is zero or the step is not a positive number.
- Count directions outside the 0-360 range.
- Fix "undefined" in the legend for units without a suffix.

## 0.2.1

- Show Grafana's standard "No data" state when a query returns no series
  instead of crashing with "Minimum of 1 series required".

## 0.2.0

- Update to the Grafana 13 plugin SDK and React 19. The minimum required
  Grafana version is now 13.0.0.

## 0.0.2 (Unreleased)

Initial release of React version.
