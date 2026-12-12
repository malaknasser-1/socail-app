import { Response } from "express";
import { AuthRequest } from "../../../pkg/middleware/auth.middleware";
import { sendSuccess } from "../../../pkg/utils/response";
import { notificationService } from "../service/notification.service";
import { paginationDto } from "../../user/dto/user.dto";

class NotificationController {
  list = async (req: AuthRequest, res: Response) => {
    const { page, limit } = paginationDto.parse(req.query);
    sendSuccess(res, await notificationService.list(req.userId!, page, limit));
  };

  unreadCount = async (req: AuthRequest, res: Response) =>
    sendSuccess(res, await notificationService.unreadCount(req.userId!));

  markAsRead = async (req: AuthRequest, res: Response) =>
    sendSuccess(res, await notificationService.markAsRead(req.userId!, String(req.params.id)));

  remove = async (req: AuthRequest, res: Response) =>
    sendSuccess(res, await notificationService.remove(req.userId!, String(req.params.id)));

  markAllAsRead = async (req: AuthRequest, res: Response) =>
    sendSuccess(res, await notificationService.markAllAsRead(req.userId!));
}

export const notificationController = new NotificationController();