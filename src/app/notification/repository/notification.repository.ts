import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { INotification } from "../interface/notification.interface";
import { NotificationModel } from "../model/notification.model";

class NotificationRepository extends AbstractRepository<INotification> {
  constructor() {
    super(NotificationModel);
  }

  findByRecipient(recipientId: string, page: number, limit: number) {
    return this.find({ recipient_id: recipientId })
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("sender_id", "name avatar");
  }

  countUnread(recipientId: string) {
    return this.countDocuments({ recipient_id: recipientId, is_read: false });
  }

  markAllRead(recipientId: string) {
    return this.updateMany({ recipient_id: recipientId, is_read: false }, { $set: { is_read: true } });
  }
}

export const notificationRepository = new NotificationRepository();
