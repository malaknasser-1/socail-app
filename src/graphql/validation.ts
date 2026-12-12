import { z, ZodType } from "zod";
import { paginationDto } from "../app/user/dto/user.dto";

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const parse = <T>(schema: ZodType<T>, data: unknown): T => schema.parse(data);

export const parseId = (id: unknown) => parse(objectIdSchema, id);
export const parsePagination = (args: { page?: number; limit?: number }) =>
  parse(paginationDto, { page: args.page, limit: args.limit });