import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Sparkles, MapPin, TrendingUp, GraduationCap, Loader2, Map } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getChatResponse } from '../services/gemini';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIPrometheusProps {
  context: any;
}

export default function AIPrometheus({ context }: AIPrometheusProps) {
  const getInitialMessage = () => {
    const { studentAnalysis, expertAnalysis, user } = context;
    let message = `Greetings, **${user?.name || 'User'}**. I am **AI Prometheus**. `;

    if (studentAnalysis) {
      message += `I have reviewed your **Academic Profile**. Your high score in ${studentAnalysis.metrics.growth > studentAnalysis.metrics.innovation ? 'Growth' : 'Innovation'} suggests a strong potential for ${studentAnalysis.suggestions[0]}. How can I help you refine this path?`;
    } else if (expertAnalysis) {
      message += `I have analyzed your **Professional Strategy**. Your leadership readiness is at ${expertAnalysis.metrics.stability}%. We should focus on your transition to **${expertAnalysis.trajectories[0].title}**. What would you like to explore first?`;
    } else {
      message += `I am ready to guide your next strategic move. Please complete the analysis in the **Student** or **Expert Hub** so I can provide more targeted intelligence. How can I assist you today?`;
    }
    return message;
  };

  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: getInitialMessage() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || loading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: messageText }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await getChatResponse(messageText, context);
      setMessages([...newMessages, { role: 'assistant', content: response || "I apologize, I encountered an error processing your request." }]);
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: 'assistant', content: "I apologize, I am currently experiencing technical difficulties." }]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: 'Generate Roadmap', icon: Sparkles, prompt: 'Generate a detailed, multi-step career roadmap based on my current profile.' },
    { label: 'Salary Trends', icon: TrendingUp, prompt: 'What are the current salary trends for my target role in the global and local markets?' },
    { label: 'Top Colleges', icon: GraduationCap, prompt: 'Which top-tier institutions should I target for further specialization in my field?' }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-bottom border-white/10 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-rose-500 flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">AI Prometheus</h2>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-slate-400 font-medium">Context-Aware Intelligence</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/10">
          <MapPin className="w-3.5 h-3.5 text-rose-400" />
          <span className="text-xs text-slate-300">Regional Intelligence: Active</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        <AnimatePresence mode="popLayout">
          {messages.map((msg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-500/20 text-blue-400' : 'bg-rose-500/20 text-rose-400'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-blue-500 text-white rounded-tr-none' : 'bg-white/5 text-slate-200 border border-white/10 rounded-tl-none'}`}>
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-rose-400 animate-spin" />
                <span className="text-xs text-slate-400">Prometheus is synthesizing...</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <div className="p-6 bg-white/5 border-t border-white/10 space-y-4">
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <button 
              key={action.label}
              onClick={() => handleSend(action.prompt)}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs text-slate-300 hover:bg-white/10 hover:border-white/20 transition-all disabled:opacity-50"
            >
              <action.icon className="w-3.5 h-3.5 text-blue-400" />
              {action.label}
            </button>
          ))}
        </div>
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="relative"
        >
          <input 
            type="text"
            placeholder="Inquire about institutions, trends, or roadmaps..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button 
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-r from-blue-500 to-rose-500 rounded-xl flex items-center justify-center text-white hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
