export const typeDefs = `
  scalar DateTime

  type User {
    id: ID!
    name: String!
    avatar: String
    bio: String
    isPrivate: Boolean
    followersCount: Int
    followingCount: Int
    followStatus: String
  }

  type Post {
    id: ID!
    content: String!
    image: String
    author: User!
    commentsCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Message {
    id: ID!
    sender: User!
    receiver: User!
    content: String!
    createdAt: DateTime!
  }

  input UpdateProfileInput {
    name: String
    bio: String
    avatar: String
  }

  input CreatePostInput {
    content: String!
    image: String
  }

  type Query {
    me: User!
    user(id: ID!): User!
    feed(page: Int = 1, limit: Int = 10): [Post!]!
    myPosts(page: Int = 1, limit: Int = 10): [Post!]!
    post(id: ID!): Post!
    messages(withUserId: ID!, page: Int = 1, limit: Int = 20): [Message!]!
  }

  type Mutation {
    updateMyProfile(input: UpdateProfileInput!): User!
    createPost(input: CreatePostInput!): Post!
    deletePost(id: ID!): Boolean!
  }
`;