import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { Menu, Sparkles } from 'lucide-react';
import { AuthProvider, useAuth } from './hooks/authContext';
import { ThemeProvider } from './hooks/themeContext';
import { api } from './services/api';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import { ToastContainer } from './components/Toast';

// Protected Route Wrapper
const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">Restoring Session...</span>
      </div>
    );
  }

  return token ? children : <Navigate to="/login" replace />;
};

// Main Layout Wrapper
const AppLayout = ({ children, activeChatId, setActiveChatId, chats, setChats, refreshHistory }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Return title helper for page header banner on mobile
  const getPageTitle = () => {
    if (location.pathname === '/dashboard') return 'Dashboard';
    if (location.pathname === '/settings') return 'Settings';
    return 'Chat Assistant';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-200">
      
      {/* Sidebar Panel */}
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        chats={chats}
        setChats={setChats}
        refreshHistory={refreshHistory}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-72 h-full">
        {/* Top Header Mobile Banner */}
        <header className="h-14 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 md:hidden flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 focus:outline-none"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>
            <span className="font-bold text-sm tracking-tight text-gray-900 dark:text-white uppercase">
              {getPageTitle()}
            </span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-600/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
        </header>

        {/* Page Render Slot */}
        <main className="flex-1 min-h-0 flex flex-col relative h-full">
          {children}
        </main>
      </div>
    </div>
  );
};

// Chat Area Router Switch wrapper to connect route params
const ChatRouteWrapper = ({ setActiveChatId, refreshHistory }) => {
  const { id } = useParams();
  
  useEffect(() => {
    if (id) {
      setActiveChatId(id);
    } else {
      setActiveChatId(null);
    }
  }, [id, setActiveChatId]);

  return (
    <ChatArea
      chatId={id}
      activeChatId={id}
      setActiveChatId={setActiveChatId}
      refreshHistory={refreshHistory}
    />
  );
};

const MainAppRoutes = () => {
  const [activeChatId, setActiveChatId] = useState(null);
  const [chats, setChats] = useState([]);
  const { token } = useAuth();

  const fetchHistory = async () => {
    if (!token) return;
    try {
      const res = await api.chat.getHistory();
      if (res.success) {
        setChats(res.chats);
      }
    } catch (err) {
      console.error('Failed to fetch chat history', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [token]);

  return (
    <AppLayout
      activeChatId={activeChatId}
      setActiveChatId={setActiveChatId}
      chats={chats}
      setChats={setChats}
      refreshHistory={fetchHistory}
    >
      <Routes>
        <Route
          path="/"
          element={
            <ChatRouteWrapper
              setActiveChatId={setActiveChatId}
              refreshHistory={fetchHistory}
            />
          }
        />
        <Route
          path="/chat/:id"
          element={
            <ChatRouteWrapper
              setActiveChatId={setActiveChatId}
              refreshHistory={fetchHistory}
            />
          }
        />
        <Route
          path="/dashboard"
          element={<Dashboard setActiveChatId={setActiveChatId} />}
        />
        <Route
          path="/settings"
          element={<Settings setChats={setChats} setActiveChatId={setActiveChatId} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public authentication screens */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Authenticated routes */}
            <Route
              path="/*"
              element={
                <PrivateRoute>
                  <MainAppRoutes />
                </PrivateRoute>
              }
            />
          </Routes>
          {/* Custom Notification Toasts Layer */}
          <ToastContainer />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
