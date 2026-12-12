import { Types } from "mongoose";
import { NotificationType } from "../enum/notification-type.enum";

export interface INotification {
  _id?: Types.ObjectId;
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: NotificationType;
  target_id: Types.ObjectId;
  is_read: boolean;
  is_seen?: boolean;
  created_at?: Date;
}