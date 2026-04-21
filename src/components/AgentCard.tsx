/**
 * AgentCard - Agent 卡片组件
 *
 * 负责展示单个 Agent 的状态和动画效果：
 * - 出现动画（弹簧效果）
 * - 工作状态脉冲动画
 * - 完成庆祝动画
 */

import { motion, AnimatePresence, Variants } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { AgentCardProps as BaseProps } from '@/types';
import { agentCardVariants, statusVariants } from '@/utils/animations';
import { getStatusName } from '@/utils/formatters';

interface AgentCardProps extends BaseProps {
  index?: number;
}

// 状态图标组件 - 带旋转动画
function StatusIcon({ status, color }: { status: string; color: string }) {
  const iconVariants: Variants = {
    idle: {
      scale: 1,
      rotate: 0,
      opacity: 0.6,
    },
    working: {
      scale: [1, 1.1, 1],
      rotate: [0, 90, 180, 270, 360],
      opacity: 1,
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: 'linear',
      },
    },
    completed: {
      scale: [0, 1.3, 1],
      rotate: [0, -10, 10, -5, 0],
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: [0.34, 1.56, 0.64, 1],
      },
    },
  };

  const icons = {
    idle: '○',
    working: '◷',
    completed: '✓',
  };

  return (
    <motion.div
      className="status-icon"
      variants={iconVariants}
      animate={status}
      initial="idle"
      style={{ color, fontSize: '24px' }}
    >
      {icons[status as keyof typeof icons] || icons.idle}
    </motion.div>
  );
}

// 完成标记组件 - SVG 路径动画
function CompletionBadge({ show, color }: { show: boolean; color: string }) {
  if (!show) return null;

  return (
    <motion.div
      className="completion-badge absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center"
      style={{ backgroundColor: color }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: [0, 1.3, 1],
        opacity: 1,
        rotate: [0, -10, 10, -5, 0],
      }}
      transition={{
        duration: 0.6,
        ease: [0.34, 1.56, 0.64, 1],
      }}
    >
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
        <motion.path
          d="M5 10l3 3 7-7"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            duration: 0.4,
            delay: 0.2,
            ease: 'easeOut',
          }}
        />
      </svg>
    </motion.div>
  );
}

// 任务进度条组件 - 带光晕动画
function TaskProgressBar({ progress, isActive, color }: { progress: number; isActive: boolean; color: string }) {
  return (
    <div className="task-progress relative h-1.5 bg-gray-200 rounded-full overflow-hidden mt-2">
      <motion.div
        className="progress-bar absolute top-0 left-0 h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
      {isActive && (
        <motion.div
          className="progress-glow absolute top-0 left-0 h-full w-8"
          style={{
            background: `linear-gradient(90deg, transparent, ${color}40, transparent)`,
          }}
          animate={{
            x: ['-100%', '400%'],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}
    </div>
  );
}

// 脉冲发光效果组件
function PulseGlow({ color, isActive }: { color: string; isActive: boolean }) {
  if (!isActive) return null;

  return (
    <motion.div
      className="pulse-glow absolute inset-0 rounded-lg pointer-events-none"
      style={{
        border: `2px solid ${color}`,
        boxShadow: `0 0 20px ${color}40`,
      }}
      animate={{
        scale: [1, 1.05, 1],
        opacity: [0.3, 0.6, 0.3],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}

export function AgentCard({ agent, events, index = 0 }: AgentCardProps) {
  const [prevStatus, setPrevStatus] = useState(agent.status);

  // 监听状态变化
  useEffect(() => {
    if (prevStatus !== agent.status) {
      setPrevStatus(agent.status);
    }
  }, [agent.status, prevStatus]);

  // 获取与该 Agent 相关的最新事件
  const latestEvent = events
    .filter(e => e.from === agent.id || e.to === agent.id)
    .slice(-3);

  // 模拟任务进度
  const taskProgress = agent.status === 'working' ? 0.6 + Math.random() * 0.3 : 1;

  return (
    <motion.div
      className="agent-card relative w-48 rounded-lg shadow-lg overflow-hidden"
      style={{
        '--agent-color': agent.color,
        backgroundColor: 'var(--bg-elevated)',
      } as React.CSSProperties}
      variants={agentCardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{
        delay: index * 0.1,
        type: 'spring',
        stiffness: 260,
        damping: 20,
      }}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      layout
    >
      {/* 脉冲发光效果 */}
      <AnimatePresence>
        {agent.status === 'working' && (
          <PulseGlow color={agent.color} isActive={agent.status === 'working'} />
        )}
      </AnimatePresence>

      {/* 完成徽章 */}
      <CompletionBadge show={agent.status === 'completed'} color={agent.color} />

      {/* 顶部颜色条 */}
      <motion.div
        className="color-bar h-1.5 w-full"
        style={{ backgroundColor: agent.color }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: index * 0.1 + 0.2, duration: 0.4 }}
      />

      {/* 状态背景过渡 */}
      <motion.div
        className="status-bg absolute inset-0 pointer-events-none"
        variants={statusVariants}
        animate={agent.status}
        initial={false}
      />

      <div className="p-4 relative">
        {/* 头部：信息 + 状态图标 */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-base font-semibold mb-0.5">{agent.name}</h3>
            <p className="text-xs text-gray-500">{agent.role}</p>
          </div>
          <StatusIcon status={agent.status} color={agent.color} />
        </div>

        {/* 头像区域 */}
        <motion.div
          className="avatar-wrapper flex justify-center mb-3"
          animate={agent.status === 'working' ? 'working' : 'visible'}
          variants={agentCardVariants}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-md"
            style={{
              backgroundColor: agent.color,
              backgroundImage: `linear-gradient(135deg, ${agent.color}, ${agent.color}dd)`,
            }}
          >
            {agent.name.charAt(0)}
          </div>
        </motion.div>

        {/* 状态标签 */}
        <motion.div
          className="status-badge flex items-center justify-center"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
              agent.status === 'idle'
                ? 'bg-gray-100 text-gray-700'
                : agent.status === 'working'
                ? 'bg-blue-50 text-blue-700'
                : 'bg-green-50 text-green-700'
            }`}
          >
            <motion.span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: agent.color }}
              animate={agent.status === 'working' ? {
                scale: [1, 1.5, 1],
                opacity: [1, 0.5, 1],
              } : {}}
              transition={agent.status === 'working' ? {
                duration: 1,
                repeat: Infinity,
                ease: 'easeInOut',
              } : {}}
            />
            {getStatusName(agent.status)}
          </span>
        </motion.div>

        {/* 当前任务 */}
        {agent.currentTask && (
          <motion.div
            className="current-task mt-3"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="text-xs text-gray-500 mb-1">进行中</div>
            <p className="text-xs font-medium text-gray-700 truncate">{agent.currentTask}</p>
            <TaskProgressBar
              progress={taskProgress}
              isActive={agent.status === 'working'}
              color={agent.color}
            />
          </motion.div>
        )}

        {/* 最近事件 */}
        {latestEvent.length > 0 && (
          <motion.div
            className="recent-events mt-3 space-y-1.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {latestEvent.map((event, i) => (
              <motion.div
                key={event.id}
                className="event-item flex items-center gap-2 text-xs p-1.5 bg-gray-50 rounded"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 0.7, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <span className="event-time text-gray-400">
                  {new Date(event.timestamp).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
                <span className="event-type text-gray-600">{event.type}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* 底部状态条动画 */}
      {agent.status === 'working' && (
        <motion.div
          className="working-indicator h-0.5"
          style={{ backgroundColor: agent.color }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 1, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.div>
  );
}
