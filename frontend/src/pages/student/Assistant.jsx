import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Bot,
  User,
  Send,
  Plus,
  Trash2,
  Sparkles,
  Target,
  Award,
  Map,
  ArrowRight,
  Code2,
  FileText,
  Layers,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { assistantService } from '../../services/assistantService';

const createTempUserMessage = (text) => ({
  id: `temp-${Date.now()}`,
  sender: 'user',
  message: text,
  created_at: new Date().toISOString(),
  metadata: {},
});

const SUGGESTED_QUESTIONS = [
  {
    text: 'What should I learn next?',
    subtitle: 'Analyzes your active roadmap and critical skill gaps',
    icon: Map,
    color: 'from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30',
  },
  {
    text: 'Why is my career readiness low?',
    subtitle: 'Examines scoring bottlenecks & missing portfolio evidence',
    icon: BarChart3,
    color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30',
  },
  {
    text: 'Which projects should I build?',
    subtitle: 'Recommends high-impact projects for your target career',
    icon: Code2,
    color: 'from-purple-500/20 to-indigo-500/20 text-purple-400 border-purple-500/30',
  },
  {
    text: 'Am I ready for ML internships?',
    subtitle: 'Evaluates your skills, projects, and interview baseline',
    icon: Award,
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
  },
  {
    text: 'Help me prepare for SQL interviews.',
    subtitle: 'Key pillars: window functions, query plans, indexing',
    icon: Layers,
    color: 'from-rose-500/20 to-pink-500/20 text-rose-400 border-rose-500/30',
  },
  {
    text: 'How can I improve my resume?',
    subtitle: 'ATS keyword matching & Google XYZ quantified bullets',
    icon: FileText,
    color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30',
  },
];

export default function Assistant() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [contextData, setContextData] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const messagesEndRef = useRef(null);

  // Load context and conversations on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [ctx, convs] = await Promise.all([
          assistantService.getContextSummary().catch(() => null),
          assistantService.getConversations().catch(() => []),
        ]);
        if (!active) return;
        setContextData(ctx);
        setConversations(convs);

        if (convs.length > 0) {
          const conv = await assistantService.getConversationById(convs[0].id);
          if (!active) return;
          setActiveConversationId(convs[0].id);
          setMessages(conv.messages || []);
        } else {
          const newConv = await assistantService.createConversation('Career Advisory Chat');
          if (!active) return;
          setConversations([newConv]);
          setActiveConversationId(newConv.id);
          setMessages([]);
        }
      } catch (err) {
        if (active) {
          console.error('Failed to initialize career assistant:', err);
          toast.error('Could not load career assistant');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const selectConversation = async (convId) => {
    try {
      setActiveConversationId(convId);
      const conv = await assistantService.getConversationById(convId);
      setMessages(conv.messages || []);
    } catch {
      toast.error('Failed to load conversation history');
    }
  };

  const handleNewChat = async () => {
    try {
      const newConv = await assistantService.createConversation('New Advisory Chat');
      setConversations([newConv, ...conversations]);
      setActiveConversationId(newConv.id);
      setMessages([]);
      toast.success('Started a fresh career conversation');
    } catch {
      toast.error('Could not create new chat thread');
    }
  };

  const handleDeleteConversation = (convId, e) => {
    e.stopPropagation();
    setConfirmDialog({
      title: 'Delete Conversation',
      message: 'Delete this conversation thread? This action cannot be undone.',
      confirmLabel: 'Delete Thread',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await assistantService.deleteConversation(convId);
          const updated = conversations.filter((c) => c.id !== convId);
          setConversations(updated);

          if (activeConversationId === convId) {
            if (updated.length > 0) {
              selectConversation(updated[0].id);
            } else {
              handleNewChat();
            }
          }
          toast.success('Conversation thread deleted');
        } catch {
          toast.error('Failed to delete conversation');
        }
      },
    });
  };

  const handleSendMessage = async (customText = null) => {
    const textToSend = (customText || inputText).trim();
    if (!textToSend || sending) return;

    // Optimistic user message addition
    const tempUserMsg = createTempUserMessage(textToSend);

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputText('');
    setSending(true);

    try {
      let targetConvId = activeConversationId;
      if (!targetConvId) {
        const newConv = await assistantService.createConversation('Career Advisory Chat');
        setConversations([newConv, ...conversations]);
        targetConvId = newConv.id;
        setActiveConversationId(newConv.id);
      }

      const res = await assistantService.sendMessage(targetConvId, textToSend);

      // Replace with confirmed messages and append assistant response
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== tempUserMsg.id);
        return [...filtered, res.user_message, res.assistant_message];
      });

      // Update conversation title if updated
      const updatedConvs = await assistantService.getConversations();
      setConversations(updatedConvs);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  // Helper to format assistant markdown response with styling
  const renderFormattedMessage = (msgText) => {
    const lines = msgText.split('\n');
    return (
      <div className="space-y-2 text-sm leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} className="text-base font-bold text-white pt-2 pb-1 border-b border-slate-700/50">
                {line.replace('### ', '')}
              </h4>
            );
          }
          if (line.startsWith('**') && line.endsWith('**')) {
            return (
              <p key={idx} className="font-semibold text-indigo-300">
                {line.replace(/\*\*/g, '')}
              </p>
            );
          }
          if (line.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2 text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                <span>{renderInlineFormatting(line.replace('- ', ''))}</span>
              </div>
            );
          }
          if (line.match(/^[0-9]+\.\s/)) {
            const num = line.match(/^[0-9]+/)[0];
            const content = line.replace(/^[0-9]+\.\s/, '');
            return (
              <div key={idx} className="flex items-start gap-2 pl-2 text-slate-300">
                <span className="font-bold text-indigo-400 shrink-0">{num}.</span>
                <span>{renderInlineFormatting(content)}</span>
              </div>
            );
          }
          if (!line.trim()) {
            return <div key={idx} className="h-1.5" />;
          }
          return (
            <p key={idx} className="text-slate-200">
              {renderInlineFormatting(line)}
            </p>
          );
        })}
      </div>
    );
  };

  const renderInlineFormatting = (text) => {
    // Process **bold** and `code`
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="text-white font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 text-xs font-mono border border-slate-700">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  const student = contextData?.student || {};

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* =========================================================================
          LEFT SIDEBAR: CONVERSATION THREADS & CAREER TELEMETRY
      ========================================================================== */}
      <aside className="w-full md:w-80 bg-slate-950 border-r border-slate-800 flex flex-col h-auto md:h-screen shrink-0">
        {/* New Chat Button */}
        <div className="p-4 border-b border-slate-800/80 space-y-3">
          <button
            onClick={handleNewChat}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Career Chat
          </button>
        </div>

        {/* Conversation Threads List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
            Past Conversations
          </div>

          {loading ? (
            <div className="text-xs text-slate-400 p-3">Loading chat history...</div>
          ) : conversations.length === 0 ? (
            <div className="text-xs text-slate-400 p-3">No conversations yet.</div>
          ) : (
            conversations.map((c) => {
              const isActive = c.id === activeConversationId;
              return (
                <div
                  key={c.id}
                  onClick={() => selectConversation(c.id)}
                  className={`p-3 rounded-xl cursor-pointer flex items-center justify-between group transition-all ${
                    isActive
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                      : 'hover:bg-slate-900 border border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-medium truncate">{c.title || 'Career Advisory'}</span>
                  </div>

                  <button
                    onClick={(e) => handleDeleteConversation(c.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Student Career Telemetry Card */}
        {contextData && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/60 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-400">Context Connected</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Target Role</span>
                <span className="text-xs font-bold text-indigo-400 truncate max-w-[140px]">
                  {student.target_career}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Career Readiness</span>
                <span className="text-xs font-bold text-emerald-400">
                  {student.career_readiness}%
                </span>
              </div>

              <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                  style={{ width: `${student.career_readiness || 50}%` }}
                />
              </div>

              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>{contextData.skills?.length || 0} Skills Tracked</span>
                <span>{contextData.interviews?.total || 0} Interviews</span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* =========================================================================
          MAIN CHAT ARENA
      ========================================================================== */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-900">
        {/* Chat Header */}
        <header className="p-4 md:px-8 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20 text-white">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Career Strategy Co-pilot</h2>
                
              </div>
              <p className="text-xs text-slate-400">
                Trained on your complete career profile, roadmap, assessments, and interview performance.
              </p>
            </div>
          </div>

          {/* Connected Context Pills */}
          <div className="hidden lg:flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-indigo-400" />
              {student.target_career || 'Software Engineer'}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              {student.career_readiness || 0}% Readiness
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1.5">
              <Map className="w-3.5 h-3.5 text-purple-400" />
              {contextData?.roadmap?.active?.next_item?.skill_name || 'Active Roadmap'}
            </span>
          </div>
        </header>

        {/* Message Feed Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {/* Welcome State when conversation is empty */}
          {messages.length === 0 && (
            <div className="max-w-3xl mx-auto py-8 space-y-8">
              <div className="text-center space-y-3">
                <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shadow-xl shadow-indigo-500/10">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white">
                  Welcome back, {student.full_name || 'Candidate'}!
                </h3>
                <p className="text-sm text-slate-400 max-w-lg mx-auto">
                  I analyze your actual verified skills, skill gaps, roadmap milestones, and mock interviews to provide non-generic, high-leverage career strategy.
                </p>
              </div>

              {/* Quick Prompts Grid */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center">
                  Try asking one of these career questions
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SUGGESTED_QUESTIONS.map((q, idx) => {
                    const Icon = q.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(q.text)}
                        className={`p-4 rounded-xl border text-left bg-slate-850 hover:bg-slate-800/80 transition-all duration-200 group relative ${q.color}`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Icon className="w-4 h-4 shrink-0" />
                          <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">
                            "{q.text}"
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                          {q.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Active Message History */}
          {messages.map((msg, index) => {
            const isUser = msg.sender === 'user';
            const metadata = msg.metadata || {};

            return (
              <motion.div
                key={msg.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 max-w-4xl mx-auto ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`space-y-3 max-w-2xl ${isUser ? 'items-end' : 'items-start'}`}>
                  {/* Bubble Container */}
                  <div
                    className={`p-4 md:p-5 rounded-2xl shadow-md ${
                      isUser
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-tr-none'
                        : 'bg-slate-800/90 border border-slate-700/80 text-slate-200 rounded-tl-none'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-sm font-medium whitespace-pre-line">{msg.message}</p>
                    ) : (
                      renderFormattedMessage(msg.message)
                    )}
                  </div>

                  {/* Assistant Interactive Data Cards (if present in metadata) */}
                  {!isUser && metadata.data_cards && metadata.data_cards.length > 0 && (
                    <div className="space-y-2 w-full pt-1">
                      {metadata.data_cards.map((card, cIdx) => (
                        <div
                          key={cIdx}
                          className="bg-slate-850 border border-indigo-500/30 rounded-xl p-3.5 flex items-center justify-between text-xs"
                        >
                          <div className="space-y-0.5">
                            <span className="text-[10px] uppercase font-bold text-indigo-400">
                              {card.type.replace('_', ' ')}
                            </span>
                            <div className="text-sm font-bold text-white">{card.title}</div>
                            {card.stack && (
                              <div className="text-[11px] text-slate-400">
                                Stack: {card.stack.join(', ')}
                              </div>
                            )}
                          </div>
                          <span className="px-2.5 py-1 rounded bg-indigo-500/20 text-indigo-300 font-semibold text-xs border border-indigo-500/30">
                            {card.difficulty || 'Recommended'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Assistant Suggested Follow-up Prompts */}
                  {!isUser && metadata.suggested_prompts && metadata.suggested_prompts.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {metadata.suggested_prompts.map((sPrompt, pIdx) => (
                        <button
                          key={pIdx}
                          onClick={() => handleSendMessage(sPrompt)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 hover:text-indigo-200 transition-all flex items-center gap-1 shadow-sm"
                        >
                          <span>{sPrompt}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-700 text-slate-300 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Typing Indicator */}
          {sending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 max-w-4xl mx-auto items-center"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.4s]" />
                <span className="text-xs text-slate-400 ml-1 font-medium">Analyzing career context...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Console */}
        <div className="p-4 md:p-6 border-t border-slate-800 bg-slate-950/80 backdrop-blur-md shrink-0">
          <div className="max-w-4xl mx-auto space-y-3">
            {/* Quick Suggestions Strip */}
            {messages.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
                <span className="text-slate-400 font-semibold shrink-0">Suggestions:</span>
                {[
                  'What should I learn next?',
                  'Why is my career readiness low?',
                  'Which projects should I build?',
                  'Am I ready for ML internships?',
                ].map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(sug)}
                    className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white whitespace-nowrap transition-all"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="relative flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Ask anything about your roadmap, skill gaps, projects, or interview prep...`}
                className="flex-1 bg-slate-900 border border-slate-700/80 rounded-2xl py-3.5 pl-5 pr-12 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || sending}
                className="absolute right-2 p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-2">
              <span>💡 Connected to your live profile, resume, roadmap, assessments, and interview results.</span>
              <span>CareerPilot AI Assistant</span>
            </div>
          </div>
        </div>
      </main>

      <ConfirmDialog
        isOpen={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
}
