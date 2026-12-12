import { Router } from "express";
import { authenticate } from "../../pkg/middleware/auth.middleware";
import { validate } from "../../pkg/middleware/validate.middleware";
import { idParamDto } from "../user/dto/user.dto";
import { notificationController } from "./controller/notification.controller";

const notificationRouter = Router();
notificationRouter.use(authenticate);

notificationRouter.get("/", notificationController.list);
notificationRouter.get("/unread-count", notificationController.unreadCount);
notificationRouter.patch("/read-all", notificationController.markAllAsRead);
notificationRouter.patch("/seen-all", notificationController.markAllAsRead);
notificationRouter.patch("/:id/read", validate(idParamDto, "params"), notificationController.markAsRead);
notificationRouter.patch("/:id/seen", validate(idParamDto, "params"), notificationController.markAsRead);
notificationRouter.delete("/:id", validate(idParamDto, "params"), notificationController.remove);

export default notificationRouter;