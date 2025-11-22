import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { walletAPI } from '../services/api';
import { useWebSocket } from '../contexts/WebSocketContext';
import SettingsModal from './SettingsModal';
import PlaceholderImage from './PlaceholderImage';

interface HeaderProps {
  onStatsClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onStatsClick }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { isConnected } = useWebSocket();
  const [showSettings, setShowSettings] = useState(false);
  const [wallet, setWallet] = React.useState<any>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (user) {
      loadWallet();
    }
  }, [user]);

  const loadWallet = async () => {
    try {
      setLoading(true);
      const walletData = await walletAPI.getWallet();
      setWallet(walletData);
    } catch (error) {
      console.error('Failed to load wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update wallet when WebSocket message received
  const { lastMessage } = useWebSocket();
  React.useEffect(() => {
    if (lastMessage?.type === 'balance_update') {
      setWallet(lastMessage.wallet);
    }
  }, [lastMessage]);

  // Also reload wallet periodically to ensure sync
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (user) {
        loadWallet();
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [user]);

  const formatBalance = (balance: string) => {
    const num = parseFloat(balance);
    if (num === 0) return '0';
    if (num < 0.01) return '< 0.01';
    return num.toFixed(2);
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* User Info */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-blue-400 to-purple-500">
                <PlaceholderImage
                  alt={user?.first_name || 'User'}
                  className="w-full h-full object-cover"
                  fallbackText={user?.first_name?.[0] || 'U'}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {user?.first_name || 'Player'}
                </p>
                <div className="flex items-center space-x-1">
                  <div 
                    className={`w-2 h-2 rounded-full ${
                      isConnected ? 'bg-green-400' : 'bg-red-400'
                    }`}
                  />
                  <p className="text-xs text-gray-500">
                    {isConnected ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
            </div>

            {/* Balance */}
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                {t('header.balance')}
              </p>
              <p className="text-lg font-bold text-gray-900">
                {loading ? (
                  <span className="animate-pulse">--.-</span>
                ) : (
                  `${formatBalance(wallet?.total_balance || '0')} TON`
                )}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={onStatsClick}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                title={t('header.stats') as string}
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </button>
              
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                title={t('header.settings') as string}
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {showSettings && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
};

export default Header;
