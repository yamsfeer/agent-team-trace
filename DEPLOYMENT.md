# Agent-Replay 部署文档

## 环境要求

- Node.js 18+
- npm 9+

## 开发环境运行

### 1. 安装依赖

```bash
cd /Users/yams/ask-dir/agent-replay
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

开发服务器将启动在 `http://localhost:3000`（如果端口被占用，Vite 会自动切换到下一个可用端口）。

### 3. 查看应用

在浏览器中打开开发服务器地址即可查看可视化回放效果。

## 测试数据

项目默认使用位于 `/tmp/agent-replay-test-data/todoapp-mvp-team/` 的真实测试数据。

Vite 配置中已包含自定义中间件，通过 `/test-data/` 路径提供测试数据访问。你也可以通过以下方式切换数据源：

1. 修改 `src/parsers/teamDataParser.ts` 中的默认 `teamDataPath`
2. 或者修改 `vite.config.ts` 中的 `serve-test-data` 中间件配置

## 生产构建

```bash
npm run build
```

构建产物将生成在 `dist/` 目录中。当前项目为纯前端 SPA（单页应用），构建后的静态文件可以通过任意静态文件服务器部署。

## 生产部署方式

### 方式一：使用 Vite Preview（临时测试）

```bash
npm run build
npm run preview
```

### 方式二：使用 Nginx

```nginx
server {
  listen 80;
  server_name agent-replay.example.com;
  root /var/www/agent-replay/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

### 方式三：使用 GitHub Pages / Vercel / Netlify

直接将 `dist/` 目录中的内容上传或关联 CI/CD 即可部署。

## 项目结构

```
agent-replay/
├── dist/           # 构建产物
├── scripts/        # 测试和部署脚本
├── src/            # 源代码
│   ├── components/ # React 组件
│   ├── parsers/    # 数据解析器
│   ├── stores/     # 状态管理
│   ├── styles/     # 样式文件
│   ├── types/      # TypeScript 类型
│   └── utils/      # 工具函数
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 构建验证

```bash
cd /Users/yams/ask-dir/agent-replay
npm run build
```

构建成功应输出类似：

```
vite v8.0.8 building client environment for production...
dist/index.html                   0.59 kB │ gzip:   0.40 kB
dist/assets/index-xxx.css         5.96 kB │ gzip:   1.82 kB
dist/assets/index-xxx.js        342.04 kB │ gzip: 108.46 kB
✓ built in 863ms
```

## 注意事项

- 当前版本为纯前端实现，数据通过 `fetch` 从静态文件或服务器加载
- 如需在私有网络部署，请确保测试数据路径可访问或将数据文件复制到 `public/` 目录下
- 项目使用 Zustand 进行状态管理，动画基于 Framer Motion
