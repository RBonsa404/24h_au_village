import fs from "fs/promises";
import path from "path";
import { STORAGE_ROOT } from "./storage";

export async function readStoredPdf(relativePath: string): Promise<Buffer> {
  const full = path.resolve(STORAGE_ROOT, relativePath);
  const root = path.resolve(STORAGE_ROOT);
  if (!full.startsWith(root + path.sep) && full !== root) {
    throw new Error("Chemin de fichier invalide.");
  }
  return fs.readFile(full);
}
