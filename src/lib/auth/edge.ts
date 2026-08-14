import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

/** Instance Edge-safe pour le middleware (sans Prisma). */
export const { auth: edgeAuth } = NextAuth(authConfig);
