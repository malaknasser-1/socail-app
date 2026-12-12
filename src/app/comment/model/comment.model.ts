import { Schema, model } from "mongoose";
import { IComment } from "../interface/comment.interface";

const commentSchema = new Schema<IComment>(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true, maxlength: 1000 },
    parent: { type: Schema.Types.ObjectId, ref: "Comment", default: null },
  },
  { timestamps: true }
);

commentSchema.index({ post: 1, parent: 1, createdAt: -1 });
commentSchema.index({ parent: 1, createdAt: 1 });

export const CommentModel = model<IComment>("Comment", commentSchema);