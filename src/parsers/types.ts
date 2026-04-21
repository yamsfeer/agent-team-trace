/**
 * Agent Replay 数据类型定义
 * 用于解析和展示 Agent Teams 的协作过程
 */

// ============================================================================
// 原始数据类型（从团队配置文件读取）
// ============================================================================

/**
 * 团队配置文件结构
 * 来自 ~/.claude/teams/{team-name}/config.json
 */
export interface TeamConfig {
  name: string;
  description: string;
  createdAt: number;
  leadAgentId: string;
  leadSessionId: string;
  members: TeamMember[];
}

/**
 * 团队成员信息
 */
export interface TeamMember {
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

// ============================================================================
// 消息类型（从 inboxes 读取）
// ============================================================================

/**
 * 收件箱中的消息项
 * 来自 ~/.claude/teams/{team-name}/inboxes/{agent-name}.json
 */
export interface InboxMessage {
  from: string;
  text: string;
  summary?: string;
  timestamp: string;
  color: string;
  read: boolean;
}

/**
 * 空闲通知消息（解析后的 text 字段）
 */
export interface IdleNotification {
  type: 'idle_notification';
  from: string;
  timestamp: string;
  idleReason: 'available' | 'waiting' | 'blocked';
}

/**
 * 解析后的消息内容
 */
export interface ParsedMessage {
  from: string;
  to?: string; // 对于特定发送的消息
  text: string;
  summary?: string;
  timestamp: Date;
  color: string;
  read: boolean;
  messageType: 'message' | 'idle_notification' | 'system';
  metadata?: Record<string, unknown>;
}

// ============================================================================
// 任务输出类型（从 tasks 目录读取）
// ============================================================================

/**
 * 任务输出文件中的项
 * 来自 ~/.claude/teams/{team-name}/tasks/*.output (JSONL 格式)
 */
export interface TaskOutputItem {
  role: string;
  content: {
    type: 'text' | 'tool_use' | 'tool_result';
    text?: string;
    tool_use?: ToolUseEntry;
    tool_result?: ToolResultEntry;
  };
  timestamp?: string;
}

export interface ToolUseEntry {
  name: string;
  input?: Record<string, unknown>;
  id?: string;
}

export interface ToolResultEntry {
  tool_use_id?: string;
  content?: string;
  is_error?: boolean;
}

// ============================================================================
// 事件类型（用于时间线）
// ============================================================================

/**
 * 事件类型枚举
 */
export enum EventType {
  // 团队事件
  TEAM_CREATED = 'team_created',
  MEMBER_JOINED = 'member_joined',

  // 消息事件
  MESSAGE_SENT = 'message_sent',
  IDLE_NOTIFICATION = 'idle_notification',

  // 工具使用事件
  TOOL_USED = 'tool_used',
  TOOL_RESULT = 'tool_result',

  // 任务事件
  TASK_CREATED = 'task_created',
  TASK_UPDATED = 'task_updated',
  TASK_COMPLETED = 'task_completed',
}

/**
 * 基础事件接口
 */
export interface TimelineEvent {
  id: string;
  type: EventType;
  timestamp: Date;
  agent?: string;
  data: Record<string, unknown>;
}

/**
 * 团队创建事件
 */
export interface TeamCreatedEvent extends TimelineEvent {
  type: EventType.TEAM_CREATED;
  data: {
    teamName: string;
    teamDescription: string;
    leadAgentId: string;
  };
}

/**
 * 成员加入事件
 */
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

/**
 * 消息发送事件
 */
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

/**
 * 空闲通知事件
 */
export interface IdleNotificationEvent extends TimelineEvent {
  type: EventType.IDLE_NOTIFICATION;
  agent: string;
  data: {
    reason: 'available' | 'waiting' | 'blocked';
  };
}

/**
 * 工具使用事件
 */
export interface ToolUsedEvent extends TimelineEvent {
  type: EventType.TOOL_USED;
  agent: string;
  data: {
    toolName: string;
    input?: Record<string, unknown>;
    toolUseId?: string;
  };
}

// ============================================================================
// 时间线状态类型（最终输出）
// ============================================================================

/**
 * Agent 状态
 */
export interface AgentState {
  id: string;
  name: string;
  color: string;
  model: string;
  status: 'idle' | 'busy' | 'blocked' | 'available';
  currentActivity?: string;
  messageCount: number;
  toolUseCount: number;
}

/**
 * 时间线状态
 */
export interface TimelineState {
  // 团队信息
  team: {
    name: string;
    description: string;
    createdAt: Date;
    leadAgentId: string;
  };

  // 所有成员状态
  agents: Map<string, AgentState>;

  // 所有事件（按时间排序）
  events: TimelineEvent[];

  // 统计信息
  stats: {
    totalEvents: number;
    totalMessages: number;
    totalToolUses: number;
    duration: number; // 毫秒
  };
}

// ============================================================================
// 解析器配置
// ============================================================================

/**
 * 数据解析器配置
 */
export interface ParserConfig {
  teamName: string;
  teamDataPath?: string; // 默认为 ~/.claude/teams/{team-name}
  includeRawData?: boolean; // 是否在事件中包含原始数据
}

/**
 * 解析结果
 */
export interface ParseResult {
  success: boolean;
  timeline?: TimelineState;
  error?: string;
}
