/**
 * Main Worker Entry Point
 * Handles HTTP requests and coordinates between AI, Durable Objects, and Workflows
 */

import { Env, Message, TaskRequest, TaskResponse } from './types';
import { ChatSession } from './session';
import { TaskWorkflow } from './workflow';

export { ChatSession, TaskWorkflow };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS headers for frontend
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // Route handlers
      if (path === '/api/chat' && request.method === 'POST') {
        return await handleChat(request, env, corsHeaders);
      }
      
      if (path === '/api/task' && request.method === 'POST') {
        return await handleTask(request, env, corsHeaders);
      }
      
      if (path === '/api/session/history' && request.method === 'GET') {
        return await handleSessionHistory(request, env, corsHeaders);
      }
      
      if (path === '/api/session/clear' && request.method === 'POST') {
        return await handleClearSession(request, env, corsHeaders);
      }

      if (path === '/api/health') {
        return new Response(JSON.stringify({ 
          status: 'healthy',
          timestamp: Date.now(),
          services: {
            ai: 'available',
            durableObjects: 'available',
            workflows: 'available'
          }
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Return 404 for unknown routes
      return new Response('Not Found', { 
        status: 404,
        headers: corsHeaders
      });

    } catch (error) {
      console.error('Error:', error);
      return new Response(JSON.stringify({ 
        error: 'Internal Server Error',
        message: String(error)
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  },
};

/**
 * Handle chat messages using Workers AI (Llama 3.3)
 */
async function handleChat(request: Request, env: Env, corsHeaders: Record<string, string>): Promise<Response> {
  const body = await request.json() as { sessionId: string; message: string };
  const { sessionId, message } = body;

  if (!sessionId || !message) {
    return new Response(JSON.stringify({ error: 'Missing sessionId or message' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  // Get or create session
  const id = env.CHAT_SESSIONS.idFromName(sessionId);
  const stub = env.CHAT_SESSIONS.get(id);
  
  // Initialize session
  await stub.fetch(`http://internal/init`, {
    method: 'POST',
    body: JSON.stringify({ sessionId })
  });

  // Get conversation history
  const historyResponse = await stub.fetch(`http://internal/messages`);
  const historyData = await historyResponse.json() as { messages: Message[] };
  
  // Add user message to history
  await stub.fetch(`http://internal/add-message`, {
    method: 'POST',
    body: JSON.stringify({
      role: 'user',
      content: message,
      timestamp: Date.now()
    })
  });

  // Prepare messages for AI (include history for context)
  const messages = [
    { 
      role: 'system', 
      content: 'You are a helpful AI assistant. You help users with tasks, answer questions, and provide guidance. Be concise and friendly.' 
    },
    ...historyData.messages.slice(-5).map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: message }
  ];

  // Call Workers AI with Llama 3.3
  const aiResponse = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
    messages,
    max_tokens: 1024,
    temperature: 0.7
  });

  const assistantMessage = aiResponse.response || 'I apologize, but I encountered an error processing your request.';

  // Save assistant response to history
  await stub.fetch(`http://internal/add-message`, {
    method: 'POST',
    body: JSON.stringify({
      role: 'assistant',
      content: assistantMessage,
      timestamp: Date.now()
    })
  });

  return new Response(JSON.stringify({
    response: assistantMessage,
    sessionId
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Handle complex tasks using Workflows
 */
async function handleTask(request: Request, env: Env, corsHeaders: Record<string, string>): Promise<Response> {
  const taskRequest = await request.json() as TaskRequest;
  const { sessionId, task, context } = taskRequest;

  if (!sessionId || !task) {
    return new Response(JSON.stringify({ error: 'Missing sessionId or task' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  // Create and run workflow
  const instance = await env.TASK_WORKFLOW.create({
    params: {
      task,
      sessionId,
      context
    }
  });

  // For demo purposes, return the workflow instance ID
  // In production, you'd poll or use webhooks for completion
  return new Response(JSON.stringify({
    success: true,
    workflowId: instance.id,
    message: 'Task workflow started. Processing complex task...',
    sessionId
  }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Get session conversation history
 */
async function handleSessionHistory(request: Request, env: Env, corsHeaders: Record<string, string>): Promise<Response> {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get('sessionId');

  if (!sessionId) {
    return new Response(JSON.stringify({ error: 'Missing sessionId' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  const id = env.CHAT_SESSIONS.idFromName(sessionId);
  const stub = env.CHAT_SESSIONS.get(id);
  
  const response = await stub.fetch(`http://internal/messages`);
  const data = await response.json();

  return new Response(JSON.stringify(data), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Clear session history
 */
async function handleClearSession(request: Request, env: Env, corsHeaders: Record<string, string>): Promise<Response> {
  const body = await request.json() as { sessionId: string };
  const { sessionId } = body;

  if (!sessionId) {
    return new Response(JSON.stringify({ error: 'Missing sessionId' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  const id = env.CHAT_SESSIONS.idFromName(sessionId);
  const stub = env.CHAT_SESSIONS.get(id);
  
  const response = await stub.fetch(`http://internal/clear`, {
    method: 'POST'
  });
  
  const data = await response.json();

  return new Response(JSON.stringify(data), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}
