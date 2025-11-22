import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { spinAPI, walletAPI } from '../services/api';
import { useWebSocket } from '../contexts/WebSocketContext';
import SpinWheel from '../components/SpinWheel';

interface SpinCell {
  index: number;
  type: 'ton' | 'bot' | 'gold_spin';
  amount?: number;
  bot_name?: string;
  probability: number;
}

const Home: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { lastMessage } = useWebSocket();
  
  // State
  const [isSpinning, setIsSpinning] = useState(false);
  const [betAmount, setBetAmount] = useState(1);
  const [spinMode, setSpinMode] = useState<'normal' | 'gold'>('normal');
  const [wallet, setWallet] = useState<any>(null);
  const [winningIndex, setWinningIndex] = useState<number | undefined>();
  const [lastSpinResult, setLastSpinResult] = useState<any>(null);
  const [showResult, setShowResult] = useState(false);
  const [isAutoSpinActive, setIsAutoSpinActive] = useState(false);
  const [autoSpinCycles, setAutoSpinCycles] = useState(0);
  
  // Auto spin
  const autoSpinTimer = useRef<NodeJS.Timeout | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const [isLongPress, setIsLongPress] = useState(false);

  // Mock spin wheel configuration
  const spinCells: SpinCell[] = [
    { index: 0, type: 'ton', amount: 0.5, probability: 15 },
    { index: 1, type: 'bot', bot_name: 'Worker Bot', probability: 10 },
    { index: 2, type: 'ton', amount: 1.0, probability: 12 },
    { index: 3, type: 'ton', amount: 0.1, probability: 20 },
    { index: 4, type: 'gold_spin', probability: 5 },
    { index: 5, type: 'ton', amount: 2.0, probability: 8 },
    { index: 6, type: 'bot', bot_name: 'Miner Bot', probability: 7 },
    { index: 7, type: 'ton', amount: 0.2, probability: 18 },
    { index: 8, type: 'ton', amount: 5.0, probability: 3 },
    { index: 9, type: 'ton', amount: 0.3, probability: 2 },
  ];

  // Load wallet on mount
  useEffect(() => {
    if (user) {
      loadWallet();
    }
  }, [user]);

  // Update wallet from WebSocket
  useEffect(() => {
    if (lastMessage?.type === 'balance_update') {
      setWallet(lastMessage.wallet);
    }
  }, [lastMessage]);

  const loadWallet = async () => {
    try {
      const walletData = await walletAPI.getWallet();
      setWallet(walletData);
    } catch (error) {
      console.error('Failed to load wallet:', error);
    }
  };

  const canSpin = () => {
    if (!wallet) return false;
    const totalBalance = parseFloat(wallet.in_balance) + parseFloat(wallet.out_balance);
    return totalBalance >= betAmount && !isSpinning;
  };

  const executeSpin = async () => {
    if (!canSpin()) return;

    try {
      setIsSpinning(true);
      setShowResult(false);
      
      // Play spin sound
      if (window.playSound) window.playSound('spin');
      if (window.vibrate) window.vibrate(100);

      const response = await spinAPI.executeSpin({
        mode: spinMode,
        bet: betAmount
      });

      // Set winning index for animation
      setWinningIndex(response.result.cell_index);
      setLastSpinResult(response.result);

      // Show result after spin animation completes
      setTimeout(() => {
        setIsSpinning(false);
        setShowResult(true);
        
        // Update wallet balance after spin
        loadWallet();
        
        // Play result sound
        if (response.result.type === 'gold_spin') {
          if (window.playSound) window.playSound('win');
          if (window.vibrate) window.vibrate([100, 50, 100, 50, 200]);
        } else if (response.result.amount && parseFloat(response.result.amount) > 0) {
          if (window.playSound) window.playSound('win');
          if (window.vibrate) window.vibrate(200);
        }

        // Stop auto spin if gold spin
        if (response.result.type === 'gold_spin' && isAutoSpinActive) {
          stopAutoSpin();
        }
      }, 3000);

    } catch (error: any) {
      console.error('Spin failed:', error);
      setIsSpinning(false);
      
      if (window.playSound) window.playSound('error');
      
      // Show error message
      alert(error.response?.data?.detail || t('errors.spin_failed'));
    }
  };

  const startAutoSpin = async () => {
    if (!canSpin()) return;

    try {
      await spinAPI.startAutospin({ bet: betAmount, max_cycles: 10 });
      setIsAutoSpinActive(true);
      setAutoSpinCycles(10);
      
      // Start auto spin loop
      autoSpinTimer.current = setInterval(() => {
        executeAutoSpinCycle();
      }, 4000); // 4 seconds between spins
      
    } catch (error) {
      console.error('Failed to start auto spin:', error);
    }
  };

  const stopAutoSpin = async () => {
    try {
      if (autoSpinTimer.current) {
        clearInterval(autoSpinTimer.current);
        autoSpinTimer.current = null;
      }
      
      await spinAPI.stopAutospin();
      setIsAutoSpinActive(false);
      setAutoSpinCycles(0);
    } catch (error) {
      console.error('Failed to stop auto spin:', error);
    }
  };

  const executeAutoSpinCycle = async () => {
    try {
      const response = await spinAPI.executeAutospinCycle();
      
      if (response.should_stop) {
        stopAutoSpin();
      } else {
        setAutoSpinCycles(response.autospin_status.cycles_remaining);
      }
    } catch (error) {
      console.error('Auto spin cycle failed:', error);
      stopAutoSpin();
    }
  };

  // Long press handlers for auto spin
  const handleMouseDown = () => {
    if (!canSpin() || isAutoSpinActive) return;
    
    setIsLongPress(false);
    longPressTimer.current = setTimeout(() => {
      setIsLongPress(true);
      if (window.vibrate) window.vibrate(200);
      startAutoSpin();
    }, 2000);
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    
    if (!isLongPress && !isAutoSpinActive) {
      executeSpin();
    }
    
    setIsLongPress(false);
  };

  const getResultMessage = () => {
    if (!lastSpinResult) return '';
    
    switch (lastSpinResult.type) {
      case 'ton':
        return t('home.spin_result', { amount: lastSpinResult.amount });
      case 'bot':
        return t('home.bot_won', { rarity: lastSpinResult.bot?.rarity || 'common' });
      case 'gold_spin':
        return t('home.gold_spin_won');
      default:
        return '';
    }
  };

  const formatBalance = (balance: string) => {
    const num = parseFloat(balance || '0');
    return num.toFixed(2);
  };

  return (
    <div className="pt-4 pb-4">
      <div className="max-w-md mx-auto px-4">
        {/* Header */}
        <motion.div 
          className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            {t('home.title')}
          </h1>
          <p className="text-sm text-gray-600">
            {t('home.subtitle')}
          </p>
        </motion.div>

        {/* Spin Wheel */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <SpinWheel
            cells={spinCells}
            isSpinning={isSpinning}
            winningIndex={winningIndex}
            onSpinComplete={(index) => {
              console.log('Spin completed at index:', index);
            }}
          />
        </motion.div>

        {/* Result Display */}
        <AnimatePresence>
          {showResult && lastSpinResult && (
            <motion.div
              className="mb-4 p-3 bg-gradient-to-r from-green-100 to-blue-100 rounded-xl border border-green-200"
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
            >
              <div className="text-center">
                <div className="text-xl mb-1">
                  {lastSpinResult.type === 'ton' && '💰'}
                  {lastSpinResult.type === 'bot' && '🤖'}
                  {lastSpinResult.type === 'gold_spin' && '⭐'}
                </div>
                <p className="text-base font-bold text-gray-900">
                  {getResultMessage()}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls */}
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* Bet Amount */}
          <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('home.bet_amount')}
            </label>
            <div className="flex items-center justify-center space-x-3">
              <button
                onClick={() => setBetAmount(Math.max(0.1, betAmount - 0.1))}
                disabled={isSpinning}
                className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition-colors flex items-center justify-center text-lg font-bold text-gray-700"
              >
                −
              </button>
              <div className="flex flex-col items-center">
                <div className="text-center text-lg font-semibold text-gray-900 min-w-[60px]">
                  {betAmount.toFixed(1)}
                </div>
                <span className="text-xs text-gray-500">TON</span>
              </div>
              <button
                onClick={() => setBetAmount(betAmount + 0.1)}
                disabled={isSpinning}
                className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition-colors flex items-center justify-center text-lg font-bold text-gray-700"
              >
                +
              </button>
            </div>
          </div>

          {/* Spin Mode */}
          <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Spin Mode
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setSpinMode('normal')}
                disabled={isSpinning}
                className={`flex-1 py-2 px-3 rounded-lg font-medium transition-colors text-sm ${
                  spinMode === 'normal'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t('home.mode_normal')}
              </button>
              <button
                onClick={() => setSpinMode('gold')}
                disabled={isSpinning}
                className={`flex-1 py-2 px-3 rounded-lg font-medium transition-colors text-sm ${
                  spinMode === 'gold'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t('home.mode_gold')} ⭐
              </button>
            </div>
          </div>

          {/* Spin Button */}
          <div className="space-y-2">
            <button
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchEnd={handleMouseUp}
              disabled={!canSpin()}
              className={`w-full py-3 px-6 rounded-xl font-bold text-lg transition-all duration-200 ${
                !canSpin()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : isAutoSpinActive
                  ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg'
                  : isSpinning
                  ? 'bg-blue-400 text-white animate-pulse'
                  : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-lg'
              }`}
            >
              {isAutoSpinActive ? (
                `${t('common.cancel')} (${autoSpinCycles})`
              ) : isSpinning ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Spinning...</span>
                </div>
              ) : (
                t('home.spin_button')
              )}
            </button>
            
            {!isAutoSpinActive && !isSpinning && (
              <p className="text-center text-xs text-gray-500">
                {t('home.hold_to_autospin')}
              </p>
            )}
          </div>

          {/* Balance Info */}
          {wallet && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-100">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center">
                  <p className="text-xs text-gray-600">Bonus Balance</p>
                  <p className="text-base font-bold text-blue-600">
                    {formatBalance(wallet.in_balance)} TON
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-600">Game Balance</p>
                  <p className="text-base font-bold text-blue-600">
                    {formatBalance(wallet.out_balance)} TON
                  </p>
                </div>
              </div>
            </div>
          )}

          {!canSpin() && wallet && (
            <div className="text-center text-red-600 font-medium text-sm">
              {t('home.insufficient_balance')}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Home;
