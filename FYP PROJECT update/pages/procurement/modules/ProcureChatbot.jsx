import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Trash2, Loader2, Bot, User, Sparkles, ChevronDown } from 'lucide-react';
import '../../../styles/procure-chatbot.css';

const API = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const getAuthHeaders = () => ({
    Authorization: `Bearer ${sessionStorage.getItem('authToken') || localStorage.getItem('authToken')}`,
    'Content-Type': 'application/json'
});

// ─── Quick suggestion chips ──────────────────────────────────────────────
const SUGGESTIONS = [
    { emoji: '📋', text: 'How to create an RFQ?' },
    { emoji: '🧾', text: 'Why did my invoice matching fail?' },
    { emoji: '🛒', text: 'How to create a Purchase Order?' },
    { emoji: '📊', text: 'How does AI Risk Score work?' },
    { emoji: '📝', text: 'How does contract management work?' },
    { emoji: '🧮', text: 'What is TCO and why does it matter?' },
    { emoji: '✅', text: 'How does the approval workflow work?' },
    { emoji: '⚠️', text: 'Why is my PO still Pending?' },
];

// ─── Simple Markdown renderer ────────────────────────────────────────────
function renderMarkdown(text) {
    if (!text) return '';
    // Sanitize to prevent XSS - escape HTML tags
    let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Headers
    html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
    // Bold
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Numbered lists
    html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>\n?)+/gs, (match) => `<ol>${match}</ol>`);
    // Bullet lists
    html = html.replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>\n?)+/gs, (match) => {
        if (match.includes('<ol>')) return match;
        return `<ul>${match}</ul>`;
    });
    // Links - only allow relative links, not arbitrary URLs
    html = html.replace(
        /\[([^\]]+)\]\(([^)]+)\)/g,
        (_, text, url) => {
            // Only allow relative paths and anchors, not external URLs
            if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
                return `<strong>${text}</strong>`;
            }
            return `<strong>${text}</strong>`;
        }
    );
    // Line breaks
    html = html.replace(/\n/g, '<br/>');
    // Table rows (basic | col | col | format)
    html = html.replace(/\|(.+)\|/g, (match) => {
        const cells = match.split('|').filter(c => c.trim());
        if (cells.every(c => /^[-:]+$/.test(c.trim()))) return '';
        return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
    });
    html = html.replace(/(<tr>.*<\/tr>(<br\/>)?)+/gs, (match) => `<table>${match.replace(/<br\/>/g, '')}</table>`);

    return html;
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────

export default function ProcureChatbot({ currentPage, openSignal = 0 }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "👋 Assalam-u-Alaikum! I'm your **ProcureSense AI Assistant** — your 24/7 procurement consultant.\n\nI can help you with:\n- 📋 Creating RFQs & managing bids\n- 🧾 Invoice matching & AI anomalies\n- 📊 Spend analysis & risk scores\n- 📝 Contracts, POs & approvals\n- 🧮 TCO calculations\n\nAsk me anything about the portal, or tap a suggestion below! 👇"
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showScrollBtn, setShowScrollBtn] = useState(false);
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen, messages, scrollToBottom]);

    useEffect(() => {
        if (openSignal > 0) {
            setIsOpen(true);
        }
    }, [openSignal]);

    // Detect scroll position for scroll-to-bottom button
    const handleScroll = () => {
        const el = messagesContainerRef.current;
        if (!el) return;
        const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
        setShowScrollBtn(!nearBottom);
    };

    const sendMessage = async (text) => {
        const userMsg = (text || input).trim();
        if (!userMsg || isLoading) return;

        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsLoading(true);

        try {
            const res = await fetch(`${API}/api/chatbot/message`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ message: userMsg, currentPage })
            });
            const data = await res.json();
            if (data.reply) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: '❌ Sorry, I could not generate a response. Please try again.' }]);
            }
        } catch {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: '❌ Connection error. Please check if the backend server is running and try again.'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = async () => {
        try {
            await fetch(`${API}/api/chatbot/history`, { method: 'DELETE', headers: getAuthHeaders() });
        } catch { /* ignore */ }
        setMessages([{
            role: 'assistant',
            content: "🔄 Chat cleared! How can I help you with the ProcureSense portal?"
        }]);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* FLOATING BUBBLE */}
            {!isOpen && (
                <button
                    className="chatbot-bubble"
                    onClick={() => setIsOpen(true)}
                    title="ProcureSense AI Help"
                >
                    <MessageCircle size={26} />
                    <span className="bubble-badge">Help</span>
                </button>
            )}

            {/* CHAT WINDOW */}
            {isOpen && (
                <div className="chatbot-window">
                    {/* Header */}
                    <div className="chatbot-header">
                        <div className="chatbot-header-left">
                            <div className="chatbot-avatar">
                                <Sparkles size={18} />
                            </div>
                            <div>
                                <h3 className="chatbot-title">ProcureSense AI</h3>
                                <span className="chatbot-status">
                                    <span className="status-dot" />
                                    Procurement Consultant
                                </span>
                            </div>
                        </div>
                        <div className="chatbot-header-actions">
                            <button onClick={clearChat} className="chatbot-icon-btn danger" title="Clear conversation history">
                                <Trash2 size={14} />
                                <span>Clear</span>
                            </button>
                            <button onClick={() => setIsOpen(false)} className="chatbot-icon-btn" title="Close chat">
                                <X size={14} />
                                <span>Close</span>
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div
                        className="chatbot-messages"
                        ref={messagesContainerRef}
                        onScroll={handleScroll}
                    >
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`chatbot-msg ${msg.role}`}>
                                <div className="msg-avatar">
                                    {msg.role === 'assistant' ? <Bot size={16} /> : <User size={16} />}
                                </div>
                                <div
                                    className="msg-bubble"
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                                />
                            </div>
                        ))}

                        {isLoading && (
                            <div className="chatbot-msg assistant">
                                <div className="msg-avatar"><Bot size={16} /></div>
                                <div className="msg-bubble typing">
                                    <div className="typing-dots">
                                        <span /><span /><span />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Scroll to bottom button */}
                    {showScrollBtn && (
                        <button className="scroll-bottom-btn" onClick={scrollToBottom}>
                            <ChevronDown size={16} />
                        </button>
                    )}

                    {/* Suggestion Chips */}
                    {messages.length <= 2 && !isLoading && (
                        <div className="chatbot-suggestions">
                            {SUGGESTIONS.map((s, i) => (
                                <button
                                    key={i}
                                    className="suggestion-chip"
                                    onClick={() => sendMessage(s.text)}
                                >
                                    <span>{s.emoji}</span> {s.text}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="chatbot-input-area">
                        <textarea
                            ref={inputRef}
                            className="chatbot-input"
                            placeholder="Ask about any portal feature..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            disabled={isLoading}
                        />
                        <button
                            className="chatbot-send-btn"
                            onClick={() => sendMessage()}
                            disabled={!input.trim() || isLoading}
                        >
                            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
