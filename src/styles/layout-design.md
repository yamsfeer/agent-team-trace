# Agent Replay - 页面布局重设计文档

## 1. 问题分析

### 原始布局的问题

1. **Agent 区域太小**：`h-96` 只有 384px，5 个 Agent 卡片（每个 160px+）在这么小的区域内严重重叠
2. **位置硬编码死区**：基于 800x400 的固定尺寸计算百分比，实际容器大小随屏幕变化，但 SVG 和 Agent 卡片没有统一坐标系
3. **坐标系统错位**：SVG 的 `viewBox` 默认等于元素尺寸，但 Agent 用百分比定位，百分比基于的是容器盒子而非 SVG 坐标
4. **空间利用率低**：`max-w-7xl` 把全屏应用限制在 1280px 内，两侧大量空白浪费

---

## 2. 布局设计方案

### 2.1 整体结构

采用全屏 Flex 三栏（或两栏）布局：

```
┌─────────────────────────────────────────────────────┐
│  Header (48-60px)                                    │
│  [标题]                    [状态图例: 空闲/工作中/完成]│
├─────────────────────────────────────────────────────┤
│                                                     │
│                    Stage (flex-1)                   │
│   ┌─────────┐                    ┌─────────┐       │
│   │ Agent 1 │ ════════════════>  │ Agent 2 │       │
│   └─────────┘                    └─────────┘       │
│                                                     │
│   ┌─────────┐                    ┌─────────┐       │
│   │ Agent 3 │ ════════════════>  │ Agent 4 │       │
│   └─────────┘                    └─────────┘       │
│                                                     │
├─────────────────────────────────────────────────────┤
│  Controls (固定高度, 大屏左侧 | 小屏顶部堆叠)         │
│  [▶] [━━━━━━━●━━━━] 00:12 / 01:30  [1x ▼]   │       │
├─────────────────────────────────────────────────────┤
│  EventPanel (大屏右侧栏 | 小屏底部)                  │
│  19:34 💬 [A] → [B] 消息内容...                      │
│  19:35 ✅ [C] 任务完成                               │
└─────────────────────────────────────────────────────┘
```

### 2.2 响应式断点策略

| 断点 | 布局 |
|------|------|
| `≥1024px` | Header + 全屏 Stage，底部并排 Controls(左 flex-1) + EventPanel(右 384px) |
| `768px-1023px` | 同上，EventPanel 缩为 320px |
| `<768px` | Header + Stage，Controls 和 EventPanel 垂直堆叠在底部 |

### 2.3 CSS 尺寸规范

```css
/* 根容器 */
.player {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 头部 */
header {
  flex: none;
  height: 52px;
  padding: 12px 24px;
}

/* 主舞台 */
.stage {
  flex: 1;
  position: relative;
  min-height: 0; /* 关键：防止 flex 子项溢出 */
}

/* 底部控制区 */
.bottom-bar {
  flex: none;
  display: flex;
  flex-direction: row;
}

/* 控制面板 */
.controls-wrapper {
  flex: 1;
  min-width: 0;
  padding: 16px 24px;
}

/* 事件面板 */
.events-wrapper {
  flex: none;
  width: 384px; /* 大屏固定宽度 */
  border-left: 1px solid var(--border-default);
  padding: 16px;
}

@media (max-width: 767px) {
  .bottom-bar {
    flex-direction: column;
  }
  .events-wrapper {
    width: 100%;
    border-left: none;
    border-top: 1px solid var(--border-default);
    max-height: 160px;
  }
}
```

---

## 3. 统一坐标系统

### 3.1 核心原则

**SVG 和 Agent 卡片必须使用同一个绝对像素坐标系**。

原始代码的问题：
```tsx
// 错误示范：SVG 占满容器，但 Agent 用百分比定位
<svg className="absolute inset-0 w-full h-full">...
</svg>
<div style={{ left: `${(x/800)*100}%`, top: `${(y/400)*100}%` }}>
```

正确做法：
1. 获取 `stageRef.current` 的 `clientWidth` 和 `clientHeight`
2. 布局算法返回的是**绝对像素坐标**
3. SVG 和 Agent 都直接使用这些像素值，不做百分比转换
4. `window.resize` 时重新计算布局

### 3.2 坐标映射关系

```
stageRef (CSS 盒模型)
├─ width = clientWidth
└─ height = clientHeight

SVG:
  ├─ width="100%" height="100%"
  └─ 不需要 viewBox，使用默认坐标系 = 像素坐标系

Agent 卡片:
  ├─ position: absolute
  ├─ left = agent.position.x
  ├─ top = agent.position.y
  └─ transform: translate(-50%, -50%)  /* 中心点对齐 */
```

### 3.3 React 实现

```tsx
const stageRef = useRef<HTMLDivElement>(null);
const [stageSize, setStageSize] = useState({ width: 800, height: 400 });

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

// 布局计算
const layoutAgents = useMemo(() => {
  const positions = calculateAgentLayout(agentList, stageSize, 100);
  // ...更新 Agent 位置
}, [agents, stageSize]);
```

---

## 4. Agent 自动布局算法

### 4.1 设计目标

- 避免卡片重叠（卡片约 160×200）
- 充分利用舞台空间
- 让频繁通信的 Agent 尽量靠近
- 不同数量采用不同策略

### 4.2 数量-策略对照表

| Agent 数量 | 布局策略 | 示意图 |
|-----------|---------|--------|
| 1 | 舞台正中央 | `○` |
| 2 | 水平对称分布 | `○        ○` |
| 3 | 等边三角形 | `  ○  \n○   ○` |
| 4-5 | 圆周分布 | `  ○  \n○   ○\n  ○  ` |
| 6-8 | 双层圆周 | 内圈 + 外圈 |
| 9+ | 网格布局 + 随机扰动 | `○ ○ ○\n○ ○ ○\n○ ○` |

### 4.3 算法实现

```typescript
function calculateAgentLayout(
  agents: AgentState[],
  canvas: { width: number; height: number },
  padding: number = 80
): Map<string, { x: number; y: number }> {
  const positions = new Map();
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = Math.min(canvas.width, canvas.height) / 2 - padding - 60;

  // 1 个：居中
  if (agents.length === 1) {
    positions.set(agents[0].id, { x: cx, y: cy });
    return positions;
  }

  // 2 个：左右
  if (agents.length === 2) {
    positions.set(agents[0].id, { x: cx - radius * 0.6, y: cy });
    positions.set(agents[1].id, { x: cx + radius * 0.6, y: cy });
    return positions;
  }

  // 3 个：三角形
  if (agents.length === 3) {
    agents.forEach((agent, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
      positions.set(agent.id, {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius * 0.7,
      });
    });
    return positions;
  }

  // 4-5 个：单层圆
  if (agents.length <= 5) {
    agents.forEach((agent, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / agents.length;
      positions.set(agent.id, {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius * 0.8,
      });
    });
    return positions;
  }

  // 6-8 个：双层圆
  if (agents.length <= 8) {
    const innerCount = Math.floor(agents.length / 2);
    const outerCount = agents.length - innerCount;
    const innerRadius = radius * 0.5;

    agents.forEach((agent, i) => {
      if (i < innerCount) {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / innerCount;
        positions.set(agent.id, {
          x: cx + Math.cos(angle) * innerRadius,
          y: cy + Math.sin(angle) * innerRadius * 0.8,
        });
      } else {
        const outerIndex = i - innerCount;
        const angle = -Math.PI / 2 + (outerIndex * 2 * Math.PI) / outerCount;
        positions.set(agent.id, {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius * 0.8,
        });
      }
    });
    return positions;
  }

  // 9+ 个：网格 + 随机扰动
  const cols = Math.ceil(Math.sqrt(agents.length * (canvas.width / canvas.height)));
  const rows = Math.ceil(agents.length / cols);
  const cellW = (canvas.width - padding * 2) / cols;
  const cellH = (canvas.height - padding * 2) / rows;

  agents.forEach((agent, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const jitterX = (Math.random() - 0.5) * cellW * 0.2;
    const jitterY = (Math.random() - 0.5) * cellH * 0.2;
    positions.set(agent.id, {
      x: padding + cellW * (col + 0.5) + jitterX,
      y: padding + cellH * (row + 0.5) + jitterY,
    });
  });

  return positions;
}
```

### 4.4 连接关系优化

基于力导向算法，让有消息往来的 Agent 互相吸引：

```typescript
function optimizeLayoutByConnections(
  positions: Map<...,
  connections: Array<[string, string]>,
  iterations: number = 50
): Map<... {
  // 斥力：节点间相互推开
  // 引力：连接的节点互相拉近
  // 经过 50 次迭代后收敛
}
```

---

## 5. 视觉层次建议

### 5.1 Z-Index 层级

| 层级 | 元素 | z-index |
|------|------|---------|
| 0 | 网格背景 | 0 |
| 1 | SVG 消息连线 | 0 |
| 10 | Agent 卡片 | 10 |
| 20 | 播放控制悬浮提示 | 20 |

### 5.2 背景设计

舞台使用极淡的网格背景，增强科技感但不喧宾夺主：

```css
background-image:
  linear-gradient(var(--border-default) 1px, transparent 1px),
  linear-gradient(90deg, var(--border-default) 1px, transparent 1px);
background-size: 40px 40px;
opacity: 0.03;
```

---

## 6. 已实现的文件

| 文件 | 说明 |
|------|------|
| `src/App.tsx` | 重写的全屏 Flex 布局 |
| `src/utils/layout.ts` | 自动布局算法 |
| `src/components/TimelineControls.tsx` | 移除外层卡片，适配暗色主题 |
| `src/components/EventPanel.tsx` | 移除外层卡片，修复动画 |
| `src/components/MessageFlow.tsx` | 使用 SVG `animateMotion` 替代不兼容的 CSS offsetPath |
| `src/index.css` | 正确导入主题系统 |

---

## 7. 验证清单

- [x] Agent 区域占满剩余屏幕高度
- [x] Agent 位置根据成员数量自动计算
- [x] SVG 和 Agent 使用统一像素坐标
- [x] 控制栏固定在底部左侧
- [x] 事件面板固定在底部右侧（小屏堆叠到底部）
- [x] TypeScript 编译通过
- [x] 生产构建通过
