import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { botsAPI } from '../services/api';
import PlaceholderImage from '../components/PlaceholderImage';

interface Bot {
  id: number;
  name: string;
  rarity: string;
  income_per_day: string;
  level: number;
  created_at: string;
}

const MyBots: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [bots, setBots] = useState<Bot[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadBots();
    }
  }, [user]);

  const loadBots = async () => {
    try {
      setLoading(true);
      const [botsData, statsData] = await Promise.all([
        botsAPI.getBots(),
        botsAPI.getBotsStats()
      ]);
      setBots(botsData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load bots:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-300 bg-gray-50';
      case 'rare': return 'border-blue-300 bg-blue-50';
      case 'epic': return 'border-purple-300 bg-purple-50';
      case 'legendary': return 'border-yellow-300 bg-yellow-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const getRarityEmoji = (rarity: string) => {
    switch (rarity) {
      case 'common': return '⚪';
      case 'rare': return '🔵';
      case 'epic': return '🟣';
      case 'legendary': return '🟡';
      default: return '⚪';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-6 pb-20">
        <div className="max-w-md mx-auto px-4">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-6 pb-20">
      <div className="max-w-md mx-auto px-4">
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-gray-900">
            {t('bots.title')}
          </h1>
        </motion.div>

        {/* Stats Overview */}
        {stats && (
          <motion.div
            className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 mb-6 text-white"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-blue-100 text-sm">{t('bots.total_bots')}</p>
                <p className="text-xl font-bold">{stats.total_bots}</p>
              </div>
              <div className="text-center">
                <p className="text-blue-100 text-sm">{t('bots.total_income')}</p>
                <p className="text-xl font-bold">{stats.total_daily_income.toFixed(2)} TON</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Bots List */}
        <div className="space-y-4">
          {bots.length === 0 ? (
            <motion.div
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-6xl mb-4">🤖</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {t('bots.no_bots')}
              </h3>
              <p className="text-gray-500">
                Win bots by spinning the wheel!
              </p>
            </motion.div>
          ) : (
            bots.map((bot, index) => (
              <motion.div
                key={bot.id}
                className={`bg-white rounded-xl p-4 border-2 ${getRarityColor(bot.rarity)}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-blue-400 to-purple-500">
                    <PlaceholderImage
                      alt={bot.name}
                      className="w-full h-full"
                      fallbackText="🤖"
                    />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{bot.name}</h3>
                      <span className="text-lg">{getRarityEmoji(bot.rarity)}</span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      {t(`bots.rarities.${bot.rarity}`, bot.rarity)} • {t('bots.level')} {bot.level}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-500">{t('bots.daily_income')}</p>
                        <p className="font-bold text-green-600">
                          {parseFloat(bot.income_per_day).toFixed(2)} TON/day
                        </p>
                      </div>
                      
                      <button
                        onClick={() => {
                          // TODO: Implement bot upgrade
                          alert('Bot upgrade coming soon!');
                        }}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        {t('bots.upgrade')}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Rarity Distribution */}
        {stats && stats.rarity_distribution && Object.keys(stats.rarity_distribution).length > 0 && (
          <motion.div
            className="mt-6 bg-white rounded-xl p-4 border border-gray-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="font-semibold text-gray-900 mb-3">Collection</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(stats.rarity_distribution).map(([rarity, count]) => (
                <div key={rarity} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span>{getRarityEmoji(rarity)}</span>
                    <span className="text-sm text-gray-600">
                      {t(`bots.rarities.${rarity}`, rarity)}
                    </span>
                  </div>
                  <span className="font-semibold">{count as number}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MyBots;
