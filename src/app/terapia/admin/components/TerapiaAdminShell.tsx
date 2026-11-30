"use client";

import Link from "next/link";
import TherapyIdentity, {BrandInstall} from "@/components/therapy-identity";
import type {TherapyBrand} from "@/lib/therapy-brand";
import {therapyAccessToken,endTherapySession} from "@/lib/therapy-session";
import {therapyLoginPath} from "@/lib/therapy-navigation";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import {
  useEffect,
  useState,
} from "react";
import Image from "next/image";
import {LayoutDashboard,Users,ClipboardList,CalendarCheck,CalendarDays,Heart,Wallet,GraduationCap,ShoppingBag,Sparkles,LogOut} from "lucide-react";
import "../admin-theme.css";

type PerfilTerapia = {
  id: string;
  nome?: string;
  nome_completo?: string;
  email?: string;
  role?: string;
  professional?: string;
  central_access?: boolean;
  preview_mode?: boolean;
  plan?: "fundador" | "empreendedor" | "construtor";
  subscription_status?:
    | "trial"
    | "active"
    | "past_due"
    | "cancelled"
    | "suspended";
  trial_started_at?: string | null;
  trial_ends_at?: string | null;
};

const itens = [
  [
    "/terapia/admin",
    "Visão Geral",
    "⌂",
  ],
  [
    "/terapia/admin/clientes",
    "Clientes",
    "●",
  ],
  [
    "/terapia/admin/anamneses",
    "Anamneses",
    "✎",
  ],
  [
    "/terapia/admin/disponibilidade",
    "Liberar agenda",
    "◷",
  ],
  [
    "/terapia/admin/agenda",
    "Agenda",
    "▣",
  ],
  [
    "/terapia/admin/sessoes",
    "Sessões",
    "○",
  ],
  [
    "/terapia/admin/financeiro",
    "Financeiro",
    "$",
  ],
] as const;

const futuros = [
  "Cursos",
  "Loja",
  "Benefícios",
];
const delicateIcons=[LayoutDashboard,Users,ClipboardList,CalendarCheck,CalendarDays,Heart,Wallet];
const futureIcons=[GraduationCap,ShoppingBag,Sparkles];

export default function TerapiaAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [brand,setBrand]=useState<TherapyBrand|null>(null);
  const [sessionError,setSessionError]=useState<string|null>(null);
  const pathname =
    usePathname();

  const router =
    useRouter();

  const login =
    pathname ===
    "/terapia/admin/login";

  const [
    carregando,
    setCarregando,
  ] = useState(!login);

  const [
    menuAberto,
    setMenuAberto,
  ] = useState(false);

  const [
    perfil,
    setPerfil,
  ] = useState<PerfilTerapia | null>(null);

  useEffect(() => {
    if (login) {
      setCarregando(false);
      return;
    }

    let active=true;
    async function validar() {
      try {
        const token=await therapyAccessToken();
        if(!active)return;
        if(!token){router.replace(therapyLoginPath(pathname));return;}
        const previewId=window.localStorage.getItem("terapia_preview_professional_id");
        const headers:Record<string,string>={Authorization:`Bearer ${token}`};
        if(previewId)headers["x-therapy-preview-professional-id"]=previewId;
        const response=await fetch("/api/terapia/admin/me",{cache:"no-store",headers});
        if(!active)return;
        if(!response.ok){
          if(response.status===401||response.status===403){window.localStorage.removeItem("terapia_auth_access_token");router.replace(therapyLoginPath(pathname));return;}
          throw new Error("Não foi possível verificar seu acesso. Atualize a página.");
        }
        const data=await response.json();
        if(active){setPerfil(data.admin||null);setBrand(data.brand||null);setSessionError(null);setCarregando(false);}
      }catch{if(active){setSessionError("Não foi possível verificar seu acesso. Atualize a página para tentar novamente.");setCarregando(false);}}
    }

    void validar();
    return()=>{active=false};
  }, [login, router, pathname]);

  function sairVisualizacao() {
    window.localStorage.removeItem(
      "terapia_preview_professional_id"
    );

    window.location.replace(
      "/admin/terapia/ver-como"
    );
  }

  async function sair() {
    try {await endTherapySession();router.replace(brand ? "/p/"+brand.slug : "/terapia");}
    catch {setSessionError("Não foi possível sair. Tente novamente.");}
  }

  if (login) {
    return <>{children}</>;
  }

  if(sessionError&&!perfil)return <main className="min-h-screen bg-[#222F20] p-8 text-[#F5F0E6]"><p role="alert">{sessionError}</p><button type="button" className="mt-4 underline" onClick={()=>window.location.reload()}>Tentar novamente</button></main>;

  if (carregando) {
    return (
      <main className="min-h-screen bg-[#222F20] p-8 text-center text-[#F5F0E6]">
        Abrindo Terapia em
        Dia...
      </main>
    );
  }

  const nomeProfissional =
    perfil?.nome ||
    "Profissional";
const agora = new Date();

const trialEndsAt =
  perfil?.trial_ends_at
    ? new Date(perfil.trial_ends_at)
    : null;

const trialValido =
  perfil?.subscription_status === "trial" &&
  trialEndsAt &&
  trialEndsAt.getTime() > agora.getTime();

const acessoLiberado =
  perfil?.central_access === true ||
  perfil?.preview_mode === true ||
  perfil?.subscription_status === "active" ||
  trialValido;

  if (!acessoLiberado) {
  return (
    <main className="min-h-screen bg-[#222F20] px-5 py-10 text-[#F5F0E6]">
      <div className="mx-auto max-w-xl rounded-[28px] border border-[#D7C18C]/30 bg-white p-8 text-center shadow-xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D7C18C]">
          Terapia em Dia
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Seu período de cortesia terminou
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#D4DCCE]">
          Escolha um plano para continuar usando seu painel profissional.
        </p>

        <div className="mt-7 space-y-3">
          <Link
            href="/terapia-vitrine#planos"
            className="block rounded-xl bg-[#506A48] px-5 py-3 font-bold text-white"
          >
            Ver planos
          </Link>

          <button
            type="button"
            onClick={sair}
            className="w-full rounded-xl border border-[#D7C18C]/40 px-5 py-3 font-semibold"
          >
            Sair
          </button>
        </div>
      </div>
    </main>
  );
}

  const logoProfissional = brand?.logo || "/terapia-icon-512-v2.png";
  const delicate=brand?.slug==='lilian-terapeuta-integrativa';

  const visualizandoProfissional =
    perfil?.preview_mode === true;

  return (
    <TherapyIdentity brand={brand}><div className="terapia-admin-theme min-h-screen bg-[#222F20] text-[#F5F0E6]">
      {sessionError&&<p role="alert" className="p-4 text-red-100">{sessionError}</p>}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#D7C18C]/30 bg-[#1B271A]/95 px-4 py-4 backdrop-blur md:hidden">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D7C18C]">
            Terapia em Dia
          </p>

          <p className="text-sm font-extrabold text-[#F5F0E6]">
            {brand?.displayName || nomeProfissional}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setMenuAberto(true)
          }
          className="rounded-xl border border-[#D7C18C]/50 px-4 py-2 text-sm font-bold text-[#F5F0E6]"
        >
          Menu
        </button>
      </header>

      {menuAberto && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() =>
            setMenuAberto(false)
          }
          className="fixed inset-0 z-40 bg-black/35 md:hidden"
        />
      )}

      <aside
        className={`therapy-sidebar fixed inset-y-0 left-0 z-50 flex w-[286px] flex-col border-r border-[#D7C18C]/30 bg-[#1B271A] p-5 transition-transform md:translate-x-0 ${
          menuAberto
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="therapy-sidebar-identity flex items-center gap-4">
          <Image
            src={logoProfissional}
            alt={brand?.displayName || nomeProfissional}
            width={72}
            height={72}
            className="h-[72px] w-[72px] shrink-0 object-contain"
          />

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D7C18C]">
              Terapia em Dia
            </p>

            <h1 className="mt-1 text-xl font-extrabold text-[#F5F0E6]">
              {brand?.displayName || nomeProfissional}
            </h1>

            <p className="mt-1 text-xs text-[#C5CEBF]">
              Administração Terapêutica
            </p>
          </div>
        </div>

        <nav className="mt-8 grid flex-1 content-start gap-1 overflow-y-auto pb-4">
          {itens.map(
            ([
              href,
              label,
              icon,
            ], index) => {
              const DelicateIcon=delicateIcons[index];
              const active =
                href ===
                "/terapia/admin"
                  ? pathname ===
                    "/terapia/admin"
                  : pathname.startsWith(
                      href
                    );

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active?'page':undefined}
                  onClick={() =>
                    setMenuAberto(
                      false
                    )
                  }
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#506A48] text-[#F5F0E6] shadow"
                      : "text-[#F5F0E6] hover:bg-[#31402D]"
                  }`}
                >
                  <span className="w-5 text-center">
                    {delicate?<DelicateIcon size={18} strokeWidth={1.5} aria-hidden="true"/>:icon}
                  </span>

                  <span>
                    {label}
                  </span>
                </Link>
              );
            }
          )}

          <div className="my-3 border-t border-[#D7C18C]/25" />

          {futuros.map(
            (label,index) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#9BAF96]"
                title="Em breve"
              >
                <span className="w-5 text-center">
                  {delicate?(() => {const Icon=futureIcons[index];return <Icon size={18} strokeWidth={1.5} aria-hidden="true"/>})(): '·'}
                </span>

                <span>
                  {label}
                </span>
              </div>
            )
          )}
        </nav>

        <div className="grid gap-2 border-t border-[#D7C18C]/25 pt-4">
          {perfil?.central_access && (
            <Link
              href="/admin"
              onClick={() =>
                setMenuAberto(
                  false
                )
              }
              className="rounded-xl bg-[#506A48] px-4 py-3 text-center text-sm font-bold text-white shadow"
            >
              ← Voltar à Central
              de Negócios
            </Link>
          )}

          <button
            type="button"
            onClick={sair}
            className="rounded-xl border border-[#D7C18C]/40 px-4 py-3 text-sm font-bold text-[#D4DCCE] transition hover:bg-[#31402D]"
          >
            {delicate&&<LogOut size={16} strokeWidth={1.5} aria-hidden="true"/>}
            Sair
          </button>
        </div>
        {delicate&&<p className="therapy-sidebar-motto">Um espaço para cuidar.</p>}
      </aside>

      <main className="therapy-workspace min-h-screen px-4 py-7 md:ml-[286px] md:px-8 md:py-9 xl:px-10">
        {visualizandoProfissional && (
          <div className="therapy-preview-notice mb-6 flex flex-col gap-3 rounded-2xl border border-[#C9A84C] bg-[#FFF6D8] p-4 text-[#66521F] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-extrabold">
                Visualizando como {brand?.displayName || nomeProfissional}
              </p>

              <p className="mt-1 text-xs">
                Modo de conferência. Alterações estão bloqueadas.
              </p>
            </div>

            <button
              type="button"
              onClick={sairVisualizacao}
              className="rounded-xl bg-[#506A48] px-4 py-2 text-sm font-bold text-white"
            >
              Sair da visualização
            </button>
          </div>
        )}

        {children}
        {brand && pathname === "/terapia/admin" && <BrandInstall/>}
      </main>
    </div></TherapyIdentity>
  );
}
