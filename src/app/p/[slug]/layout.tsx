import type {Metadata,Viewport} from 'next';
import {notFound} from 'next/navigation';
import {publicBrand} from '@/lib/therapy-brand-store';
import TherapyIdentity from '@/components/therapy-identity';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const brand=await publicBrand(slug);if(!brand)return {title:'Terapia em Dia'};return {title:{absolute:'Terapia em Dia · '+brand.displayName},applicationName:'Terapia em Dia',description:'Seu espaço de cuidado com '+brand.displayName,manifest:'/p/'+slug+'/manifest.webmanifest',appleWebApp:{capable:true,title:'Terapia em Dia',statusBarStyle:'default'},icons:{icon:'/p/'+slug+'/icon/192',apple:'/p/'+slug+'/icon/192'}};}
export async function generateViewport({params}:Props):Promise<Viewport>{const brand=await publicBrand((await params).slug);return {themeColor:brand?.colors.accent??'#C96F50'};}
export default async function BrandLayout({params,children}:Props&{children:React.ReactNode}){const brand=await publicBrand((await params).slug);if(!brand)notFound();return <TherapyIdentity brand={brand}>{children}</TherapyIdentity>;}
