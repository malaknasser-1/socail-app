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
notificationRouter.patch("/:id/read", validate(idParamDto, "params"), notificationController.markAsRead);

export default notificationRouter;
