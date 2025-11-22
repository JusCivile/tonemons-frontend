import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
import { SettingsProvider } from './contexts/SettingsContext';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import MyBots from './pages/MyBots';
import Wallet from './pages/Wallet';
import Referrals from './pages/Referrals';
import Tasks from './pages/Tasks';
import AccountStatsModal from './components/AccountStatsModal';
import LoadingScreen from './components/LoadingScreen';
import TelegramRequired from './components/TelegramRequired';
import ErrorBoundary from './components/ErrorBoundary';
import useWindowSize from './hooks/useWindowSize';

const AppContent: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showAccountStats, setShowAccountStats] = useState(false);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Initialize window size hook for viewport management
  useWindowSize();

  useEffect(() => {
    // Убираем искусственную задержку - загружаемся сразу
    console.log('🚀 App mounted, setting isLoading to false');
    setIsLoading(false);
  }, []);

  // Добавляем обработку ошибок
  useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error('🚨 App Error:', error);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('🚨 Unhandled Promise Rejection:', event.reason);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  if (isLoading || authLoading) {
    console.log('🔄 App is loading...', { isLoading, authLoading });
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    console.log('❌ User not authenticated, showing TelegramRequired');
    return <TelegramRequired />;
  }

  console.log('✅ User authenticated, rendering main app');

  return (
    <WebSocketProvider>
      <Router>
        <div className="page-section bg-gradient-to-b from-blue-50 to-indigo-100">
          <Header onStatsClick={() => setShowAccountStats(true)} />
          
          <main className="flex-1 pb-20 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/bots" element={<MyBots />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/referrals" element={<Referrals />} />
              <Route path="/tasks" element={<Tasks />} />
            </Routes>
          </main>

          <Navigation />

          {showAccountStats && (
            <AccountStatsModal 
              isOpen={showAccountStats}
              onClose={() => setShowAccountStats(false)}
            />
          )}
        </div>
      </Router>
    </WebSocketProvider>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}

export default App;