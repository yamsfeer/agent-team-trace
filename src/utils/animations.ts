/**
 * Agent Replay - 动画配置
 *
 * 定义所有 Framer Motion 动画变体和缓动函数
 * 与组件实现和主题系统保持一致
 */

import { Variants } from 'framer-motion';

// ==================== 缓动函数库 ====================

export const easings = {
  smooth: [0.4, 0, 0.2, 1] as const,
  sharp: [0.25, 0.1, 0.25, 1] as const,
  bounce: [0.68, -0.6, 0.32, 1.6] as const,
  message: [0.25, 0.1, 0.25, 1] as const,
  ui: [0.4, 0, 0.2, 1] as const,
  celebrate: [0.34, 1.56, 0.64, 1] as const,
};

// ==================== Agent 卡片动画变体 ====================

export const agentCardVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.5,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20,
    },
  },
  working: {
    scale: [1, 1.03, 1],
    boxShadow: [
      '0 4px 6px rgba(99, 102, 241, 0.2)',
      '0 0 20px rgba(99, 102, 241, 0.4)',
      '0 4px 6px rgba(99, 102, 241, 0.2)',
    ],
    transition: {
      repeat: Infinity,
      duration: 2,
      ease: 'easeInOut' as const,
    },
  },
  completed: {
    scale: [1, 1.1, 1],
    rotate: [0, -5, 5, -5, 0],
    transition: {
      duration: 0.6,
      ease: [0.34, 1.56, 0.64, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    transition: { duration: 0.2 },
  },
};

// ==================== 状态颜色变体 ====================

export const statusVariants: Variants = {
  idle: {
    backgroundColor: 'var(--status-idle-bg)',
    transition: { duration: 0.3 },
  },
  working: {
    backgroundColor: 'var(--status-working-bg)',
    transition: { duration: 0.3 },
  },
  completed: {
    backgroundColor: 'var(--status-completed-bg)',
    transition: { duration: 0.3 },
  },
};

// ==================== 消息传递动画变体 ====================

export const messageVariants: Variants = {
  start: {
    pathLength: 0,
    opacity: 0,
  },
  animate: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.4, ease: 'easeInOut' },
      opacity: { duration: 0.2 },
    },
  },
  exit: {
    opacity: 0,
    pathLength: 1,
    transition: { duration: 0.2 },
  },
};

// 消息气泡动画
export const bubbleVariants: Variants = {
  start: {
    scale: 0,
    opacity: 0,
  },
  animate: {
    scale: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 15,
    },
  },
  exit: {
    scale: 0,
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

// 消息沿路径移动动画
export const messagePathVariants: Variants = {
  start: {
    offsetDistance: '0%',
    opacity: 0,
    scale: 0.5,
  },
  animate: {
    offsetDistance: '100%',
    opacity: [0, 1, 1, 0],
    scale: [0.5, 1, 1, 0.8],
    transition: {
      offsetDistance: { duration: 0.8, ease: easings.sharp },
      opacity: { times: [0, 0.1, 0.9, 1], duration: 0.8 },
      scale: { times: [0, 0.1, 0.9, 1], duration: 0.8 },
    },
  },
};

// ==================== 时间轴进度条动画变体 ====================

export const progressBarVariants: Variants = {
  start: { scaleX: 0 },
  animate: {
    scaleX: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
    },
  },
};

// 播放按钮动画
export const playButtonVariants: Variants = {
  idle: {
    scale: 1,
    rotate: 0,
  },
  hover: {
    scale: 1.1,
    rotate: 5,
    transition: { duration: 0.2 },
  },
  tap: {
    scale: 0.9,
    transition: { duration: 0.1 },
  },
  playing: {
    rotate: 360,
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// ==================== 事件面板动画变体 ====================

export const eventPanelVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: { duration: 0.2 },
  },
};

// 事件列表项动画
export const eventItemVariants: Variants = {
  hidden: (index: number) => ({
    opacity: 0,
    x: -20,
    transition: {
      delay: index * 0.05,
      duration: 0.3,
      ease: easings.sharp,
    },
  }),
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: { duration: 0.2 },
  },
};

// ==================== 通用动画变体 ====================

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export const slideUpVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
  exit: {
    y: 20,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

export const scaleInVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
  exit: {
    scale: 0.9,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

// ==================== 动画速度预设 ====================

export const animationSpeedPresets = {
  slow: 1.5,
  normal: 1,
  fast: 0.7,
};

// 创建带速度倍率的动画配置
export function createAnimatedConfig(
  baseDuration: number,
  speedMultiplier: number = 1
) {
  return {
    duration: baseDuration * speedMultiplier,
  };
}
