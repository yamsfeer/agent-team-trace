/**
 * Agent Replay - Tailwind CSS 配置
 *
 * 扩展 Tailwind 以支持项目主题和设计系统
 * @see https://tailwindcss.com/docs/configuration
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      // ==================== 颜色 ====================
      colors: {
        // 基础颜色
        primary: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
          light: 'rgba(99, 102, 241, 0.1)',
        },
        secondary: {
          DEFAULT: '#8b5cf6',
          hover: '#7c3aed',
          light: 'rgba(139, 92, 246, 0.1)',
        },
        accent: {
          DEFAULT: '#ec4899',
          hover: '#db2777',
          light: 'rgba(236, 72, 153, 0.1)',
        },

        // Agent 角色颜色
        agent: {
          ui: {
            DEFAULT: '#6366f1',
            gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            light: 'rgba(99, 102, 241, 0.15)',
          },
          backend: {
            DEFAULT: '#22c55e',
            gradient: 'linear-gradient(135deg, #22c55e, #16a34a)',
            light: 'rgba(34, 197, 94, 0.15)',
          },
          frontend: {
            DEFAULT: '#eab308',
            gradient: 'linear-gradient(135deg, #eab308, #ca8a04)',
            light: 'rgba(234, 179, 8, 0.15)',
          },
          lead: {
            DEFAULT: '#6b7280',
            gradient: 'linear-gradient(135deg, #6b7280, #4b5563)',
            light: 'rgba(107, 114, 128, 0.15)',
          },
          researcher: {
            DEFAULT: '#a855f7',
            gradient: 'linear-gradient(135deg, #a855f7, #9333ea)',
            light: 'rgba(168, 85, 247, 0.15)',
          },
        },

        // 状态颜色
        status: {
          idle: {
            bg: '#f3f4f6',
            text: '#6b7280',
          },
          working: {
            bg: '#dbeafe',
            text: '#3b82f6',
            border: '#3b82f6',
          },
          completed: {
            bg: '#dcfce7',
            text: '#22c55e',
            border: '#22c55e',
          },
          error: {
            bg: '#fee2e2',
            text: '#ef4444',
            border: '#ef4444',
          },
        },

        // 暗色主题背景
        'dark-bg': {
          primary: '#0f172a',
          secondary: '#1e293b',
          tertiary: '#334155',
          elevated: '#1e293b',
        },

        // 暗色主题文字
        'dark-text': {
          primary: '#e2e8f0',
          secondary: '#94a3b8',
          tertiary: '#64748b',
          muted: '#475569',
        },
      },

      // ==================== 间距 ====================
      spacing: {
        '18': '4.5rem',
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },

      // ==================== 圆角 ====================
      borderRadius: {
        '4xl': '2rem',
      },

      // ==================== 阴影 ====================
      boxShadow: {
        'glow': '0 0 20px rgba(99, 102, 241, 0.3)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.3)',
        'card-dark': '0 4px 20px rgba(0, 0, 0, 0.5)',
        'inner-glow': 'inset 0 0 20px rgba(99, 102, 241, 0.1)',
      },

      // ==================== 动画 ====================
      keyframes: {
        // Agent 动画
        'agent-appear': {
          '0%': { opacity: '0', transform: 'scale(0.5) translateY(20px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'working-pulse': {
          '0%, 100%': {
            boxShadow: '0 0 0 0 rgba(99, 102, 241, 0.4)',
            transform: 'scale(1)',
          },
          '50%': {
            boxShadow: '0 0 0 10px rgba(99, 102, 241, 0)',
            transform: 'scale(1.02)',
          },
        },
        'completion': {
          '0%': { transform: 'scale(1)' },
          '25%': { transform: 'scale(1.1)' },
          '50%': { transform: 'scale(0.95)' },
          '75%': { transform: 'scale(1.02)' },
          '100%': { transform: 'scale(1)' },
        },

        // 消息动画
        'message-move': {
          '0%': { offsetDistance: '0%', opacity: '0', transform: 'scale(0.5)' },
          '10%': { opacity: '1', transform: 'scale(1)' },
          '90%': { opacity: '1', transform: 'scale(1)' },
          '100%': { offsetDistance: '100%', opacity: '0', transform: 'scale(0.8)' },
        },
        'path-draw': {
          '0%': { strokeDashoffset: '1000', opacity: '0' },
          '10%': { opacity: '0.5' },
          '100%': { strokeDashoffset: '0', opacity: '0' },
        },

        // 通用动画
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'bounce-in': {
          '0%': { opacity: '0', transform: 'scale(0.3)' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },

        // 加载动画
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },

      // ==================== 动画时长 ====================
      animationDuration: {
        'instant': '100ms',
        'message': '800ms',
        'pulse': '2000ms',
      },

      // ==================== 缓动函数 ====================
      easing: {
        'bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },

      // ==================== 字体 ====================
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mono: [
          '"SF Mono"',
          'Monaco',
          '"Cascadia Code"',
          '"Roboto Mono"',
          'Consolas',
          'monospace',
        ],
      },

      // ==================== 背景图片 ====================
      backgroundImage: {
        'agent-gradient-ui': 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        'agent-gradient-backend': 'linear-gradient(135deg, #22c55e, #16a34a)',
        'agent-gradient-frontend': 'linear-gradient(135deg, #eab308, #ca8a04)',
        'agent-gradient-lead': 'linear-gradient(135deg, #6b7280, #4b5563)',
        'agent-gradient-researcher': 'linear-gradient(135deg, #a855f7, #9333ea)',
        'progress-gradient': 'linear-gradient(90deg, #6366f1, #8b5cf6)',
      },

      // ==================== 尺寸 ====================
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },

      // ==================== Z-index ====================
      zIndex: {
        'dropdown': 1000,
        'sticky': 1020,
        'fixed': 1030,
        'modal-backdrop': 1040,
        'modal': 1050,
        'popover': 1060,
        'tooltip': 1070,
      },
    },
  },
  plugins: [
    // 可以添加自定义插件
    // 例如：@tailwindcss/forms, @tailwindcss/typography 等
  ],
};
