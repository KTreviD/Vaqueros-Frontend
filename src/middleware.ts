import { NextRequest, NextResponse } from "next/server";

const publicRoutes = [
  "/",
  "/auth/login",
  "/auth/register",
  "/auth/confirm-account",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/partidos",
  "/plantilla",
  "/boletos",
];

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const accessToken = req.cookies.get("accessToken")?.value;
  const refreshToken = req.cookies.get("refreshToken")?.value;

  const isAuthenticated = Boolean(accessToken || refreshToken);
  const isPublicRoute =
    publicRoutes.includes(pathname) || pathname.startsWith("/partidos/");

  console.log("========== MIDDLEWARE ==========");
  console.log("PATH:", pathname);
  console.log("ACCESS TOKEN:", Boolean(accessToken));
  console.log("REFRESH TOKEN:", Boolean(refreshToken));

  // Ignorar archivos estáticos y recursos de Next.js
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/images") ||
    pathname === "/favicon.ico"
  ) {
    console.log("RESULTADO: ASSET PERMITIDO");
    return NextResponse.next();
  }

  // LANDING: siempre pública, nunca redirigir.
  if (pathname === "/") {
    console.log("RESULTADO: LANDING PERMITIDA");
    return NextResponse.next();
  }

  // Permitir acceso a las rutas públicas.
  if (isPublicRoute) {
    // Si tiene sesión y visita login o registro, ir al dashboard.
    if (
      isAuthenticated &&
      ["/auth/login", "/auth/register"].includes(pathname)
    ) {
      console.log("RESULTADO: REDIRECT A ADMIN");

      return NextResponse.redirect(new URL("/admin/users", req.url));
    }

    console.log("RESULTADO: RUTA PUBLICA PERMITIDA");
    return NextResponse.next();
  }

  // Proteger rutas privadas.
  if (!isAuthenticated) {
    console.log("RESULTADO: REDIRECT A LOGIN");

    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // Usuario autenticado: permitir acceso.
  console.log("RESULTADO: USUARIO AUTENTICADO");

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
