import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Bot, Loader2, ArrowRight } from 'lucide-react';
import { processSchedulingQuery } from '../services/geminiService';
import { useCalendar } from '../context/CalendarContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedCommands?: string[];
}

export const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your Chronos Assistant. I can help you schedule classes, track assignments, and optimize your study time. What's on your mind?",
      suggestedCommands: ["Add a math class", "Find free time tomorrow", "Study plan for exams"]
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { events, tasks, addEvent, addTask } = useCalendar();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await processSchedulingQuery(text, { events, tasks });
      
      // Handle Intent
      if (result.intent === 'create_event' && result.actionDetails) {
        addEvent(result.actionDetails);
      } else if (result.intent === 'create_task' && result.actionDetails) {
        addTask(result.actionDetails);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.response,
        suggestedCommands: result.suggestedCommands
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-500 fill-brand-500/20" />
          Chronos AI
        </h3>
        <p className="text-xs text-slate-500 mt-1">Smart Scheduling Assistant</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-3",
              m.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
              m.role === 'user' ? "bg-slate-100" : "bg-brand-100"
            )}>
              {m.role === 'user' ? <User className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-brand-600" />}
            </div>
            <div className="space-y-2 max-w-[85%]">
              <div className={cn(
                "p-3 rounded-2xl text-sm leading-relaxed",
                m.role === 'user' 
                  ? "bg-slate-900 text-white rounded-tr-none" 
                  : "bg-slate-50 text-slate-700 border border-slate-100 rounded-tl-none"
              )}>
                {m.content}
              </div>
              {m.suggestedCommands && (
                <div className="flex flex-wrap gap-2">
                  {m.suggestedCommands.map((cmd) => (
                    <button
                      key={cmd}
                      onClick={() => handleSend(cmd)}
                      className="text-[10px] bg-white border border-slate-200 text-slate-500 px-2 py-1 rounded-full hover:border-brand-300 hover:text-brand-600 transition-all font-medium"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-brand-600" />
            </div>
            <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl rounded-tl-none">
              <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-100 bg-white">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="relative"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Plan study session..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 pr-12 transition-all"
          />
          <button 
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1.5 p-1.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 disabled:hover:bg-brand-500 transition-all shadow-sm shadow-brand-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-center text-slate-400 mt-2">
          Powered by Gemini 1.5 Flash
        </p>
      </div>
    </div>
  );
};
