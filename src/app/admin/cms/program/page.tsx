import { prisma } from "@/lib/prisma";
import { ProgramManager } from "@/components/admin/program-manager";

export default async function AdminProgramPage() {
  const items = await prisma.programItem.findMany({
    orderBy: [{ dayLabel: "asc" }, { sortOrder: "asc" }, { startTime: "asc" }],
  });
  return <ProgramManager initial={items} />;
}
