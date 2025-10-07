/**
 * ChatSession Durable Object
 * Maintains conversation history and state for each user session
 */

import { Message, ChatSession as ChatSessionType } from './types';

export class ChatSession implements DurableObject {
  private state: DurableObjectState;
  private messages: Message[] = [];
  private sessionId: string = '';
  private createdAt: number = 0;
  private lastActivity: number = 0;

  constructor(state: DurableObjectState, env: Env) {
    this.state = state;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      switch (path) {
        case '/init':
          return await this.initialize(request);
        case '/messages':
          return await this.getMessages();
        case '/add-message':
          return await this.addMessage(request);
        case '/clear':
          return await this.clearHistory();
        default:
          return new Response('Not found', { status: 404 });
      }
    } catch (error) {
      return new Response(JSON.stringify({ error: String(error) }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }

  private async initialize(request: Request): Promise<Response> {
    const data = await request.json() as { sessionId: string };
    
    // Load existing state or create new
    const stored = await this.state.storage.get<ChatSessionType>('session');
    
    if (stored) {
      this.messages = stored.messages;
      this.sessionId = stored.sessionId;
      this.createdAt = stored.createdAt;
      this.lastActivity = stored.lastActivity;
    } else {
      this.sessionId = data.sessionId;
      this.createdAt = Date.now();
      this.lastActivity = Date.now();
      await this.saveState();
    }

    return new Response(JSON.stringify({
      sessionId: this.sessionId,
      messageCount: this.messages.length,
      createdAt: this.createdAt
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  private async getMessages(): Promise<Response> {
    return new Response(JSON.stringify({
      messages: this.messages,
      sessionId: this.sessionId,
      lastActivity: this.lastActivity
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  private async addMessage(request: Request): Promise<Response> {
    const message = await request.json() as Message;
    
    this.messages.push({
      ...message,
      timestamp: Date.now()
    });
    
    this.lastActivity = Date.now();
    await this.saveState();

    return new Response(JSON.stringify({
      success: true,
      messageCount: this.messages.length
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  private async clearHistory(): Promise<Response> {
    this.messages = [];
    this.lastActivity = Date.now();
    await this.saveState();

    return new Response(JSON.stringify({
      success: true,
      cleared: true
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  private async saveState(): Promise<void> {
    const session: ChatSessionType = {
      sessionId: this.sessionId,
      messages: this.messages,
      createdAt: this.createdAt,
      lastActivity: this.lastActivity
    };
    
    await this.state.storage.put('session', session);
  }
}
