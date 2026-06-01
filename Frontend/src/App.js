import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://projectsev1b.vercel.app';

function formatText(text) {
  if (!text) return '';
  let html = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\n/g, '<br />');
  return html;
}

function Message({ role, content }) {
  const isUser = role === 'user';
  return (
    <div className={`message ${isUser ? 'message--user' : 'message--assistant'}`}>
      <div className="message__avatar">{isUser ? '🧑' : '👨‍🍳'}</div>
      <div className="message__bubble">
        {isUser ? (
          <p>{content}</p>
        ) : (
          <div dangerouslySetInnerHTML={{ __html: formatText(content) }} />
        )}
      </div>
    </div>
  );
}

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userMessage = input.trim();
    if (!userMessage || loading) return;

    const updatedMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const history = updatedMessages
        .slice(0, -1)
        .map(({ role, content }) => ({ role, content }));

      const res = await axios.post(`${BACKEND_URL}/api/chat`, {
        message: userMessage,
        history,
      });

      setMessages([...updatedMessages, { role: 'assistant', content: res.data.response }]);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to reach the server. Please try again.';
      setError(msg);
      setMessages(updatedMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🍳 Smart Cooking Assistant</h1>
        <p>Your personal AI chef for recipes and cooking tips</p>
      </header>

      <main className="chat-window">
        {messages.length === 0 && (
          <div className="chat-empty">
            <p>Ask me anything about cooking — recipes, ingredient swaps, techniques, meal ideas...</p>
            <div className="suggestions">
              {[
                'What can I make with chicken and spinach?',
                'How do I make pasta from scratch?',
                'What is a substitute for buttermilk?',
              ].map((s) => (
                <button key={s} className="suggestion-btn" onClick={() => setInput(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <Message key={i} role={msg.role} content={msg.content} />
        ))}

        {loading && (
          <div className="message message--assistant">
            <div className="message__avatar">👨‍🍳</div>
            <div className="message__bubble message__bubble--loading">
              <span /><span /><span />
            </div>
          </div>
        )}

        {error && <div className="chat-error">{error}</div>}

        <div ref={bottomRef} />
      </main>

      <form className="chat-form" onSubmit={handleSubmit}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask something about cooking... (Enter to send)"
          disabled={loading}
          className="chat-input"
          rows={2}
        />
        <button type="submit" disabled={loading || !input.trim()} className="send-btn">
          {loading ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

export default App;
