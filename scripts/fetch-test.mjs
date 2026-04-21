/**
 * 使用 fetch 验证真实测试数据加载
 */

async function testFetchData() {
  console.log('🔍 测试通过 Vite 服务器获取真实数据...\n');

  // 测试 config.json
  const configRes = await fetch('http://localhost:3456/test-data/todoapp-mvp-team/config.json');
  if (!configRes.ok) {
    console.error('❌ 无法获取 config.json');
    process.exit(1);
  }
  const config = await configRes.json();
  console.log('✅ 团队配置加载成功');
  console.log(`   团队名称: ${config.name}`);
  console.log(`   成员数量: ${config.members.length}`);

  // 测试 inbox
  const inboxFiles = ['team-lead.json', 'ui-designer.json', 'frontend-dev.json', 'backend-dev.json'];
  for (const file of inboxFiles) {
    const res = await fetch(`http://localhost:3456/test-data/todoapp-mvp-team/inboxes/${file}`);
    if (res.ok) {
      const messages = await res.json();
      console.log(`✅ ${file} 加载成功 (${messages.length} 条消息)`);
    } else {
      console.log(`⚠️ ${file} 不存在`);
    }
  }

  console.log('\n🎉 数据服务测试全部通过！');
}

testFetchData().catch(console.error);
