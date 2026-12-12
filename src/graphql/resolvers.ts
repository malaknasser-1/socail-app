import { GraphQLScalarType, Kind } from "graphql";
import { Types } from "mongoose";
import { GraphQLContext, requireAuth } from "./context";
import { parse, parseId, parsePagination } from "./validation";
import { userService } from "../app/user/service/user.service";
import { postService } from "../app/post/service/post.service";
import { messageService } from "../app/message/service/message.service";
import { userRepository } from "../app/user/repository/user.repository";
import { followRepository } from "../app/user/repository/follow.repository";
import { commentRepository } from "../app/comment/repository/comment.repository";
import { updateProfileDto } from "../app/user/dto/user.dto";
import { createPostDto } from "../app/post/dto/post.dto";
import { FollowStatus } from "../app/user/enum/follow-status.enum";

const loadUser = async (value: any) => {
  if (!value) return null;
  if (value instanceof Types.ObjectId || typeof value === "string") return userRepository.findById(String(value));
  return value;
};

const DateTime = new GraphQLScalarType({
  name: "DateTime",
  description: "ISO 8601 date string",
  serialize: (v: any) => new Date(v).toISOString(),
  parseValue: (v: any) => new Date(v),
  parseLiteral: (ast) => (ast.kind === Kind.STRING ? new Date(ast.value) : null),
});

export const resolvers = {
  DateTime,

  Query: {
    me: (_: unknown, __: unknown, ctx: GraphQLContext) => userService.getMe(requireAuth(ctx)),

    user: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      userService.getProfile(requireAuth(ctx), parseId(args.id)),

    feed: (_: unknown, args: { page?: number; limit?: number }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      const { page, limit } = parsePagination(args);
      return postService.getFeed(userId, page, limit);
    },

    myPosts: (_: unknown, args: { page?: number; limit?: number }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      const { page, limit } = parsePagination(args);
      return postService.getMyPosts(userId, page, limit);
    },

    post: (_: unknown, args: { id: string }, ctx: GraphQLContext) =>
      postService.getOne(requireAuth(ctx), parseId(args.id)),

    messages: (_: unknown, args: { withUserId: string; page?: number; limit?: number }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      const otherId = parseId(args.withUserId);
      const { page, limit } = parsePagination(args);
      return messageService.history(userId, otherId, page, limit);
    },
  },

  Mutation: {
    updateMyProfile: (_: unknown, args: { input: unknown }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      return userService.updateProfile(userId, parse(updateProfileDto, args.input));
    },

    createPost: (_: unknown, args: { input: unknown }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      return postService.create(userId, parse(createPostDto, args.input));
    },

    deletePost: async (_: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const userId = requireAuth(ctx);
      await postService.delete(userId, parseId(args.id));
      return true;
    },
  },

  User: {
    followersCount: (u: any) =>
      u.followersCount ?? followRepository.countDocuments({ following: u.id, status: FollowStatus.ACCEPTED }),
    followingCount: (u: any) =>
      u.followingCount ?? followRepository.countDocuments({ follower: u.id, status: FollowStatus.ACCEPTED }),
    followStatus: (u: any) => u.followStatus ?? null,
  },

  Post: {
    author: (p: any) => loadUser(p.author),
    commentsCount: (p: any) => commentRepository.countDocuments({ post: p.id }),
  },

  Message: {
    sender: (m: any) => loadUser(m.sender),
    receiver: (m: any) => loadUser(m.receiver),
  },
};