import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI } from '../../services/api';
import { MessageCircle, Send, Bot, User, ChevronLeft, Zap, RotateCcw } from 'lucide-react';

const QUICK_QUESTIONS = [
  'How do I book an appointment?',
  'How to cancel an appointment?',
  'Where can I view my prescriptions?',
  'What is the symptom checker?',
  'How do I upload medical records?',
  'What to do in an emergency?',
];

const BotAvatar = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
    <Bot size={16} color="white" />
  </div>
);
const UserAvatar = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center flex-shrink-0">
    <User size={15} color="white" />
  </div>
);

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "👋 Hello! I'm your SmartHealth AI Assistant. I can help you navigate the platform, answer healthcare FAQs, and guide you through booking appointments.\n\nHow can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    const userMsg = { role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const history = messages.slice(-10);
      const { data } = await aiAPI.chat(msg, history);
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || "I couldn't process that. Please try again." }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting right now. Please try again in a moment." }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => setMessages([{
    role: 'assistant',
    content: "Chat cleared! How can I help you today?",
  }]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-4 py-4 flex items-center gap-3 flex-shrink-0">
        <Link to="/" className="p-2 rounded-xl hover:bg-slate-100 text-slate-600"><ChevronLeft size={20} /></Link>
        <BotAvatar />
        <div>
          <div className="font-display font-bold text-slate-800 text-sm">SmartHealth AI Assistant</div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Online
          </div>
        </div>
        <button onClick={clearChat} className="ml-auto p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600">
          <RotateCcw size={16} />
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {msg.role === 'assistant' ? <BotAvatar /> : <UserAvatar />}
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
              ${msg.role === 'user'
                ? 'bg-blue-600 text-white rounded-tr-sm'
                : 'bg-white text-slate-700 border border-slate-100 shadow-card rounded-tl-sm'}`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex items-start gap-3">
            <BotAvatar />
            <div className="bg-white border border-slate-100 shadow-card px-4 py-3 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1.5">
                {[0, 0.2, 0.4].map(d => (
                  <span key={d} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-3">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Quick Questions</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_QUESTIONS.map(q => (
              <button key={q} onClick={() => sendMessage(q)}
                className="text-xs bg-white border border-slate-200 text-slate-600 px-3 py-2 rounded-xl hover:border-blue-300 hover:text-blue-600 transition-all">
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-slate-100 px-4 py-4 flex-shrink-0">
        <div className="flex gap-2 max-w-2xl mx-auto">
          <input className="input flex-1" value={input} onChange={e => setInput(e.target.value)}
            placeholder="Type your question…"
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()} />
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
            className="btn-primary px-4 py-2.5 flex-shrink-0">
            <Send size={17} />
          </button>
        </div>
        <p className="text-xs text-center text-slate-400 mt-2 flex items-center justify-center gap-1">
          <Zap size={10} /> AI-powered · Not a substitute for medical advice
        </p>
      </div>
    </div>
  );
}
