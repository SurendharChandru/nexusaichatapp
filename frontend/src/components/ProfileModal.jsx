import React, { useState } from 'react';
import { X, User, Mail, Calendar, Pencil, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/api';

export default function ProfileModal({ onClose }) {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { setError('Name cannot be empty'); return; }
    setLoading(true);
    setError('');
    try {
      await authService.updateProfile(name.trim());
      updateUser({ name: name.trim() });
      setSuccess(true);
      setEditing(false);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl w-full max-w-md p-6 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Your Profile</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/8 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-500 to-purple-700 flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-xl shadow-accent-600/20">
            {initials}
          </div>
          {success && (
            <div className="flex items-center gap-1.5 text-green-400 text-xs bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1">
              <Check className="w-3 h-3" />
              Profile updated
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Fields */}
        <div className="space-y-4">
          {/* Name */}
          <div className="bg-white/4 border border-white/8 rounded-xl p-4">
            <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
              <User className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider font-medium">Display Name</span>
            </div>
            {editing ? (
              <div className="flex items-center gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
                  autoFocus
                  className="flex-1 bg-white/8 border border-accent-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                />
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="p-1.5 rounded-lg bg-accent-600/30 hover:bg-accent-600/50 text-accent-300 transition-all"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-accent-400/40 border-t-accent-400 rounded-full animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => { setEditing(false); setName(user?.name || ''); setError(''); }}
                  className="p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/8 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-white text-sm font-medium">{user?.name}</span>
                <button
                  onClick={() => setEditing(true)}
                  className="p-1.5 rounded-lg text-white/20 hover:text-white/50 hover:bg-white/8 transition-all"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Email */}
          <div className="bg-white/4 border border-white/8 rounded-xl p-4">
            <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
              <Mail className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider font-medium">Email</span>
            </div>
            <span className="text-white/70 text-sm">{user?.email}</span>
          </div>

          {/* Member since */}
          <div className="bg-white/4 border border-white/8 rounded-xl p-4">
            <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider font-medium">Member Since</span>
            </div>
            <span className="text-white/70 text-sm">
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-2.5 rounded-xl border border-white/10 text-sm text-white/50 hover:text-white/80 hover:bg-white/5 transition-all"
        >
          Close
        </button>
      </div>
    </div>
  );
}
