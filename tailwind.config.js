/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agent: {
          ui: '#6366f1',      /* 靛蓝 - UI 设计师 */
          backend: '#22c55e',  /* 绿色 - 后端开发者 */
          frontend: '#eab308', /* 黄色 - 前端开发者 */
          lead: '#6b7280',     /* 灰色 - 团队负责人 */
        },
        status: {
          idle: '#f3f4f6',
          working: '#dbeafe',
          completed: '#dcfce7',
        },
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accent: '#ec4899',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      duration: {
        'fast': '150ms',
        'normal': '300ms',
        'slow': '500ms',
        'message': '800ms',
      },
    },
  },
  plugins: [],
}
