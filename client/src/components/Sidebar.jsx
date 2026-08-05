import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MessageSquare,
  Plus,
  LayoutDashboard,
  Settings,
  LogOut,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  Menu,
  Sun,
  Moon,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../hooks/authContext';
import { useTheme } from '../hooks/themeContext';
import { api } from '../services/api';
import { showToast } from './Toast';

const Sidebar = ({ isOpen, toggleSidebar, activeChatId, setActiveChatId, chats, setChats, refreshHistory }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Inline rename states
  const [editingChatId, setEditingChatId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  // Filter chats by search query
  const filteredChats = chats.filter((chat) =>
    chat.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startNewChat = () => {
    setActiveChatId(null);
    navigate('/');
    if (window.innerWidth < 768) toggleSidebar(); // auto-close on mobile
  };

  const handleSelectChat = (id) => {
    setActiveChatId(id);
    navigate(`/chat/${id}`);
    if (window.innerWidth < 768) toggleSidebar(); // auto-close on mobile
  };

  const handleRenameClick = (e, chat) => {
    e.stopPropagation();
    setEditingChatId(chat._id);
    setEditTitle(chat.title);
  };

  const handleRenameSave = async (e, id) => {
    e.stopPropagation();
    if (!editTitle.trim()) return;

    try {
      const res = await api.chat.renameChat(id, editTitle);
      if (res.success) {
        setChats((prev) =>
          prev.map((c) => (c._id === id ? { ...c, title: res.chat.title } : c))
        );
        setEditingChatId(null);
        showToast('Conversation renamed', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to rename chat', 'error');
    }
  };

  const handleRenameCancel = (e) => {
    e.stopPropagation();
    setEditingChatId(null);
  };

  const handleDeleteChat = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this conversation?')) return;

    try {
      const res = await api.chat.deleteChat(id);
      if (res.success) {
        setChats((prev) => prev.filter((c) => c._id !== id));
        showToast('Conversation deleted', 'success');
        if (activeChatId === id) {
          setActiveChatId(null);
          navigate('/');
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete chat', 'error');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    showToast('Logged out successfully', 'success');
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Main Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col w-72 border-r bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-transform duration-300 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
              AI
            </div>
            <span className="font-semibold text-lg text-gray-900 dark:text-white">SmartAssistant</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 md:hidden"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Action Button: Start New Chat */}
        <div className="p-4">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-indigo-600/40 hover:border-indigo-600 bg-indigo-50/50 hover:bg-indigo-50 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-medium transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Search Field */}
        <div className="px-4 mb-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1 py-2">
          <div className="px-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
            Conversations
          </div>
          {filteredChats.length > 0 ? (
            filteredChats.map((chat) => {
              const isSelected = activeChatId === chat._id;
              const isEditing = editingChatId === chat._id;

              return (
                <div
                  key={chat._id}
                  onClick={() => !isEditing && handleSelectChat(chat._id)}
                  className={`group relative flex items-center justify-between px-3 py-2.5 rounded-lg text-sm cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-300 font-medium'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <MessageSquare className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`} />
                    {isEditing ? (
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameSave(e, chat._id);
                          if (e.key === 'Escape') handleRenameCancel(e);
                        }}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                        className="w-full bg-white dark:bg-gray-800 border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-gray-900 dark:text-white focus:outline-none"
                      />
                    ) : (
                      <span className="truncate pr-12">{chat.title}</span>
                    )}
                  </div>

                  {/* Actions (Rename, Delete) - Visible on Hover */}
                  {!isEditing && (
                    <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity bg-gradient-to-l from-gray-50 group-hover:from-gray-50 dark:from-gray-900 dark:group-hover:from-gray-900 pl-4 py-1">
                      <button
                        onClick={(e) => handleRenameClick(e, chat)}
                        className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        title="Rename"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteChat(e, chat._id)}
                        className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {isEditing && (
                    <div className="flex items-center gap-0.5 z-10">
                      <button
                        onClick={(e) => handleRenameSave(e, chat._id)}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-emerald-500"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleRenameCancel}
                        className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-rose-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-xs text-gray-400 dark:text-gray-500 text-center py-6">
              No conversations found
            </div>
          )}
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-3 bg-gray-50/50 dark:bg-gray-950/20">
          {/* Navigation Links */}
          <div className="space-y-1">
            <button
              onClick={() => {
                navigate('/dashboard');
                if (window.innerWidth < 768) toggleSidebar();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                location.pathname === '/dashboard'
                  ? 'bg-gray-100 dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 font-medium'
                  : 'hover:bg-gray-100/60 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300'
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>Dashboard</span>
            </button>
            
            <button
              onClick={() => {
                navigate('/settings');
                if (window.innerWidth < 768) toggleSidebar();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                location.pathname === '/settings'
                  ? 'bg-gray-100 dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 font-medium'
                  : 'hover:bg-gray-100/60 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300'
              }`}
            >
              <Settings className="w-4.5 h-4.5" />
              <span>Settings</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-gray-100/60 dark:hover:bg-gray-800/40 text-gray-700 dark:text-gray-300 transition-all duration-150"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4.5 h-4.5 text-amber-500" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4.5 h-4.5 text-indigo-600" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          {/* User profile banner & logout */}
          {user && (
            <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-800">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                  {user.username}
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500 truncate">
                  {user.email}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-gray-400 hover:text-rose-500 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
