/**
 * Agent Replay 统一类型定义
 */

// ============================================================================
// 基础前端展示类型（UI 组件使用）
// ============================================================================

export type FrontendEventType =
  | 'agent_created'
  | 'message_sent'
  | 'task_assigned'
  | 'task_completed'
  | 'status_changed';

export interface TeamEvent {
  id: string;
  timestamp: number;
  type: FrontendEventType;
  from?: string;
  to?: string;
  content?: string;
  metadata?: Record<string, unknown>;
}

export type AgentStatus = 'idle' | 'working' | 'completed';

export interface AgentState {
  id: string;
  name: string;
  role: string;
  color: string;
  status: AgentStatus;
  currentTask?: string;
  position: { x: number; y: number };
}

export interface TimelineState {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  speed: number;
  events: TeamEvent[];
  agents: Map<string, AgentState>;
}

export interface TeamConfig {
  name: string;
  agents: Array<{
    id: string;
    name: string;
    role: string;
    color?: string;
  }>;
}

// 组件 Props 类型定义
export interface AgentCardProps {
  agent: AgentState;
  events: TeamEvent[];
}

export interface MessageFlowProps {
  fromAgent: AgentState;
  toAgent: AgentState;
  message: TeamEvent;
  isVisible: boolean;
}

export interface TimelineControlsProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  speed: number;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onSpeedChange: (speed: number) => void;
}

export interface EventPanelProps {
  events: TeamEvent[];
  currentTime: number;
}

// ============================================================================
// 数据解析器类型（从原始数据解析使用）
// ============================================================================

export interface ParserTeamConfig {
  name: string;
  description: string;
  createdAt: number;
  leadAgentId: string;
  leadSessionId: string;
  members: ParserTeamMember[];
}

export interface ParserTeamMember {
  agentId: string;
  name: string;
  agentType: string;
  model: string;
  prompt?: string;
  color: string;
  planModeRequired: boolean;
  joinedAt: number;
  cwd: string;
  subscriptions: string[];
  backendType?: string;
}

export interface InboxMessage {
  from: string;
  text: string;
  summary?: string;
  timestamp: string;
  color: string;
  read: boolean;
}

export interface IdleNotification {
  type: 'idle_notification';
  from: string;
  timestamp: string;
  idleReason: 'available' | 'waiting' | 'blocked';
}

export interface ParsedMessage {
  from: string;
  to?: string;
  text: string;
  summary?: string;
  timestamp: Date;
  color: string;
  read: boolean;
  messageType: 'message' | 'idle_notification' | 'system';
  metadata?: Record<string, unknown>;
}

export enum EventType {
  TEAM_CREATED = 'team_created',
  MEMBER_JOINED = 'member_joined',
  MESSAGE_SENT = 'message_sent',
  IDLE_NOTIFICATION = 'idle_notification',
  TOOL_USED = 'tool_used',
  TOOL_RESULT = 'tool_result',
  TASK_CREATED = 'task_created',
  TASK_UPDATED = 'task_updated',
  TASK_COMPLETED = 'task_completed',
}

export interface TimelineEvent {
  id: string;
  type: EventType;
  timestamp: Date;
  agent?: string;
  data: Record<string, unknown>;
}

export interface TeamCreatedEvent extends TimelineEvent {
  type: EventType.TEAM_CREATED;
  data: {
    teamName: string;
    teamDescription: string;
    leadAgentId: string;
  };
}

export interface MemberJoinedEvent extends TimelineEvent {
  type: EventType.MEMBER_JOINED;
  agent: string;
  data: {
    memberName: string;
    agentType: string;
    model: string;
    color: string;
  };
}

export interface MessageSentEvent extends TimelineEvent {
  type: EventType.MESSAGE_SENT;
  agent: string;
  data: {
    to?: string;
    text: string;
    summary?: string;
    color: string;
  };
}

export interface IdleNotificationEvent extends TimelineEvent {
  type: EventType.IDLE_NOTIFICATION;
  agent: string;
  data: {
    reason: 'available' | 'waiting' | 'blocked';
  };
}

export interface ParserAgentState {
  id: string;
  name: string;
  color: string;
  model: string;
  status: 'idle' | 'busy' | 'blocked' | 'available';
  currentActivity?: string;
  messageCount: number;
  toolUseCount: number;
}

export interface ParserTimelineState {
  team: {
    name: string;
    description: string;
    createdAt: Date;
    leadAgentId: string;
  };
  agents: Map<string, ParserAgentState>;
  events: TimelineEvent[];
  stats: {
    totalEvents: number;
    totalMessages: number;
    totalToolUses: number;
    duration: number;
  };
}

export interface ParserConfig {
  teamName: string;
  teamDataPath?: string;
  includeRawData?: boolean;
}

export interface ParseResult {
  success: boolean;
  timeline?: ParserTimelineState;
  error?: string;
}
