import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class MessagingService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepo: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepo: Repository<Message>,
    private usersService: UsersService,
  ) {}

  async createConversation(userId: string, recipientId: string) {
    const all = await this.conversationRepo.find();
    const existing = all.find(c => 
      c.participantIds.includes(userId) && c.participantIds.includes(recipientId)
    );
    if (existing) return existing;

    const conversation = this.conversationRepo.create({
      participantIds: [userId, recipientId],
    });
    return this.conversationRepo.save(conversation);
  }

  async getMyConversations(userId: string) {
    const conversations = await this.conversationRepo.createQueryBuilder('c')
      .where('c.participantIds LIKE :userId', { userId: `%${userId}%` })
      .orderBy('c.updatedAt', 'DESC')
      .getMany();

    const list = await Promise.all(conversations.map(async (c) => {
      const otherId = c.participantIds.find(id => id !== userId);
      const otherUser = otherId ? await this.usersService.findOne(otherId).catch(() => null) : null;
      
      return {
        ...c,
        participant: otherUser ? {
          id: otherUser.id,
          name: `${otherUser.firstName || ''} ${otherUser.lastName || ''}`.trim() || otherUser.email,
          role: otherUser.role,
          avatar: otherUser.profileImage,
          status: otherUser.status === 'active' ? 'online' : 'offline',
        } : null
      };
    }));

    return list.filter(item => item.participant !== null);
  }

  async getMessages(conversationId: string) {
    return this.messageRepo.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      relations: ['sender'],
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

    conversation.lastMessageContent = content;
    await this.conversationRepo.save(conversation);

    return message;
  }
}

