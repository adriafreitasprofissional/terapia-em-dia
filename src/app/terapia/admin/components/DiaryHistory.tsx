"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "./adminFetch";
import { diaryDate, diaryGroups, type DiaryNote } from "@/lib/therapy-diary";
import { evolutionDate } from "@/lib/therapy-evolution";

type History = { items: DiaryNote[]; total: number; nextOffset: number | null };
const box = "rounded-2xl border border-[#D7C18C]/30 bg-[#1B271A] p-5";
const button = "rounded-xl border border-[#D7C18C]/50 px-4 py-3 text-sm font-bold text-[#F5F0E6] disabled:opacity-50";
export function DiaryEntries({ items }: { items: DiaryNote[] }) {
  return <div className="space-y-4">{diaryGroups(items).map(year => <details key={year.year} className={box}>
    <summary className="cursor-pointer break-words font-bold">{year.year} · {year.count} anotações · Mostrar / recolher</summary>
    <div className="mt-4 space-y-4">{year.months.map(month => <details key={month.month} className="rounded-xl border border-[#D7C18C]/25 p-4">
      <summary className="cursor-pointer font-semibold capitalize">{month.label} · {month.notes.length} anotações · Mostrar / recolher</summary>
      <div className="mt-4 space-y-4">{month.notes.map(note => <details key={note.id} className="rounded-xl border border-[#D7C18C]/25 p-4">
        <summary className="cursor-pointer break-words font-semibold">{diaryDate(note.note_date)} · {note.theme || "Anotação"} · Mostrar / recolher</summary>
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7">{note.content || "Anotação sem texto."}</p>
        {note.updated_at && <p className="mt-3 text-xs text-[#D4DCCE]">Atualizado em {evolutionDate(note.updated_at)}</p>}
      </details>)}</div>
    </details>)}</div>
  </details>)}</div>;
}
export default function DiaryHistory({ clientId }: { clientId: string }) {
  const [hasOpened, setHasOpened] = useState(false);
  const [history, setHistory] = useState<History | null>(null);
  const [offset, setOffset] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!hasOpened) return;
    const controller = new AbortController(); let active = true;
    setBusy(true); setError("");
    (async () => {
      const response = await adminFetch(`/api/terapia/admin/diario?client_id=${encodeURIComponent(clientId)}&offset=${offset}`, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar o diário.");
      if (active) setHistory(old => {
        const rows: DiaryNote[] = offset && old ? [...old.items, ...data.items] : data.items;
        return { ...data, items: [...new Map(rows.map(note => [note.id, note])).values()] };
      });
    })().catch(e => { if (active) setError(e instanceof Error ? e.message : "Não foi possível carregar o diário."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; controller.abort(); };
  }, [clientId, hasOpened, offset, attempt]);
  return <details className={box + " mt-8 text-[#F5F0E6]"} onToggle={event => { if (event.currentTarget.open) setHasOpened(true); }}>
    <summary className="cursor-pointer font-bold">Diário da paciente{history ? ` · ${history.total} anotações` : ""} · Mostrar / recolher</summary>
    <div className="mt-4 space-y-4">
      <p className="text-sm text-[#D4DCCE]">Anotações já salvas pela paciente no diário. A consulta não altera o texto original.</p>
      {busy && <p role="status">Carregando diário...</p>}
      {error && <div role="alert"><p>{error}</p><button type="button" disabled={busy} className={button + " mt-3"} onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></div>}
      {history && <>
        <p className="text-sm text-[#D4DCCE]">{history.items.length} de {history.total} anotações carregadas. As contagens dos períodos correspondem aos registros carregados.</p>
        <button type="button" disabled={busy} className={button} onClick={() => { setBusy(true); setOffset(0); setAttempt(n => n + 1); }}>Atualizar diário</button>
        {!history.items.length && <p>Nenhuma anotação salva no diário desta paciente.</p>}
        <DiaryEntries items={history.items} />
        {history.nextOffset !== null && <button type="button" disabled={busy || !!error} className={button} onClick={() => setOffset(history.nextOffset!)}>Carregar mais anotações</button>}
      </>}
    </div>
  </details>;
}
