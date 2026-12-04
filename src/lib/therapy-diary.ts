export type DiaryNote = {
  id: string; note_date: string | null; theme: string | null; content: string;
  created_at: string | null; updated_at: string | null;
};
function validDate(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function diaryDate(value: string | null) {
  return validDate(value)
    ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value + "T12:00:00Z"))
    : "Sem data";
}
export function diaryGroups(items: DiaryNote[]) {
  const years = new Map<string, Map<string, DiaryNote[]>>();
  for (const item of items) {
    const valid = validDate(item.note_date);
    const year = valid ? item.note_date!.slice(0, 4) : "Sem data";
    const month = valid ? item.note_date!.slice(5, 7) : "";
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(item);
  }
  return [...years].sort(([a], [b]) => a === "Sem data" ? 1 : b === "Sem data" ? -1 : b.localeCompare(a)).map(([year, months]) => ({
    year, count: [...months.values()].reduce((count, rows) => count + rows.length, 0),
    months: [...months].sort(([a], [b]) => b.localeCompare(a)).map(([month, notes]) => ({
      month, notes,
      label: month ? new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(new Date("2000-" + month + "-15T12:00:00Z")) : "Sem data",
    })),
  }));
}
