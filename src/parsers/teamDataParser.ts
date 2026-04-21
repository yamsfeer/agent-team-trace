/**
 * Agent Replay 团队数据解析器
 * 负责从团队配置文件和数据目录中提取时间线事件
 * 前端版本：基于 fetch API
 */

import type {
  ParserTeamConfig as TeamConfig,
  InboxMessage,
  ParsedMessage,
  TimelineEvent,
  ParserTimelineState as TimelineState,
  ParserAgentState as AgentState,
  ParserConfig,
  ParseResult,
  TeamCreatedEvent,
  MemberJoinedEvent,
  MessageSentEvent,
  IdleNotificationEvent,
} from '@/types';
import { EventType } from '@/types';

export class TeamDataParser {
  private teamDataPath: string;
  private events: TimelineEvent[] = [];
  private agentStates: Map<string, AgentState> = new Map();

  constructor(config: ParserConfig) {
    // 默认使用测试数据路径，或直接从配置传入
    this.teamDataPath = config.teamDataPath || `/test-data/${config.teamName}`;
  }

  /**
   * 解析团队数据，生成时间线状态
   */
  async parse(): Promise<ParseResult> {
    try {
      this.events = [];
      this.agentStates.clear();

      // 1. 读取团队配置
      const teamConfig = await this.loadTeamConfig();
      if (!teamConfig) {
        return { success: false, error: '无法加载团队配置文件' };
      }

      // 2. 创建团队创建事件
      this.addTeamCreatedEvent(teamConfig);

      // 3. 处理成员加入事件
      this.addMemberJoinedEvents(teamConfig);

      // 4. 初始化 Agent 状态
      this.initializeAgentStates(teamConfig);

      // 5. 读取收件箱消息
      await this.loadInboxMessages();

      // 6. 按时间排序事件
      this.sortEvents();

      // 7. 计算统计信息
      const stats = this.calculateStats(teamConfig);

      // 8. 构建时间线状态
      const timeline: TimelineState = {
        team: {
          name: teamConfig.name,
          description: teamConfig.description,
          createdAt: new Date(teamConfig.createdAt),
          leadAgentId: teamConfig.leadAgentId,
        },
        agents: this.agentStates,
        events: this.events,
        stats,
      };

      return { success: true, timeline };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * 解析前端发送的团队数据对象（用于直接传入数据）
   */
  parseTeamData(rawData: {
    config: { name: string; agents: Array<{ id: string; name: string; role: string; color?: string }> };
    taskOutputs: Array<{ agentId: string; content: string }>;
  }): { events: any[]; agents: Map<string, any> } {
    const events: any[] = [];
    const agents = new Map<string, any>();
    const positions = [
      { x: 150, y: 200 },
      { x: 400, y: 100 },
      { x: 650, y: 200 },
    ];

    rawData.config.agents.forEach((agent, index) => {
      agents.set(agent.id, {
        id: agent.id,
        name: agent.name,
        role: agent.role,
        color: agent.color || '#888888',
        status: 'idle',
        position: positions[index % positions.length],
      });
    });

    rawData.taskOutputs.forEach((output) => {
      try {
        const parsed = JSON.parse(output.content);
        parsed.forEach((item: any) => {
          events.push({
            id: `${output.agentId}-${item.timestamp}`,
            timestamp: item.timestamp,
            type: item.type,
            from: output.agentId,
            to: item.to,
            content: item.content,
          });
        });
      } catch {
        // 忽略解析错误
      }
    });

    events.sort((a, b) => a.timestamp - b.timestamp);

    return { events, agents };
  }

  /**
   * 加载团队配置文件
   */
  private async loadTeamConfig(): Promise<TeamConfig | null> {
    try {
      const response = await fetch(`${this.teamDataPath}/config.json`);
      if (!response.ok) return null;
      return (await response.json()) as TeamConfig;
    } catch {
      return null;
    }
  }

  /**
   * 添加团队创建事件
   */
  private addTeamCreatedEvent(config: TeamConfig): void {
    const event: TeamCreatedEvent = {
      id: this.generateEventId(),
      type: EventType.TEAM_CREATED,
      timestamp: new Date(config.createdAt),
      data: {
        teamName: config.name,
        teamDescription: config.description,
        leadAgentId: config.leadAgentId,
      },
    };

    this.events.push(event);
  }

  /**
   * 添加成员加入事件
   */
  private addMemberJoinedEvents(config: TeamConfig): void {
    const sortedMembers = [...config.members].sort((a, b) => a.joinedAt - b.joinedAt);

    for (const member of sortedMembers) {
      const event: MemberJoinedEvent = {
        id: this.generateEventId(),
        type: EventType.MEMBER_JOINED,
        timestamp: new Date(member.joinedAt),
        agent: member.name,
        data: {
          memberName: member.name,
          agentType: member.agentType,
          model: member.model,
          color: member.color,
        },
      };

      this.events.push(event);
    }
  }

  /**
   * 初始化 Agent 状态
   */
  private initializeAgentStates(config: TeamConfig): void {
    const defaultColors: Record<string, string> = {
      'team-lead': 'purple',
      lead: 'purple',
    };

    for (const member of config.members) {
      const state: AgentState = {
        id: member.agentId,
        name: member.name,
        color: member.color || defaultColors[member.name] || 'gray',
        model: member.model,
        status: 'idle',
        messageCount: 0,
        toolUseCount: 0,
      };

      this.agentStates.set(member.name, state);
    }
  }

  /**
   * 加载收件箱消息
   */
  private async loadInboxMessages(): Promise<void> {
    // 尝试获取团队成员的 inbox 文件
    // 由于无法在前端列出目录，我们尝试从已知的成员名推断
    const inboxBase = `${this.teamDataPath}/inboxes`;

    // 先尝试获取一个索引或直接尝试常见名称
    // 这里我们通过 config 中的成员名来尝试加载
    const teamConfig = this.events.find((e) => e.type === EventType.TEAM_CREATED);
    if (!teamConfig) return;

    // 获取 inbox 中的 json 文件：需要通过已知路径获取
    // 由于 fetch 无法列出目录，我们先尝试从 common agents 名称加载
    // 更好的方式是通过 Vite 的 import.meta.glob 但这里保持解析器作为纯 fetch 版本
    // 替代方案：我们预先知道测试数据目录中有这些文件
    const knownFiles = [
      'backend-dev.json',
      'frontend-dev.json',
      'frontend-developer.json',
      'team-lead.json',
      'ui-designer.json',
    ];

    for (const file of knownFiles) {
      try {
        await this.parseInboxFile(`${inboxBase}/${file}`);
      } catch {
        // 文件不存在则忽略
      }
    }
  }

  /**
   * 解析收件箱文件
   */
  private async parseInboxFile(filePath: string): Promise<void> {
    const response = await fetch(filePath);
    if (!response.ok) return;
    const messages: InboxMessage[] = await response.json();

    for (const msg of messages) {
      const parsed = this.parseMessage(msg);
      if (parsed) {
        this.addMessageEvents(parsed);
      }
    }
  }

  /**
   * 解析单条消息
   */
  private parseMessage(msg: InboxMessage): ParsedMessage | null {
    if (msg.text.startsWith('{') && msg.text.endsWith('}')) {
      try {
        const parsed = JSON.parse(msg.text);
        if (parsed.type === 'idle_notification') {
          return {
            from: msg.from,
            text: msg.text,
            timestamp: new Date(msg.timestamp),
            color: msg.color,
            read: msg.read,
            messageType: 'idle_notification',
            metadata: parsed,
          };
        }
      } catch {
        // 不是有效的 JSON
      }
    }

    if (!msg.summary) {
      return null; // 跳过没有摘要的系统消息
    }

    return {
      from: msg.from,
      text: msg.text,
      summary: msg.summary,
      timestamp: new Date(msg.timestamp),
      color: msg.color,
      read: msg.read,
      messageType: 'message',
    };
  }

  /**
   * 根据解析的消息添加事件
   */
  private addMessageEvents(msg: ParsedMessage): void {
    const agentState = this.agentStates.get(msg.from);
    if (agentState) {
      agentState.messageCount++;
    }

    if (msg.messageType === 'idle_notification') {
      const notification = msg.metadata as { idleReason: string };
      const event: IdleNotificationEvent = {
        id: this.generateEventId(),
        type: EventType.IDLE_NOTIFICATION,
        timestamp: msg.timestamp,
        agent: msg.from,
        data: {
          reason: notification.idleReason as 'available' | 'waiting' | 'blocked',
        },
      };

      this.events.push(event);

      if (agentState) {
        agentState.status = notification.idleReason === 'available' ? 'idle' : 'busy';
      }
    } else {
      const event: MessageSentEvent = {
        id: this.generateEventId(),
        type: EventType.MESSAGE_SENT,
        timestamp: msg.timestamp,
        agent: msg.from,
        data: {
          text: msg.text,
          summary: msg.summary,
          color: msg.color,
        },
      };

      this.events.push(event);

      if (agentState) {
        agentState.status = 'busy';
        agentState.currentActivity = msg.summary || this.truncateText(msg.text, 50);
      }
    }
  }

  /**
   * 按时间排序事件
   */
  private sortEvents(): void {
    this.events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  /**
   * 计算统计信息
   */
  private calculateStats(_config: TeamConfig): TimelineState['stats'] {
    const messageEvents = this.events.filter((e) => e.type === EventType.MESSAGE_SENT);

    const firstEvent = this.events[0];
    const lastEvent = this.events[this.events.length - 1];
    const duration = lastEvent && firstEvent
      ? lastEvent.timestamp.getTime() - firstEvent.timestamp.getTime()
      : 0;

    return {
      totalEvents: this.events.length,
      totalMessages: messageEvents.length,
      totalToolUses: 0,
      duration,
    };
  }

  /**
   * 生成事件 ID
   */
  private generateEventId(): string {
    return `event_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * 截断文本
   */
  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength) + '...';
  }
}
