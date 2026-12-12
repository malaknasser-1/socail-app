import { Types } from "mongoose";
import { AppError } from "../../../pkg/errors/app-error";
import { commentRepository } from "../repository/comment.repository";
import { postRepository } from "../../post/repository/post.repository";
import { postService } from "../../post/service/post.service";
import { notificationService } from "../../notification/service/notification.service";
import { NotificationType } from "../../notification/enum/notification-type.enum";
import { CreateCommentDto } from "../dto/comment.dto";

class CommentService {
  private async getCommentOrFail(id: string) {
    const comment = await commentRepository.findById(id);
    if (!comment) throw new AppError("Comment not found", 404);
    return comment;
  }

  async create(userId: string, postId: string, dto: CreateCommentDto) {
    const post = await postService.getPostForViewer(userId, postId);

    let parent = null;
    if (dto.parentId) {
      parent = await this.getCommentOrFail(dto.parentId);
      if (String(parent.post) !== postId) throw new AppError("Parent comment does not belong to this post", 400);
      if (parent.parent) throw new AppError("You can only reply to a main comment", 400);
    }

    const comment = await commentRepository.create({
      post: new Types.ObjectId(postId),
      author: new Types.ObjectId(userId),
      content: dto.content,
      parent: parent ? parent._id : null,
    });

    await notificationService.notify({
      recipient: String(parent ? parent.author : post.author),
      sender: userId,
      type: parent ? NotificationType.REPLY : NotificationType.COMMENT,
      target: String(comment._id),
    });
    return comment;
  }

  async getPostComments(viewerId: string, postId: string, page: number, limit: number) {
    await postService.getPostForViewer(viewerId, postId);
    const mains = await commentRepository.findMainByPost(postId, page, limit);
    const replies = mains.length ? await commentRepository.findRepliesOf(mains.map((c) => c._id)) : [];

    const byParent = new Map<string, any[]>();
    for (const r of replies) {
      const key = String(r.parent);
      byParent.set(key, [...(byParent.get(key) ?? []), r.toObject()]);
    }
    return mains.map((c) => ({ ...c.toObject(), replies: byParent.get(String(c._id)) ?? [] }));
  }

  async getReplies(viewerId: string, commentId: string, page: number, limit: number) {
    const comment = await this.getCommentOrFail(commentId);
    await postService.getPostForViewer(viewerId, String(comment.post));
    return commentRepository.findRepliesByParent(commentId, page, limit);
  }

  async getOne(viewerId: string, commentId: string) {
    const comment = await this.getCommentOrFail(commentId);
    await postService.getPostForViewer(viewerId, String(comment.post));
    return comment.populate("author", "name avatar");
  }

  async update(userId: string, commentId: string, content: string) {
    const comment = await this.getCommentOrFail(commentId);
    if (String(comment.author) !== userId) throw new AppError("You can only edit your own comments", 403);
    return commentRepository.findOneAndUpdate({ _id: commentId }, { $set: { content } });
  }

  async delete(userId: string, commentId: string) {
    const comment = await this.getCommentOrFail(commentId);
    const post = await postRepository.findById(String(comment.post));
    const isCommentOwner = String(comment.author) === userId;
    const isPostOwner = !!post && String(post.author) === userId;
    if (!isCommentOwner && !isPostOwner) {
      throw new AppError("Only the comment owner or the post owner can delete this comment", 403);
    }

    const replies = await commentRepository.find({ parent: commentId }).select("_id");
    const ids = [comment._id, ...replies.map((r) => r._id)];
    await commentRepository.deleteMany({ _id: { $in: ids } });
    await notificationService.removeForComments(ids);
    return { message: "Comment deleted" };
  }
}

export const commentService = new CommentService();