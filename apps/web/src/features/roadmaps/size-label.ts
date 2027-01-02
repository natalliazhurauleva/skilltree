const count = (value: number, unit: string) => `${String(value)} ${unit}${value === 1 ? '' : 's'}`;

/** For example "17 skills · 240 hours". */
export function sizeLabel({
  skillCount,
  estimatedHours,
}: {
  skillCount: number;
  estimatedHours: number;
}): string {
  if (skillCount === 0) return 'No skills yet';
  return `${count(skillCount, 'skill')} · ${count(estimatedHours, 'hour')}`;
}
