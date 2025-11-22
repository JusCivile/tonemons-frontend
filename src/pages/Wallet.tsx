import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useWebSocket } from '../contexts/WebSocketContext';
import { walletAPI } from '../services/api';

interface Transaction {
  id: number;
  type: string;
  amount: string;
  source?: string;
  status: string;
  created_at: string;
  metadata?: any;
}

const Wallet: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { lastMessage } = useWebSocket();
  
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'topup' | 'withdraw' | 'history'>('overview');
  const [topupAmount, setTopupAmount] = useState('10');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [tonWalletAddress, setTonWalletAddress] = useState('');

  useEffect(() => {
    if (user) {
      loadWalletData();
    }
  }, [user]);

  // Update wallet from WebSocket
  useEffect(() => {
    if (lastMessage?.type === 'balance_update') {
      setWallet(lastMessage.wallet);
    }
  }, [lastMessage]);

  const loadWalletData = async () => {
    try {
      setLoading(true);
      const [walletData, historyData] = await Promise.all([
        walletAPI.getWallet(),
        walletAPI.getHistory(20, 0)
      ]);
      
      setWallet(walletData);
      setTransactions(historyData.transactions);
      setTonWalletAddress(walletData.ton_wallet_address || '');
    } catch (error) {
      console.error('Failed to load wallet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopup = async () => {
    if (!tonWalletAddress.trim()) {
      alert('Please link your TON wallet first');
      return;
    }

    try {
      const amount = parseFloat(topupAmount);
      if (amount < 0.1) {
        alert('Minimum top-up amount is 0.1 TON');
        return;
      }

      await walletAPI.topup({
        amount,
        method: 'ton_connect',
        ton_wallet_address: tonWalletAddress
      });

      // In real app, this would redirect to TON Connect
      alert(t('success.topup_success'));
      loadWalletData();
    } catch (error: any) {
      console.error('Top-up failed:', error);
      alert(error.response?.data?.detail || 'Top-up failed');
    }
  };

  const handleWithdraw = async () => {
    try {
      const amount = parseFloat(withdrawAmount);
      if (amount < 0.1) {
        alert('Minimum withdrawal amount is 0.1 TON');
        return;
      }

      if (!withdrawAddress.trim()) {
        alert('Please enter withdrawal address');
        return;
      }

      await walletAPI.withdraw({
        amount,
        address: withdrawAddress
      });

      alert(t('success.withdrawal_requested'));
      setWithdrawAmount('');
      setWithdrawAddress('');
      loadWalletData();
    } catch (error: any) {
      console.error('Withdrawal failed:', error);
      alert(error.response?.data?.detail || 'Withdrawal failed');
    }
  };

  const handleLinkWallet = async () => {
    try {
      if (!tonWalletAddress.trim()) {
        alert('Please enter a valid TON wallet address');
        return;
      }

      await walletAPI.linkTonWallet(tonWalletAddress);
      alert(t('success.wallet_linked'));
      loadWalletData();
    } catch (error: any) {
      console.error('Failed to link wallet:', error);
      alert(error.response?.data?.detail || 'Failed to link wallet');
    }
  };

  const formatBalance = (balance: string) => {
    return parseFloat(balance || '0').toFixed(2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'topup': return '💳';
      case 'withdraw': return '📤';
      case 'spin_win': return '🎰';
      case 'spin_loss': return '🎲';
      case 'bonus': return '🎁';
      case 'referral': return '👥';
      default: return '💰';
    }
  };

  const getTransactionColor = (type: string, amount: string) => {
    const amountNum = parseFloat(amount);
    if (amountNum > 0) return 'text-green-600';
    if (amountNum < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-6 pb-20">
        <div className="max-w-md mx-auto px-4">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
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
        {/* Header */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-gray-900">
            {t('wallet.title')}
          </h1>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'topup', label: t('wallet.topup') },
            { key: 'withdraw', label: t('wallet.withdraw') },
            { key: 'history', label: t('wallet.history') }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && wallet && (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Total Balance */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
              <div className="text-center">
                <p className="text-blue-100 mb-2">{t('wallet.total_balance')}</p>
                <p className="text-3xl font-bold">
                  {formatBalance(wallet.total_balance)} TON
                </p>
              </div>
            </div>

            {/* Balance Breakdown */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                <div className="text-center">
                  <div className="text-2xl mb-2">🎁</div>
                  <p className="text-sm text-green-600 font-medium">
                    {t('wallet.in_balance')}
                  </p>
                  <p className="text-lg font-bold text-green-700">
                    {formatBalance(wallet.in_balance)} TON
                  </p>
                </div>
              </div>
              
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <div className="text-center">
                  <div className="text-2xl mb-2">🎮</div>
                  <p className="text-sm text-blue-600 font-medium">
                    {t('wallet.out_balance')}
                  </p>
                  <p className="text-lg font-bold text-blue-700">
                    {formatBalance(wallet.out_balance)} TON
                  </p>
                </div>
              </div>
            </div>

            {/* TON Wallet Status */}
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    {t('wallet.link_wallet')}
                  </p>
                  <p className="text-sm text-gray-500">
                    {wallet.ton_wallet_address ? 
                      `${wallet.ton_wallet_address.slice(0, 8)}...${wallet.ton_wallet_address.slice(-8)}` :
                      'Not linked'
                    }
                  </p>
                </div>
                <div className={`w-3 h-3 rounded-full ${wallet.ton_wallet_address ? 'bg-green-400' : 'bg-gray-300'}`} />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setActiveTab('topup')}
                className="bg-blue-600 text-white rounded-xl p-4 font-semibold hover:bg-blue-700 transition-colors"
              >
                💳 {t('wallet.topup')}
              </button>
              <button
                onClick={() => setActiveTab('withdraw')}
                className="bg-gray-600 text-white rounded-xl p-4 font-semibold hover:bg-gray-700 transition-colors"
              >
                📤 {t('wallet.withdraw')}
              </button>
            </div>
          </motion.div>
        )}

        {/* Top-up Tab */}
        {activeTab === 'topup' && (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* TON Wallet Linking */}
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                {t('wallet.link_wallet')}
              </h3>
              <div className="space-y-3">
                <input
                  type="text"
                  value={tonWalletAddress}
                  onChange={(e) => setTonWalletAddress(e.target.value)}
                  placeholder="EQD..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleLinkWallet}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  {wallet?.ton_wallet_address ? 'Update Wallet' : t('wallet.link_wallet')}
                </button>
              </div>
            </div>

            {/* Top-up Amount */}
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                {t('wallet.topup')}
              </h3>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {['5', '10', '25'].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setTopupAmount(amount)}
                      className={`py-2 px-4 rounded-lg font-medium transition-colors ${
                        topupAmount === amount
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {amount} TON
                    </button>
                  ))}
                </div>
                
                <input
                  type="number"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  placeholder="Custom amount"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0.1"
                  step="0.1"
                />
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm text-yellow-800">
                    {t('wallet.topup_bonus')}
                  </p>
                </div>
                
                <button
                  onClick={handleTopup}
                  disabled={!tonWalletAddress}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  💳 Top-up {topupAmount} TON
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Withdraw Tab */}
        {activeTab === 'withdraw' && (
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                {t('wallet.withdraw')}
              </h3>
              <div className="space-y-3">
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Amount to withdraw"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0.1"
                  step="0.1"
                />
                
                <input
                  type="text"
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder="TON wallet address"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                  <p className="text-sm text-orange-800">
                    {t('wallet.withdraw_note')}
                  </p>
                </div>
                
                <button
                  onClick={handleWithdraw}
                  disabled={!withdrawAmount || !withdrawAddress}
                  className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  📤 {t('wallet.withdraw')}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <motion.div
            className="space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No transactions yet
              </div>
            ) : (
              transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="bg-white rounded-xl p-4 border border-gray-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">
                        {getTransactionIcon(tx.type)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {t(`wallet.transaction_types.${tx.type}`, tx.type)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(tx.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${getTransactionColor(tx.type, tx.amount)}`}>
                        {parseFloat(tx.amount) > 0 ? '+' : ''}{formatBalance(tx.amount)} TON
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {tx.status}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Wallet;
