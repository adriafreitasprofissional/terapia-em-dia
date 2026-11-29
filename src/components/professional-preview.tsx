"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {therapyAccessToken} from '@/lib/therapy-session';
import {therapyLoginPath} from '@/lib/therapy-navigation';
import {professionalPreviewPath,verifyProfessionalPreview,professionalPreviewList} from '@/lib/therapy-professional-preview';
export default function ProfessionalPreview({professionalId}:{professionalId:string}){
 const router=useRouter();const [error,setError]=useState('');
 useEffect(()=>{let active=true;
  (async()=>{
   const destination=professionalPreviewPath(professionalId),token=await therapyAccessToken();
   if(!active)return;
   if(!token){router.replace(therapyLoginPath(destination));return;}
   const result=await verifyProfessionalPreview(token,professionalId);
   if(!active)return;
   if(result.loginRequired){router.replace(therapyLoginPath(destination));return;}
   localStorage.setItem('terapia_auth_access_token',token);
   localStorage.setItem('terapia_preview_professional_id',professionalId);
   router.replace('/terapia/admin');
  })().catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível abrir a visualização.');});
  return()=>{active=false};
 },[professionalId,router]);
 return <section className="professional-preview-page"><Link href={professionalPreviewList}>← Voltar aos terapeutas</Link><h1>Visualizar aplicativo</h1>{error?<><p role="alert">{error}</p><Link href={therapyLoginPath('/admin/terapia/ver-como/'+professionalId)}>Entrar com a conta administrativa</Link></>:<p role="status">Confirmando seu acesso administrativo e abrindo a visualização…</p>}</section>;
}
