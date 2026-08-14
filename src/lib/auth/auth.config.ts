import type { NextAuthConfig } from "next-auth";

/** Config compatible Edge (middleware) — sans Prisma. */
export const authConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
    updateAge: 30 * 60,
  },
  pages: { signIn: "/admin/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isAdmin = pathname.startsWith("/admin");
      const isLogin = pathname === "/admin/login";

      if (!isAdmin) return true;
      if (isLogin) return true;
      return !!auth?.user;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.twoFactorVerified = user.twoFactorVerified ?? false;
        token.needs2FASetup = user.needs2FASetup ?? false;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.twoFactorVerified = !!token.twoFactorVerified;
        session.user.needs2FASetup = !!token.needs2FASetup;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
