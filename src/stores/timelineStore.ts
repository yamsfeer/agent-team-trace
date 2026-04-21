import { create } from 'zustand';
import type { TimelineState, TeamEvent, AgentState } from '@/types';

interface TimelineActions extends TimelineState {
  // 播放控制
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setSpeed: (speed: number) => void;

  // 数据加载
  loadData: (events: TeamEvent[], agents: AgentState[]) => void;
  reset: () => void;

  // 查询方法
  getCurrentEvents: () => TeamEvent[];
  getEventsBetween: (startTime: number, endTime: number) => TeamEvent[];
  getAgentEvents: (agentId: string) => TeamEvent[];
}

const initialState: TimelineState = {
  currentTime: 0,
  duration: 0,
  isPlaying: false,
  speed: 1,
  events: [],
  agents: new Map(),
};

export const useTimeline = create<TimelineActions>((set, get) => ({
  ...initialState,

  play: () => set({ isPlaying: true }),

  pause: () => set({ isPlaying: false }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  seek: (time: number) => {
    const { duration } = get();
    set({ currentTime: Math.max(0, Math.min(time, duration)) });
  },

  setSpeed: (speed: number) => set({ speed }),

  loadData: (events: TeamEvent[], agents: AgentState[]) => {
    const agentMap = new Map<string, AgentState>();
    agents.forEach(agent => agentMap.set(agent.id, agent));

    // 计算时间线总时长（timestamp 已经是秒）
    const maxTimestamp = Math.max(...events.map(e => e.timestamp), 0);
    const duration = maxTimestamp + 3; // 多留 3 秒缓冲

    // 根据事件更新 agent 状态
    for (const event of events) {
      if (event.type === 'task_completed' && event.from) {
        const agent = agentMap.get(event.from);
        if (agent) {
          agent.status = 'completed';
          agent.currentTask = event.content;
        }
      }
    }

    set({
      events,
      agents: agentMap,
      duration,
      currentTime: 0,
      isPlaying: false,
    });
  },

  reset: () => set(initialState),

  getCurrentEvents: () => {
    const { currentTime, events } = get();
    return events.filter(e => e.timestamp <= currentTime);
  },

  getEventsBetween: (startTime: number, endTime: number) => {
    const { events } = get();
    return events.filter(e => e.timestamp >= startTime && e.timestamp <= endTime);
  },

  getAgentEvents: (agentId: string) => {
    const { events } = get();
    return events.filter(
      e => e.from === agentId || e.to === agentId || e.id === agentId
    );
  },
}));
