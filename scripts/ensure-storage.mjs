import fs from "fs";
import path from "path";

const root = process.env.STORAGE_PATH
  ? path.resolve(process.cwd(), process.env.STORAGE_PATH)
  : path.join(process.cwd(), "storage");

const dirs = [root, path.join(root, "receipts"), path.join(root, "tickets")];

for (const dir of dirs) {
  fs.mkdirSync(dir, { recursive: true });
}

console.log("[storage] Dossiers prêts :", root);
