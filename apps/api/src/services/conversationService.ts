import type {
  ConnectRepository,
  ConversationSummary,
  MessageRecord,
} from '../repositories/types';
import { badRequest, forbidden, notFound } from '../utils/errors';

/**
 * 1:1 chat. Polling-friendly REST: clients re-GET messages / conversations
 * on an interval. Realtime (WebSocket / Supabase Realtime) is the documented
 * next step — see docs/CONNECT_APP.md.
 */
export class ConversationService {
  constructor(private readonly repo: ConnectRepository) {}

  private serializeMessage(message: MessageRecord) {
    return {
      id: message.id,
      senderId: message.senderId,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
    };
  }

  private serializeSummary(summary: ConversationSummary) {
    return {
      id: summary.id,
      otherUser: summary.otherUser,
      lastMessage: summary.lastMessage ? this.serializeMessage(summary.lastMessage) : null,
      updatedAt: summary.updatedAt.toISOString(),
    };
  }

  async start(viewerId: string, otherUserId: string) {
    if (viewerId === otherUserId) {
      throw badRequest('self_chat', 'You cannot start a conversation with yourself.');
    }
    const other = await this.repo.findUserById(otherUserId);
    if (!other) throw notFound('user_not_found', 'That user does not exist.');
    const otherProfile = await this.repo.findProfileByUserId(otherUserId);
    if (!otherProfile) {
      throw badRequest('profile_incomplete', 'That user has not finished setting up their profile yet.');
    }

    const existing = await this.repo.findConversationBetween(viewerId, otherUserId);
    const conversation = existing ?? (await this.repo.createConversation(viewerId, otherUserId));
    const summary = await this.repo.conversationSummary(conversation.id, viewerId);
    return { conversation: this.serializeSummary(summary as ConversationSummary) };
  }

  async list(viewerId: string) {
    const conversations = await this.repo.listConversations(viewerId);
    return { conversations: conversations.map((summary) => this.serializeSummary(summary)) };
  }

  private async requireParticipant(conversationId: string, viewerId: string) {
    const conversation = await this.repo.getConversation(conversationId);
    if (!conversation) throw notFound('conversation_not_found', 'That conversation does not exist.');
    if (!conversation.participantIds.includes(viewerId)) {
      throw forbidden('not_a_participant', 'You are not part of this conversation.');
    }
    return conversation;
  }

  async messages(viewerId: string, conversationId: string) {
    await this.requireParticipant(conversationId, viewerId);
    const messages = await this.repo.listMessages(conversationId, 100);
    return { messages: messages.map((message) => this.serializeMessage(message)) };
  }

  async send(viewerId: string, conversationId: string, body: string) {
    await this.requireParticipant(conversationId, viewerId);
    const message = await this.repo.createMessage({ conversationId, senderId: viewerId, body });
    return { message: this.serializeMessage(message) };
  }
}
