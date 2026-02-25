export enum Role {
  User = 'user',
  ChatBot = 'chatbot'
}
export class StartingChatRequest {
  constructor(
    public content: string,
    public pgn: string,
    public fen: string
  ) {}
}

export class StartingChatRequestWithoutBoard {
  constructor(public content: string) {}
}

export class StartingChatResponse {
  constructor(
    public recent_message: ChatBotResponse,
    public id: string
  ) {}
}

export class ChatResponse {
  constructor(
    public content: string,
  ) {}
}

export class ChatRequest {
  constructor(
    public conversation_id: string,
    public content: string,
    public pgn: string,
    public fen: string
  ) {}
}

export class ChatRequestWithoutBoard {
  constructor(
    public conversation_id: string,
    public content: string
  ) {}
}

export class ContinueChatResponse {
  constructor(public recent_message: ChatBotResponse) {}
}

export class ChatBotResponse {
  constructor(
    public role: Role,
    public content: string,
    public pgn: string,
    public fen: string,
    public timestamp: string,
    public id: string
  ) {}
}

export class UpdatedConversationRequest {
  constructor(
    public is_pinned: boolean,
    public title: string
  ) {}
}

export class UpdatedConversationResposne {
  constructor(
    public is_pinned: boolean,
    public title: string
  ) {}
}
export class ConversationResponse {
  constructor(
    public id: string,
    public title: string,
    public start_timestamp: string,
    public recent_message_id: string,
    public recent_timestamp: string,
    public is_pinned: boolean
  ) {}
}

export class MessageResponse {
  constructor(
    public conversation_id: string,
    public role: string,
    public timestamp: string,
    public id: string,
    public in_response_to_id: string,
    public content: string,
    public fen: string,
    public pgn: string,
    public rating: number
  ) {}
}

export class UpdatedMessageRequest {
  constructor(public rating: number) {}
}

export class UpdatedMessageResponse {
  constructor(public rating: number) {}
}

export interface Message {
  role: Role;
  content: string;
  fen: string;
  pgn: string;
}

export interface UserMessage extends Message {
  role: Role.User;
  isLoading: boolean;
}

export interface ChatBotMessage extends Message {
  role: Role.ChatBot;
  rating: number;
  id: string;
  isLoading: boolean;
}

export class MessageFactory {
  static createUserMessage(
    content: string,
    fen: string,
    pgn: string
  ): UserMessage {
    return {
      role: Role.User,
      isLoading: true,
      content,
      fen,
      pgn
    };
  }

  static createChatBotMessage(
    content: string,
    fen: string,
    pgn: string,
    rating: number,
    id: string
  ): ChatBotMessage {
    return {
      role: Role.ChatBot,
      isLoading: true,
      content,
      fen,
      pgn,
      rating,
      id
    };
  }
}
