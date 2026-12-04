"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "../components/adminFetch";
import type { EvolutionSession } from "@/lib/therapy-evolution";
import EvolutionHistory from "../components/EvolutionHistory";
import DiaryHistory from "../components/DiaryHistory";
import { printEvolutionReport } from "@/lib/therapy-evolution-print";

type Patient = { id: string; nome: string };
type History = { items: EvolutionSession[]; total: number; nextOffset: number | null; client: { id: string; name: string } };
const box = "rounded-2xl border border-[#D7C18C]/30 bg-[#1B271A] p-5";
const button = "rounded-xl border border-[#D7C18C]/50 px-4 py-3 text-sm font-bold text-[#F5F0E6] focus-visible:outline focus-visible:outline-2";
async function read<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await adminFetch(url, { signal });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Não foi possível carregar os registros.");
  return body;
}
function PatientHistory({ id }: { id: string }) {
  const [history, setHistory] = useState<History | null>(null);
  const [offset, setOffset] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [printing, setPrinting] = useState(false);
  const [printError, setPrintError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setBusy(true); setError("");
    read<History>(`/api/terapia/admin/evolucao?client_id=${encodeURIComponent(id)}&offset=${offset}`, controller.signal)
      .then(data => {
        if (!active) return;
        setHistory(old => {
          const rows = offset && old ? [...old.items, ...data.items] : data.items;
          return { ...data, items: [...new Map(rows.map(item => [item.id, item])).values()] };
        });
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Não foi possível carregar os registros."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; controller.abort(); };
  }, [id, offset, attempt]);
  return <section aria-label="Histórico da paciente" className="mt-6 space-y-4">
    {error && <div role="alert" className={box}><p>{error}</p><button type="button" className={button + " mt-3"} onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></div>}
    {busy && <p role="status">Carregando registros...</p>}
    {history && <>
      <h2 className="text-xl font-bold">{history.client.name}</h2>
      <p className="text-sm text-[#D4DCCE]">{history.items.length} de {history.total} sessões carregadas. Abra o ano e o mês para consultar. As contagens dos períodos correspondem aos registros carregados.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy || printing} className={button + " disabled:opacity-50"} onClick={() => { setBusy(true); setOffset(0); setAttempt(n => n + 1); setPrintError(""); }}>Atualizar registros</button>
        <button type="button" disabled={busy || printing || !!error || !history.items.length} className={button + " disabled:opacity-50"} onClick={async () => {
          setPrinting(true); setPrintError("");
          try { await printEvolutionReport(history.client.name, history.items, history.total); }
          catch (e) { setPrintError(e instanceof Error ? e.message : "Não foi possível preparar a impressão."); }
          finally { setPrinting(false); }
        }}>{printing ? "Preparando impressão..." : "Imprimir / Salvar em PDF"}</button>
      </div>
      <p className="text-sm text-[#D4DCCE]">O relatório inclui somente as sessões carregadas. Na janela de impressão, escolha Salvar em PDF para guardar o arquivo.</p>
      {printError && <p role="alert" className={box}>{printError}</p>}
      {!history.items.length && <p className={box}>Nenhuma sessão registrada para esta paciente.</p>}
      <EvolutionHistory items={history.items} />
      {history.nextOffset !== null && <button type="button" disabled={busy || !!error} className={button + " disabled:opacity-50"} onClick={() => setOffset(history.nextOffset!)}>Carregar mais sessões</button>}
    </>}
  </section>;
}
export default function EvolutionPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    setBusy(true); setError("");
    (async () => {
      const { admin } = await read<{ admin: { role?: string; central_access?: boolean; preview_mode?: boolean } }>("/api/terapia/admin/me", controller.signal);
      if (admin.role !== "admin" || !admin.central_access || admin.preview_mode) throw new Error("Esta consulta está disponível somente na administração central.");
      const data = await read<{ clientes: Patient[] }>("/api/terapia/admin/dashboard", controller.signal);
      if (active) setPatients(data.clientes);
    })().catch(e => { if (active) setError(e instanceof Error ? e.message : "Não foi possível carregar as pacientes."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; controller.abort(); };
  }, [attempt]);
  return <div className="mx-auto max-w-5xl text-[#F5F0E6]">
    <Link href="/terapia/admin" className="inline-block pb-5 font-bold text-[#D7C18C]">← Voltar ao painel</Link>
    <h1 className="text-3xl font-bold">Evolução das sessões</h1>
    <p className="mt-3 text-sm leading-7 text-[#D4DCCE]">Consulte os registros salvos em cada atendimento. Para atualizar um texto, abra a própria sessão.</p>
    {busy && <p role="status" className="mt-5">Carregando pacientes...</p>}
    {error && <div role="alert" className={box + " mt-5"}><p>{error}</p><button type="button" className={button + " mt-3"} onClick={() => setAttempt(n => n + 1)}>Tentar novamente</button></div>}
    {!busy && !error && <div className={box + " mt-6"}>
      <label htmlFor="evolution-patient" className="block font-semibold">Paciente com acesso ativo</label>
      <select id="evolution-patient" value={selected} onChange={e => setSelected(e.target.value)} className="mt-3 w-full rounded-xl border border-[#D7C18C]/50 bg-[#222F20] p-3 text-[#F5F0E6]">
        <option value="">Selecione uma paciente</option>
        {patients.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
      </select>
      {!patients.length && <p className="mt-3">Nenhuma paciente com acesso ativo encontrada.</p>}
    </div>}
    {selected && !error && <><PatientHistory key={selected} id={selected} /><DiaryHistory key={selected + "-diary"} clientId={selected} /></>}
  </div>;
}
