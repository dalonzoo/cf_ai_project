/**
 * TaskWorkflow - Cloudflare Workflow for orchestrating multi-step AI tasks
 * This workflow breaks down complex tasks into steps and executes them sequentially
 */

import { WorkflowEntrypoint, WorkflowStep, WorkflowEvent } from 'cloudflare:workers';

interface TaskInput {
  task: string;
  sessionId: string;
  context?: string;
}

interface StepResult {
  stepName: string;
  output: string;
  success: boolean;
}

export class TaskWorkflow extends WorkflowEntrypoint<Env, TaskInput, string> {
  async run(event: WorkflowEvent<TaskInput>, step: WorkflowStep) {
    const { task, sessionId, context } = event.payload;

    // Step 1: Analyze the task
    const analysis = await step.do('analyze-task', async () => {
      const prompt = `Analyze this task and break it down into 3-5 clear steps: "${task}"
      
Context: ${context || 'None provided'}

Provide a JSON array of steps with this format:
[{"step": 1, "action": "description"}]`;

      const response = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: 'system', content: 'You are a helpful task planning assistant. Always respond with valid JSON.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 512
      });

      return JSON.stringify(response);
    });

    // Step 2: Execute each subtask
    const execution = await step.do('execute-steps', async () => {
      let analysisResult;
      try {
        const parsed = JSON.parse(analysis as string);
        analysisResult = parsed.response || analysis;
      } catch {
        analysisResult = analysis;
      }

      const executionPrompt = `Given these steps: ${analysisResult}

Now provide a detailed execution plan for the task: "${task}"

Be specific and actionable.`;

      const response = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: 'system', content: 'You are a helpful task execution assistant.' },
          { role: 'user', content: executionPrompt }
        ],
        max_tokens: 1024
      });

      return JSON.stringify(response);
    });

    // Step 3: Generate final summary
    const summary = await step.do('generate-summary', async () => {
      const summaryPrompt = `Summarize the task completion:

Original Task: ${task}
Execution Details: ${execution}

Provide a concise summary of what was accomplished.`;

      const response = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: 'system', content: 'You are a helpful summarization assistant.' },
          { role: 'user', content: summaryPrompt }
        ],
        max_tokens: 512
      });

      return JSON.stringify(response);
    });

    return summary as string;
  }
}
