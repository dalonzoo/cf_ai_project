/**
 * Type definitions for the Cloudflare AI-powered Task Assistant
 */

export interface Env {
  AI: Ai;
  CHAT_SESSIONS: DurableObjectNamespace;
  TASK_WORKFLOW: Workflow;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  sessionId: string;
  messages: Message[];
  createdAt: number;
  lastActivity: number;
}

export interface TaskRequest {
  sessionId: string;
  task: string;
  context?: string;
}

export interface TaskResponse {
  success: boolean;
  response: string;
  sessionId: string;
  steps?: string[];
}

export interface WorkflowStep {
  name: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  result?: string;
}
