import { Types } from "mongoose";
import { AppError } from "../../../pkg/errors/app-error";
import { notificationRepository } from "../repository/notification.repository";
import { NotificationType } from "../enum/notification-type.enum";

interface NotifyInput {
  recipient: string;
  sender: string;
  type: NotificationType;
  target: string;
}

class NotificationService {
  async notify({ recipient, sender, type, target }: NotifyInput) {
    if (recipient === sender) return;
    try {
      await notificationRepository.create({
        recipient_id: new Types.ObjectId(recipient),
        sender_id: new Types.ObjectId(sender),
        type,
        target_id: new Types.ObjectId(target),
        is_read: false,
      });
    } catch (e) {
      console.error("Notification failed:", (e as Error).message);
    }
  }

  async list(userId: string, page: number, limit: number) {
    const [notifications, unseenCount] = await Promise.all([
      notificationRepository.findByRecipient(userId, page, limit),
      notificationRepository.countUnread(userId),
    ]);
    return { unseenCount, notifications };
  }

  async unreadCount(userId: string) {
    const count = await notificationRepository.countUnread(userId);
    return { unreadCount: count, unseenCount: count };
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await notificationRepository.findOneAndUpdate(
      { _id: notificationId, recipient_id: userId },
      { $set: { is_read: true } }
    );
    if (!notification) throw new AppError("Notification not found", 404);
    return notification;
  }

  async markAllAsRead(userId: string) {
    await notificationRepository.markAllRead(userId);
    return { message: "All notifications marked as seen" };
  }

  async remove(userId: string, notificationId: string) {
    const res = await notificationRepository.deleteOne({ _id: notificationId, recipient_id: userId });
    if (res.deletedCount === 0) throw new AppError("Notification not found", 404);
    return { message: "Notification deleted" };
  }

  async removeForComments(commentIds: Array<Types.ObjectId | string>) {
    if (!commentIds.length) return;
    await notificationRepository.deleteMany({
      type: { $in: [NotificationType.COMMENT, NotificationType.REPLY] },
      target_id: { $in: commentIds },
    });
  }
}

export const notificationService = new NotificationService();