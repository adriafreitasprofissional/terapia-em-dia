"use client";
import {createContext,useContext,useEffect,useState,type CSSProperties,type ReactNode} from 'react';
import {brandVariables,type TherapyBrand} from '@/lib/therapy-brand';
import './lilian-delicate.css';

const BrandContext=createContext<TherapyBrand|null>(null);
export const useTherapyBrand=()=>useContext(BrandContext);
export default function TherapyIdentity({brand,children}:{brand:TherapyBrand|null;children:ReactNode}){
 useEffect(()=>{
  if(!brand)return;
  const root='/p/'+brand.slug;
  const previousTitle=document.title;
  const changed:{node:Element;value:string|null;attr:string}[]=[];
  const created:Element[]=[];
  const set=(selector:string,tag:string,attrs:Record<string,string>,attr:string,value:string)=>{
   const found=Array.from(document.head.querySelectorAll(selector));
   const nodes=found.length?found:[document.createElement(tag)];
   for(const node of nodes){
    if(!node.parentNode){Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));document.head.append(node);created.push(node);}
    else changed.push({node,value:node.getAttribute(attr),attr});
    node.setAttribute(attr,value);
   }
  };
  document.title='Terapia em Dia · '+brand.displayName;
  set('link[rel="manifest"]','link',{rel:'manifest'},'href',root+'/manifest.webmanifest');
  set('link[rel="icon"]','link',{rel:'icon'},'href',root+'/icon/192');
  set('link[rel="apple-touch-icon"]','link',{rel:'apple-touch-icon'},'href',root+'/icon/192');
  set('meta[name="apple-mobile-web-app-title"]','meta',{name:'apple-mobile-web-app-title'},'content','Terapia em Dia');
  set('meta[name="theme-color"]','meta',{name:'theme-color'},'content',brand.colors.accent);
  document.documentElement.dataset.therapyBrand=brand.slug;
  window.dispatchEvent(new Event('therapy-brand-change'));
  return()=>{created.forEach(n=>n.remove());changed.forEach(({node,value,attr})=>value===null?node.removeAttribute(attr):node.setAttribute(attr,value));document.title=previousTitle;delete document.documentElement.dataset.therapyBrand;window.dispatchEvent(new Event('therapy-brand-change'));};
 },[brand]);
 if(!brand)return <>{children}</>;
 return <BrandContext.Provider value={brand}><div className="therapy-personal-brand" data-brand={brand.slug} style={brandVariables(brand) as CSSProperties}>{children}</div></BrandContext.Provider>;
}

type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function BrandInstall(){
 const [prompt,setPrompt]=useState<InstallEvent|null>(null),[help,setHelp]=useState(false),[installed,setInstalled]=useState(false);
 useEffect(()=>{const media=window.matchMedia('(display-mode: standalone)');const check=()=>setInstalled(media.matches||navigator.standalone===true);const timer=window.setTimeout(check,0);const listen=(e:Event)=>{e.preventDefault();setPrompt(e as InstallEvent)};const done=()=>setInstalled(true);media.addEventListener('change',check);window.addEventListener('beforeinstallprompt',listen);window.addEventListener('appinstalled',done);return()=>{window.clearTimeout(timer);media.removeEventListener('change',check);window.removeEventListener('beforeinstallprompt',listen);window.removeEventListener('appinstalled',done)}},[]);
 if(installed)return null;
 return <section className="brand-install"><button type="button" onClick={async()=>{if(prompt){await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted')setInstalled(true);setPrompt(null);}else setHelp(v=>!v)}}>Instalar Terapia em Dia</button>{help&&<p role="status">No Android ou computador, abra o menu do navegador e escolha Instalar aplicativo. No iPhone, use Compartilhar → Adicionar à Tela de Início.</p>}</section>;
}
