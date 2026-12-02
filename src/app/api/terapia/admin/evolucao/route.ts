import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getTherapyAdmin } from "../_auth";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fields = "id,session_title,scheduled_at,status,evolution_summary,client_report,client_activity,updated_at";
export async function GET(request: NextRequest) {
  const respond = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
  try {
    const admin = await getTherapyAdmin(request);
    if (!admin) return respond({ error: "Acesso não autorizado." }, 401);
    if (admin.role !== "admin" || admin.central_access !== true || admin.preview_mode) {
      return respond({ error: "Esta consulta está disponível somente na administração central." }, 403);
    }
    const id = request.nextUrl.searchParams.get("client_id") || "";
    const rawOffset = request.nextUrl.searchParams.get("offset") || "0";
    if (!uuid.test(id) || !/^\d{1,6}$/.test(rawOffset) || Number(rawOffset) > 100000) {
      return respond({ error: "Selecione uma paciente e uma página válidas." }, 400);
    }
    const offset = Number(rawOffset);
    const { data: client, error: clientError } = await supabaseAdmin.from("club_clients")
      .select("id,nome,nome_referencia").eq("id", id).maybeSingle();
    if (clientError) return respond({ error: "Não foi possível consultar a paciente." }, 500);
    if (!client) return respond({ error: "Paciente não encontrada." }, 404);
    const { data, count, error } = await supabaseAdmin.from("appointments")
      .select(fields, { count: "exact" }).eq("client_id", id)
      .order("scheduled_at", { ascending: false }).order("id", { ascending: true })
      .range(offset, offset + 49);
    if (error || count === null || !Number.isSafeInteger(count) || count < 0) return respond({ error: "Não foi possível consultar o histórico." }, 500);
    const items = (data || []).map((item) => ({
      id: item.id, session_title: item.session_title, scheduled_at: item.scheduled_at,
      status: item.status, evolution_summary: item.evolution_summary,
      client_report: item.client_report, client_activity: item.client_activity,
      updated_at: item.updated_at,
    }));
    return respond({
      client: { id: client.id, name: client.nome_referencia || client.nome || "Paciente" },
      items, total: count, nextOffset: offset + items.length < count ? offset + items.length : null,
    });
  } catch {
    return respond({ error: "Não foi possível consultar o histórico. Tente novamente." }, 500);
  }
}
