# Agent Team Trace

> 一个用于回放 Agent Teams 协作过程的可视化工具。

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Zustand-5.0-443E38?logo=react" alt="Zustand" />
  <img src="https://img.shields.io/badge/Framer%20Motion-12.0-EA4C89?logo=framer" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4.0-06B6D4?logo=tailwindcss" alt="Tailwind CSS" />
</p>

<p align="center">
  <a href="./README.md">English</a>
</p>

---

## 项目概述

**Agent Team Trace** 是一个专为 Agent Teams 设计的可视化回放工具。它在 Agent Teams 完成工作后，读取其生成的协作日志，并通过动画将整个协作过程回放出来，帮助开发者直观地理解团队成员之间的通信、任务分配和状态变化。

## 工作原理

**1. 观测阶段 —— 日志采集**

Agent Team Trace **并非实时监控**。它读取的是 Agent Teams 运行结束后生成的静态 JSON 日志文件：

- `config.json` —— 团队配置（成员、角色、颜色）
- `inboxes/*.json` —— 每个 Agent 的消息记录

**2. 回放阶段 —— 时间轴动画**

```
原始数据 → 解析器 → 事件列表 → 时间轴控制 → 动画渲染
```

- 将消息解析为统一的事件格式（含时间戳）
- 驱动时间轴回放引擎（播放 / 暂停 / 跳转 / 倍速）
- 通过 Framer Motion + SVG 动画渲染 Agent 卡片、消息流动和状态变化

## 功能特性

- **可视化通信展示** —— 观看消息在 Agent 之间流动的实时动画
- **播放控制** —— 播放、暂停、跳转到任意时间点、调节播放速度（0.5x–2x）
- **事件筛选** —— 搜索事件并按团队成员筛选
- **自动布局** —— 基于通信频次的力导向算法自动排列 Agent 位置
- **现代化暗色主题** —— 简洁精致的暗色 UI

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite
- **状态管理**：Zustand
- **动画库**：Framer Motion
- **样式方案**：Tailwind CSS
- **测试框架**：Vitest + Testing Library

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 运行测试
npm run test
```

## 项目结构

```
agent-team-trace/
├── src/
│   ├── components/          # UI 组件
│   │   ├── AgentCard.tsx    # 带状态动画的 Agent 卡片
│   │   ├── MessageFlow.tsx  # 消息传递动画
│   │   ├── TimelineControls.tsx  # 播放控制组件
│   │   └── EventPanel.tsx   # 事件列表面板
│   ├── stores/
│   │   └── timelineStore.ts # 时间轴状态管理（Zustand）
│   ├── parsers/
│   │   └── teamDataParser.ts# 日志数据解析器
│   ├── utils/
│   │   ├── layout.ts        # 自动布局算法
│   │   ├── animations.ts    # 动画变体定义
│   │   └── formatters.ts    # 格式化工具函数
│   ├── types/
│   │   └── index.ts         # TypeScript 类型定义
│   └── App.tsx              # 主应用组件
├── index.html
├── package.json
├── vite.config.ts
└── vitest.config.ts
```

## 数据格式

**团队配置** (`config.json`)

```json
{
  "name": "todoapp-mvp-team",
  "description": "Todo App MVP 团队",
  "createdAt": 1704067200000,
  "leadAgentId": "team-lead",
  "members": [
    {
      "agentId": "ui-designer",
      "name": "UI 设计师",
      "agentType": "frontend",
      "model": "claude-3-opus",
      "color": "#6366f1"
    }
  ]
}
```

**收件箱消息** (`inboxes/{agent-id}.json`)

```json
[
  {
    "from": "frontend-dev",
    "text": "API 对接完成",
    "summary": "完成前后端联调",
    "timestamp": "2024-01-01T10:30:00.000Z",
    "color": "#eab308",
    "read": false
  }
]
```

## 开源协议

MIT
