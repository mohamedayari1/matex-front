import {
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  inject
} from '@angular/core';
import {
  HistoryMove,
  MoveChange,
  NgxChessBoardComponent
} from 'ngx-chess-board';
import { MateXService } from '../../../services/mate-x.service';
import {
  ConversationResponse,
  StartingChatRequest,
  ChatRequestWithoutBoard,
  ContinueChatResponse,
  ChatRequest,
  MessageFactory,
  ChatBotResponse,
  UpdatedConversationRequest,
  UpdatedConversationResposne,
  MessageResponse,
  ChatBotMessage,
  UpdatedMessageRequest,
  UpdatedMessageResponse,
  Role,
  Message,
  UserMessage,
} from '../../../models/chat.model';
import { Chess, Move } from 'chess.js';

@Component({
  selector: 'app-mate-x',
  templateUrl: './mate-x.component.html',
  styleUrls: ['./mate-x.component.scss']
})
export class MateXComponent implements AfterViewInit, OnInit, AfterViewChecked {
  @ViewChild('chessBoard') chessBoard!: NgxChessBoardComponent;
  @ViewChild('chessBoardContainer') chessBoardContainer!: ElementRef;
  @ViewChild('chatContainer') chatContainer!: ElementRef;
  @ViewChildren('messageElement') messageElements!: QueryList<ElementRef>;
  @ViewChild('pgnTextarea') pgnTextarea!: ElementRef<HTMLTextAreaElement>;

  private readonly mateXService = inject(MateXService);
  private readonly cdr = inject(ChangeDetectorRef);
  test = "test"
  chessBoardSize = 400; // Default size given by NgxChessBoard
  currentMoveNumber = 0;
  maxMoveNumber = 0;

  lightTileColor = '#F6B80D';
  darkTileColor = '#FFFFFF';

  isChatExpanded = false;
  isAssistancePopUpActive = false;
  isChessBoardActive = true;
  lastPgnInConversation = false;
  movingChessPieceForwad = false;

  userInput = '';
  conversation_id = '';
  pgnPosition = '';
  fenPosition = '';
  selectedConversationTitle = '';

  chatMessages: (UserMessage | ChatBotMessage)[] = [];
  conversationsData: ConversationResponse[] = [];
  pinnedConversations: ConversationResponse[] = [];
  unpinnedConversations: ConversationResponse[] = [];

  boardHistory: HistoryMove[] = [];
  boardLogicHistory: Move[] = [];

  chess = new Chess();

  ngOnInit() {
    this.fenPosition = this.chess.fen();
    this.pgnPosition = this.chess.pgn();
  }

  ngAfterViewInit() {
    this.setChessBoardSize();

    this.messageElements.changes.subscribe(() => {
      this.scrollToBottom();
    });
    this.cdr.detectChanges(); // trigger change detection
  }

  ngAfterViewChecked() {
    this.scrollToBottomInPGNTextErea();
  }

  @HostListener('window:resize')
  onResize() {
    this.setChessBoardSize();
  }

  setChessBoardSize() {
    console.log('chessboardcontainer',this.chessBoardContainer)
    if (this.chessBoardContainer) {
      this.chessBoardSize = this.chessBoardContainer.nativeElement.clientWidth;
      if (this.chessBoard) {
        this.chessBoard.size = this.chessBoardSize;
      }
    }
  }

  toggleChatExpansion() {
    this.isChatExpanded = !this.isChatExpanded;
  }

  toggleToConversationsHistory() {
    this.isChessBoardActive = false;
    this.setChessBoardSize();
  }

  toggleToChessBoard() {
    this.isChessBoardActive = true;
    this.setChessBoardSize();
  }

  scrollToBottom() {
    const container = this.chatContainer.nativeElement;
    container.scrollTop = container.scrollHeight;
  }

  scrollToBottomInPGNTextErea() {
    if (this.pgnTextarea) {
      this.pgnTextarea.nativeElement.scrollTop =
        this.pgnTextarea.nativeElement.scrollHeight;
    }
  }

  public moveCallback(move: MoveChange): void {
    if (this.movingChessPieceForwad) {
      return;
    }

    const movePositionStr: string = move.pgn.pgn;
    const moves: string[] = movePositionStr.split(/\s+/);
    const san: string = moves[moves.length - 1];

    this.currentMoveNumber++;

    if (this.currentMoveNumber <= this.boardLogicHistory.length) {
      if (san !== this.boardLogicHistory[this.currentMoveNumber - 1].san) {
        for (
          let i = 0;
          i < this.boardLogicHistory.length - this.currentMoveNumber + 1;
          ++i
        ) {
          this.chess.undo();
        }
      }
    }

    this.chess.move(san);

    this.boardLogicHistory = this.chess.history({ verbose: true });
    this.maxMoveNumber = Math.max(
      this.maxMoveNumber,
      this.boardLogicHistory.length
    );

    this.boardHistory = this.chessBoard.getMoveHistory();

    this.updatePositions();
  }

  moveForward(): void {
    if (this.currentMoveNumber >= this.maxMoveNumber) {
      return;
    }

    this.movingChessPieceForwad = true;

    if (this.boardHistory.length > this.chessBoard.getMoveHistory().length) {
      this.chessBoard.move(
        this.boardHistory[this.chessBoard.getMoveHistory().length].move
      );
    }

    this.movingChessPieceForwad = false;
    this.currentMoveNumber++;

    this.fenPosition = this.boardLogicHistory[this.currentMoveNumber - 1].after;
  }

  undoMove(): void {
    if (this.currentMoveNumber === 0) {
      return;
    }

    this.currentMoveNumber--;
    this.chessBoard.undo();

    if (this.currentMoveNumber === 0) {
      this.fenPosition = this.boardLogicHistory[0].before;
      return;
    }

    this.fenPosition = this.boardLogicHistory[this.currentMoveNumber - 1].after;
  }

  setFEN(fenPosition: string) {
    this.inizializeNewBoard();
    this.chessBoard.setFEN(fenPosition);
    this.chess.load(fenPosition);
    this.updatePositions();
    this.scrollToBottomInPGNTextErea();
  }

  setPGN(pgnPosition: string) {
    this.inizializeNewBoard();
    this.chessBoard.setPGN(pgnPosition);
    this.chess.loadPgn(pgnPosition);
    this.updatePositions();
    this.scrollToBottomInPGNTextErea();
  }

  updatePositions(): void {
    this.fenPosition = this.chess.fen();
    this.pgnPosition = this.chess.pgn({ newline: '\n' });
  }

  inizializeNewBoard(): void {
    this.chess.reset();
    this.currentMoveNumber = 0;
    this.maxMoveNumber = 0;
    this.boardHistory = [];
    this.undoBoardHistory();
  }

  undoBoardHistory(): void {
    while (this.chessBoard.getMoveHistory().length > 0) {
      this.chessBoard.undo();
    }

    return;
  }

  moveToFirst(): void {
    while (this.chessBoard.getMoveHistory().length > 0) {
      this.undoMove();
    }
    return;
  }

  moveToEnd(): void {
    while (this.chessBoard.getMoveHistory().length < this.boardHistory.length) {
      this.moveForward();
    }
    return;
  }

  // startConversation() {
  //   this.addUserMessage();

  //   const index = this.chatMessages.length - 1;

  //   if (this.isChatExpanded) {
  //     const startingChatRequestWithoutBoard =
  //       new StartingChatRequestWithoutBoard(this.userInput);

  //     this.mateXService
  //       .startConversationWithoutBoard(startingChatRequestWithoutBoard)
  //       .subscribe((startingChatResponse: StartingChatResponse) => {
  //         this.updateMessageLoadingStatus(index, false);
  //         this.conversation_id = startingChatResponse.id;
  //         this.addChatBotResponse(startingChatResponse.recent_message);

  //         //TODO: in case of bot respone
  //         const pgnFromChatBotResponse =
  //           startingChatResponse.recent_message.pgn;
  //         if (pgnFromChatBotResponse !== null) {
  //           this.setPGN(pgnFromChatBotResponse);
  //         }
  //       });
  //   } else {
  //     const startingChatRequest = new StartingChatRequest(
  //       this.userInput,
  //       this.pgnPosition,
  //       this.fenPosition
  //     );

  //     this.mateXService
  //       .startConversation(startingChatRequest)
  //       .subscribe((startingChatResponse: StartingChatResponse) => {
  //         this.updateMessageLoadingStatus(index, false);
  //         this.conversation_id = startingChatResponse.id;
  //         this.addChatBotResponse(startingChatResponse.recent_message);

  //         //TODO: in case of bot respone
  //         const pgnFromChatBotResponse =
  //           startingChatResponse.recent_message.pgn;
  //         if (pgnFromChatBotResponse !== null) {
  //           this.setPGN(pgnFromChatBotResponse);
  //         }
  //       });
  //   }
  // }

  startConversation() {
    this.addUserMessage();

    const index = this.chatMessages.length - 1;

      const startingChatRequest = new StartingChatRequest(
        this.userInput,
        this.pgnPosition,
        this.fenPosition
      );

      this.mateXService
        .startConversation(startingChatRequest)
        .subscribe((chatResponse) => {
          this.updateMessageLoadingStatus(index, false);
          this.addChatBotResponse(chatResponse);

        });
    
  }

   continueConversation() {
    this.addUserMessage();

    const index = this.chatMessages.length - 1;

    if (this.isChatExpanded) {
      const chatRequestWithoutBoard = new ChatRequestWithoutBoard(
        this.conversation_id,
        this.userInput
      );

      this.mateXService
        .continueConversationWithoutBoard(chatRequestWithoutBoard)
        .subscribe((continueChatResponse: ContinueChatResponse) => {
          this.updateMessageLoadingStatus(index, false);
          this.addChatBotResponse(continueChatResponse.recent_message);

          //TODO: in case of bot respone
          const pgnFromChatBotResponse =
            continueChatResponse.recent_message.pgn;
          if (pgnFromChatBotResponse !== null) {
            this.setPGN(pgnFromChatBotResponse);
          }
        });
    } else {
      const chatRequest = new ChatRequest(
        this.conversation_id,
        this.userInput,
        this.pgnPosition,
        this.fenPosition
      );

      this.mateXService
        .continueConversation(chatRequest)
        .subscribe((continueChatResponse: ContinueChatResponse) => {
          this.updateMessageLoadingStatus(index, false);
          this.addChatBotResponse(continueChatResponse.recent_message);

          //TODO: in case of bot respone
          const pgnFromChatBotResponse =
            continueChatResponse.recent_message.pgn;
          if (pgnFromChatBotResponse !== null) {
            this.setPGN(pgnFromChatBotResponse);
          }
        });
    }
  }

  addUserMessage() {
    const userMessage = MessageFactory.createUserMessage(
      this.userInput,
      this.fenPosition,
      this.pgnPosition
    );
    this.chatMessages.push(userMessage);
  }

  addChatBotResponse(chatBotResponse: ChatBotResponse) {
    const chatBotMessage = MessageFactory.createChatBotMessage(
      chatBotResponse.content,
      chatBotResponse.fen,
      chatBotResponse.pgn,
      0,
      chatBotResponse.id
    );
    this.chatMessages.push({ ...chatBotMessage, isLoading: false });
  }

  private updateMessageLoadingStatus(index: number, isLoading: boolean) {
    const message = this.chatMessages[index];
    if (message) {
      this.chatMessages[index] = { ...message, isLoading };
    }
  }

  sendMessage() {
    // if (this.chatMessages.length === 0) {
    //   this.startConversation();
    // } else {
    //   this.continueConversation();
    // }
    this.startConversation();

    this.userInput = '';
  }

  getConversation() {
    this.mateXService.getConversations().subscribe(
      (conversationResponse: ConversationResponse[]) => {
        this.conversationsData = conversationResponse;
        this.pinnedConversations = this.conversationsData.filter(
          (conversation) => conversation.is_pinned
        );
        this.unpinnedConversations = this.conversationsData.filter(
          (conversation) => !conversation.is_pinned
        );
      },
      (error) => {
        console.error('Error fetching conversation:', error);
      }
    );
  }

  deleteConversationById(conversation: ConversationResponse) {
    this.deleteConversationinServer(conversation);

    this.deleteConversationinLocal(conversation);
  }

  deleteConversationinLocal(conversation: ConversationResponse) {
    const index = this.conversationsData.findIndex(
      (c) => c.id === conversation.id
    );
    if (index !== -1) {
      this.conversationsData.splice(index, 1);
    }

    const indexPinned = this.pinnedConversations.findIndex(
      (c) => c.id === conversation.id
    );
    if (indexPinned !== -1) {
      this.pinnedConversations.splice(indexPinned, 1);
    }

    const indexUnpinned = this.unpinnedConversations.findIndex(
      (c) => c.id === conversation.id
    );
    if (indexUnpinned !== -1) {
      this.unpinnedConversations.splice(indexUnpinned, 1);
    }
  }

  deleteConversationinServer(conversation: ConversationResponse) {
    this.mateXService.deleteConversationById(conversation.id).subscribe(
      (response) => {
        console.log('Conversation deleted:', response);
      },
      (error) => {
        console.error('Error deleting conversation:', error);
      }
    );
  }

  updatePinnedConversationById(conversation: ConversationResponse) {
    this.updatePinnedConversationinServer(conversation);

    this.updatePinnedConversationinLocal(conversation);
  }

  updatePinnedConversationinLocal(conversation: ConversationResponse) {
    const index = this.conversationsData.findIndex(
      (c) => c.id === conversation.id
    );
    this.conversationsData[index].is_pinned =
      !this.conversationsData[index].is_pinned;
    this.pinnedConversations = this.conversationsData.filter(
      (conv) => conv.is_pinned
    );
    this.unpinnedConversations = this.conversationsData.filter(
      (conv) => !conv.is_pinned
    );
  }

  updatePinnedConversationinServer(conversation: ConversationResponse) {
    const updatedConsersationRequest: UpdatedConversationRequest = {
      is_pinned: !conversation.is_pinned,
      title: conversation.title
    };

    this.mateXService
      .updateConversationById(conversation.id, updatedConsersationRequest)
      .subscribe(
        (updatedConsersationResponse: UpdatedConversationResposne) => {
          console.log('Conversation updated:', updatedConsersationResponse);
        },
        (error) => {
          console.error('Error updating conversation:', error);
        }
      );
  }

  updateConversationTitleById(conversation: ConversationResponse) {
    const updatedConsersationRequest: UpdatedConversationRequest = {
      is_pinned: conversation.is_pinned,
      title: conversation.title
    };

    this.mateXService
      .updateConversationById(conversation.id, updatedConsersationRequest)
      .subscribe(
        (updatedConsersationResponse: UpdatedConversationResposne) => {
          console.log('Conversation updated:', updatedConsersationResponse);
        },
        (error) => {
          console.error('Error updating conversation:', error);
        }
      );
  }

  getMessageById(conversation: ConversationResponse) {
    this.mateXService
      .getMessageById(conversation.id, conversation.recent_message_id)
      .subscribe(
        (messageResponse: MessageResponse) => {
          console.log('Message by ID:', messageResponse);
        },
        (error) => {
          console.error('Error fetching message by ID:', error);
        }
      );
  }

  updateMessageRating(message: ChatBotMessage, rating: number) {
    if (!message.rating) {
      this.updateMessageRatingInLocal(message, rating);

      this.updateMessageRatingInServer(message, rating);
    }
  }

  private updateMessageRatingInLocal(message: ChatBotMessage, rating: number) {
    message.rating = rating;
  }

  private updateMessageRatingInServer(message: ChatBotMessage, rating: number) {
    const updatedMessageRequest: UpdatedMessageRequest = {
      rating: rating
    };

    this.mateXService
      .updateMessageById(
        this.conversation_id,
        message.id,
        updatedMessageRequest
      )
      .subscribe(
        (updatedMessageResponse: UpdatedMessageResponse) => {
          console.log('Message updated:', updatedMessageResponse);
        },
        (error) => {
          console.error('Error updating message:', error);
        }
      );
  }

  getMessagesRecursive(conversation_id: string, message_id: string) {
    this.conversation_id = conversation_id;
    this.lastPgnInConversation = false;
    this.chatMessages = [];

    const fetchMessages = (currentMessageId: string) => {
      this.mateXService
        .getMessageById(conversation_id, currentMessageId)
        .subscribe(
          (messageResponse: MessageResponse) => {
            console.log('Message by ID:', messageResponse);

            if (messageResponse.role === Role.User) {
              const userMessage = MessageFactory.createUserMessage(
                messageResponse.content,
                messageResponse.fen,
                messageResponse.pgn
              );
              this.chatMessages.unshift({ ...userMessage, isLoading: false });
            } else {
              const chatBotMessage = MessageFactory.createChatBotMessage(
                messageResponse.content,
                messageResponse.fen,
                messageResponse.pgn,
                messageResponse.rating,
                messageResponse.id
              );
              this.chatMessages.unshift(chatBotMessage);
            }

            if (!this.lastPgnInConversation && messageResponse.pgn !== null) {
              this.setPGN(messageResponse.pgn);
              this.lastPgnInConversation = true;
            }

            if (messageResponse.in_response_to_id) {
              fetchMessages(messageResponse.in_response_to_id);
            } else {
              return;
            }
          },
          (error) => {
            console.error('Error fetching message by ID:', error);
          }
        );
    };

    fetchMessages(message_id);
  }

  copyMessageContent(content: string) {
    const textarea = document.createElement('textarea');
    textarea.value = content;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }

  updateSelectedConversationTitle(title: string) {
    this.selectedConversationTitle = title;
  }

  startNewDiscussion(): void {
    this.chatMessages = [];
  }

  updateBoardFromMessage(message: Message): void {
    if (message.pgn !== null) {
      this.setPGN(message.pgn);
    }
  }

  getCustomPieceIcons() {
    const pieceIcons = {
      whiteKingUrl: 'assets/img/icon/pieces/Piece=King, Side=White.png',
      whiteQueenUrl: 'assets/img/icon/pieces/Piece=Queen, Side=White.png',
      whiteKnightUrl: 'assets/img/icon/pieces/Piece=Knight, Side=White.png',
      whiteRookUrl: 'assets/img/icon/pieces/Piece=Rook, Side=White.png',
      whitePawnUrl: 'assets/img/icon/pieces/Piece=Pawn, Side=White.png',
      whiteBishopUrl: 'assets/img/icon/pieces/Piece=Bishop, Side=White.png',
      blackKingUrl: 'assets/img/icon/pieces/Piece=King, Side=Black.png',
      blackQueenUrl: 'assets/img/icon/pieces/Piece=Queen, Side=Black.png',
      blackKnightUrl: 'assets/img/icon/pieces/Piece=Knight, Side=Black.png',
      blackRookUrl: 'assets/img/icon/pieces/Piece=Rook, Side=Black.png',
      blackPawnUrl: 'assets/img/icon/pieces/Piece=Pawn, Side=Black.png',
      blackBishopUrl: 'assets/img/icon/pieces/Piece=Bishop, Side=Black.png'
    };
    return pieceIcons;
  }
}