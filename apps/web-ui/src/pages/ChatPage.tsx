import { ChatSidebar } from '../components/chat/ChatSidebar';
import { ChatMessages } from '../components/chat/ChatMessages';
import { ChatInput } from '../components/chat/ChatInput';
import { useChat } from '../hooks/useChat';
import './ChatPage.css';

export function ChatPage() {
  const { messages, isLoading, error, send, clearChat } = useChat();

  return (
    <div className="chat-page">
      <ChatSidebar onNewChat={clearChat} />

      <main className="chat-main">
        <header className="chat-header">
          <span className="chat-header-title">Meliora AI</span>
          <span className="chat-header-subtitle">
            Engineering Management Assistant
          </span>
        </header>

        <ChatMessages
          messages={messages}
          isLoading={isLoading}
          error={error}
        />

        <ChatInput onSend={send} disabled={isLoading} />
      </main>
    </div>
  );
}
