import { z } from "zod";

const objectId = (msg: string) => z.string().regex(/^[a-f\d]{24}$/i, msg);

export const sendMessageDto = z.object({
  receiverId: objectId("Invalid receiver id"),
  content: z.string().trim().min(1, "Message cannot be empty").max(2000),
});

export const typingDto = z.object({
  receiverId: objectId("Invalid receiver id"),
  isTyping: z.boolean().optional(),
});

export type SendMessageDto = z.infer<typeof sendMessageDto>;