import { Schema, model } from "mongoose";
import { INotification } from "../interface/notification.interface";
import { NotificationType } from "../enum/notification-type.enum";

const notificationSchema = new Schema<INotification>(
  {
    recipient_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sender_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: Object.values(NotificationType), required: true },
    target_id: { type: Schema.Types.ObjectId, required: true },
    is_read: { type: Boolean, default: false, alias: "is_seen" },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
    toJSON: { virtuals: true },
  }
);

notificationSchema.virtual("notification_id").get(function () {
  return this._id;
});

notificationSchema.index({ recipient_id: 1, created_at: -1 });
notificationSchema.index({ recipient_id: 1, is_read: 1 });

export const NotificationModel = model<INotification>("Notification", notificationSchema);