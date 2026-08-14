"use server";

import { checkAdminCredentials } from "@/lib/auth/credentials";

export async function checkLoginStep(email: string, password: string) {
  return checkAdminCredentials(email, password);
}
