import { z } from "zod";

export const scanTicketSchema = z.object({
  ticketCode: z.string().trim().min(6, "Code trop court").max(40),
});

export type ScanTicketInput = z.infer<typeof scanTicketSchema>;
