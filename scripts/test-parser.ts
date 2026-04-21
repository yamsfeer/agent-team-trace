/**
 * 团队数据解析器测试脚本
 * 用于验证解析器功能
 */

import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { TeamDataParser } from './teamDataParser';
import { EventType } from '@/types';

// 启动临时静态文件服务器来提供测试数据
function startTestServer(dataPath: string, port: number): Promise<http.Server> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const filePath = path.join(dataPath, decodeURIComponent(req.url || ''));

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
      });
    });

    server.listen(port, () => {
      console.log(`🌐 测试数据服务器启动在 http://localhost:${port}/`);
      resolve(server);
    });
  });
}

async function testParser(): Promise<void> {
  const dataPath = '/tmp/agent-replay-test-data/todoapp-mvp-team';
  const port = 9876;

  // 启动临时服务器
  const server = await startTestServer(dataPath, port);

  console.log('🔍 开始测试团队数据解析器...\n');

  // 创建解析器实例
  const parser = new TeamDataParser({
    teamName: 'todoapp-mvp-team',
    teamDataPath: `http://localhost:${port}`,
  });

  // 执行解析
  console.log('📂 解析团队数据...');
  const result = await parser.parse();

  // 关闭服务器
  server.close();

  if (!result.success || !result.timeline) {
    console.error('❌ 解析失败:', result.error);
    return;
  }

  const timeline = result.timeline;

  // 输出团队信息
  console.log('\n📋 团队信息:');
  console.log(`  名称: ${timeline.team.name}`);
  console.log(`  描述: ${timeline.team.description}`);
  console.log(`  创建时间: ${timeline.team.createdAt.toISOString()}`);
  console.log(`  领队: ${timeline.team.leadAgentId}`);

  // 输出成员信息
  console.log('\n👥 团队成员:');
  for (const [name, agent] of timeline.agents) {
    console.log(`  - ${name} (${agent.model})`);
    console.log(`    颜色: ${agent.color}`);
    console.log(`    状态: ${agent.status}`);
    console.log(`    消息数: ${agent.messageCount}`);
  }

  // 输出统计信息
  console.log('\n📊 统计信息:');
  console.log(`  总事件数: ${timeline.stats.totalEvents}`);
  console.log(`  总消息数: ${timeline.stats.totalMessages}`);
  console.log(`  总工具使用: ${timeline.stats.totalToolUses}`);
  console.log(`  持续时间: ${Math.round(timeline.stats.duration / 1000)}秒`);

  // 输出事件概览
  console.log('\n📅 事件时间线 (前 10 条):');
  const eventCount = Math.min(10, timeline.events.length);
  for (let i = 0; i < eventCount; i++) {
    const event = timeline.events[i];
    const timeStr = event.timestamp.toTimeString().split(' ')[0];
    const agentStr = event.agent ? `[${event.agent}]` : '';
    console.log(`  ${timeStr} ${agentStr} ${event.type}`);
  }

  if (timeline.events.length > 10) {
    console.log(`  ... 还有 ${timeline.events.length - 10} 条事件`);
  }

  // 按类型统计事件
  console.log('\n📈 事件类型分布:');
  const typeCounts = new Map<EventType, number>();
  for (const event of timeline.events) {
    const count = typeCounts.get(event.type) || 0;
    typeCounts.set(event.type, count + 1);
  }

  for (const [type, count] of typeCounts) {
    console.log(`  ${type}: ${count}`);
  }

  console.log('\n✅ 测试完成!');
}

// 运行测试
testParser().catch(console.error);
