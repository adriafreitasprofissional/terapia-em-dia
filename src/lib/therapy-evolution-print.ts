import { evolutionDate, type EvolutionSession } from "@/lib/therapy-evolution";

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escape(value: string) {
  return value.replace(/[&<>"']/g, character => entities[character]);
}
export function evolutionReportHtml(patient: string, items: readonly EvolutionSession[], total: number, emittedAt = new Date()) {
  if (!items.length || !Number.isSafeInteger(total) || total < items.length) {
    throw new Error("Atualize os registros antes de preparar o relatório.");
  }
  const sections = items.map(item => {
    const fields = [
      ["Evolução registrada", item.evolution_summary],
      ["Relatório da sessão", item.client_report],
      ["Orientação e exercício", item.client_activity],
    ] as const;
    return `<section class="session"><h2>${escape(item.session_title || "Sessão")}</h2>
      <p class="date">${escape(evolutionDate(item.scheduled_at))} · ${escape(item.status)}</p>
      ${fields.map(([title, value]) => `<h3>${title}</h3><p class="saved">${escape(value || "Sem registro neste campo.")}</p>`).join("")}
      ${item.updated_at ? `<p class="updated">Registro atualizado em ${escape(evolutionDate(item.updated_at))}.</p>` : ""}
    </section>`;
  }).join("");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
    <meta name="referrer" content="no-referrer">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <title>Acompanhamento - ${escape(patient)}</title><style>
    @page { size: A4; margin: 18mm 17mm; @bottom-right { content: counter(page); font: 9pt Arial; color: #53654c; } }
    * { box-sizing: border-box; } html { color-scheme: light; }
    body { margin: 0; color: #253322; font: 11pt/1.6 Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    header { padding: 24px; background: #243821; color: #f7f2e9; border-bottom: 4px solid #b6a16d; }
    .brand { margin: 0 0 8px; font-size: 9pt; letter-spacing: 2px; text-transform: uppercase; }
    h1 { font: bold 26pt/1.2 Georgia, serif; margin: 0 0 14px; }
    .patient { margin: 0; font-size: 14pt; font-weight: bold; overflow-wrap: anywhere; }
    .scope { margin: 18px 0; padding: 12px 16px; border-left: 3px solid #829474; background: #f0f3ed; }
    .scope p { margin: 3px 0; } .partial { font-weight: bold; }
    .session { border-top: 1px solid #c4ccb9; padding-top: 14px; margin-top: 22px; }
    h2 { font: bold 17pt/1.3 Georgia, serif; margin: 0 0 4px; overflow-wrap: anywhere; }
    h3 { font-size: 10pt; color: #49603e; margin: 16px 0 5px; }
    h2, h3 { break-after: avoid-page; } .date, .updated { color: #52634c; font-size: 9pt; margin: 4px 0; }
    .saved { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; orphans: 3; widows: 3; }
    footer { border-top: 1px solid #c4ccb9; margin-top: 26px; padding-top: 10px; font-size: 9pt; color: #52634c; }
    @media screen { body { max-width: 820px; margin: 24px auto; padding: 0 24px 32px; } }
    </style></head><body><header><p class="brand">Terapia em Dia</p><h1>Relatório de acompanhamento</h1><p class="patient">${escape(patient)}</p></header>
    <div class="scope"><p><strong>${items.length} sessões incluídas de ${total} disponíveis na consulta.</strong></p>
    <p>Registros salvos das sessões, conforme carregados na tela.</p>
    ${items.length < total ? '<p class="partial">Relatório parcial: carregue as demais sessões para incluir todo o histórico.</p>' : ""}
    </div>${sections}<footer>Terapia em Dia · Emitido em ${escape(evolutionDate(emittedAt.toISOString()))}</footer></body></html>`;
}
export async function printEvolutionReport(patient: string, items: readonly EvolutionSession[], total: number) {
  const snapshot = items.map(item => ({ ...item }));
  const html = evolutionReportHtml(patient, snapshot, total);
  const popup = window.open("about:blank", "_blank", "width=900,height=800");
  if (!popup) throw new Error("Permita a abertura da janela de impressão e tente novamente.");
  try {
    popup.opener = null;
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    await popup.document.fonts.ready;
    if (!popup.closed) { popup.focus(); popup.print(); }
  } catch {
    if (!popup.closed) popup.close();
    throw new Error("Não foi possível preparar a impressão. Tente novamente.");
  }
}
