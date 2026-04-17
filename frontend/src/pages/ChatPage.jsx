import React, { useState, useEffect, useCallback } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import MessageInput from '../components/MessageInput';
import ProfileModal from '../components/ProfileModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { sessionService, messageService } from '../services/api';

export default function ChatPage() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [msgError, setMsgError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, title }

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await sessionService.getAll();
      setSessions(data);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    }
  };

  const loadMessages = useCallback(async (sessionId) => {
    try {
      const data = await messageService.getBySession(sessionId);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
      setMessages([]);
    }
  }, []);

  const handleSelectSession = useCallback((session) => {
    setActiveSession(session);
    setMsgError('');
    loadMessages(session.id);
    // Auto-close sidebar on mobile
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [loadMessages]);

  const handleNewChat = async () => {
    try {
      const session = await sessionService.create('New Chat');
      setSessions((prev) => [session, ...prev]);
      setActiveSession(session);
      setMessages([]);
      setMsgError('');
      if (window.innerWidth < 768) setSidebarOpen(false);
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  };

  const handleSendMessage = async (content) => {
    if (!activeSession) {
      // Auto-create a session if none active
      try {
        const session = await sessionService.create('New Chat');
        setSessions((prev) => [session, ...prev]);
        setActiveSession(session);
        setMessages([]);
        await doSendMessage(session.id, content);
      } catch (err) {
        setMsgError('Failed to create chat session.');
      }
      return;
    }
    await doSendMessage(activeSession.id, content);
  };

  const doSendMessage = async (sessionId, content) => {
    setMsgError('');
    // Optimistically add user message
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      session_id: sessionId,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setAiLoading(true);

    try {
      const { message: aiMessage, session: updatedSession } = await messageService.send(sessionId, content);

      // Update session title in list if it changed
      setSessions((prev) =>
        prev.map((s) => (s.id === updatedSession.id ? updatedSession : s))
      );
      // Update active session ref
      setActiveSession(updatedSession);

      // Replace temp message with confirmed messages
      const fresh = await messageService.getBySession(sessionId);
      setMessages(fresh);
    } catch (err) {
      const errMsg = err.response?.data?.error || 'AI is unavailable right now. Please try again.';
      setMsgError(errMsg);
      // Remove temp user message on failure
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
    } finally {
      setAiLoading(false);
    }
  };

  const handleDeleteSession = (id) => {
    const session = sessions.find((s) => s.id === id);
    setDeleteTarget({ id, title: session?.title || 'this chat' });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await sessionService.delete(deleteTarget.id);
      setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      if (activeSession?.id === deleteTarget.id) {
        setActiveSession(null);
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleRenameSession = async (id, title) => {
    try {
      await sessionService.rename(id, title);
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title } : s)));
      if (activeSession?.id === id) {
        setActiveSession((prev) => ({ ...prev, title }));
      }
    } catch (err) {
      console.error('Failed to rename session:', err);
    }
  };

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed md:relative z-30 md:z-auto h-full transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${sidebarOpen ? 'w-64' : 'md:w-0'}
          md:transition-all md:duration-300
        `}
        style={{ width: sidebarOpen ? '260px' : undefined }}
      >
        <div className={`h-full transition-all duration-300 ${sidebarOpen ? 'w-64 opacity-100' : 'w-0 opacity-0 overflow-hidden md:w-0'}`} style={{ width: '260px' }}>
          <Sidebar
            sessions={sessions}
            activeSessionId={activeSession?.id}
            onSelectSession={handleSelectSession}
            onNewChat={handleNewChat}
            onDeleteSession={handleDeleteSession}
            onRenameSession={handleRenameSession}
            onViewProfile={() => setProfileOpen(true)}
          />
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-white/5 shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-white/30 hover:text-white/60 hover:bg-white/8 transition-all"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2 min-w-0">
            {activeSession ? (
              <h1 className="text-sm font-medium text-white truncate">{activeSession.title}</h1>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-accent-500 to-purple-800 flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm text-white/40">NexusAI</span>
              </div>
            )}
          </div>
        </header>

        {/* Chat window */}
        <ChatWindow
          messages={messages}
          loading={aiLoading}
          error={msgError}
        />

        {/* Input area */}
        <MessageInput
          onSend={handleSendMessage}
          disabled={aiLoading}
          placeholder={activeSession ? 'Continue the conversation…' : 'Start a conversation…'}
        />
      </div>

      {/* Profile modal */}
      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}

      {/* Delete confirm modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          sessionTitle={deleteTarget.title}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
