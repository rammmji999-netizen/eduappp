import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  className?: string;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({ onRefresh, children, className = "" }) => {
  const [pullProgress, setPullProgress] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const PULL_THRESHOLD = 80;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      setStartY(e.touches[0].clientY);
      setIsDragging(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || isRefreshing) return;

    const currentY = e.touches[0].clientY;
    const diff = currentY - startY;

    if (diff > 0) {
      // Add resistance
      const progress = Math.min(diff / 2, PULL_THRESHOLD + 40);
      setPullProgress(progress);
      
      // Prevent scrolling if we're pulling
      if (progress > 10) {
        if (e.cancelable) e.preventDefault();
      }
    } else {
      setIsDragging(false);
      setPullProgress(0);
    }
  };

  const handleTouchEnd = async () => {
    if (!isDragging || isRefreshing) return;

    if (pullProgress >= PULL_THRESHOLD) {
      setIsRefreshing(true);
      setPullProgress(PULL_THRESHOLD);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
        setPullProgress(0);
      }
    } else {
      setPullProgress(0);
    }
    setIsDragging(false);
  };

  return (
    <div 
      className={`relative overflow-hidden ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className="absolute left-0 right-0 flex justify-center pointer-events-none z-50"
        style={{ 
          top: 0,
          transform: `translateY(${pullProgress - 50}px)`,
          opacity: pullProgress / PULL_THRESHOLD
        }}
      >
        <div className="bg-white rounded-full p-2 shadow-lg border border-gray-100 flex items-center justify-center">
          <motion.div
            animate={isRefreshing ? { rotate: 360 } : { rotate: (pullProgress / PULL_THRESHOLD) * 360 }}
            transition={isRefreshing ? { repeat: Infinity, duration: 1, ease: "linear" } : { type: "spring", damping: 20 }}
          >
            <RefreshCw size={20} className="text-emerald-500" />
          </motion.div>
        </div>
      </div>

      <motion.div
        animate={{ 
          y: isRefreshing ? PULL_THRESHOLD / 2 : pullProgress / 2
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        {children}
      </motion.div>
    </div>
  );
};
