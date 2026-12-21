import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isValidLocale } from "@/i18n/config";

function copyResponseCookies(source: NextResponse, target: NextResponse): void {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
}

function redirectWithCookies(
  request: NextRequest,
  destinationPath: string,
  sourceResponse: NextResponse,
  status: 307 | 308 = 307
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = destinationPath;
  const redirectResponse = NextResponse.redirect(url, { status });
  copyResponseCookies(sourceResponse, redirectResponse);
  return redirectResponse;
}

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") && cookie.name.includes("auth-token")
    );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Fast exit for metadata, static, API, and auth callback routes (no Supabase call)
  if (
    pathname === "/manifest.webmanifest" ||
    pathname === "/manifest.json" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/news-sitemap.xml" ||
    pathname === "/icon" ||
    pathname === "/apple-icon" ||
    pathname === "/favicon.ico" ||
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/")
  ) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  const firstPathSegment = pathname.split("/")[1] ?? "";
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isReporterRoute =
    pathname === "/reporter" || pathname.startsWith("/reporter/");
  const isBackofficePath =
    isAdminRoute || isReporterRoute || firstPathSegment === "auth";
  const resolvedHtmlLang = isBackofficePath ? "en" : DEFAULT_LOCALE;
  requestHeaders.set("x-tc-locale", resolvedHtmlLang);

  let supabaseResponse = NextResponse.next({
    request: { headers: requestHeaders },
  });

  // Only run Supabase Auth checks on protected backoffice routes (never on public/login/static routes)
  const isProtectedBackoffice =
    (isAdminRoute && pathname !== "/admin/login") ||
    (isReporterRoute && pathname !== "/reporter/login");

  if (isProtectedBackoffice) {
    const loginPath = isAdminRoute ? "/admin/login" : "/reporter/login";

    if (!hasSupabaseAuthCookie(request)) {
      return redirectWithCookies(request, loginPath, supabaseResponse);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    let user: User | null = null;

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) =>
                request.cookies.set(name, value)
              );
              requestHeaders.set("cookie", request.cookies.toString());
              supabaseResponse = NextResponse.next({
                request: { headers: requestHeaders },
              });
              cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
              );
            },
          },
        });

        const { data } = await supabase.auth.getUser();
        user = data.user;
      } catch {
        user = null;
      }
    }

    if (!user) {
      return redirectWithCookies(request, loginPath, supabaseResponse);
    }

    return supabaseResponse;
  }

  if (isAdminRoute || isReporterRoute) {
    return supabaseResponse;
  }

  if (pathname === "/") {
    return redirectWithCookies(
      request,
      `/${DEFAULT_LOCALE}`,
      supabaseResponse,
      308
    );
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const rest = pathname.slice(3);
    return redirectWithCookies(
      request,
      `/${DEFAULT_LOCALE}${rest}`,
      supabaseResponse,
      308
    );
  }

  if (!isValidLocale(firstPathSegment)) {
    const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
    return redirectWithCookies(
      request,
      `/${DEFAULT_LOCALE}${normalizedPath}`,
      supabaseResponse,
      308
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|news-sitemap\\.xml|manifest\\.webmanifest|manifest\\.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest)$).*)",
  ],
};
