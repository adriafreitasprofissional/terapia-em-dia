"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminFetch } from "../components/adminFetch";
import {ClipboardCheck,ArrowRight} from 'lucide-react';

type ClienteAnamnese={id:string;nome:string;nome_completo:string;anamnese:{status:string;submitted_at:string|null}|null};
const recebida=(cliente:ClienteAnamnese)=>['enviada','revisada'].includes(cliente.anamnese?.status||'');
function gruposRespostas(clientes:ClienteAnamnese[]){
  const groups=new Map<string,Map<string,ClienteAnamnese[]>>();
  for(const cliente of clientes.filter(recebida)){
    const date=cliente.anamnese?.submitted_at?new Date(cliente.anamnese.submitted_at):null;
    const valid=date&&Number.isFinite(date.getTime());
    const parts=valid?new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit'}).formatToParts(date):[];
    const year=parts.find(p=>p.type==='year')?.value||'Sem data';
    const month=parts.find(p=>p.type==='month')?.value||'Sem data';
    if(!groups.has(year))groups.set(year,new Map());
    const months=groups.get(year)!;
    if(!months.has(month))months.set(month,[]);
    months.get(month)!.push(cliente);
  }
  return [...groups].sort(([a],[b])=>a==='Sem data'?1:b==='Sem data'?-1:b.localeCompare(a)).map(([year,months])=>({year,count:[...months.values()].reduce((sum,list)=>sum+list.length,0),months:[...months].sort(([a],[b])=>b.localeCompare(a)).map(([month,items])=>({label:month==='Sem data'?'Sem data':new Intl.DateTimeFormat('pt-BR',{month:'long',timeZone:'America/Sao_Paulo'}).format(new Date(`${year}-${month}-01T12:00:00-03:00`)),items}))}));
}

export default function AnamnesesPage() {
  const [clientes, setClientes] = useState<ClienteAnamnese[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    adminFetch("/api/terapia/admin/anamneses")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "Erro ao carregar anamneses.");
        setClientes(data.clientes || []);
      })
      .catch((error) =>
        setErro(error instanceof Error ? error.message : "Erro ao carregar anamneses.")
      );
  }, []);

  if (erro) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        {erro}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8AA27A]">
        Terapia em Dia
      </p>

      <h1 className="mt-2 text-3xl font-extrabold text-[#5E7357]">
        Anamneses
      </h1>

      <p className="mt-2 text-sm text-[#6C8465]">
        Veja quem já enviou e quem ainda precisa preencher.
      </p>

      <section className="mt-7 rounded-2xl border border-[#DCCFB8] bg-[#F7F1E4] p-5 sm:p-6" aria-labelledby="respostas-anamneses">
        <div className="flex items-start gap-3">
          <ClipboardCheck size={23} strokeWidth={1.5} className="mt-1 shrink-0" aria-hidden="true"/>
          <div>
            <h2 id="respostas-anamneses" className="text-xl text-[#5E7357]">Respostas das anamneses</h2>
            <p className="mt-2 text-sm text-[#6C8465]">Aqui ficam as anamneses enviadas pelas suas pacientes, prontas para você consultar.</p>
          </div>
        </div>
        {!clientes ? <p role="status" className="mt-4 text-sm">Conferindo respostas recebidas…</p> : clientes.some(recebida) ? (
          <details className="mt-5">
            <summary className="cursor-pointer py-2 text-sm font-medium">Ver respostas recebidas · {clientes.filter(recebida).length}</summary>
            {gruposRespostas(clientes).map(group=><details key={group.year} className="mt-3 rounded-xl border border-[#DCCFB8] p-3"><summary className="cursor-pointer py-2 text-sm">{group.year} · {group.count} resposta(s)</summary>{group.months.map(month=><details key={month.label} className="mt-2 px-2"><summary className="cursor-pointer py-2 text-sm capitalize">{month.label} · {month.items.length} resposta(s)</summary><ul className="mt-3 grid gap-3">
              {month.items.map(cliente=><li key={cliente.id} className="flex flex-col gap-3 rounded-xl border border-[#DCCFB8] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-medium">{cliente.nome}</p><p className="mt-1 text-xs text-[#7A8D73]">{cliente.nome_completo}</p>{cliente.anamnese?.submitted_at&&<p className="mt-2 text-xs text-[#6C8465]">Recebida em {new Date(cliente.anamnese.submitted_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}</p>}</div>
                <Link href={`/terapia/admin/anamneses/${encodeURIComponent(cliente.id)}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#5E7357] px-4 py-2 text-sm font-medium text-[#F8F4EC]">Abrir respostas <ArrowRight size={15} aria-hidden="true"/></Link>
              </li>)}
            </ul></details>)}</details>)}
          </details>
        ) : <p className="mt-5 text-sm text-[#6C8465]">Nenhuma resposta recebida ainda. Assim que uma paciente enviar a anamnese pelo portal, ela aparecerá neste card.</p>}
      </section>

      <div className="mt-7 grid gap-4">
        {clientes&&<h2 className="text-xl text-[#5E7357]">Acompanhamento das pacientes</h2>}
        {!clientes && <p className="text-[#6C8465]">Carregando...</p>}

        {clientes?.map((cliente) => {
          const recebida =
            cliente.anamnese?.status === "enviada" ||
            cliente.anamnese?.status === "revisada";

          return (
            <div
              key={cliente.id}
              className="flex flex-col gap-4 rounded-3xl border border-[#DCCFB8] bg-[#F7F1E4] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-lg font-extrabold text-[#5E7357]">
                  {cliente.nome}
                </p>

                <p className="mt-1 text-xs text-[#7A8D73]">
                  {cliente.nome_completo}
                </p>

                {recebida && cliente.anamnese?.submitted_at && (
                  <p className="mt-2 text-xs text-[#6C8465]">
                    Recebida em{" "}
                    {new Date(cliente.anamnese.submitted_at).toLocaleString("pt-BR")}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-2 text-xs font-bold ${
                  recebida
                    ? "bg-[#DCE8D6] text-[#4F6548]"
                    : "bg-[#EFE5D3] text-[#806A55]"
                }`}>
                  {recebida ? "✓ Recebida" : "Pendente"}
                </span>

                {recebida && (
                  <Link
                    href={`/terapia/admin/anamneses/${cliente.id}`}
                    className="rounded-xl bg-[#5E7357] px-4 py-2 text-sm font-bold text-[#F8F4EC]"
                  >
                    Abrir anamnese
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
