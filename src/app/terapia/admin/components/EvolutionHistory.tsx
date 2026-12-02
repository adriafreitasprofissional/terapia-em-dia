import Link from "next/link";
import { evolutionDate, evolutionGroups, type EvolutionSession } from "@/lib/therapy-evolution";
const box = "rounded-2xl border border-[#D7C18C]/30 bg-[#1B271A] p-5";
const button = "rounded-xl border border-[#D7C18C]/50 px-4 py-3 text-sm font-bold text-[#F5F0E6] focus-visible:outline focus-visible:outline-2";
export default function EvolutionHistory({items}: {items: EvolutionSession[]}) {
return <div className="space-y-4">
      {evolutionGroups(items).map(year => <details key={year.year} className={box}>
        <summary className="cursor-pointer font-bold">{year.year} · {year.count} registros · Mostrar / recolher</summary>
        <div className="mt-4 space-y-4">{year.months.map(month => <details key={month.month} className="rounded-xl border border-[#D7C18C]/25 p-4">
          <summary className="cursor-pointer font-semibold capitalize">{month.label} · {month.items.length} registros · Mostrar / recolher</summary>
          <div className="mt-4 space-y-4">{month.items.map(item => <details key={item.id} className="rounded-xl border border-[#D7C18C]/25 p-4">
            <summary className="cursor-pointer font-semibold">{evolutionDate(item.scheduled_at)} · {item.session_title || "Sessão"} · Mostrar / recolher</summary>
            <div className="mt-4 space-y-4">
              <p className="text-sm text-[#D4DCCE]">Situação: {item.status}</p>
              {([["Evolução registrada", item.evolution_summary], ["Relatório da sessão", item.client_report], ["Orientação e exercício", item.client_activity]] as const).map(([title, value]) => <section key={title}>
                <h3 className="font-bold text-[#D7C18C]">{title}</h3>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{value || "Sem registro neste campo."}</p>
              </section>)}
              <Link className={button + " inline-block"} href={`/admin/agenda/${encodeURIComponent(item.id)}/atendimento`}>Abrir sessão para editar</Link>
            </div>
          </details>)}</div>
        </details>)}</div>
      </details>)}
</div>;
}
