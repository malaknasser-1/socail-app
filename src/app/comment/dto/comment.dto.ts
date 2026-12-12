import { z } from "zod";

const objectId = (msg: string) => z.string().regex(/^[a-f\d]{24}$/i, msg);

export const createCommentDto = z.object({
  content: z.string().trim().min(1, "Content is required").max(1000),
  parentId: objectId("Invalid parent id").optional(),
});

export const updateCommentDto = z.object({
  content: z.string().trim().min(1, "Content is required").max(1000),
});

export const postIdParamDto = z.object({
  postId: objectId("Invalid post id"),
});

export type CreateCommentDto = z.infer<typeof createCommentDto>;