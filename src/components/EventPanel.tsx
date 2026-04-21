import { motion, AnimatePresence } from 'framer-motion';
import type { TeamEvent } from '@/types';

interface EventPanelProps {
  events: TeamEvent[];
  currentTime: number;
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const eventConfig: Record<string, { icon: string; label: string; colorVar: string }> = {
  agent_created: { icon: '👤', label: '加入团队', colorVar: 'var(--agent-lead)' },
  message_sent: { icon: '💬', label: '发送消息', colorVar: 'var(--primary)' },
  task_assigned: { icon: '📋', label: '任务分配', colorVar: 'var(--agent-frontend)' },
  task_completed: { icon: '✅', label: '任务完成', colorVar: 'var(--agent-backend)' },
  status_changed: { icon: '🔄', label: '状态更新', colorVar: 'var(--text-muted)' },
};

function EventItem({ event, index }: { event: TeamEvent; index: number }) {
  const config = eventConfig[event.type] || eventConfig.status_changed;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
        delay: index * 0.05,
      }}
      className="relative pl-6 pb-4 last:pb-0 group"
    >
      {/* 时间轴线 */}
      <div
        className="absolute left-2 top-2 bottom-0 w-px group-last:hidden"
        style={{ backgroundColor: 'var(--border-default)' }}
      />

      {/* 节点圆点 */}
      <div
        className="absolute left-0 top-1.5 w-4 h-4 rounded-full border-2"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: config.colorVar,
        }}
      />

      {/* 内容卡片 */}
      <div
        className="p-2.5 rounded-md text-sm"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-base">{config.icon}</span>
          <span
            className="text-[10px] uppercase tracking-wide font-medium px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: `${config.colorVar}20`,
              color: config.colorVar,
            }}
          >
            {config.label}
          </span>
          <span
            className="text-xs font-mono ml-auto"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {formatTime(event.timestamp)}
          </span>
        </div>

        <div className="min-w-0">
          {event.type === 'message_sent' && event.from && event.to ? (
            <div className="text-sm leading-relaxed">
              <span style={{ color: config.colorVar, fontWeight: 500 }}>
                {event.from}
              </span>
              <span style={{ color: 'var(--text-tertiary)' }} className="mx-1">
                →
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {event.to}
              </span>
              <p
                className="mt-0.5 text-sm"
                style={{ color: 'var(--text-primary)' }}
              >
                {event.content}
              </p>
            </div>
          ) : event.from ? (
            <div className="text-sm leading-relaxed">
              <span style={{ color: config.colorVar, fontWeight: 500 }}>
                {event.from}
              </span>
              <p
                className="mt-0.5 text-sm"
                style={{ color: 'var(--text-primary)' }}
              >
                {event.content}
              </p>
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--text-primary)' }}>
              {event.content}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function EventPanel({ events, currentTime }: EventPanelProps) {
  // 按时间正序排列，只显示当前时间之前的所有事件
  const visibleEvents = events
    .filter((e) => e.timestamp <= currentTime)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 统计各类型事件数量
  const stats = visibleEvents.reduce(
    (acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--text-tertiary)' }}
        >
          事件时间轴
        </h3>
        <span
          className="text-xs px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
          }}
        >
          {visibleEvents.length} 条
        </span>
      </div>

      {/* 事件分类统计 */}
      {visibleEvents.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {Object.entries(stats).map(([type, count]) => {
            const cfg = eventConfig[type] || eventConfig.status_changed;
            return (
              <div
                key={type}
                className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: `${cfg.colorVar}15`,
                  color: cfg.colorVar,
                }}
              >
                <span>{cfg.icon}</span>
                <span>{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* 时间轴列表 */}
      <div
        className="flex-1 overflow-y-auto min-h-0 pr-1"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--border-light) var(--bg-secondary)',
        }}
      >
        <AnimatePresence mode="popLayout">
          {visibleEvents.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-sm text-center py-8"
              style={{ color: 'var(--text-muted)' }}
            >
              等待事件...
            </motion.div>
          ) : (
            <div className="py-1">
              {visibleEvents.map((event, index) => (
                <EventItem key={`${event.id}-${index}`} event={event} index={index} />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
