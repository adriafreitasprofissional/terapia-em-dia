export type EvolutionSession = {
  id: string; session_title: string | null; scheduled_at: string | null; status: string;
  evolution_summary: string | null; client_report: string | null; client_activity: string | null;
  updated_at: string | null;
};
const period = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" });
const date = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "long", timeStyle: "short" });
export function evolutionDate(value: string | null) {
  const parsed = value ? new Date(value) : null;
  return parsed && Number.isFinite(parsed.getTime()) ? date.format(parsed) : "Sem data";
}
export function evolutionGroups(items: EvolutionSession[]) {
  const groups = new Map<string, Map<string, EvolutionSession[]>>();
  for (const item of items) {
    const parsed = item.scheduled_at ? new Date(item.scheduled_at) : null;
    const valid = parsed && Number.isFinite(parsed.getTime());
    const parts = valid ? period.formatToParts(parsed) : [];
    const year = parts.find(p => p.type === "year")?.value || "Sem data";
    const month = parts.find(p => p.type === "month")?.value || "";
    if (!groups.has(year)) groups.set(year, new Map());
    const months = groups.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(item);
  }
  return [...groups].sort(([a], [b]) => a === "Sem data" ? 1 : b === "Sem data" ? -1 : b.localeCompare(a)).map(([year, months]) => ({
    year, count: [...months.values()].reduce((n, rows) => n + rows.length, 0),
    months: [...months].sort(([a], [b]) => b.localeCompare(a)).map(([month, rows]) => ({
      month, label: month ? new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2000, Number(month) - 1, 15))) : "Sem data",
      items: rows,
    })),
  }));
}
