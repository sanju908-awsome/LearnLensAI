import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Volume2, 
  Loader2, 
  FileText, 
  Layers, 
  User, 
  ChevronRight, 
  RefreshCw,
  Zap,
  BookOpen
} from 'lucide-react';
import { ChatMessage } from '../types';
import { useAuth } from '../context/AuthContext';
import { subscribeUserChatMessages, saveChatMessageToFirestore } from '../lib/firebase';

interface AITutorViewProps {
  onSaveNote: (note: { title: string; content: string; tags: string[] }) => void;
}

export const AITutorView: React.FC<AITutorViewProps> = ({ onSaveNote }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello! I am your **LearnLens AI Tutor**. 🧠✨

I can help you:
- **Deconstruct complex topics** (e.g. Transformers, Distributed Systems, Neurobiology)
- **Provide intuitive analogies** & step-by-step breakdowns
- **Generate practice exercises** or turn our conversation into study notes!

What concept would you like to explore or clarify today?`,
      timestamp: 'Just now'
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeAudioMessageId, setActiveAudioMessageId] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Firestore Chat Subscription
  useEffect(() => {
    if (user) {
      const unsub = subscribeUserChatMessages(user.uid, (remoteMsgs) => {
        if (remoteMsgs.length > 0) {
          setMessages(remoteMsgs);
        }
      });
      return () => unsub && unsub();
    }
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickPrompts = [
    'Explain Self-Attention with a real-world analogy',
    'What is the difference between Raft and Paxos consensus?',
    'Explain Rotary Positional Embeddings (RoPE) simply',
    'Give me a practice problem on JavaScript closures'
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    if (user) {
      saveChatMessageToFirestore(user.uid, userMsg);
    } else {
      setMessages((prev) => [...prev, userMsg]);
    }

    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ sender: m.sender, text: m.text })),
        })
      });

      const data = await res.json();
      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: data.text || 'I apologize, I could not process that query. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      if (user) {
        saveChatMessageToFirestore(user.uid, aiMsg);
      } else {
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      console.error('Tutor Chat Error:', err);
      const errMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        sender: 'ai',
        text: 'I encountered an error communicating with the AI model. Please try again.',
        timestamp: 'Now'
      };
      if (user) {
        saveChatMessageToFirestore(user.uid, errMsg);
      } else {
        setMessages((prev) => [...prev, errMsg]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTTS = async (msg: ChatMessage) => {
    if (activeAudioMessageId === msg.id) {
      setActiveAudioMessageId(null);
      return;
    }

    setIsAudioLoading(msg.id);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msg.text, voice: 'Kore' })
      });

      const data = await res.json();
      if (data.audioBase64) {
        setActiveAudioMessageId(msg.id);
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.play();
        audio.onended = () => setActiveAudioMessageId(null);
      }
    } catch (err) {
      console.error('Audio readout failed', err);
    } finally {
      setIsAudioLoading(null);
    }
  };

  const handleSaveAsNote = (msgText: string) => {
    onSaveNote({
      title: `AI Tutor Excerpt: ${msgText.slice(0, 30)}...`,
      content: msgText,
      tags: ['AI Tutor', 'Study Notes']
    });
    alert('Excerpt saved to Notes & Knowledge Hub!');
  };

  return (
    <div className="p-6 h-[calc(100vh-80px)] flex flex-col max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl mb-4 shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              LearnLens AI Tutor Assistant
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </h3>
            <p className="text-xs text-slate-500">Powered by Gemini 3.6 Flash • Server-Side Intelligence</p>
          </div>
        </div>

        <button
          onClick={() => {
            setMessages([
              {
                id: 'm1',
                sender: 'ai',
                text: 'Conversation reset! What concept can I explain for you?',
                timestamp: 'Just now'
              }
            ]);
          }}
          className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
          title="Reset Conversation"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 border border-slate-200 rounded-2xl custom-scrollbar">
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isAi ? '' : 'flex-row-reverse'}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                isAi 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'bg-white text-indigo-700 border border-slate-200 shadow-2xs'
              }`}>
                {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 shadow-2xs ${
                isAi 
                  ? 'bg-white border border-slate-200 text-slate-800' 
                  : 'bg-indigo-600 text-white font-medium'
              }`}>
                <div className="whitespace-pre-wrap font-sans">{msg.text}</div>

                <div className={`flex items-center justify-between pt-2 border-t text-[10px] ${
                  isAi ? 'border-slate-100 text-slate-400' : 'border-indigo-500/50 text-indigo-100'
                }`}>
                  <span>{msg.timestamp}</span>

                  {isAi && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTTS(msg)}
                        disabled={isAudioLoading === msg.id}
                        className="hover:text-indigo-600 flex items-center gap-1 transition-colors text-slate-500"
                      >
                        {isAudioLoading === msg.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Volume2 className={`w-3.5 h-3.5 ${activeAudioMessageId === msg.id ? 'text-indigo-600' : ''}`} />
                        )}
                        <span>{activeAudioMessageId === msg.id ? 'Playing...' : 'Voice Read'}</span>
                      </button>

                      <button
                        onClick={() => handleSaveAsNote(msg.text)}
                        className="hover:text-purple-600 flex items-center gap-1 transition-colors text-slate-500"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Save Note</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-bounce" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-3 text-xs text-slate-500 flex items-center gap-2 shadow-2xs">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>AI Tutor is formulating explanation...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="py-3 flex items-center gap-2 overflow-x-auto custom-scrollbar shrink-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-500" /> Quick Prompts:
        </span>
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(p)}
            className="px-3 py-1 rounded-full bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium shrink-0 transition-colors shadow-2xs"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Message Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask AI Tutor anything (e.g. Explain Scaled Dot Product, give practice question)..."
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          disabled={isLoading}
          className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 shadow-2xs"
        />
        <button
          type="submit"
          disabled={!inputQuery.trim() || isLoading}
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-2 shadow-xs disabled:opacity-40 transition-all"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
