import { useState, useRef, useEffect, useMemo } from 'react';
import Message from './components/Message';
import TypingIndicator from './components/TypingIndicator';
import { ChatbotEngine } from './utils/nlp';
import { FAQS, SUGGESTIONS } from './utils/faqs';
import styles from './App.module.css';

// ── Initialise NLP engine once (expensive, so memoised outside render)
const engine = new ChatbotEngine(FAQS);

function getTime() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const WELCOME = {
  id: 'welcome',
  role: 'bot',
  text: "Hi there! 👋 I'm SmartBot, your SmartTech assistant. I can answer questions about our products, orders, shipping, returns, warranty, payments, and more. What would you like to know?",
  time: getTime(),
  confidence: null,
  category: null,
};

export default function App() {
  const [messages,  setMessages]  = useState([WELCOME]);
  const [input,     setInput]     = useState('');
  const [isTyping,  setIsTyping]  = useState(false);
  const [showSugg,  setShowSugg]  = useState(true);

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const chatRef    = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // ── Send a user message and get bot response
  async function handleSend(text) {
    const q = (text || input).trim();
    if (!q) return;

    setInput('');
    setShowSugg(false);
    inputRef.current?.focus();

    // Add user message
    const userMsg = { id: Date.now(), role: 'user', text: q, time: getTime() };
    setMessages(prev => [...prev, userMsg]);

    // Show typing indicator
    setIsTyping(true);

    // Simulate NLP processing delay (realistic feel)
    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));

    // Run NLP query
    const result = engine.query(q);

    setIsTyping(false);

    let botMsg;
    if (result) {
      botMsg = {
        id:         Date.now() + 1,
        role:       'bot',
        text:       result.faq.answer,
        time:       getTime(),
        category:   result.faq.category,
        confidence: result.confidence,
      };
    } else {
      botMsg = {
        id:         Date.now() + 1,
        role:       'bot',
        text:       "I'm sorry, I couldn't find a specific answer to that question. Please try rephrasing, or contact our support team at support@smarttech.com or call 1-800-SMART for direct assistance. 😊",
        time:       getTime(),
        category:   null,
        confidence: null,
      };
    }

    setMessages(prev => [...prev, botMsg]);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleClear() {
    setMessages([WELCOME]);
    setShowSugg(true);
    setInput('');
    inputRef.current?.focus();
  }

  // Category filter stats
  const categoryCount = useMemo(() => {
    const map = {};
    FAQS.forEach(f => { map[f.category] = (map[f.category] || 0) + 1; });
    return map;
  }, []);

  const categories = Object.entries(categoryCount);

  return (
    <div
      className={styles.shell}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* ── Animated background ── */}
      <div className={styles.bgOrb1} aria-hidden />
      <div className={styles.bgOrb2} aria-hidden />
      <div className={styles.bgGrid} aria-hidden />

      <div
        className={styles.app}
        style={{
          width: 'min(95vw, 1100px)',
          height: 'min(82vh, 680px)',
          flexShrink: 0,
        }}
      >

        {/* ════ SIDEBAR ════ */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarLogo}>
            <div className={styles.logoIcon}>🤖</div>
            <div>
              <h2 className={styles.logoName}>SmartBot</h2>
              <p className={styles.logoSub}>FAQ Assistant</p>
            </div>
          </div>

          <div className={styles.sidebarSection}>
            <p className={styles.sidebarLabel}>NLP Engine</p>
            <div className={styles.nlpBadge}>
              <span className={styles.nlpDot} />
              TF-IDF + Cosine Similarity
            </div>
            <div className={styles.nlpStats}>
              <div className={styles.statItem}>
                <span className={styles.statNum}>{FAQS.length}</span>
                <span className={styles.statLabel}>FAQs Indexed</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNum}>{categories.length}</span>
                <span className={styles.statLabel}>Categories</span>
              </div>
            </div>
          </div>

          <div className={styles.sidebarSection}>
            <p className={styles.sidebarLabel}>Categories</p>
            <div className={styles.categoryList}>
              {categories.map(([cat, count]) => (
                <div key={cat} className={styles.catItem}>
                  <span className={styles.catName}>{cat}</span>
                  <span className={styles.catCount}>{count}</span>
                </div>
              ))}
            </div>
          </div>

          <button className={styles.clearBtn} onClick={handleClear}>
            🗑️ Clear Chat
          </button>
        </aside>

        {/* ════ CHAT AREA ════ */}
        <div className={styles.chatArea}>

          {/* Header */}
          <header className={styles.header}>
            <div className={styles.headerBot}>
              <div className={styles.botAvatar}>🤖</div>
              <div>
                <h1 className={styles.botName}>SmartBot</h1>
                <div className={styles.onlineRow}>
                  <span className={styles.onlineDot} />
                  <span className={styles.onlineText}>Online · Powered by NLP</span>
                </div>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                className={styles.headerBtn}
                onClick={handleClear}
                title="Clear chat"
                aria-label="Clear chat"
              >
                🗑️
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className={styles.messages} ref={chatRef} role="log" aria-live="polite" aria-label="Chat messages">
            {messages.map(msg => (
              <Message key={msg.id} msg={msg} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Suggestion chips */}
          {showSugg && (
            <div className={styles.suggestions} aria-label="Suggested questions">
              <p className={styles.suggLabel}>💡 Try asking:</p>
              <div className={styles.suggChips}>
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    className={styles.suggChip}
                    onClick={() => handleSend(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input bar */}
          <div className={styles.inputBar}>
            <div className={styles.inputWrap}>
              <textarea
                ref={inputRef}
                className={styles.inputField}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about SmartTech…"
                rows={1}
                aria-label="Your question"
                disabled={isTyping}
              />
            </div>
            <button
              className={`${styles.sendBtn} ${(!input.trim() || isTyping) ? styles.sendBtnDisabled : ''}`}
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              title="Send (Enter)"
            >
              <span className={styles.sendIcon}>↑</span>
            </button>
          </div>

        </div>{/* end chatArea */}
      </div>{/* end app */}
    </div>
  );
}
