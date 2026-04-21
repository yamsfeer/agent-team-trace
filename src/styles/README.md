# Agent Replay - 样式系统文档

## 概述

本项目使用 **Tailwind CSS** 作为主要样式框架，配合自定义 CSS 变量实现主题系统和动画效果。

## 文件结构

```
src/styles/
├── index.css          # 主入口，导入所有样式模块
├── theme.css          # CSS 变量和主题定义
├── animations.css     # 关键帧动画和动画工具类
├── components.css     # 组件特定样式
└── tailwind.config.js # Tailwind 配置文件
```

## 主题系统

### 主题变量

主题通过 CSS 变量定义，支持亮色/暗色主题切换：

```css
[data-theme="dark"] {
  --bg-primary: #0f172a;
  --text-primary: #e2e8f0;
  /* ... */
}

[data-theme="light"] {
  --bg-primary: #ffffff;
  --text-primary: #0f172a;
  /* ... */
}
```

### Agent 颜色

每个 Agent 角色都有专属的颜色方案：

| 角色 | 颜色 | 渐变 |
|------|------|------|
| ui-designer | 靛蓝 #6366f1 | 靛蓝→紫色 |
| backend-dev | 绿色 #22c55e | 绿色→深绿 |
| frontend-dev | 黄色 #eab308 | 黄色→深黄 |
| team-lead | 灰色 #6b7280 | 灰色→深灰 |
| researcher | 紫色 #a855f7 | 紫色→深紫 |

### 状态颜色

| 状态 | 背景色 | 文字色 |
|------|--------|--------|
| idle | #f3f4f6 | #6b7280 |
| working | #dbeafe | #3b82f6 |
| completed | #dcfce7 | #22c55e |
| error | #fee2e2 | #ef4444 |

## 动画系统

### 预定义动画

```css
/* Agent 卡片动画 */
.animate-agent-appear    /* 卡片出现 */
.animate-working-pulse   /* 工作状态脉冲 */
.animate-completion      /* 完成庆祝 */

/* 消息动画 */
.animate-message-move    /* 消息移动 */

/* 通用动画 */
.animate-fade-in         /* 淡入 */
.animate-slide-up        /* 上滑进入 */
.animate-scale-in        /* 缩放进入 */
.animate-bounce-in       /* 弹性进入 */
```

### 动画时长

```css
--duration-instant: 100ms
--duration-fast: 150ms
--duration-normal: 300ms
--duration-slow: 500ms
--duration-message: 800ms
--duration-pulse: 2000ms
```

## Tailwind 配置

### 自定义颜色

在组件中使用自定义颜色：

```tsx
<div className="bg-agent-ui text-white">
  UI Designer
</div>

<div className="bg-status-working text-status-working-text">
  工作中...
</div>
```

### 自定义动画

```tsx
<div className="animate-working-pulse">
  脉冲动画
</div>

<div className="animate-bounce-in animate-delay-200">
  延迟弹入
</div>
```

### 自定义背景渐变

```tsx
<div className="bg-agent-gradient-ui">
  靛蓝渐变背景
</div>
```

## 组件样式

### AgentCard

```tsx
<div className="agent-card working">
  <div className="agent-card__header">
    <div className="agent-card__avatar ui">🎨</div>
    <div className="agent-card__info">
      <div className="agent-card__name">UI Designer</div>
      <div className="agent-card__role">UI 设计师</div>
    </div>
  </div>
  <div className="agent-card__status working">
    工作中...
  </div>
</div>
```

### TimelineControls

```tsx
<div className="timeline-controls">
  <button className="play-btn">▶</button>
  <div className="progress-bar">
    <div className="progress-fill" style={{ width: '65%' }} />
  </div>
  <div className="time-display">03:24 / 05:12</div>
  <select className="speed-select">
    <option>1x</option>
  </select>
</div>
```

### EventPanel

```tsx
<div className="event-panel">
  <div className="event-panel__title">最新事件</div>
  <div className="event-list">
    <div className="event-item new">
      <div className="event-item__time">19:34:45</div>
      <div className="event-item__content">
        <span className="event-item__from">[backend-dev]</span>
        <span className="event-item__arrow">→</span>
        后端 API 已完成
      </div>
    </div>
  </div>
</div>
```

## 响应式设计

断点定义：

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

响应式工具示例：

```tsx
<div className="text-sm md:text-base lg:text-lg">
  响应式文字大小
</div>
```

## 最佳实践

1. **优先使用 Tailwind 类**：对于常见样式，使用 Tailwind 类而非自定义 CSS
2. **组合使用**：将 Tailwind 类与组件特定样式结合使用
3. **主题变量**：使用 CSS 变量而非硬编码颜色值
4. **动画性能**：优先使用 `transform` 和 `opacity` 进行动画
5. **响应式优先**：默认移动端设计，逐步增强到桌面端

## 扩展指南

### 添加新的 Agent 颜色

1. 在 `theme.css` 中添加新的颜色变量
2. 在 `tailwind.config.js` 中配置对应的 Tailwind 颜色
3. 在 `components.css` 中添加对应的样式规则

### 添加新的动画

1. 在 `animations.css` 中定义 `@keyframes`
2. 在 `tailwind.config.js` 中添加到 `keyframes` 配置
3. 创建对应的工具类（可选）
