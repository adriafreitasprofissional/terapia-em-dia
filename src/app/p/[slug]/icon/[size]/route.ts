import {publicBrand} from '@/lib/therapy-brand-store';
// These PNGs are rendered from the approved logo at release time. Serving them
// directly avoids native image libraries in the production request path.
export async function GET(request:Request,{params}:{params:Promise<{slug:string;size:string}>}){
 const {slug,size}=await params;
 if(!['192','512'].includes(size))return new Response(null,{status:404});
 const brand=await publicBrand(slug);
 if(!brand?.logo||slug!=='lilian-terapeuta-integrativa')return new Response(null,{status:404});
 return Response.redirect(new URL('/imagens/lilian-marca-v1-'+size+'.png',request.url),307);
}
