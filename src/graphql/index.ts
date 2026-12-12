import { Express } from "express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { ZodError } from "zod";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { GraphQLFormattedError } from "graphql";
import { AppError } from "../pkg/errors/app-error";
import { buildContext, GraphQLContext } from "./context";
import { typeDefs } from "./typeDefs";
import { resolvers } from "./resolvers";

const codeFromStatus = (status: number) =>
  status === 401 ? "UNAUTHENTICATED" : status === 403 ? "FORBIDDEN" : status === 404 ? "NOT_FOUND" : status === 409 ? "CONFLICT" : "BAD_REQUEST";

const formatError = (formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
  const original: any = (error as any)?.originalError ?? error;

  if (original instanceof AppError) {
    return { ...formatted, message: original.message, extensions: { code: codeFromStatus(original.statusCode) } };
  }
  if (original instanceof ZodError) {
    return {
      ...formatted,
      message: "Validation error",
      extensions: {
        code: "BAD_USER_INPUT",
        errors: original.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      },
    };
  }
  if (original?.name === "CastError") {
    return { ...formatted, message: `Invalid ${original.path ?? "value"}`, extensions: { code: "BAD_USER_INPUT" } };
  }
  if (formatted.extensions?.code === "INTERNAL_SERVER_ERROR") {
    console.error(original);
    return { ...formatted, message: "Internal server error" };
  }
  return formatted;
};

export const mountGraphQL = async (app: Express) => {
  const server = new ApolloServer<GraphQLContext>({ typeDefs, resolvers, formatError });
  await server.start();
  app.use(
    "/graphql",
    helmet({ contentSecurityPolicy: false }),
    cors(),
    express.json(),
    expressMiddleware(server, { context: buildContext })
  );
  return server;
};