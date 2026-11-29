import {NextRequest,NextResponse} from 'next/server';
import {getTherapyAdmin} from '../_auth';
import {supabaseAdmin} from '@/lib/supabase-admin';
export async function GET(request:NextRequest){
 const admin=await getTherapyAdmin(request),headers={'Cache-Control':'no-store'};
 if(!admin)return NextResponse.json({error:'Entre com sua conta administrativa.'},{status:401,headers});
 if(!admin.central_access||admin.preview_mode)return NextResponse.json({error:'Esta lista é exclusiva da administração central.'},{status:403,headers});
 const page=Math.max(1,Math.min(10000,Math.floor(Number(request.nextUrl.searchParams.get('page'))||1)));
 const q=(request.nextUrl.searchParams.get('q')||'').trim().slice(0,100);
 let query=supabaseAdmin.from('therapy_professionals').select('id,name,active',{count:'exact'}).neq('id',admin.id);
 if(q)query=query.ilike('name','%'+q.replace(/[\\%_]/g,'\\$&')+'%');
 const {data,error,count}=await query.order('name').order('id').range((page-1)*100,page*100-1);
 if(error)return NextResponse.json({error:'Não foi possível carregar os terapeutas. Tente novamente.'},{status:503,headers});
 return NextResponse.json({profissionais:data||[],total:count||0,page,pageSize:100},{headers});
}
