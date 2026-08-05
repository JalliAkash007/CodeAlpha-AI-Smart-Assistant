import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Copy,
  Check,
  RefreshCw,
  MessageSquare,
  Sparkles,
  Bot,
  User as UserIcon,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { api } from '../services/api';
import { showToast } from './Toast';

const SUGGESTIONS = [
  { label: 'Explain this topic', prompt: 'Explain the concept of quantum computing in simple terms for a beginner.' },
  { label: 'Summarize text', prompt: 'Summarize the core benefits of using React Context API versus Redux in web development.' },
  { label: 'Generate code', prompt: 'Write a Node.js Express route that fetches user data from a MongoDB database, implements error handling, and returns JSON.' },
  { label: 'Debug code', prompt: 'Debug this code:\n```javascript\nfunction addNum(a, b) {\n  return\n  a + b;\n}\nconsole.log(addNum(2, 3)); // Returns undefined\n```' },
  { label: 'Write an email', prompt: 'Write a professional email requesting a follow-up on a software development internship application.' },
  { label: 'Translate text', prompt: 'Translate the following phrase into Spanish, French, and Japanese: "Welcome to the future of AI-powered productivity."' },
  { label: 'Interview questions', prompt: 'Create 5 challenging interview questions for a junior React and Node.js full-stack developer role.' },
];

const ChatArea = ({ chatId, activeChatId, setActiveChatId, refreshHistory }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [copiedText, setCopiedText] = useState(false);
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to the bottom of the log
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Adjust input textarea height dynamically
  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  // Fetch conversation messages when chatId changes
  useEffect(() => {
    const fetchChatDetails = async () => {
      if (!chatId) {
        setMessages([]);
        return;
      }

      setLoading(true);
      try {
        const res = await api.chat.getChat(chatId);
        if (res.success) {
          setMessages(res.chat.messages);
        }
      } catch (err) {
        showToast(err.message || 'Failed to load conversation details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchChatDetails();
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    adjustHeight();
  }, [input]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || input;
    if (!textToSend || textToSend.trim() === '') return;

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    // Optimistically update UI with user message
    const tempUserMsg = { sender: 'user', text: textToSend, createdAt: new Date() };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await api.chat.sendMessage(textToSend, chatId);
      if (res.success) {
        setMessages((prev) => {
          // Replace temp UI message if needed, or append response
          const filtered = prev.filter(m => m.createdAt !== tempUserMsg.createdAt);
          return [...filtered, res.userMessage, res.modelMessage];
        });

        if (res.isNewChat) {
          setActiveChatId(res.chatId);
          refreshHistory();
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to get response from AI', 'error');
      // Remove optimistic user message on failure
      setMessages((prev) => prev.filter((m) => m !== tempUserMsg));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = async () => {
    if (messages.length < 2) return;
    
    // Find the last user message
    const userMsgs = messages.filter((m) => m.sender === 'user');
    if (userMsgs.length === 0) return;
    
    const lastUserPrompt = userMsgs[userMsgs.length - 1].text;

    // Remove the last model message to replace it
    setMessages((prev) => {
      const updated = [...prev];
      if (updated[updated.length - 1].sender === 'model') {
        updated.pop();
      }
      return updated;
    });

    setLoading(true);
    try {
      const res = await api.chat.sendMessage(lastUserPrompt, chatId);
      if (res.success) {
        setMessages((prev) => [...prev, res.modelMessage]);
      }
    } catch (err) {
      showToast(err.message || 'Regeneration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-mesh relative">
      {/* Top Banner */}
      <div className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <span className="font-semibold text-gray-800 dark:text-white">Gemini 2.5 Assistant</span>
        </div>
        {messages.length > 0 && !loading && (
          <button
            onClick={handleRegenerate}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 font-medium px-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 hover:shadow-sm transition-all duration-150"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 md:px-8">
        {messages.length === 0 && !loading ? (
          // Empty State Suggestion Prompts
          <div className="max-w-2xl mx-auto py-8 md:py-16 text-center space-y-8">
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
                <Bot className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">How can I assist you today?</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                Ask a programming query, summarize research papers, draft emails, or explore concepts with AI.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-4 text-left">
              {SUGGESTIONS.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(s.prompt)}
                  className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-800/20 hover:bg-white dark:hover:bg-gray-800/40 hover:border-indigo-600/30 dark:hover:border-indigo-500/20 shadow-sm hover:shadow transition-all duration-200 flex flex-col gap-1 text-left"
                >
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{s.label}</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1">{s.prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          // Message Logs list
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg, index) => {
              const isAI = msg.sender === 'model';
              return (
                <div
                  key={index}
                  className={`flex gap-4 ${isAI ? 'justify-start' : 'justify-end'}`}
                >
                  {/* AI Avatar */}
                  {isAI && (
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 shadow-sm border ${
                      isAI
                        ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700/60 text-gray-800 dark:text-gray-100'
                        : 'bg-indigo-600 border-indigo-600 text-white rounded-tr-none'
                    }`}
                  >
                    {isAI ? (
                      <div className="relative group/bubble">
                        {/* Markdown Text */}
                        <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed space-y-2">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              table: ({ node, ...props }) => (
                                <table className="prose-table" {...props} />
                              ),
                              code({ node, inline, className, children, ...props }) {
                                const match = /language-(\w+)/.exec(className || '');
                                const codeContent = String(children).replace(/\n$/, '');
                                
                                return !inline && match ? (
                                  <div className="relative my-3 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 text-xs">
                                    <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 font-mono">
                                      <span>{match[1]}</span>
                                      <button
                                        onClick={() => handleCopyText(codeContent, index + '-code')}
                                        className="flex items-center gap-1 hover:text-gray-800 dark:hover:text-white transition-colors"
                                      >
                                        {copiedId === index + '-code' ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>Copied</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Copy code</span>
                                          </>
                                        )}
                                      </button>
                                    </div>
                                    <SyntaxHighlighter
                                      style={vscDarkPlus}
                                      language={match[1]}
                                      PreTag="div"
                                      customStyle={{ margin: 0, borderRadius: 0 }}
                                      {...props}
                                    >
                                      {codeContent}
                                    </SyntaxHighlighter>
                                  </div>
                                ) : (
                                  <code className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 font-mono font-medium text-xs break-all" {...props}>
                                    {children}
                                  </code>
                                );
                              },
                            }}
                          >
                            {msg.text}
                          </ReactMarkdown>
                        </div>

                        {/* Message Level Copy Button */}
                        <div className="absolute right-0 bottom-[-24px] opacity-0 group-hover/bubble:opacity-100 transition-opacity duration-150 flex items-center pt-2">
                          <button
                            onClick={() => handleCopyText(msg.text, index)}
                            className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                            title="Copy entire response"
                          >
                            {copiedId === index ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedId === index ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      // User Message text (preformatted linebreaks supported)
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>

                  {/* User Avatar */}
                  {!isAI && (
                    <div className="w-9 h-9 rounded-xl bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 flex-shrink-0 shadow-sm">
                      <UserIcon className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Loader skeletons */}
            {loading && (
              <div className="flex gap-4 justify-start animate-pulse">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-2xl p-4 shadow-sm min-w-[120px] flex items-center gap-1 py-4.5">
                  <span className="dot-pulse w-2.5 h-2.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"></span>
                  <span className="dot-pulse w-2.5 h-2.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"></span>
                  <span className="dot-pulse w-2.5 h-2.5 bg-indigo-600 dark:bg-indigo-400 rounded-full"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Field Container */}
      <div className="p-4 md:p-6 bg-gradient-to-t from-white dark:from-gray-900 via-white/90 dark:via-gray-900/90 to-transparent">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-end gap-2 p-1.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-850 shadow-sm focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              disabled={loading}
              className="flex-1 max-h-44 pl-3.5 pr-12 py-2.5 text-sm bg-transparent border-0 resize-none text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-0 leading-relaxed"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="p-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-150 disabled:dark:bg-gray-800 disabled:text-gray-400 dark:disabled:text-gray-600 text-white transition-all shadow-sm flex items-center justify-center flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="text-center text-[10px] text-gray-400 mt-2">
            AI responses may occasionally contain errors. Please cross-verify critical information.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
