import { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../AppContext';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import Markdown from 'react-markdown';
import { GoogleGenAI } from '@google/genai';

export default function Chatbot() {
  const { chatHistory, addChatMessage } = useAppContext();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    addChatMessage({ role: 'user', text: userMessage });
    setIsLoading(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key is missing');
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: userMessage,
        config: {
          systemInstruction: "You are an expert, encouraging, and highly knowledgeable study tutor specifically designed for a 12th-grade student. Your goal is to help them excel in their studies, prepare for board exams, and understand complex concepts in subjects like Mathematics, Physics, Chemistry, Biology, Computer Science, and Literature. Break down difficult topics into simple, step-by-step explanations. Provide practical study tips, time management advice, and motivational support. Always use clear, concise language and format your responses beautifully using markdown (bullet points, bold text for emphasis, code blocks if necessary). If they ask for a schedule, help them create a realistic one.",
        }
      });

      if (response.text) {
        addChatMessage({ role: 'model', text: response.text });
      } else {
        throw new Error('No response text');
      }
    } catch (error) {
      console.error("Chat error:", error);
      addChatMessage({ 
        role: 'model', 
        text: "I'm sorry, I encountered an error while trying to respond. Please check your API key or try again later." 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-white md:rounded-2xl md:shadow-sm md:border md:border-slate-200 overflow-hidden md:my-6">
      <div className="bg-slate-900 px-6 py-4 flex items-center space-x-3">
        <div className="p-2 bg-emerald-500/20 rounded-lg">
          <Sparkles className="text-emerald-400" size={24} />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">AI Study Assistant</h2>
          <p className="text-sm text-slate-400">Powered by Gemini Pro</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-70">
            <Bot size={48} className="text-slate-400" />
            <p className="text-slate-500 max-w-md">
              Hi! I'm your AI study assistant. Ask me anything about your 12th-grade subjects, homework help, or study tips.
            </p>
          </div>
        ) : (
          chatHistory.map((msg) => (
            <div 
              key={msg.id} 
              className={clsx(
                "flex space-x-4 max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse space-x-reverse" : ""
              )}
            >
              <div className={clsx(
                "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1",
                msg.role === 'user' ? "bg-blue-100 text-blue-600" : "bg-emerald-100 text-emerald-600"
              )}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={clsx(
                "px-4 py-3 rounded-2xl",
                msg.role === 'user' 
                  ? "bg-blue-600 text-white rounded-tr-sm" 
                  : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm"
              )}>
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <div className="markdown-body prose prose-sm max-w-none prose-slate">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex space-x-4 max-w-[85%]">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mt-1">
              <Bot size={16} />
            </div>
            <div className="px-5 py-4 rounded-2xl bg-white border border-slate-200 rounded-tl-sm shadow-sm flex items-center space-x-2">
              <Loader2 className="animate-spin text-emerald-500" size={16} />
              <span className="text-slate-500 text-sm font-medium">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about physics, math, study tips..."
            className="flex-1 bg-slate-100 border-transparent focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 rounded-xl px-4 py-3 outline-none transition-all"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-colors flex items-center justify-center"
          >
            <Send size={20} className={clsx(input.trim() && !isLoading ? "translate-x-0.5 -translate-y-0.5" : "")} />
          </button>
        </form>
      </div>
    </div>
  );
}
