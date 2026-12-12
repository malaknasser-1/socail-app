import { Types } from "mongoose";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IComment } from "../interface/comment.interface";
import { CommentModel } from "../model/comment.model";

class CommentRepository extends AbstractRepository<IComment> {
  constructor() {
    super(CommentModel);
  }

  findMainByPost(postId: string, page: number, limit: number) {
    return this.find({ post: postId, parent: null })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author", "name avatar");
  }

  findRepliesOf(parentIds: Array<Types.ObjectId | string>) {
    return this.find({ parent: { $in: parentIds } })
      .sort({ createdAt: 1 })
      .populate("author", "name avatar");
  }

  findRepliesByParent(parentId: string, page: number, limit: number) {
    return this.find({ parent: parentId })
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author", "name avatar");
  }
}

export const commentRepository = new CommentRepository();