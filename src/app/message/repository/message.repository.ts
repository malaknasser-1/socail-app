import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IMessage } from "../interface/message.interface";
import { MessageModel } from "../model/message.model";

class MessageRepository extends AbstractRepository<IMessage> {
  constructor() {
    super(MessageModel);
  }

  findConversation(a: string, b: string, page: number, limit: number) {
    return this.find({
      $or: [
        { sender: a, receiver: b },
        { sender: b, receiver: a },
      ],
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("sender", "name avatar")
      .populate("receiver", "name avatar");
  }
}

export const messageRepository = new MessageRepository();