// 时间格式化
export function formatTimestamp(timestamp: number): string {
  const seconds = Math.floor(timestamp / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  const remainingSeconds = seconds % 60;
  const remainingMinutes = minutes % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }
  return `${String(remainingMinutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// 时间格式化（包含毫秒）
export function formatTimestampPrecise(timestamp: number): string {
  const baseTime = formatTimestamp(timestamp);
  const milliseconds = Math.floor((timestamp % 1000) / 10);
  return `${baseTime}.${String(milliseconds).padStart(2, '0')}`;
}

// 获取事件类型显示名称
export function getEventTypeName(type: string): string {
  const typeNames: Record<string, string> = {
    agent_created: 'Agent 创建',
    message_sent: '消息发送',
    task_assigned: '任务分配',
    task_completed: '任务完成',
    status_changed: '状态变更',
  };
  return typeNames[type] || type;
}

// 获取状态显示名称
export function getStatusName(status: string): string {
  const statusNames: Record<string, string> = {
    idle: '空闲',
    working: '工作中',
    completed: '已完成',
  };
  return statusNames[status] || status;
}

// 截断文本
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

// 根据角色获取默认颜色
export function getRoleColor(role: string): string {
  const roleColors: Record<string, string> = {
    'UI Designer': 'var(--agent-ui)',
    'Frontend Developer': 'var(--agent-frontend)',
    'Backend Developer': 'var(--agent-backend)',
    'Team Lead': 'var(--agent-lead)',
  };
  return roleColors[role] || 'var(--primary)';
}

// 计算两点之间的距离
export function calculateDistance(
  point1: { x: number; y: number },
  point2: { x: number; y: number }
): number {
  const dx = point2.x - point1.x;
  const dy = point2.y - point1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// 生成 SVG 路径字符串
export function generatePath(
  from: { x: number; y: number },
  to: { x: number; y: number },
  curvature: number = 0.3
): string {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2 - curvature * 100;

  return `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
}
