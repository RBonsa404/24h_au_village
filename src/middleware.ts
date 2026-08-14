import { edgeAuth } from "@/lib/auth/edge";
import { is2FAEnforced } from "@/lib/auth/two-factor-policy";
import { NextResponse } from "next/server";

export default edgeAuth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const isLogin = pathname === "/admin/login";

  if (!isLoggedIn && pathname.startsWith("/admin") && !isLogin) {
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl.origin));
  }

  if (isLoggedIn && isLogin) {
    const role = req.auth?.user?.role;
    const needs2FASetup = req.auth?.user?.needs2FASetup;
    if (role === "ACCESS_CONTROL") {
      return NextResponse.redirect(new URL("/admin/scan", req.nextUrl.origin));
    }
    if (role === "SUPER_ADMIN" && is2FAEnforced() && needs2FASetup) {
      return NextResponse.redirect(new URL("/admin/settings/security", req.nextUrl.origin));
    }
    if (role === "SUPER_ADMIN" || role === "FINANCE") {
      return NextResponse.redirect(new URL("/admin/dashboard", req.nextUrl.origin));
    }
    return NextResponse.redirect(new URL("/admin/cms", req.nextUrl.origin));
  }

  const role = req.auth?.user?.role;
  const needs2FASetup = req.auth?.user?.needs2FASetup;

  if (
    isLoggedIn &&
    is2FAEnforced() &&
    role === "SUPER_ADMIN" &&
    needs2FASetup &&
    pathname.startsWith("/admin") &&
    !pathname.startsWith("/admin/settings")
  ) {
    return NextResponse.redirect(new URL("/admin/settings/security", req.nextUrl.origin));
  }

  if (
    isLoggedIn &&
    role === "ACCESS_CONTROL" &&
    pathname.startsWith("/admin") &&
    !pathname.startsWith("/admin/scan")
  ) {
    return NextResponse.redirect(new URL("/admin/scan", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
