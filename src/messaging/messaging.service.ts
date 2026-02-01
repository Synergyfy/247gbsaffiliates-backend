import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';

@Injectable()
export class MessagingService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepo: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepo: Repository<Message>,
  ) {}

  async createConversation(userId: string, recipientId: string) {
    // Check if exists
    // Simplification: Not checking existing conversation for this pair in this draft
    const conversation = this.conversationRepo.create({
      participantIds: [userId, recipientId],
    });
    return this.conversationRepo.save(conversation);
  }

  async getMyConversations(userId: string) {
    // Note: simple-array finding in TypeORM Postgres can be tricky, using LIKE for simplicity
    return this.conversationRepo.createQueryBuilder('c')
      .where('c.participantIds LIKE :userId', { userId: `%${userId}%` })
      .orderBy('c.updatedAt', 'DESC')
      .getMany();
  }

  async getMessages(conversationId: string) {
    return this.messageRepo.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
    });
  }

  async sendMessage(senderId: string, conversationId: string, content: string) {
    const conversation = await this.conversationRepo.findOne({ where: { id: conversationId } });
    if (!conversation) throw new NotFoundException('Conversation not found');

    const message = this.messageRepo.create({
      conversationId,
      senderId,
      content,
    });

    await this.messageRepo.save(message);

    // Update conversation
    conversation.lastMessageContent = content;
    await this.conversationRepo.save(conversation);

    return message;
  }
}

