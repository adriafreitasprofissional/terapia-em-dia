/* eslint-disable @next/next/no-img-element -- Server-normalized embedded brand logo, 512px maximum. */
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {publicBrand} from '@/lib/therapy-brand-store';
import {BrandInstall} from '@/components/therapy-identity';
export default async function BrandPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const brand=await publicBrand(slug);if(!brand)notFound();return <main className="brand-entrance"><div className="brand-entrance-content">{brand.logo&&<img className="brand-entrance-logo" src={brand.logo} alt={brand.displayName} width={200} height={150}/>}<h1>Terapia<br/>em <em>Dia.</em></h1><p className="brand-tagline">Mais presença para cuidar.<br/>Mais leveza para viver sua prática.</p><nav aria-label="Acessos"><Link href={'/p/'+slug+'/terapeuta'}>Entrar no meu espaço <span aria-hidden>↗</span></Link><Link href={'/p/'+slug+'/paciente'}>Sou paciente <span aria-hidden>↗</span></Link></nav><p>Seu espaço para acolher histórias, organizar encontros e acompanhar cada jornada com atenção.</p><p className="brand-professional-name">{brand.displayName}</p><BrandInstall/></div></main>;}
