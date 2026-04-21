# Agent-Replay 动画设计方案

## 📋 概述

本文档详细描述了 Agent-Replay 项目中所有动画组件的设计方案，使用 Framer Motion 实现。

---

## 🎨 动画组件总览

| 组件 | 动画类型 | 核心效果 |
|------|---------|---------|
| AgentCard | 状态脉冲、出现、完成庆祝 | 工作状态可视化 |
| MessageFlow | 连线绘制、气泡移动、到达高亮 | 消息传递过程 |
| TimelineControls | 进度条平滑过渡、按钮交互 | 播放控制反馈 |
| EventPanel | 滑入/滑出、淡入淡出 | 事件详情展示 |

---

## 1. AgentCard 动画设计

### 1.1 出现动画

**场景**: Agent 卡片初始化或进入画布时

```typescript
const agentEnterVariants = {
  hidden: {
    opacity: 0,
    scale: 0.3,
    y: 50
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 20,
      delay: (index: number) => index * 0.1 // 依次出现
    }
  }
};
```

**参数说明**:
- `duration`: 约 600ms（包括弹簧效果）
- `delay`: 每个 Agent 间隔 100ms
- `easing`: spring 缓动（有弹性但不夸张）

### 1.2 工作状态脉冲动画

**场景**: Agent 正在执行任务时

```typescript
const workingPulseVariants = {
  idle: {
    scale: 1,
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
  },
  working: {
    scale: [1, 1.03, 1],
    boxShadow: [
      "0 4px 6px rgba(99, 102, 241, 0.2)",
      "0 0 20px rgba(99, 102, 241, 0.4)",
      "0 4px 6px rgba(99, 102, 241, 0.2)"
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};
```

**参数说明**:
- `duration`: 2000ms 完整循环
- `repeat`: 无限循环
- `scale`: 1 → 1.03 → 1（轻微放大）
- `boxShadow`: 呼吸灯效果

### 1.3 完成庆祝动画

**场景**: Agent 完成任务时

```typescript
const completionVariants = {
  complete: {
    scale: [1, 1.1, 1],
    rotate: [0, -5, 5, -5, 0],
    transition: {
      duration: 0.6,
      ease: "easeInOut"
    }
  },
  checkmark: {
    pathLength: [0, 1],
    opacity: [0, 1],
    transition: {
      duration: 0.4,
      delay: 0.2,
      ease: "easeOut"
    }
  }
};
```

**参数说明**:
- `duration`: 600ms 主动画 + 400ms 对勾绘制
- `delay`: 对勾延迟 200ms 开始
- 效果: 缩放 + 微摇摆 + 对勾动画

### 1.4 状态切换过渡

**场景**: Agent 在 idle/working/completed 之间切换

```typescript
const statusTransition = {
  type: "tween",
  duration: 0.3,
  ease: [0.4, 0, 0.2, 1] // 自定义缓动曲线
};
```

---

## 2. MessageFlow 动画设计

### 2.1 连接线绘制动画

**场景**: 消息发送时绘制连接两个 Agent 的线

```typescript
const lineVariants = {
  hidden: {
    pathLength: 0,
    opacity: 0
  },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: {
        type: "tween",
        duration: 0.4,
        ease: "easeInOut"
      },
      opacity: {
        duration: 0.2
      }
    }
  },
  exit: {
    pathLength: 0,
    opacity: 0,
    transition: {
      duration: 0.3
    }
  }
};
```

**参数说明**:
- `drawDuration`: 400ms
- `fadeDuration`: 200ms
- 使用 SVG `stroke-dasharray` 技巧实现

### 2.2 消息气泡移动动画

**场景**: 消息气泡沿连接线移动

```typescript
const bubbleVariants = {
  start: {
    offsetDistance: "0%",
    opacity: 0,
    scale: 0.5
  },
  moving: {
    offsetDistance: "100%",
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.1, 0.25, 1], // 平滑减速
      times: [0, 0.2, 1] // 关键帧时间点
    }
  }
};
```

**参数说明**:
- `duration`: 800ms 移动全程
- 使用 CSS `offset-path` 沿路径移动
- 气泡先快速出现，然后平滑移动

### 2.3 到达高亮效果

**场景**: 消息到达目标 Agent 时

```typescript
const arrivalHighlightVariants = {
  inactive: {
    scale: 1,
    borderWidth: "2px"
  },
  highlight: {
    scale: 1.05,
    borderWidth: "4px",
    borderColor: ["#6366f1", "#a855f7", "#6366f1"],
    transition: {
      duration: 0.3,
      borderColor: {
        repeat: 2,
        duration: 0.15
      }
    }
  }
};
```

**参数说明**:
- `duration`: 300ms 高亮周期
- `borderColor` 闪烁 2 次
- 效果: 边框变粗 + 颜色闪烁

### 2.4 多消息并发处理

**策略**: 当多条消息同时发送时

```typescript
// 消息排队机制
const messageQueue = {
  maxConcurrent: 3,        // 最多同时显示 3 条消息
  staggerDelay: 150,       // 每条消息间隔 150ms
  fadeDelay: 2000          // 消息到达后 2 秒消失
};
```

---

## 3. TimelineControls 动画设计

### 3.1 播放/暂停按钮

```typescript
const playButtonVariants = {
  idle: {
    scale: 1,
    rotate: 0
  },
  hover: {
    scale: 1.1,
    transition: {
      duration: 0.2
    }
  },
  tap: {
    scale: 0.95
  },
  playing: {
    rotate: 360,
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "linear"
    }
  }
};
```

### 3.2 进度条动画

```typescript
const progressBarVariants = {
  scrubbing: {
    scaleY: [1, 1.5, 1],
    transition: {
      duration: 0.2
    }
  }
};

const thumbVariants = {
  idle: {
    scale: 1
  },
  hover: {
    scale: 1.3
  },
  dragging: {
    scale: 1.5,
    transition: {
      type: "spring",
      stiffness: 400
    }
  }
};
```

### 3.3 速度切换器

```typescript
const speedVariants = {
  enter: {
    y: -20,
    opacity: 0
  },
  center: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300
    }
  },
  exit: {
    y: 20,
    opacity: 0
  }
};
```

---

## 4. EventPanel 动画设计

### 4.1 面板滑入/滑出

```typescript
const panelVariants = {
  hidden: {
    x: "100%",
    opacity: 0
  },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 20
    }
  }
};
```

### 4.2 事件列表项动画

```typescript
const eventItemVariants = {
  enter: (index: number) => ({
    opacity: 0,
    x: -20,
    transition: {
      delay: index * 0.05,
      duration: 0.3
    }
  }),
  center: {
    opacity: 1,
    x: 0
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: {
      duration: 0.2
    }
  }
};
```

**参数说明**:
- `stagger`: 每项间隔 50ms
- 实现级联进入效果

---

## 5. 全局动画配置

### 5.1 速度预设

```typescript
export const animationSpeedPresets = {
  slow: 1.5,    // 所有动画时长 × 1.5
  normal: 1,    // 默认速度
  fast: 0.7     // 所有动画时长 × 0.7
};
```

### 5.2 缓动函数库

```typescript
export const easings = {
  // 基础缓动
  smooth: [0.4, 0, 0.2, 1],
  sharp: [0.25, 0.1, 0.25, 1],
  bounce: [0.68, -0.6, 0.32, 1.6],

  // 功能特定
  message: [0.25, 0.1, 0.25, 1],   // 消息移动
  ui: [0.4, 0, 0.2, 1],            // UI 元素
  celebrate: [0.34, 1.56, 0.64, 1] // 庆祝效果
};
```

### 5.3 响应式调整

```typescript
// 根据用户偏好调整
export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion) {
  // 禁用或减弱动画
  animationConfig = {
    duration: 0.1,
    repeat: 0
  };
}
```

---

## 6. 性能优化

### 6.1 动画层管理

```typescript
// 使用 CSS will-change 提示浏览器优化
const optimizedAnimation = {
  willChange: "transform, opacity",
  // 避免布局属性（width, height, left, top）
  // 只使用 transform 和 opacity
};
```

### 6.2 动画节流

```typescript
// 限制同时进行的动画数量
const concurrentAnimationLimits = {
  maxPulseAnimations: 5,
  maxMessageAnimations: 10
};
```

### 6.3 使用 GPU 加速

```typescript
// 强制 GPU 加速
const gpuAccelerated = {
  transform: "translateZ(0)",
  backfaceVisibility: "hidden" as const
};
```

---

## 7. 可访问性

### 7.1 减少动画选项

```typescript
interface AnimationPreferences {
  reducedMotion: boolean;
  customSpeedMultiplier: number;
  disableCelebrations: boolean;
}
```

### 7.2 焦点状态动画

```typescript
const focusVariants = {
  focused: {
    outlineWidth: ["2px", "3px", "2px"],
    outlineColor: ["#6366f1", "#a855f7", "#6366f1"],
    transition: {
      duration: 1,
      repeat: Infinity
    }
  }
};
```

---

## 📝 实现检查清单

- [ ] AgentCard 出现动画
- [ ] AgentCard 工作状态脉冲
- [ ] AgentCard 完成庆祝
- [ ] MessageFlow 连接线绘制
- [ ] MessageFlow 气泡移动
- [ ] MessageFlow 到达高亮
- [ ] TimelineControls 按钮交互
- [ ] TimelineControls 进度条
- [ ] EventPanel 滑入/滑出
- [ ] 全局动画配置
- [ ] 性能优化实现
- [ ] 可访问性支持

---

**文档版本**: 1.0
**创建日期**: 2026-04-12
**动画引擎**: Framer Motion
