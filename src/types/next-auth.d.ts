import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      twoFactorVerified: boolean;
      needs2FASetup: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    twoFactorVerified?: boolean;
    needs2FASetup?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
    twoFactorVerified?: boolean;
    needs2FASetup?: boolean;
  }
}
