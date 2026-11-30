import Link from 'next/link';
import {Users,CalendarDays,CalendarCheck,ClipboardCheck,ClipboardList,Clock3,Plus,ArrowRight} from 'lucide-react';

type Dashboard={resumo:{clientes_ativas:number;sessoes_hoje:number;anamneses_recebidas:number;anamneses_pendentes:number};proximos_atendimentos:{id:string;client_name:string;service_type:string;scheduled_at:string}[];clientes:{id:string;nome:string;anamnese?:{status:string}|null}[]};
export default function LilianOverview({data}:{data:Dashboard}){
 const cards=[
  {label:'Pacientes ativas',value:data.resumo.clientes_ativas,note:'Cuidado em continuidade',Icon:Users},
  {label:'Sessões hoje',value:data.resumo.sessoes_hoje,note:'Sua agenda de hoje',Icon:CalendarDays},
  {label:'Anamneses recebidas',value:data.resumo.anamneses_recebidas,note:'Tudo em dia por aqui',Icon:ClipboardCheck},
  {label:'Anamneses pendentes',value:data.resumo.anamneses_pendentes,note:'Aguardando preenchimento',Icon:Clock3},
 ];
 return <div className="lilian-overview">
  <header className="lilian-heading"><p className="lilian-eyebrow">TERAPIA EM DIA</p><h1>Visão Geral</h1><p>Pacientes, agenda, sessões e acompanhamento em um só lugar.</p><div className="lilian-actions"><Link href="/terapia/admin/clientes"><Plus size={17} aria-hidden="true"/>Cadastrar paciente</Link><Link className="lilian-primary" href="/terapia/admin/disponibilidade"><CalendarCheck size={17} aria-hidden="true"/>Liberar agenda</Link></div></header>
  <div className="lilian-stats">{cards.map(({label,value,note,Icon})=><article key={label}><div className="lilian-stat-label"><h2>{label}</h2><span><Icon size={17} strokeWidth={1.5} aria-hidden="true"/></span></div><p className="lilian-stat-value">{value}</p><p>{note}</p></article>)}</div>
  <div className="lilian-panels"><section><div className="lilian-panel-heading"><h2><CalendarDays size={18} strokeWidth={1.5} aria-hidden="true"/>Próximos atendimentos</h2><Link href="/terapia/admin/agenda">Ver agenda <ArrowRight size={16} aria-hidden="true"/></Link></div>{data.proximos_atendimentos.length?<details><summary>Mostrar atendimentos · {data.proximos_atendimentos.length}</summary><ul>{data.proximos_atendimentos.slice(0,5).map(item=><li key={item.id}><strong>{item.client_name}</strong><p>{item.service_type} · {new Date(item.scheduled_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}</p></li>)}</ul></details>:<div className="lilian-empty"><CalendarDays size={25} strokeWidth={1.3} aria-hidden="true"/><p>Nenhum atendimento agendado</p><span>Um respiro na sua agenda de hoje.</span></div>}</section>
  <section><div className="lilian-panel-heading"><h2><ClipboardList size={18} strokeWidth={1.5} aria-hidden="true"/>Anamneses</h2><Link href="/terapia/admin/anamneses">Ver todas <ArrowRight size={16} aria-hidden="true"/></Link></div><div className="lilian-anamnese-summary"><div><p>Aguardando preenchimento</p><span>{data.resumo.anamneses_pendentes} anamnese(s) pendente(s) de retorno</span></div><span className="lilian-status">Pendentes</span></div>{data.clientes.length>0&&<details><summary>Mostrar anamneses · {data.clientes.length}</summary><ul>{data.clientes.map(client=><li key={client.id}><strong>{client.nome}</strong><p>{['enviada','revisada'].includes(client.anamnese?.status||'')?'Anamnese recebida':'Aguardando envio'}</p></li>)}</ul></details>}{data.resumo.anamneses_recebidas===0&&<p className="lilian-no-anamnese"><ClipboardCheck size={17} strokeWidth={1.5} aria-hidden="true"/>Nenhuma nova anamnese recebida.</p>}</section></div>
  <footer className="lilian-footer">Li Stilus · Terapia em Dia <span>Cuidado em cada detalhe.</span></footer>
 </div>;
}
