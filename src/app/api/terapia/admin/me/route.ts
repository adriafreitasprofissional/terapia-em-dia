import {
  NextRequest,
  NextResponse,
} from "next/server";
import { getTherapyAdmin } from "../_auth";
import {readBrand} from "@/lib/therapy-brand-store";

export async function GET(
  request: NextRequest
) {
  const admin =
    await getTherapyAdmin(request);

  if (!admin) {
    return NextResponse.json(
      {
        error:
          "Acesso profissional não autorizado.",
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    admin,
    brand: await readBrand(admin.id),
  });
}
