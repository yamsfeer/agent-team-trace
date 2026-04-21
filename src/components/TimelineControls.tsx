/**
 * TimelineControls - 时间轴控制组件
 *
 * 负责提供播放控制和时间轴交互：
 * - 播放/暂停按钮交互动画
 * - 进度条平滑过渡动画
 * - 速度切换按钮动画
 * - 悬停和点击反馈效果
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { TimelineControlsProps as Props } from '@/types';
import { formatTimestamp } from '@/utils/formatters';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { FastForwardIcon } from './icons/FastForwardIcon';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

// 进度条组件 - 带拖动发光效果
function ProgressBar({
  progress,
  currentTime,
  duration,
  onSeek,
}: {
  progress: number;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div
      className="flex-1 relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* 进度条背景 */}
      <motion.div
        className="h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
        animate={{
          height: isHovering || isDragging ? 6 : 4,
        }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
            transformOrigin: 'left',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress / 100 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
          }}
        />

        {/* 进度条光晕效果 */}
        <motion.div
          className="absolute top-0 left-0 h-full w-8"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
          }}
          animate={{
            x: ['-100%', `${progress}%`],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </motion.div>

      {/* 可拖动滑块（隐藏 but 可交互） */}
      <input
        type="range"
        min="0"
        max={duration}
        step="0.1"
        value={currentTime}
        onChange={(e) => onSeek(parseFloat(e.target.value))}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onTouchStart={() => setIsDragging(true)}
        onTouchEnd={() => setIsDragging(false)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />

      {/* 悬停时显示当前进度提示 */}
      <AnimatePresence>
        {isHovering && !isDragging && (
          <motion.div
            className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 text-xs rounded pointer-events-none"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
          >
            {formatTimestamp(currentTime * 1000)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 播放按钮组件 - 带动画切换效果
function PlayButton({
  isPlaying,
  onClick,
}: {
  isPlaying: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      className="relative w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-colors"
      style={{
        backgroundColor: 'var(--primary)',
        color: 'white',
      }}
      whileHover={{
        scale: 1.1,
        backgroundColor: 'var(--primary-hover)',
      }}
      whileTap={{ scale: 0.9 }}
      aria-label={isPlaying ? '暂停' : '播放'}
    >
      {/* 按钮背景脉冲（播放中） */}
      {isPlaying && (
        <>
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: 'var(--primary)' }}
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: 'var(--primary)' }}
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeOut',
              delay: 0.75,
            }}
          />
        </>
      )}

      {/* 图标切换动画 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={isPlaying ? 'pause' : 'play'}
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 180 }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 20,
          }}
          className="relative z-10"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}

// 速度选择器组件 - 带切换动画
function SpeedSelector({
  speed,
  onSpeedChange,
}: {
  speed: number;
  onSpeedChange: (speed: number) => void;
}) {
  return (
    <motion.div
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <motion.div
        animate={{
          x: speed > 1 ? [0, 2, 0] : 0,
        }}
        transition={{
          duration: 0.3,
          ease: 'easeInOut',
        }}
      >
        <FastForwardIcon />
      </motion.div>

      <div
        className="flex gap-1 p-1 rounded-lg"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
      >
        {SPEED_OPTIONS.map((speedOption) => (
          <motion.button
            key={speedOption}
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSpeedChange(speedOption)}
            className={`relative px-3 py-1.5 rounded-md text-sm font-medium transition-colors overflow-hidden ${
              speed === speedOption
                ? 'shadow-sm'
                : 'bg-transparent hover:bg-[var(--border-light)]'
            }`}
            style={{
              backgroundColor: speed === speedOption ? 'var(--primary)' : 'transparent',
              color: speed === speedOption ? 'white' : 'var(--text-secondary)',
            }}
          >
            {speed === speedOption && (
              <motion.div
                className="absolute inset-0 bg-white/20"
                layoutId="activeSpeed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 500,
                  damping: 30,
                }}
              />
            )}
            <span className="relative z-10">{speedOption}x</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

export function TimelineControls({
  currentTime,
  duration,
  isPlaying,
  speed,
  onPlayPause,
  onSeek,
  onSpeedChange,
}: Props) {
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }}
    >
      <div className="space-y-4">
        {/* 进度条区域 */}
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <motion.span
            className="text-sm font-mono w-16 shrink-0"
            style={{ color: 'var(--text-secondary)' }}
            key={currentTime}
            initial={{ opacity: 0.5, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            {formatTimestamp(currentTime * 1000)}
          </motion.span>

          <ProgressBar
            progress={progress}
            currentTime={currentTime}
            duration={duration}
            onSeek={onSeek}
          />

          <span
            className="text-sm font-mono w-16 text-right shrink-0"
            style={{ color: 'var(--text-secondary)' }}
          >
            {formatTimestamp(duration * 1000)}
          </span>
        </motion.div>

        {/* 控制按钮区域 */}
        <div className="flex items-center justify-between gap-6">
          <PlayButton isPlaying={isPlaying} onClick={onPlayPause} />
          <SpeedSelector speed={speed} onSpeedChange={onSpeedChange} />
        </div>
      </div>
    </motion.div>
  );
}
