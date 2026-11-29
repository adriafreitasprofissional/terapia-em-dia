export const professionalPreviewList='/admin/terapia/ver-como';
export function professionalPreviewPath(id:string){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw Error('Profissional inválida.');
 return professionalPreviewList+'/'+id;
}
export async function verifyProfessionalPreview(token:string,id:string,request:typeof fetch=fetch){
 professionalPreviewPath(id);
 const headers={Authorization:'Bearer '+token};
 const own=await request('/api/terapia/admin/me',{headers,cache:'no-store'});
 if(own.status===401)return {loginRequired:true as const};
 if(!own.ok)throw Error('Não foi possível verificar sua conta administrativa. Tente novamente.');
 const account=await own.json();
 if(!account.admin?.central_access||account.admin?.preview_mode)throw Error('Entre com sua conta administrativa para visualizar os terapeutas.');
 const preview=await request('/api/terapia/admin/me',{headers:{...headers,'x-therapy-preview-professional-id':id},cache:'no-store'});
 if(!preview.ok)throw Error('O aplicativo desta profissional está indisponível para visualização.');
 const selected=await preview.json();
 if(selected.admin?.id!==id||selected.admin?.preview_mode!==true)throw Error('Não foi possível confirmar a profissional selecionada.');
 return {loginRequired:false as const};
}
