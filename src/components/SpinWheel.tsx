import React, { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

interface SpinCell {
  index: number;
  type: 'ton' | 'bot' | 'gold_spin';
  amount?: number;
  bot_name?: string;
  probability: number;
  color?: string;
}

interface SpinWheelProps {
  cells: SpinCell[];
  isSpinning: boolean;
  onSpinComplete?: (cellIndex: number) => void;
  winningIndex?: number;
}

const SpinWheel: React.FC<SpinWheelProps> = ({ 
  cells, 
  isSpinning, 
  onSpinComplete, 
  winningIndex 
}) => {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);

  // Default colors for different cell types
  const getDefaultColor = (type: string, index: number): string => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
      '#FECA57', '#FF9FF3', '#54A0FF', '#5F27CD',
      '#00D2D3', '#FF9F43'
    ];
    
    switch (type) {
      case 'ton':
        return colors[index % colors.length];
      case 'bot':
        return '#9C88FF';
      case 'gold_spin':
        return '#FFD700';
      default:
        return colors[index % colors.length];
    }
  };

  // Calculate rotation for winning cell
  const calculateWinningRotation = useCallback((targetIndex: number): number => {
    const cellAngle = 360 / cells.length;
    const targetAngle = targetIndex * cellAngle;
    
    // Add extra spins for effect (3-5 full rotations)
    const extraSpins = 3 + Math.random() * 2;
    const totalRotation = (extraSpins * 360) + (360 - targetAngle);
    
    return totalRotation;
  }, [cells.length]);

  // Start spin animation
  React.useEffect(() => {
    if (isSpinning && winningIndex !== undefined) {
      const targetRotation = calculateWinningRotation(winningIndex);
      setRotation(prev => prev + targetRotation);
      
      // Call onSpinComplete after animation
      const timer = setTimeout(() => {
        onSpinComplete?.(winningIndex);
      }, 3000); // Match CSS animation duration
      
      return () => clearTimeout(timer);
    }
  }, [isSpinning, winningIndex, calculateWinningRotation, onSpinComplete]);

  const getCellContent = (cell: SpinCell): string => {
    switch (cell.type) {
      case 'ton':
        return `${cell.amount || 0} TON`;
      case 'bot':
        return cell.bot_name || 'Bot';
      case 'gold_spin':
        return 'GOLD';
      default:
        return '?';
    }
  };

  const getCellIcon = (cell: SpinCell): JSX.Element => {
    switch (cell.type) {
      case 'ton':
        return (
          <div className="text-2xl mb-1">💎</div>
        );
      case 'bot':
        return (
          <div className="text-2xl mb-1">🤖</div>
        );
      case 'gold_spin':
        return (
          <div className="text-2xl mb-1">⭐</div>
        );
      default:
        return (
          <div className="text-2xl mb-1">❓</div>
        );
    }
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Wheel Container */}
      <div className="spin-wheel-container">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-20">
          <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-b-[25px] border-l-transparent border-r-transparent border-b-red-500 drop-shadow-lg"></div>
        </div>
        
        {/* Wheel */}
        <motion.div
          ref={wheelRef}
          className="spin-wheel relative w-80 h-80 rounded-full border-8 border-white shadow-2xl overflow-hidden"
          style={{
            background: 'conic-gradient(from 0deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #feca57, #ff9ff3, #54a0ff, #5f27cd, #00d2d3, #ff9f43)'
          }}
          animate={{ 
            rotate: rotation 
          }}
          transition={{ 
            duration: isSpinning ? 3 : 0,
            ease: isSpinning ? [0.17, 0.67, 0.12, 0.99] : "linear"
          }}
        >
          {/* Cells */}
          {cells.map((cell, index) => {
            const angle = (360 / cells.length) * index;
            const cellAngle = 360 / cells.length;
            
            return (
              <div
                key={index}
                className="absolute top-1/2 left-1/2 origin-bottom"
                style={{
                  transform: `translate(-50%, -100%) rotate(${angle}deg)`,
                  width: '50%',
                  height: '50%',
                  clipPath: `polygon(0 100%, 50% 0, ${Math.tan((cellAngle * Math.PI) / 360) * 50}% 100%)`,
                  backgroundColor: cell.color || getDefaultColor(cell.type, index),
                }}
              >
                <div
                  className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center text-white"
                  style={{
                    transform: `translateX(-50%) rotate(${cellAngle / 2}deg)`,
                  }}
                >
                  <div className="flex flex-col items-center">
                    {getCellIcon(cell)}
                    <div className="text-xs font-bold leading-tight">
                      {getCellContent(cell)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Center Circle */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full border-4 border-gray-300 shadow-lg flex items-center justify-center">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-inner"></div>
          </div>
        </motion.div>
        
        {/* Glow Effect */}
        {isSpinning && (
          <div className="absolute inset-0 rounded-full animate-ping opacity-75">
            <div className="w-full h-full rounded-full bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 opacity-30"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpinWheel;
