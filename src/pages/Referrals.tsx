import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { referralsAPI } from '../services/api';

interface ReferralStats {
  total_referrals: number;
  unclaimed_rewards: string;
  referral_link: string;
}

const Referrals: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (user) {
      loadReferralStats();
    }
  }, [user]);

  const loadReferralStats = async () => {
    try {
      setLoading(true);
      const data = await referralsAPI.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load referral stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const safeEncodeURIComponent = (str: string): string => {
    try {
      return encodeURIComponent(str);
    } catch (error) {
      console.warn('Failed to encode URI component, using fallback:', error);
      // Fallback: replace problematic characters
      return encodeURIComponent(str.replace(/[\uD800-\uDFFF]/g, ''));
    }
  };

  const handleShare = async () => {
    if (!stats) return;

    const shareText = `${t('referrals.share_message')} ${stats.referral_link}`;
    
    // Try Telegram WebApp sharing first
    if (window.Telegram?.WebApp?.openTelegramLink) {
      const telegramShareUrl = `https://t.me/share/url?url=${safeEncodeURIComponent(stats.referral_link)}&text=${safeEncodeURIComponent(shareText)}`;
      window.Telegram.WebApp.openTelegramLink(telegramShareUrl);
      return;
    }

    // Fallback to Web Share API
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'TONemons',
          text: shareText,
          url: stats.referral_link,
        });
      } catch (error) {
        console.log('Share cancelled or failed');
      }
    } else {
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        alert(t('referrals.link_copied'));
      } catch (error) {
        console.error('Failed to copy to clipboard');
      }
    }
  };

  const handleCopyLink = async () => {
    if (!stats) return;

    try {
      await navigator.clipboard.writeText(stats.referral_link);
      alert(t('referrals.link_copied'));
      
      if (window.vibrate) window.vibrate(100);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const handleClaimRewards = async () => {
    try {
      setClaiming(true);
      await referralsAPI.claimRewards();
      await loadReferralStats();
      
      if (window.playSound) window.playSound('win');
      if (window.vibrate) window.vibrate(200);
    } catch (error) {
      console.error('Failed to claim rewards:', error);
      alert('Failed to claim rewards');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-6 pb-20">
        <div className="max-w-md mx-auto px-4">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-xl animate-pulse" />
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
            {t('referrals.title')}
          </h1>
        </motion.div>

        {stats && (
          <div className="space-y-4">
            {/* Stats Cards */}
            <motion.div
              className="grid grid-cols-2 gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 text-center">
                <div className="text-2xl mb-2">👥</div>
                <p className="text-sm text-blue-600 font-medium">
                  {t('referrals.total_referrals')}
                </p>
                <p className="text-xl font-bold text-blue-700">
                  {stats.total_referrals}
                </p>
              </div>

              <div className="bg-green-50 rounded-xl p-4 border border-green-200 text-center">
                <div className="text-2xl mb-2">💰</div>
                <p className="text-sm text-green-600 font-medium">
                  {t('referrals.unclaimed_rewards')}
                </p>
                <p className="text-xl font-bold text-green-700">
                  {parseFloat(stats.unclaimed_rewards).toFixed(2)} TON
                </p>
              </div>
            </motion.div>

            {/* Claim Rewards Button */}
            {parseFloat(stats.unclaimed_rewards) > 0 && (
              <motion.button
                onClick={handleClaimRewards}
                disabled={claiming}
                className="w-full bg-green-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.98 }}
              >
                {claiming ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Claiming...</span>
                  </div>
                ) : (
                  `🎁 ${t('referrals.claim_rewards')}`
                )}
              </motion.button>
            )}

            {/* Referral Link */}
            <motion.div
              className="bg-white rounded-xl p-4 border border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="font-semibold text-gray-900 mb-3">
                {t('referrals.referral_link')}
              </h3>
              
              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                <p className="text-sm text-gray-600 break-all">
                  {stats.referral_link}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleCopyLink}
                  className="bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
                >
                  📋 {t('referrals.copy_link')}
                </button>
                
                <button
                  onClick={handleShare}
                  className="bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  📤 Share
                </button>
              </div>
            </motion.div>

            {/* How It Works */}
            <motion.div
              className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="font-semibold text-gray-900 mb-3">
                {t('referrals.invite_friends')}
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Share your link</p>
                    <p className="text-xs text-gray-600">Send your referral link to friends</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Friends join & play</p>
                    <p className="text-xs text-gray-600">They start spinning and earning</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    3
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Earn rewards</p>
                    <p className="text-xs text-gray-600">Get bonus TON for each referral</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Empty State */}
            {stats.total_referrals === 0 && (
              <motion.div
                className="text-center py-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <div className="text-4xl mb-4">🎯</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Start Inviting Friends!
                </h3>
                <p className="text-gray-500 text-sm">
                  Share your referral link and earn rewards when friends join TONemons
                </p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Referrals;
