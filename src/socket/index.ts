import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { AppError } from "../pkg/errors/app-error";
import { verifyAccessToken } from "../pkg/utils/jwt";
import { messageService } from "../app/message/service/message.service";
import { sendMessageDto, typingDto } from "../app/message/dto/message.dto";

type Ack = (res: { ok: boolean; message?: unknown; error?: string }) => void;

const room = (userId: string) => `user:${userId}`;

const onlineUsers = new Map<string, number>();

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, { cors: { origin: "*" } });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token || typeof token !== "string") return next(new Error("Unauthorized"));
      const payload = verifyAccessToken(token.replace(/^Bearer /, ""));
      if (!payload.sub) return next(new Error("Unauthorized"));
      socket.data.userId = String(payload.sub);
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId: string = socket.data.userId;

    socket.join(room(userId));

    const connections = (onlineUsers.get(userId) ?? 0) + 1;
    onlineUsers.set(userId, connections);
    socket.emit("online_users", [...onlineUsers.keys()].filter((id) => id !== userId));
    if (connections === 1) socket.broadcast.emit("user_online", { userId });

    socket.on("send_message", async (payload: unknown, ack?: Ack) => {
      const reply: Ack = typeof ack === "function" ? ack : () => undefined;
      try {
        const dto = sendMessageDto.parse(payload);
        const message = await messageService.send(userId, dto);
        io.to(room(dto.receiverId)).emit("new_message", message);
        reply({ ok: true, message });
      } catch (err: any) {
        const error =
          err instanceof AppError
            ? err.message
            : err?.name === "ZodError"
              ? err.issues.map((i: any) => i.message).join(", ")
              : "Failed to send message";
        if (!(err instanceof AppError) && err?.name !== "ZodError") console.error(err);
        reply({ ok: false, error });
        if (typeof ack !== "function") socket.emit("message_error", { error });
      }
    });

    socket.on("typing", (payload: unknown) => {
      const parsed = typingDto.safeParse(payload);
      if (!parsed.success) return;
      io.to(room(parsed.data.receiverId)).emit("user_typing", {
        userId,
        isTyping: parsed.data.isTyping ?? true,
      });
    });

    socket.on("disconnect", () => {
      const left = (onlineUsers.get(userId) ?? 1) - 1;
      if (left <= 0) {
        onlineUsers.delete(userId);
        io.emit("user_offline", { userId, lastSeen: new Date().toISOString() });
      } else {
        onlineUsers.set(userId, left);
      }
    });
  });

  return io;
};