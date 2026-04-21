/**
 * Agent Replay - 自动布局算法
 *
 * 用于计算 Agent 在画布上的最佳位置
 */

import type { AgentState } from '@/types';

export interface CanvasSize {
  width: number;
  height: number;
}

export interface LayoutNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * 计算 Agent 的自动布局位置
 *
 * 策略：
 * 1. 少于 4 个 Agent：使用圆形分布
 * 2. 4-6 个 Agent：使用双层圆形分布
 * 3. 更多 Agent：使用网格分布
 */
export function calculateAgentLayout(
  agents: AgentState[],
  canvas: CanvasSize,
  padding: number = 80
): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();

  if (agents.length === 0) return positions;

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  // 可用区域
  const availWidth = canvas.width - padding * 2;
  const availHeight = canvas.height - padding * 2;
  const minDim = Math.min(availWidth, availHeight);
  const radius = minDim / 2 - 60;

  // 1 个 Agent：居中
  if (agents.length === 1) {
    positions.set(agents[0].id, { x: centerX, y: centerY });
    return positions;
  }

  // 2 个 Agent：左右对称
  if (agents.length === 2) {
    positions.set(agents[0].id, { x: centerX - radius * 0.6, y: centerY });
    positions.set(agents[1].id, { x: centerX + radius * 0.6, y: centerY });
    return positions;
  }

  // 3 个 Agent：三角形分布
  if (agents.length === 3) {
    agents.forEach((agent, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 3;
      positions.set(agent.id, {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius * 0.7,
      });
    });
    return positions;
  }

  // 4-5 个 Agent：圆形分布
  if (agents.length <= 5) {
    agents.forEach((agent, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / agents.length;
      positions.set(agent.id, {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius * 0.8,
      });
    });
    return positions;
  }

  // 6-8 个 Agent：双层分布
  if (agents.length <= 8) {
    const innerCount = Math.floor(agents.length / 2);
    const outerCount = agents.length - innerCount;
    const innerRadius = radius * 0.5;

    agents.forEach((agent, index) => {
      if (index < innerCount) {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / innerCount;
        positions.set(agent.id, {
          x: centerX + Math.cos(angle) * innerRadius,
          y: centerY + Math.sin(angle) * innerRadius * 0.8,
        });
      } else {
        const outerIndex = index - innerCount;
        const angle = -Math.PI / 2 + (outerIndex * 2 * Math.PI) / outerCount;
        positions.set(agent.id, {
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius * 0.8,
        });
      }
    });
    return positions;
  }

  // 更多 Agent：网格分布
  const cols = Math.ceil(Math.sqrt(agents.length * (availWidth / availHeight)));
  const rows = Math.ceil(agents.length / cols);
  const cellWidth = availWidth / cols;
  const cellHeight = availHeight / rows;

  agents.forEach((agent, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    // 添加一些随机偏移避免过于整齐
    const jitterX = (Math.random() - 0.5) * cellWidth * 0.2;
    const jitterY = (Math.random() - 0.5) * cellHeight * 0.2;

    positions.set(agent.id, {
      x: padding + cellWidth * (col + 0.5) + jitterX,
      y: padding + cellHeight * (row + 0.5) + jitterY,
    });
  });

  return positions;
}

/**
 * 基于消息连接关系优化布局
 *
 * 让频繁通信的 Agent 更靠近
 */
/**
 * 基于消息连接关系优化布局
 *
 * 让频繁通信的 Agent 更靠近
 */
export function optimizeLayoutByConnections(
  positions: Map<string, { x: number; y: number }>,
  connections: Array<[string, string]>,
  iterations: number = 50
): Map<string, { x: number; y: number }> {
  const nodes = new Map(positions);
  const nodeIds = Array.from(nodes.keys());
  const repulsion = 2000;
  const attraction = 0.01;
  const damping = 0.8;
  const velocities = new Map(nodeIds.map((id) => [id, { x: 0, y: 0 }]));

  for (let i = 0; i < iterations; i++) {
    // 斥力
    for (let j = 0; j < nodeIds.length; j++) {
      for (let k = j + 1; k < nodeIds.length; k++) {
        const idA = nodeIds[j];
        const idB = nodeIds[k];
        const posA = nodes.get(idA)!;
        const posB = nodes.get(idB)!;

        const dx = posA.x - posB.x;
        const dy = posA.y - posB.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = repulsion / (dist * dist);

        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        const velA = velocities.get(idA)!;
        const velB = velocities.get(idB)!;
        velA.x += fx;
        velA.y += fy;
        velB.x -= fx;
        velB.y -= fy;
      }
    }

    // 引力（连接关系）
    for (const [from, to] of connections) {
      const posA = nodes.get(from);
      const posB = nodes.get(to);
      if (!posA || !posB) continue;

      const dx = posB.x - posA.x;
      const dy = posB.y - posA.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = dist * attraction;

      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;

      const velA = velocities.get(from)!;
      const velB = velocities.get(to)!;
      velA.x += fx;
      velA.y += fy;
      velB.x -= fx;
      velB.y -= fy;
    }

    // 应用速度
    for (const id of nodeIds) {
      const pos = nodes.get(id)!;
      const vel = velocities.get(id)!;
      pos.x += vel.x * damping;
      pos.y += vel.y * damping;
      vel.x *= 0.5;
      vel.y *= 0.5;
    }
  }

  return nodes;
}

/**
 * 为 Agent 分配角色颜色
 */
export function assignAgentColor(role: string): string {
  const colorMap: Record<string, string> = {
    'UI Designer': '#6366f1',
    'Frontend Developer': '#eab308',
    'Backend Developer': '#22c55e',
    'Team Lead': '#6b7280',
    'Researcher': '#a855f7',
    'Product Manager': '#f97316',
    'DevOps': '#0ea5e9',
    'QA Engineer': '#ec4899',
  };

  return colorMap[role] || '#6366f1';
}
