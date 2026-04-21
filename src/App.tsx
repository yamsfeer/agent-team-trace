import { useEffect, useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTimeline } from './stores/timelineStore';
import { AgentCard } from './components/AgentCard';
import { MessageFlow } from './components/MessageFlow';
import { TimelineControls } from './components/TimelineControls';
import { EventPanel } from './components/EventPanel';
import { TeamDataParser } from './parsers/teamDataParser';
import { calculateAgentLayout, optimizeLayoutByConnections } from './utils/layout';
import { fadeInVariants, slideUpVariants } from './utils/animations';
import type { AgentState, TeamEvent } from '@/types';
import './index.css';

// Mock 数据回退函数
function loadMockData(
  loadData: (events: TeamEvent[], agents: AgentState[]) => void,
  setIsLoaded: (loaded: boolean) => void
) {
  const parser = new TeamDataParser({ teamName: 'demo' });

  const mockTeamData = {
    config: {
      name: 'Todo App MVP Team',
      agents: [
        { id: 'ui-designer', name: 'UI 设计师', role: 'UI Designer', color: '#6366f1' },
        { id: 'frontend-dev', name: '前端开发者', role: 'Frontend Developer', color: '#eab308' },
        { id: 'backend-dev', name: '后端开发者', role: 'Backend Developer', color: '#22c55e' },
      ],
    },
    taskOutputs: [
      {
        agentId: 'ui-designer',
        content: JSON.stringify([
          { type: 'status_changed', content: '开始设计任务列表组件', timestamp: 1000 },
          { type: 'message_sent', content: '已完成 UI 设计稿', timestamp: 3000 },
        ]),
      },
      {
        agentId: 'frontend-dev',
        content: JSON.stringify([
          { type: 'status_changed', content: '开始实现前端组件', timestamp: 2000 },
          { type: 'message_sent', to: 'backend-dev', content: '需要 API 接口', timestamp: 4000 },
          { type: 'task_completed', content: '前端页面开发完成', timestamp: 6000 },
        ]),
      },
      {
        agentId: 'backend-dev',
        content: JSON.stringify([
          { type: 'status_changed', content: '开始实现后端 API', timestamp: 2500 },
          { type: 'message_sent', to: 'frontend-dev', content: 'API 接口已就绪', timestamp: 5000 },
          { type: 'task_completed', content: '后端服务开发完成', timestamp: 7000 },
        ]),
      },
    ],
  };

  const { events: parsedEvents, agents: parsedAgents } = parser.parseTeamData(mockTeamData);
  loadData(parsedEvents, Array.from(parsedAgents.values()));
  setIsLoaded(true);
}

function App() {
  const {
    currentTime,
    duration,
    isPlaying,
    speed,
    agents,
    events,
    play,
    pause,
    seek,
    setSpeed,
    loadData,
    getCurrentEvents,
  } = useTimeline();

  const [isLoaded, setIsLoaded] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState(() => {
    if (typeof window !== 'undefined') {
      return { width: window.innerWidth, height: window.innerHeight - 200 };
    }
    return { width: 1200, height: 600 };
  });

  // 监听舞台尺寸变化
  useEffect(() => {
    const updateSize = () => {
      if (stageRef.current) {
        setStageSize({
          width: stageRef.current.clientWidth,
          height: stageRef.current.clientHeight,
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // 加载真实测试数据
  useEffect(() => {
    const parser = new TeamDataParser({
      teamName: 'todoapp-mvp-team',
      teamDataPath: '/test-data/todoapp-mvp-team',
    });

    parser.parse().then((result) => {
      if (!result.success || !result.timeline) {
        console.error('解析失败:', result.error);
        loadMockData(loadData, setIsLoaded);
        return;
      }

      const timeline = result.timeline;
      const agentList: AgentState[] = [];

      for (const [, agent] of timeline.agents) {
        agentList.push({
          id: agent.name,
          name: agent.name,
          role: agent.name,
          color: agent.color === 'gray' ? '#6b7280' : agent.color,
          status: agent.status === 'idle' ? 'idle' : 'working',
          position: { x: 0, y: 0 },
        });
      }

      // 解析事件 - 过滤合并重复的 idle_notification
      const rawEvents: TeamEvent[] = [];
      const baseTimestamp = timeline.events[0]?.timestamp.getTime() || Date.now();

      for (const event of timeline.events) {
        // 使用从起点开始的累积时间（秒）
        const eventTime = (event.timestamp.getTime() - baseTimestamp) / 1000;
        const typeMap: Record<string, TeamEvent['type']> = {
          message_sent: 'message_sent',
          idle_notification: 'status_changed',
          team_created: 'agent_created',
          member_joined: 'agent_created',
          task_completed: 'task_completed',
          tool_used: 'task_completed',
        };
        const mappedType = typeMap[event.type] || 'status_changed';
        const content = (event.data as { text?: string; summary?: string }).text ||
                        (event.data as { text?: string; summary?: string }).summary ||
                        (event.type === 'idle_notification' ? '处于空闲状态' : event.type);

        rawEvents.push({
          id: event.id,
          timestamp: Math.max(0, eventTime),
          type: mappedType,
          from: event.agent,
          to: (event.data as { to?: string }).to,
          content,
          metadata: {
            summary: (event.data as { summary?: string }).summary,
          },
        });
        lastTimestamp = event.timestamp.getTime();
      }

      // 合并策略：对同一个 agent 的连续 idle_notification，只保留最后一个（或带有 summary 的）
      const parsedEvents: TeamEvent[] = [];
      for (let i = 0; i < rawEvents.length; i++) {
        const current = rawEvents[i];
        const next = rawEvents[i + 1];

        // 如果当前是 idle_notification 且下一个是同一个 agent 的 idle_notification，跳过当前的
        if (
          current.type === 'status_changed' &&
          next &&
          next.type === 'status_changed' &&
          current.from === next.from &&
          current.content === next.content
        ) {
          continue;
        }

        // 如果当前是 idle_notification 且下一个是同一个 agent 的 idle_notification（内容不同），保留
        parsedEvents.push(current);
      }

      loadData(parsedEvents, agentList);
      setIsLoaded(true);
    });
  }, [loadData]);

  // 自动布局
  const layoutAgents = useMemo(() => {
    const agentList = Array.from(agents.values());
    const connections: Array<[string, string]> = [];

    for (const event of events) {
      if (event.type === 'message_sent' && event.from && event.to) {
        connections.push([event.from, event.to]);
      }
    }

    const positions = calculateAgentLayout(agentList, stageSize, 100);
    const optimized = optimizeLayoutByConnections(positions, connections, 30);

    // 更新 agents 位置
    const updatedAgents = new Map(agents);
    for (const [id, pos] of optimized) {
      const agent = updatedAgents.get(id);
      if (agent) {
        updatedAgents.set(id, { ...agent, position: pos });
      }
    }

    return updatedAgents;
  }, [agents, events, stageSize]);

  // 播放循环
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const newTime = currentTime + 0.1 * speed;
      if (newTime >= duration) {
        pause();
        seek(0);
      } else {
        seek(newTime);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, currentTime, duration, speed, pause, seek]);

  const currentEvents = getCurrentEvents();
  const visibleMessages = currentEvents.filter(
    (e): e is TeamEvent & { from: string; to: string } =>
      e.type === 'message_sent' && !!e.from && !!e.to
  );

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden"
      data-theme="dark"
    >
      {/* 头部 */}
      <motion.header
        className="flex-none bg-[var(--bg-secondary)] border-b border-[var(--border-default)]"
        variants={slideUpVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]">
              Agent Team Trace
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              可视化 AI 团队协作过程
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--status-idle-text)]" />
              <span>空闲</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--status-working-text)]" />
              <span>工作中</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--status-completed-text)]" />
              <span>已完成</span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* 主舞台区域 */}
      <main className="flex-1 relative flex flex-col min-h-0">
        <AnimatePresence>
          {isLoaded && (
            <motion.div
              className="flex-1 flex flex-col min-h-0"
              variants={fadeInVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Agent 舞台 */}
              <div
                ref={stageRef}
                className="flex-1 relative bg-[var(--bg-primary)] min-h-0"
              >
                {/* 网格背景 */}
                <div
                  className="absolute inset-0 opacity-[0.03] pointer-events-none"
                  style={{
                    backgroundImage: `
                      linear-gradient(var(--border-default) 1px, transparent 1px),
                      linear-gradient(90deg, var(--border-default) 1px, transparent 1px)
                    `,
                    backgroundSize: '40px 40px',
                  }}
                />

                {/* 消息动画层 (SVG) */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                  <AnimatePresence>
                    {visibleMessages.map((message) => {
                      const fromAgent = layoutAgents.get(message.from);
                      const toAgent = layoutAgents.get(message.to);
                      if (!fromAgent || !toAgent) return null;

                      return (
                        <MessageFlow
                          key={message.id}
                          fromAgent={fromAgent}
                          toAgent={toAgent}
                          message={message}
                          isVisible={true}
                        />
                      );
                    })}
                  </AnimatePresence>
                </svg>

                {/* Agent 卡片 */}
                {Array.from(layoutAgents.values()).map((agent, index) => (
                  <motion.div
                    key={agent.id}
                    className="absolute z-10"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: agent.position.x,
                      y: agent.position.y,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 20,
                      delay: index * 0.1,
                    }}
                    style={{
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <AgentCard agent={agent} events={currentEvents} index={index} />
                  </motion.div>
                ))}
              </div>

              {/* 底部控制区 */}
              <div className="flex-none bg-[var(--bg-secondary)] border-t border-[var(--border-default)] flex flex-col md:flex-row">
                {/* 时间轴控制 */}
                <div className="flex-1 min-w-0 p-4">
                  <TimelineControls
                    currentTime={currentTime}
                    duration={duration}
                    isPlaying={isPlaying}
                    speed={speed}
                    onPlayPause={isPlaying ? pause : play}
                    onSeek={seek}
                    onSpeedChange={setSpeed}
                  />
                </div>

                {/* 事件面板 */}
                <div className="flex-none md:w-96 border-t md:border-t-0 md:border-l border-[var(--border-default)] p-4 max-h-48 md:max-h-none overflow-y-auto">
                  <EventPanel events={events} currentTime={currentTime} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
