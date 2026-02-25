import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  StartingChatRequest,
  StartingChatResponse,
  StartingChatRequestWithoutBoard,
  ChatRequest,
  ContinueChatResponse,
  ChatRequestWithoutBoard,
  ConversationResponse,
  UpdatedConversationRequest,
  UpdatedConversationResposne,
  MessageResponse,
  UpdatedMessageRequest,
  UpdatedMessageResponse,
  ChatResponse,
  ChatBotResponse,
  Role
} from '../models/chat.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MateXService {
  private conversationsBaseUrl = `${environment.services.matex.path}/conversations`;
  private matexBaseUrl = `${environment.services.matex.path}/api/v1/mateX`;
  private readonly http = inject(HttpClient);
  // constructor(private http: HttpClient) { }


  private getQueryParams(data: StartingChatRequest | ChatRequest): HttpParams {
    const queryParams = new HttpParams()
      .set('content', data.content)
      .set('fen', data.fen)
      .set('pgn', data.pgn);

    return queryParams;
  }

  private getQueryParamsWithoutBoard(
    data: StartingChatRequestWithoutBoard | ChatRequestWithoutBoard
  ): HttpParams {
    const queryParams = new HttpParams().set('content', data.content);

    return queryParams;
  }

  startConversation(startingChatRequest: StartingChatRequest): Observable<ChatBotResponse> {
    const queryParams = this.getQueryParams(startingChatRequest);
    const url = `${this.matexBaseUrl}?${queryParams.toString()}`;
    
    return this.http.post<ChatResponse>(url, null).pipe(
      map(response => {
        // Assuming you have the necessary data to initialize these variables
        const role = Role.ChatBot;
        const pgn = '';
        const fen = '';
        const timestamp = '';
        const id = '';
        
        // Creating a new instance of ChatBotResponse with the mapped content
        return new ChatBotResponse(role, response.content, pgn, fen, timestamp, id);
      })
    );
  }
  
  startConversationWithoutBoard(
    startingChatRequestWitoutRequest: StartingChatRequestWithoutBoard
  ): Observable<StartingChatResponse> {
    const queryParams = this.getQueryParamsWithoutBoard(
      startingChatRequestWitoutRequest
    );
    const url = `${this.matexBaseUrl}?${queryParams.toString()}`;
    return this.http.post<StartingChatResponse>(url,null);
  }

  continueConversation(
    chatRequest: ChatRequest
  ): Observable<ContinueChatResponse> {
    const queryParams = this.getQueryParams(chatRequest);
    const url = `${this.matexBaseUrl}/${
      chatRequest.conversation_id
    }?${queryParams.toString()}`;
    return this.http.patch<ContinueChatResponse>(url,null);
  }

  continueConversationWithoutBoard(
    chatRequestWithoutBoard: ChatRequestWithoutBoard
  ): Observable<ContinueChatResponse> {
    const queryParams = this.getQueryParamsWithoutBoard(
      chatRequestWithoutBoard
    );
    const url = `${this.matexBaseUrl}/${
      chatRequestWithoutBoard.conversation_id
    }?${queryParams.toString()}`;
    return this.http.patch<ContinueChatResponse>(url,null);
  }

  getConversations(): Observable<ConversationResponse[]> {
    const url = `${this.conversationsBaseUrl}`;
    return this.http.get<ConversationResponse[]>(url);
  }

  getConversationById(
    conversationId: string
  ): Observable<ConversationResponse> {
    const url = `${this.conversationsBaseUrl}/${conversationId}`;
    return this.http.get<ConversationResponse>(url);
  }

  deleteConversationById(conversationId: string) {
    const url = `${this.conversationsBaseUrl}/${conversationId}`;
    return this.http.delete(url);
  }

  updateConversationById(
    conversationId: string,
    data: UpdatedConversationRequest
  ): Observable<UpdatedConversationResposne> {
    const url = `${this.conversationsBaseUrl}/${conversationId}`;
    return this.http.patch<UpdatedConversationResposne>(url, data);
  }

  getMessageById(
    conversationId: string,
    messageId: string
  ): Observable<MessageResponse> {
    const url = `${this.conversationsBaseUrl}/${conversationId}/messages/${messageId}`;
    return this.http.get<MessageResponse>(url);
  }

  updateMessageById(
    conversationId: string,
    messageId: string,
    data: UpdatedMessageRequest
  ): Observable<UpdatedMessageResponse> {
    const url = `${this.conversationsBaseUrl}/${conversationId}/messages/${messageId}`;
    return this.http.patch<UpdatedMessageResponse>(url, data);
  }
}
