/**
 * MessageFlow - 消息传递动画组件
 *
 * 负责展示 Agent 之间的消息传递动画：
 * - 连接线动态绘制
 * - 消息气泡沿路径移动
 * - 到达时的高亮效果
 * - 消息内容预览
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import type { MessageFlowProps as Props } from '@/types';

// 计算两点之间的路径
function calculatePath(
  from: { x: number; y: number },
  to: { x: number; y: number }
): string {
  return `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
}

// 消息气泡组件
function MessageBubble({
  path,
  color,
  targetPosition,
  duration = 800,
}: {
  path: string;
  color: string;
  targetPosition: { x: number; y: number };
  duration?: number;
}) {
  const [hasArrived, setHasArrived] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHasArrived(true), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <>
      {/* 主气泡 */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{
          duration: duration / 1000,
          ease: [0.25, 0.1, 0.25, 1],
          times: [0, 0.1, 0.9, 1],
        }}
        exit={{ opacity: 0 }}
      >
        <animateMotion
          dur={`${duration / 1000}s`}
          repeatCount="1"
          path={path}
          rotate="auto"
          fill="freeze"
        />
        {/* 气泡阴影 */}
        <circle r="18" fill="rgba(0, 0, 0, 0.1)" cx="2" cy="2" />

        {/* 气泡本体 */}
        <motion.circle
          r="16"
          fill={color}
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{ duration: 0.3, times: [0, 0.6, 1] }}
        />

        {/* 气泡内图标 */}
        <text
          textAnchor="middle"
          dominantBaseline="middle"
          fill="white"
          fontSize="14"
          fontWeight="bold"
          dy="1"
        >
          💬
        </text>
      </motion.g>

      {/* 到达高亮效果 */}
      {hasArrived && (
        <motion.circle
          cx={targetPosition.x}
          cy={targetPosition.y}
          r="25"
          fill="none"
          stroke={color}
          strokeWidth="2"
          initial={{ scale: 0.5, opacity: 1 }}
          animate={{
            scale: [0.5, 1.5, 2],
            opacity: [1, 0.5, 0],
          }}
          transition={{
            duration: 0.4,
            ease: 'easeOut',
          }}
        />
      )}
    </>
  );
}

// 连接线组件
function ConnectionLine({
  path,
  color,
  isVisible,
}: {
  path: string;
  color: string;
  isVisible: boolean;
}) {
  return (
    <motion.path
      d={path}
      stroke={color}
      strokeWidth="2"
      fill="none"
      strokeDasharray="8,4"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{
        pathLength: isVisible ? [0, 1] : 0,
        opacity: isVisible ? [0, 0.6, 0.3] : 0,
      }}
      exit={{
        pathLength: 0,
        opacity: 0,
      }}
      transition={{
        pathLength: {
          duration: 0.4,
          ease: 'easeInOut',
        },
        opacity: {
          duration: 0.6,
          times: [0, 0.2, 1],
        },
      }}
    />
  );
}

// 消息内容提示框
function MessageTooltip({
  message,
  position,
}: {
  message: Props['message'];
  position: { x: number; y: number };
}) {
  if (!message.content) return null;

  return (
    <motion.g
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ delay: 0.3 }}
    >
      {/* 提示框背景 */}
      <rect
        x={position.x - 60}
        y={position.y - 40}
        width="120"
        height="30"
        rx="4"
        fill="rgba(0, 0, 0, 0.8)"
      />

      {/* 提示框内容 */}
      <text
        x={position.x}
        y={position.y - 25}
        textAnchor="middle"
        fill="white"
        fontSize="11"
        fontWeight="500"
      >
        {message.content.length > 15
          ? message.content.slice(0, 15) + '...'
          : message.content}
      </text>

      {/* 小三角 */}
      <polygon
        points={`${position.x - 5},${position.y - 12} ${position.x + 5},${position.y - 12} ${position.x},${position.y - 7}`}
        fill="rgba(0, 0, 0, 0.8)"
      />
    </motion.g>
  );
}

export function MessageFlow({ fromAgent, toAgent, message, isVisible }: Props) {
  const [hasPlayed, setHasPlayed] = useState(false);

  useEffect(() => {
    if (isVisible && !hasPlayed) {
      setHasPlayed(true);
    }
  }, [isVisible, hasPlayed]);

  if (!isVisible || !fromAgent || !toAgent) return null;

  const path = calculatePath(fromAgent.position, toAgent.position);
  const midPoint = {
    x: (fromAgent.position.x + toAgent.position.x) / 2,
    y: (fromAgent.position.y + toAgent.position.y) / 2 - 30,
  };

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <g className="message-flow" style={{ pointerEvents: 'none' }}>
          {/* 连接线 */}
          <ConnectionLine path={path} color={fromAgent.color} isVisible={isVisible} />

          {/* 消息气泡 */}
          <MessageBubble
            path={path}
            color={fromAgent.color}
            targetPosition={toAgent.position}
          />

          {/* 消息内容提示（如果有） */}
          {message.content && hasPlayed && (
            <MessageTooltip message={message} position={midPoint} />
          )}

          {/* 起点涟漪效果 */}
          <motion.circle
            cx={fromAgent.position.x}
            cy={fromAgent.position.y}
            r="20"
            fill="none"
            stroke={fromAgent.color}
            strokeWidth="2"
            initial={{ scale: 0.8, opacity: 1 }}
            animate={{
              scale: [0.8, 2],
              opacity: [1, 0],
            }}
            transition={{
              duration: 0.6,
              ease: 'easeOut',
            }}
          />
        </g>
      )}
    </AnimatePresence>
  );
}
