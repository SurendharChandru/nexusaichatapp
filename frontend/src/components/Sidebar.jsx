import React, { useState, useRef, useEffect } from 'react';
import {
  Plus, MessageSquare, Trash2, Pencil, Check, X,
  ChevronUp, LogOut, User, Sparkles, MoreHorizontal
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  onViewProfile,
}) {
  const { user, logout } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [hoveredId, setHoveredId] = useState(null);
  const profileRef = useRef(null);
  const editInputRef = useRef(null);

  // Close profile menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus edit input
  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const startEdit = (e, session) => {
    e.stopPropagation();
    setEditingId(session.id);
    setEditTitle(session.title);
  };

  const commitEdit = (id) => {
    if (editTitle.trim()) onRenameSession(id, editTitle.trim());
    setEditingId(null);
  };

  const cancelEdit = () => setEditingId(null);

  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') commitEdit(id);
    if (e.key === 'Escape') cancelEdit();
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <aside className="flex flex-col h-full w-full bg-surface-900 border-r border-white/5 select-none">
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-500 to-purple-800 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-semibold text-white text-sm tracking-tight">NexusAI</span>
        </div>
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 bg-accent-600/20 hover:bg-accent-600/30 border border-accent-500/20 text-accent-300 rounded-xl px-3 py-2.5 text-sm font-medium transition-all"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Sessions list */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {sessions.length === 0 ? (
          <div className="text-center text-white/20 text-xs px-4 py-8 flex flex-col items-center gap-3">
            <MessageSquare className="w-8 h-8 opacity-30" />
            <p>No chats yet.<br />Start a new conversation!</p>
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => onSelectSession(session)}
              onMouseEnter={() => setHoveredId(session.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`group relative flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-all ${
                activeSessionId === session.id
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:bg-white/5 hover:text-white/80'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />

              {editingId === session.id ? (
                <div className="flex items-center gap-1 flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                  <input
                    ref={editInputRef}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => handleEditKeyDown(e, session.id)}
                    className="flex-1 min-w-0 bg-white/10 border border-accent-500/40 rounded-lg px-2 py-0.5 text-xs text-white focus:outline-none"
                  />
                  <button onClick={() => commitEdit(session.id)} className="text-green-400 hover:text-green-300">
                    <Check className="w-3 h-3" />
                  </button>
                  <button onClick={cancelEdit} className="text-white/30 hover:text-white/60">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="flex-1 text-xs truncate">{session.title}</span>

                  {(hoveredId === session.id || activeSessionId === session.id) && (
                    <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => startEdit(e, session)}
                        className="p-1 rounded-md text-white/30 hover:text-white/70 hover:bg-white/10 transition-all"
                        title="Rename"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                        className="p-1 rounded-md text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))
        )}
      </div>

      {/* Profile section */}
      <div className="p-3 border-t border-white/5" ref={profileRef}>
        {profileMenuOpen && (
          <div className="mb-2 glass rounded-xl overflow-hidden animate-fade-in">
            <button
              onClick={() => { onViewProfile(); setProfileMenuOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/8 transition-all"
            >
              <User className="w-4 h-4" />
              View Profile
            </button>
            <button
              onClick={() => { logout(); setProfileMenuOpen(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}

        <button
          onClick={() => setProfileMenuOpen(!profileMenuOpen)}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-white/5 transition-all group"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-500 to-purple-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-medium text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-white/30 truncate">{user?.email}</p>
          </div>
          <ChevronUp
            className={`w-3.5 h-3.5 text-white/30 group-hover:text-white/50 transition-transform ${
              profileMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>
    </aside>
  );
}
