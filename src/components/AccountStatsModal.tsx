import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';

interface AccountStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Stats {
  memberSince: string;
  totalSpins: number;
  totalWinnings: string;
  favoriteMode: 'normal' | 'gold';
  winRate: number;
  level: number;
  experience: number;
}

const AccountStatsModal: React.FC<AccountStatsModalProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && user) {
      loadStats();
    }
  }, [isOpen, user]);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Mock stats - replace with actual API call
      const mockStats: Stats = {
        memberSince: user?.created_at || new Date().toISOString(),
        totalSpins: Math.floor(Math.random() * 1000) + 50,
        totalWinnings: (Math.random() * 100 + 10).toFixed(2),
        favoriteMode: Math.random() > 0.5 ? 'normal' : 'gold',
        winRate: Math.random() * 30 + 20, // 20-50%
        level: Math.floor(Math.random() * 20) + 1,
        experience: Math.floor(Math.random() * 10000),
      };
      
      // Simulate API delay
      setTimeout(() => {
        setStats(mockStats);
        setLoading(false);
      }, 500);
      
    } catch (error) {
      console.error('Failed to load stats:', error);
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const StatCard: React.FC<{ title: string; value: string | number; icon: string }> = ({ title, value, icon }) => (
    <motion.div
      className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center space-x-3">
        <div className="text-2xl">{icon}</div>
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-lg font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </motion.div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black bg-opacity-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            className="relative bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {t('stats.title')}
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* User Info */}
              <div className="mt-4 flex items-center space-x-3">
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold">
                    {user?.first_name?.[0] || 'U'}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-lg">
                    {user?.first_name || 'Player'}
                  </p>
                  <p className="text-blue-100 text-sm">
                    @{user?.username || 'anonymous'}
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {loading ? (
                <div className="space-y-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : stats ? (
                <div className="space-y-4">
                  <StatCard
                    title={t('stats.member_since')}
                    value={formatDate(stats.memberSince)}
                    icon="📅"
                  />
                  
                  <StatCard
                    title={t('stats.level')}
                    value={`Level ${stats.level}`}
                    icon="🏆"
                  />
                  
                  <StatCard
                    title={t('stats.total_spins')}
                    value={stats.totalSpins.toLocaleString()}
                    icon="🎰"
                  />
                  
                  <StatCard
                    title={t('stats.total_winnings')}
                    value={`${stats.totalWinnings} TON`}
                    icon="💰"
                  />
                  
                  <StatCard
                    title={t('stats.win_rate')}
                    value={`${stats.winRate.toFixed(1)}%`}
                    icon="📊"
                  />
                  
                  <StatCard
                    title={t('stats.favorite_mode')}
                    value={stats.favoriteMode === 'normal' ? (t('home.mode_normal') as string) : (t('home.mode_gold') as string)}
                    icon={stats.favoriteMode === 'normal' ? '🎲' : '⭐'}
                  />
                  
                  {/* Experience Progress */}
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-600">
                        {t('stats.experience')}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {stats.experience.toLocaleString()} XP
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(stats.experience % 1000) / 10}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {1000 - (stats.experience % 1000)} XP to next level
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">{t('common.error')}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200">
              <button
                onClick={onClose}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                {t('common.close')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AccountStatsModal;
