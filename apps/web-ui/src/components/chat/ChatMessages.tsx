import { useEffect, useRef } from 'react';
import { ChatMessage } from '../../services/api';
import './ChatMessages.css';

interface ChatMessagesProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}

export function ChatMessages({ messages, isLoading, error }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="messages-container">
        <div className="empty-state">
          <div className="empty-icon">🧠</div>
          <h2 className="empty-title">Engineering Intelligence</h2>
          <p className="empty-subtitle">
            Ask me about developer performance, code quality trends,
            team composition, or find the best developers for your next project.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-container">
      <div className="messages-list">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'assistant' ? 'M' : 'U'}
            </div>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}

        {isLoading && (
          <div className="typing-indicator">
            <div className="message-avatar" style={{
              background: 'var(--accent-gradient)',
              color: 'white',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              fontWeight: 600,
            }}>M</div>
            <div className="typing-dots">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="error-message">
          <div className="error-content">⚠ {error}</div>
        </div>
      )}
    </div>
  );
}
