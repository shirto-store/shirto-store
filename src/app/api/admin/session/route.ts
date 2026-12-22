import { db } from "@/db";
import { adminSessions, adminUsers } from "@/db/schema";
import { ensureDbReady, getSessionByHash } from "@/db/queries";
import {
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSession,
  hashSessionToken,
} from "@/lib/admin-auth";
import { ADMIN_COOKIE_NAME } from "@/lib/constants";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const dynamic = "force-dynamic";

async function adminExists() {
  const [user] = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
  return Boolean(user);
}

export async function GET() {
  try {
    await ensureDbReady();
    const jar = await (await import("next/headers")).cookies();
    const token = jar.get(ADMIN_COOKIE_NAME)?.value;
    const session = token
      ? await getSessionByHash(hashSessionToken(token))
      : null;
    return Response.json({
      ok: true,
      authenticated: Boolean(session),
      needsSetup: !(await adminExists()),
    });
  } catch (error) {
    console.error("Admin session check failed:", error);
    return Response.json({ ok: false, message: "تعذّر الاتصال بقاعدة البيانات." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureDbReady();
    const body = await request.json();
    const username = String(body.username || "admin").trim().toLowerCase();
    const password = String(body.password || "");

    if (password.length < 10) {
      return Response.json(
        { ok: false, message: "كلمة السر لازم تكون 10 أحرف على الأقل." },
        { status: 400 }
      );
    }
    if (username.length < 3 || username.length > 40) {
      return Response.json(
        { ok: false, message: "اسم المستخدم لازم يكون بين 3 و40 حرفًا." },
        { status: 400 }
      );
    }
    if (await adminExists()) {
      return Response.json(
        { ok: false, message: "تم إنشاء حساب الإدارة من قبل. سجّل الدخول بدلًا من ذلك." },
        { status: 409 }
      );
    }

    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    await db.insert(adminUsers).values({
      username,
      passwordHash: hash,
      passwordSalt: salt,
    });

    const token = await createAdminSession();
    const response = NextResponse.json({ ok: true, authenticated: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });
    return response;
  } catch (error) {
    console.error("Admin setup failed:", error);
    return Response.json({ ok: false, message: "تعذّر تجهيز الحساب." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await ensureDbReady();
    const body = await request.json();
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.username, username)).limit(1);

    if (!user || password.length > 200) {
      return Response.json({ ok: false, message: "اسم المستخدم أو كلمة السر غير صحيحة." }, { status: 401 });
    }
    const candidate = scryptSync(password, user.passwordSalt, 64);
    const expected = Buffer.from(user.passwordHash, "hex");
    if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) {
      return Response.json({ ok: false, message: "اسم المستخدم أو كلمة السر غير صحيحة." }, { status: 401 });
    }

    const token = await createAdminSession();
    const response = NextResponse.json({ ok: true, authenticated: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });
    return response;
  } catch (error) {
    console.error("Admin login failed:", error);
    return Response.json({ ok: false, message: "تعذّر تسجيل الدخول." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const jar = await (await import("next/headers")).cookies();
    const token = jar.get(ADMIN_COOKIE_NAME)?.value;
    if (token) {
      await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashSessionToken(token)));
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    console.error("Admin logout failed:", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
