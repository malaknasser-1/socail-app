import { Types } from "mongoose";
import { AppError } from "../../../pkg/errors/app-error";
import { userRepository } from "../../user/repository/user.repository";
import { messageRepository } from "../repository/message.repository";
import { SendMessageDto } from "../dto/message.dto";

class MessageService {
  async send(senderId: string, dto: SendMessageDto) {
    if (senderId === dto.receiverId) throw new AppError("You cannot message yourself", 400);
    const receiver = await userRepository.findById(dto.receiverId);
    if (!receiver) throw new AppError("Receiver not found", 404);

    const message = await messageRepository.create({
      sender: new Types.ObjectId(senderId),
      receiver: new Types.ObjectId(dto.receiverId),
      content: dto.content,
    });
    return {
      id: message.id as string,
      sender: senderId,
      receiver: dto.receiverId,
      content: message.content,
      createdAt: message.createdAt,
    };
  }

  async history(userId: string, otherId: string, page: number, limit: number) {
    const messages = await messageRepository.findConversation(userId, otherId, page, limit);
    return messages.reverse();
  }
}

export const messageService = new MessageService();