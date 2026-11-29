import ProfessionalPreview from '@/components/professional-preview';
export default async function PreviewPage({params}:{params:Promise<{professionalId:string}>}){const {professionalId}=await params;return <ProfessionalPreview professionalId={professionalId}/>;}
