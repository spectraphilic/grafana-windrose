import { DataFrame, Field, FieldType, getFieldDisplayName } from '@grafana/data';

export const selectWindFields = (series: DataFrame[]): { speed: Field; direction: Field } => {
  const all = series.flatMap((frame) => frame.fields.map((field) => ({ frame, field })));
  const numeric = all.filter(({ field }) => field.type === FieldType.number);
  const candidates = numeric.length >= 2 ? numeric : all.filter(({ field }) => field.type !== FieldType.time);

  const findNamed = (name: string) => {
    const matches = (value?: string) => value?.toLowerCase() === name;
    return (
      candidates.find(
        ({ frame, field }) => matches(field.name) || matches(getFieldDisplayName(field, frame, series))
      ) ?? candidates.find(({ frame }) => matches(frame.name) || matches(frame.refId))
    );
  };

  let speed = findNamed('speed');
  let direction = findNamed('direction');
  speed ??= candidates.find((candidate) => candidate !== direction);
  direction ??= candidates.find((candidate) => candidate !== speed);

  if (!speed || !direction) {
    throw new Error('A speed field and a direction field are required');
  }

  return { speed: speed.field, direction: direction.field };
};

// getIntervals(0, 100, 30) => [[0, 30], [30, 60], [60, 90], [90, 120]]
export const getIntervals = (start: number, end: number, step: number): Array<[number, number]> => {
  const n = Math.ceil((end - start) / step);
  return Array.from({ length: n }, (_, i) => [start + i * step, start + (i + 1) * step]);
};

export const getSpeedIntervals = (speedMax: number, start: number, step: string): Array<[number, number]> => {
  const from = start || 0;
  const requested = parseFloat(step);
  const size = requested > 0 ? requested : Math.ceil(speedMax / 8) || 1;
  return getIntervals(from, Math.max(speedMax, from + size), size);
};

export const normalizeAngle = (angle: number) => ((angle % 360) + 360) % 360;

export const getIntervalIndex = (value: number, intervals: Array<[number, number]>, max = 0): number | null => {
  // Empty intervals
  if (!intervals.length) {
    return null;
  }

  // Below lower limit
  if (value < intervals[0][0]) {
    return null;
  }

  // For circular intervals, the 1st interval starts at a negative value
  const len = intervals.length;
  const lastInterval = intervals[len - 1];
  if (value >= lastInterval[1]) {
    value -= max;
  }

  // Within range
  for (let i = 0; i < len; i++) {
    const [low, high] = intervals[i];
    if (value >= low && value < high) {
      return i;
    }
  }

  // Last interval is right-closed (except in circular intervals)
  if (value === lastInterval[1]) {
    return len - 1;
  }

  // Above upper limit
  console.warn(`getIntervalIndex ${value} too big`);
  return null;
};
