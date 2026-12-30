const test = require('node:test');
const assert = require('node:assert/strict');
const { parse, build, poemFor } = require('../engine.js');
const report = (text, options = {}) =>
  build({
    rows: parse(text, options.mode || 'life'),
    mode: 'life',
    year: 2026,
    style: 'free',
    ...options,
  });
test('空输入不会生成虚假的活动', () => {
  assert.throws(() => report('  \n'), /没有可用文字/);
  assert.throws(() => report('我：[图片]\n小禾：[语音]', { mode: 'wechat' }), /没有可用文字/);
});
test('微信昵称、两行消息、日期、非文字项目', () => {
  const rows = parse(
    '以下是聊天记录\n阿禾 2026-03-15 17:08:20\n今天去看海\n[2026-03-15 19:10] 我: 好呀！\n阿禾：[图片]',
    'wechat',
  );
  assert.deepEqual(rows, [
    { text: '今天去看海', speaker: '阿禾', date: '2026-03-15' },
    { text: '好呀！', speaker: '我', date: '2026-03-15' },
  ]);
});
test('跨年过滤不影响无日期的随记', () => {
  const data = report('2025-12-15 00:00 我：去年\n我：没写日期\n2026年2月1日 12:23 好友：今年的风', {
    mode: 'wechat',
  });
  assert.equal(data.stats[0][0], 2);
  assert.equal(data.omitted, 1);
  assert.equal(data.undated, 1);
  assert.doesNotMatch(JSON.stringify(data), /去年/);
  assert.throws(() => report('2025年我搬家了'), /2025/);
});
test('带中文表头、引号与跨行内容的 CSV', () => {
  const rows = parse(
    '\uFEFF时间,昵称,内容\r\n2026/2/3,甲,"冬天,\n""来信"""\r\n2026/2/4,乙,晚安',
    'wechat',
    '消息.csv',
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[0].date, '2026-02-03');
  assert.equal(rows[0].text, '冬天, "来信"');
  assert.throws(() => parse('time,content\n2026,"oops', 'wechat', 'bad.csv'), /引号/);
});
test('JSON 兼容嵌套的微信文本和 Unix 时间戳', () => {
  const rows = parse(
    JSON.stringify({
      messages: [
        { CreateTime: 1770105600, IsSender: 1, StrContent: '要出发了！' },
        { NickName: '江', content: '收到' },
      ],
    }),
    'wechat',
    'chat.json',
  );
  assert.equal(rows.length, 2);
  assert.match(rows[0].date, /^2026-/);
  assert.equal(rows[0].speaker, '我');
  assert.equal(rows[1].speaker, '江');
});
test('Codex 只统计用户输入，合并同一轮的双份载体，保留真实重复请求', () => {
  const item = {
    timestamp: '2026-02-14T13:14:00Z',
    type: 'response_item',
    payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text: '做一个网站' }] },
  };
  const event = {
    timestamp: item.timestamp,
    type: 'event_msg',
    payload: { type: 'user_message', message: '做一个网站' },
  };
  const jsonl = [
    item,
    event,
    event,
    { type: 'event_msg', payload: { type: 'agent_message', message: '完成' } },
    { role: 'assistant', content: '答复' },
    { role: 'user', content: '<environment_context>ignored' },
    { type: 'session_meta', payload: { notes: '私有' } },
  ]
    .map((x) => JSON.stringify(x))
    .join('\n');
  const rows = parse(jsonl, 'codex', 'log.jsonl');
  assert.deepEqual(
    rows.map((x) => x.text),
    ['做一个网站', '做一个网站'],
  );
  assert.equal(rows[0].date, '2026-02-14');
});
test('文体变化保留素材，五言每行五字', () => {
  const data = report('三月，看海。六月，我又去看海。');
  assert.match(data.poem.lines, /看海/);
  assert.notEqual(data.poem.lines, poemFor(data, 1).lines);
  assert.equal(poemFor(data, 0, 'three').lines.split('\n').length, 3);
  assert.ok(
    poemFor(data, 0, 'classic')
      .lines.split('\n')
      .every((line) => /^.{5}[，。]$/.test(line)),
  );
});
test('短句中没有月份就不绘制时间分布', () => {
  const data = report('养了一只小猫。');
  assert.equal(data.monthly, null);
  assert.match(data.poem.lines, /小猫/);
});
test('按中文月份或日期分布，仅计有时间的片段', () => {
  const data = report(
    '三月，搬进了一间有阳光的屋子。\n五月，去看海。\n2026-05-01 外出踏青\n和朋友聚餐。',
  );
  assert.deepEqual(data.monthly, [0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0]);
  assert.doesNotMatch(data.intro, /「了一」/);
});
test('生成的内容对常见手机号、网址及邮件做替换', () => {
  const data = report('给我发邮件 a@example.com 或者打 13800138000\nhttps://example.com/test');
  assert.doesNotMatch(JSON.stringify(data), /example\.com|13800138000/);
});
test('自定义主题和内容体现在结果中', () => {
  const data = report('第一次登上山顶', { mode: 'custom', topic: '远山手记' });
  assert.match(data.headline, /远山手记/);
  assert.match(data.poem.lines, /登上山顶/);
});
test('错误文件给出格式提示', () => {
  assert.throws(() => parse('{oops', 'codex', 'broken.jsonl'), /JSON/);
  assert.throws(() => parse('id,name\n1,Tom', 'wechat', 'broken.csv'), /内容/);
});
test('现代诗保留三段原话，按输入顺序写到最后一件事', () => {
  const r = report(
    '三月，搬进了一间有阳光的屋子。\n八月，我第一次独自去看海。\n十二月，我跑完了人生中第一个十公里。',
  );
  assert.match(r.poem.lines, /搬进.*\n.*餐桌[^]*看海[^]*十公里/);
  assert.doesNotMatch(
    [r.headline, r.intro, r.poem.title, r.poem.lines].join(' '),
    /落笔成笺|余响|折痕|纸上的年轮|流年/,
  );
  assert.match(poemFor(r, 1).lines, /十公里/);
});
test('邀请和一起徒步各有合适的场景', () => {
  const chat = report('朋友：周末一起去海边吧！', { mode: 'wechat', style: 'three' });
  assert.match(chat.poem.lines, /盼着/);
  assert.doesNotMatch(chat.poem.lines, /沙子|浪一来/);
  const hike = report('和朋友完成了今年第一次徒步。', { mode: 'custom', topic: '周末徒步' });
  assert.match(hike.poem.lines, /上坡/);
});
test('一条记录也可以写三行诗，换一首会得到新句子', () => {
  const r = report('把旧衣服送给了邻居。', { style: 'three' });
  assert.equal(r.poem.lines.split('\n').length, 3);
  assert.match(r.poem.lines, /旧衣服/);
  assert.doesNotMatch(r.poem.title, /余响/);
  assert.notEqual(r.poem.lines, poemFor(r, 1).lines);
});
