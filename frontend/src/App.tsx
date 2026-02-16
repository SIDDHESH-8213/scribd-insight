import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, FileText, ChevronRight, Globe, Search } from 'lucide-react';
import axios from 'axios';

interface Message {
  text: string;
  sender: 'user' | 'agent';
  isThinking?: boolean;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { text: input, sender: 'user' }]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await axios.post('http://localhost:3000/api/chat', {
        query: input,
        history: messages.map(m => ({ role: m.sender, content: m.text }))
      });
      setMessages(prev => [...prev, { text: data.answer, sender: 'agent' }]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex h-screen bg-[#F8FAFD] text-[#1F1F1F] font-sans">
      {/* Sidebar - Optional for later */}
      <div className="w-64 bg-[#F0F4F9] hidden md:flex flex-col p-4">
        <button className="flex items-center gap-3 bg-[#D3E3FD] p-4 rounded-2xl text-sm font-medium mb-8">
          <Sparkles size={18} /> New Chat
        </button>
        <div className="text-xs font-bold text-[#444746] px-2 mb-4">Recent Documents</div>
        <div className="flex items-center gap-3 p-2 hover:bg-[#E1E5EA] rounded-lg cursor-pointer transition-colors">
          <FileText size={16} className="text-[#0B57D0]" />
          <span className="text-sm truncate">brain_tumor_report.pdf</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative max-w-4xl mx-auto w-full">
        {/* Header */}
        <header className="flex justify-between items-center p-6 bg-[#F8FAFD]/80 backdrop-blur-md sticky top-0 z-10">
          <div className="text-xl font-medium text-[#1F1F1F]">Insight <span className="text-[#0B57D0]">Agent</span></div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#1A73E8] to-[#669DF6] flex items-center justify-center text-white font-bold">SJ</div>
        </header>

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto px-6 space-y-8 pb-32">
          {messages.length === 0 && (
            <div className="mt-20 space-y-2">
              <h1 className="text-5xl font-medium tracking-tight bg-gradient-to-r from-[#1A73E8] via-[#D96570] to-[#1A73E8] bg-clip-text text-transparent animate-gradient">
                Hello, Sid
              </h1>
              <p className="text-3xl font-medium text-[#C4C7C5]">How can I help with your research today?</p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'agent' && (
                <div className="w-10 h-10 rounded-full bg-[#E1E5EA] flex items-center justify-center flex-shrink-0">
                  <Bot size={20} className="text-[#0B57D0]" />
                </div>
              )}
              <div className={`max-w-[85%] leading-relaxed ${msg.sender === 'user' ? 'bg-[#F0F4F9] px-6 py-3 rounded-3xl' : 'pt-2'}`}>
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-[#E1E5EA] flex items-center justify-center animate-pulse">
                <Bot size={20} className="text-[#0B57D0]" />
              </div>
              <div className="space-y-2 w-full pt-2">
                <div className="h-4 bg-[#F0F4F9] rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-[#F0F4F9] rounded w-1/2 animate-pulse" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </main>

        {/* Input Dock */}
        <div className="absolute bottom-8 left-6 right-6">
          <div className="max-w-3xl mx-auto bg-[#F0F4F9] rounded-[32px] p-2 flex items-center focus-within:bg-white focus-within:shadow-md transition-all border border-transparent focus-within:border-[#E1E5EA]">
            <input
              className="flex-1 bg-transparent px-6 py-3 outline-none text-lg placeholder-[#444746]"
              placeholder="Ask about the Brain Tumor Detection project..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button 
              onClick={sendMessage}
              className={`p-3 rounded-full transition-colors ${input ? 'text-[#0B57D0] hover:bg-[#D3E3FD]' : 'text-[#C4C7C5]'}`}
            >
              <Send size={24} />
            </button>
          </div>
          <div className="text-[11px] text-[#444746] text-center mt-3 font-medium">
            Agent may display inaccurate info, so double-check its responses. 
            <span className="ml-1 underline cursor-pointer">Your privacy and Gemini Apps</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;