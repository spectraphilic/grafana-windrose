import { FieldType, toDataFrame } from '@grafana/data';
import { getIntervalIndex, getSpeedIntervals, normalizeAngle, selectWindFields } from './data';

const time = { name: 'time', type: FieldType.time, values: [1, 2] };
const numbers = (name: string, values: number[]) => ({ name, type: FieldType.number, values });
const frame = (refId: string, ...fields: Array<ReturnType<typeof numbers>>) =>
  toDataFrame({ refId, fields: [time, ...fields] });

const selected = (series: Parameters<typeof selectWindFields>[0]) => {
  const { speed, direction } = selectWindFields(series);
  return [Array.from(speed.values), Array.from(direction.values)];
};

describe('selectWindFields', () => {
  const expected = [
    [3, 4],
    [90, 180],
  ];

  it('matches field names regardless of query order', () => {
    expect(selected([frame('A', numbers('direction', [90, 180])), frame('B', numbers('speed', [3, 4]))])).toEqual(
      expected
    );
  });

  it('matches query names', () => {
    expect(
      selected([frame('direction', numbers('Value', [90, 180])), frame('speed', numbers('Value', [3, 4]))])
    ).toEqual(expected);
  });

  it('matches legends', () => {
    const legend = (name: string, values: number[]) =>
      toDataFrame({ fields: [time, { ...numbers('Value', values), config: { displayNameFromDS: name } }] });
    expect(selected([legend('direction', [90, 180]), legend('speed', [3, 4])])).toEqual(expected);
  });

  it('reads both fields from a single frame', () => {
    expect(selected([frame('A', numbers('direction', [90, 180]), numbers('speed', [3, 4]))])).toEqual(expected);
  });

  it('falls back to speed first, then direction', () => {
    expect(selected([frame('A', numbers('a', [3, 4])), frame('B', numbers('b', [90, 180]))])).toEqual(expected);
  });

  it('requires two fields', () => {
    expect(() => selectWindFields([frame('A', numbers('speed', [3, 4]))])).toThrow();
  });
});

describe('getSpeedIntervals', () => {
  it('returns an interval when every speed is zero', () => {
    expect(getSpeedIntervals(0, 0, '')).toEqual([[0, 1]]);
  });

  it('accepts a decimal step', () => {
    expect(getSpeedIntervals(1, 0, '0.5')).toEqual([
      [0, 0.5],
      [0.5, 1],
    ]);
  });

  it.each(['0', '-2', 'abc'])('ignores the invalid step %s', (step) => {
    expect(getSpeedIntervals(16, 0, step)).toHaveLength(8);
  });
});

it('bins directions outside 0-360', () => {
  const slices: Array<[number, number]> = [
    [-45, 45],
    [45, 135],
    [135, 225],
    [225, 315],
  ];
  expect([-90, 450, 720].map((a) => getIntervalIndex(normalizeAngle(a), slices, 360))).toEqual([3, 1, 0]);
});
