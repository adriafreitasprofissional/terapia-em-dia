import 'server-only';
import {supabaseAdmin} from '@/lib/supabase-admin';
import {validBrand,type TherapyBrand} from './therapy-brand';

// The caller supplies a server-confirmed professional ID. No account changes.
export async function readBrand(professionalId:string):Promise<TherapyBrand|null>{
 const pro=await supabaseAdmin.from('therapy_professionals').select('id').eq('id',professionalId).eq('active',true).maybeSingle();
 if(pro.error||!pro.data)return null;
 const {data,error}=await supabaseAdmin.from('therapy_professional_brands').select('settings,logo,revision').eq('professional_id',professionalId).maybeSingle();
 if(error||!data)return null;
 const brand={...data.settings,logo:data.logo,revision:data.revision};
 if(!validBrand(brand))return null;
 // Pending host requests and internal IDs are never public presentation data.
 return {displayName:brand.displayName,slug:brand.slug,colors:brand.colors,logo:brand.logo,revision:brand.revision};
}
export async function publicBrand(slug:string){
 if(!/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(slug))return null;
 const {data,error}=await supabaseAdmin.from('therapy_professional_brands').select('professional_id').eq('slug',slug).maybeSingle();
 return error||!data?null:readBrand(data.professional_id);
}
// Legacy access records contain an exact professional name. Require one active
// match, after validating the existing token; never infer identity from a substring.
export async function accessBrand(token:string){
 if(!token||token.startsWith('preview-'))return null;
 const {data,error}=await supabaseAdmin.from('therapy_client_access').select('professional,expires_at').eq('access_token',token).eq('active',true).maybeSingle();
 if(error||!data||(data.expires_at&&Date.parse(data.expires_at)<=Date.now()))return null;
 const pro=await supabaseAdmin.from('therapy_professionals').select('id').eq('name',data.professional).eq('active',true).maybeSingle();
 return pro.error||!pro.data?null:readBrand(pro.data.id);
}
