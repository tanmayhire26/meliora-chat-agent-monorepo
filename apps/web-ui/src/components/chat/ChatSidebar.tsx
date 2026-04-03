import { useEffect, useState } from 'react';
import { testLlmConnection } from '../../services/api';
import './ChatSidebar.css';

interface ChatSidebarProps {
  onNewChat: () => void;
}

export function ChatSidebar({ onNewChat }: ChatSidebarProps) {
  const [llmStatus, setLlmStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  useEffect(() => {
    testLlmConnection()
      .then(() => setLlmStatus('online'))
      .catch(() => setLlmStatus('offline'));
  }, []);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon">M</div>
          <div className="brand-text">
            <span className="brand-name">Meliora AI</span>
            <span className="brand-tagline">Engineering Intelligence</span>
          </div>
        </div>
        <button className="new-chat-btn" onClick={onNewChat} id="new-chat-btn">
          <span className="icon">+</span>
          New Conversation
        </button>
      </div>

      <div className="sidebar-content">
        <div className="section-label">Suggestions</div>
        <div style={{ padding: '8px', color: 'var(--text-muted)', fontSize: '12px', lineHeight: 1.5 }}>
          Try asking:
          <ul style={{ marginTop: 6, paddingLeft: 14, listStyle: 'disc' }}>
            <li>"How has Tanmay been performing this month?"</li>
            <li>"Who are the best React developers?"</li>
            <li>"Analyze the frontend team's code quality"</li>
            <li>"Find developers for a new microservice project"</li>
          </ul>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="status-badge">
          <span className={`status-dot ${llmStatus === 'online' ? '' : 'offline'}`}></span>
          <span>
            {llmStatus === 'checking'
              ? 'Connecting to Ollama...'
              : llmStatus === 'online'
              ? 'Ollama Qwen 2.5 — Online'
              : 'LLM Offline'}
          </span>
        </div>
      </div>
    </aside>
  );
}
