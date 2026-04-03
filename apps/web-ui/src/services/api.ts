const AI_SERVICE_URL = '/api/v1';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatApiRequest {
  message: string;
  conversation_history: { role: string; content: string }[];
  context?: string;
}

export interface ChatApiResponse {
  response: string;
  model: string;
  provider: string;
}

export async function sendChatMessage(
  message: string,
  history: ChatMessage[],
  context?: string
): Promise<ChatApiResponse> {
  const body: ChatApiRequest = {
    message,
    conversation_history: history.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    context,
  };

  const res = await fetch(`${AI_SERVICE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function testLlmConnection(): Promise<{
  status: string;
  provider: string;
  model: string;
  response: string;
}> {
  const res = await fetch(`${AI_SERVICE_URL}/llm/test`, { method: 'POST' });
  if (!res.ok) throw new Error('LLM not reachable');
  return res.json();
}
