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
  // بتتنده من أي service تاني. فشلها ما يوقفش العملية الأساسية (follow / comment)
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
    return notificationRepository.findByRecipient(userId, page, limit);
  }

  async unreadCount(userId: string) {
    return { unreadCount: await notificationRepository.countUnread(userId) };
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
    return { message: "All notifications marked as read" };
  }
}

export const notificationService = new NotificationService();
