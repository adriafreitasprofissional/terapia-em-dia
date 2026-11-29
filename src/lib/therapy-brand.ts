export type TherapyBrand = {
 displayName:string; slug:string;
 colors:{background:string;surface:string;detail:string;secondary:string;accent:string};
 logo:string|null; revision:number;
};
export function luminance(hex:string){const c=hex.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
export function inkFor(hex:string){const l=luminance(hex);return (l+.05)/(luminance('#171C16')+.05)>=(luminance('#FFF7EE')+.05)/(l+.05)?'#171C16':'#FFF7EE';}
export function validBrand(value:unknown):value is TherapyBrand {
 if(!value||typeof value!=='object')return false;
 const b=value as TherapyBrand;
 return typeof b.displayName==='string'&&/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(b.slug)&&
 !!b.colors&&['background','surface','detail','secondary','accent'].every(k=>/^#[0-9a-f]{6}$/i.test(b.colors[k as keyof TherapyBrand['colors']]))&&
 (b.logo===null||(typeof b.logo==='string'&&b.logo.length<=350000&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(b.logo)));
}
export function brandVariables(brand:TherapyBrand){return {
 '--brand-background':brand.colors.background,'--brand-surface':brand.colors.surface,
 '--brand-detail':brand.colors.detail,'--brand-secondary':brand.colors.secondary,
 '--brand-accent':brand.colors.accent,'--brand-ink':inkFor(brand.colors.background),
 '--brand-button-ink':inkFor(brand.colors.accent),
};}
export function brandManifest(brand:TherapyBrand){const root='/p/'+brand.slug;return {
 id:root,name:'Terapia em Dia',short_name:'Terapia em Dia',description:'Terapia em Dia · '+brand.displayName,
 lang:'pt-BR',start_url:root,scope:'/',display:'standalone',background_color:brand.colors.background,theme_color:brand.colors.accent,
 icons:[192,512].map(size=>({src:root+'/icon/'+size,sizes:size+'x'+size,type:'image/png',purpose:'any'})),
};}
