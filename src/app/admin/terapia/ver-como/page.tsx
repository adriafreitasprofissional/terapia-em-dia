"use client";
import {useEffect,useState,type FormEvent} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {therapyAccessToken} from '@/lib/therapy-session';
import {therapyLoginPath} from '@/lib/therapy-navigation';
import {professionalPreviewPath,professionalPreviewList} from '@/lib/therapy-professional-preview';
type Professional={id:string;name:string;active:boolean};
export default function ProfessionalsPage(){
 const router=useRouter();
 const [rows,setRows]=useState<Professional[]>([]),[total,setTotal]=useState(0),[page,setPage]=useState(1),[query,setQuery]=useState(''),[search,setSearch]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{const abort=new AbortController();
  (async()=>{
   const token=await therapyAccessToken();
   if(abort.signal.aborted)return;
   if(!token){router.replace(therapyLoginPath(professionalPreviewList));return;}
   const response=await fetch('/api/terapia/admin/profissionais?'+new URLSearchParams({page:String(page),q:search}),{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:abort.signal});
   if(response.status===401){router.replace(therapyLoginPath(professionalPreviewList));return;}
   const data=await response.json();
   if(!response.ok)throw Error(data.error||'Não foi possível carregar os terapeutas.');
   if(!abort.signal.aborted){setRows(data.profissionais);setTotal(data.total);setLoading(false);}
  })().catch(e=>{if(!abort.signal.aborted){setError(e instanceof Error?e.message:'Não foi possível carregar a lista.');setLoading(false);}});
  return()=>abort.abort();
 },[router,page,search]);
 function filter(e:FormEvent){e.preventDefault();if(page===1&&search===query.trim())return;setLoading(true);setError('');setPage(1);setSearch(query.trim());}
 return <section className="professional-preview-page"><Link href="/admin/terapia">← Voltar às ferramentas</Link><p className="professional-preview-label">ADMINISTRAÇÃO · TERAPIA EM DIA</p><h1>Ver como clientes</h1><p>Escolha uma terapeuta para visualizar o aplicativo dela. A prévia é somente leitura.</p><form onSubmit={filter}><label htmlFor="professional-search">Buscar terapeuta</label><div className="professional-preview-search"><input id="professional-search" value={query} onChange={e=>setQuery(e.target.value)} maxLength={100} placeholder="Nome da terapeuta"/><button type="submit" disabled={loading}>Buscar</button></div></form>
 {loading?<p role="status">Carregando terapeutas…</p>:error?<><p role="alert">{error}</p><Link href={therapyLoginPath(professionalPreviewList)}>Entrar com a conta administrativa</Link></>:<><details key={page+':'+search}><summary>Mostrar / recolher terapeutas · {total} {total===1?'cadastro':'cadastros'}</summary>{rows.length===0?<p>Nenhuma terapeuta encontrada.</p>:<ul>{rows.map(p=><li key={p.id}><div><h2>{p.name}</h2><p>{p.active?'Cadastro ativo':'Cadastro inativo · visualização indisponível'}</p></div>{p.active&&<Link href={professionalPreviewPath(p.id)}>Ver aplicativo →</Link>}</li>)}</ul>}</details><p>{total>0?`Mostrando ${(page-1)*100+1}–${Math.min(page*100,total)} de ${total}`:'0 cadastros'}</p>{total>100&&<div className="professional-preview-search"><button disabled={page===1} onClick={()=>{setLoading(true);setPage(p=>p-1)}}>Anterior</button><span>Página {page}</span><button disabled={page*100>=total} onClick={()=>{setLoading(true);setPage(p=>p+1)}}>Próxima</button></div>}</>}
 </section>;
}
