import { Request } from "express";
import { GraphQLError } from "graphql";
import { verifyAccessToken } from "../pkg/utils/jwt";

export interface GraphQLContext {
  userId: string | null;
}

const unauthenticated = (message: string) =>
  new GraphQLError(message, { extensions: { code: "UNAUTHENTICATED", http: { status: 401 } } });

export const buildContext = async ({ req }: { req: Request }): Promise<GraphQLContext> => {
  const header = req.headers.authorization;
  if (!header) return { userId: null };
  if (!header.startsWith("Bearer ")) throw unauthenticated("Invalid authorization header");
  try {
    const payload = verifyAccessToken(header.split(" ")[1]);
    if (!payload.sub) throw new Error("no sub");
    return { userId: String(payload.sub) };
  } catch {
    throw unauthenticated("Invalid or expired token");
  }
};

export const requireAuth = (ctx: GraphQLContext): string => {
  if (!ctx.userId) throw unauthenticated("You must be logged in");
  return ctx.userId;
};