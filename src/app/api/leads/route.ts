import { NextRequest, NextResponse } from "next/server";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { notify } from "@/lib/notifications";
import { leadCreateSchema } from "@/lib/validators/lead";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  const limit = checkRateLimit(`lead:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Слишком много запросов. Попробуйте позже." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)),
        },
      },
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = leadCreateSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Проверьте поля формы.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  if (parsed.data.website) {
    return NextResponse.json({ error: "Spam rejected." }, { status: 400 });
  }

  const lead = await prisma.lead.create({
    data: {
      source: parsed.data.source,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email.toLowerCase(),
      telegram: parsed.data.telegram || null,
      description: parsed.data.description || null,
      calcSnapshot: parsed.data.calculator ?? undefined,
      utm: parsed.data.utm ?? undefined,
    },
  });

  await writeAuditLog({
    action: "lead.created",
    entityType: "Lead",
    entityId: lead.id,
    after: { source: lead.source, status: lead.status },
  });

  await notify("leadCreated", {
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
  });

  return NextResponse.json({ id: lead.id }, { status: 201 });
}
