import { jwtVerify } from "jose";
import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "setiatani_session";

/**
 * Guard cepat untuk halaman yang wajib login.
 *
 * Proxy hanya bisa memeriksa JWT (tanpa query database), jadi kalau token
 * valid tapi sesinya sudah dicabut, pengecekan lanjutan tetap dilakukan oleh
 * requireUser() di halaman dashboard.
 *
 * Tanpa proxy ini, redirect dari Server Component dikirim sebagai
 * meta-refresh (status 200) karena ada Suspense boundary dari loading.tsx.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // Biarkan halaman yang menangani error JWT_SECRET agar pesannya jelas.
    return NextResponse.next();
  }

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });

    // Pengecekan cepat dari JWT. Halaman admin tetap memanggil
    // requirePageRole() untuk memvalidasi role terbaru dari database.
    if (request.nextUrl.pathname.startsWith("/admin")) {
      if (payload.roleId !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/studio/:path*",
  ],
};