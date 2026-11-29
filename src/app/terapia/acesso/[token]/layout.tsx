import TherapyIdentity from '@/components/therapy-identity';
import {accessBrand} from '@/lib/therapy-brand-store';
export const dynamic='force-dynamic';
export default async function PatientBrandLayout({params,children}:{params:Promise<{token:string}>;children:React.ReactNode}){const {token}=await params;return <TherapyIdentity brand={await accessBrand(token)}>{children}</TherapyIdentity>;}
