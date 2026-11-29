import {publicBrand} from '@/lib/therapy-brand-store';
import {brandManifest} from '@/lib/therapy-brand';
export async function GET(_:Request,{params}:{params:Promise<{slug:string}>}){const brand=await publicBrand((await params).slug);return brand?Response.json(brandManifest(brand),{headers:{'Content-Type':'application/manifest+json','Cache-Control':'no-store'}}):new Response(null,{status:404});}
