'use strict';
const $ = (id) => document.getElementById(id);
const escapeText = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
const icons = {
  feather:
    '<path d="M20.3 3.7a5 5 0 0 0-7.1 0L4.7 12.2 4 20l7.8-.7 4-4H11l6.7-2 2.6-2.6a5 5 0 0 0 0-7Z"/><path d="m2 22 12-12"/>',
  wechat:
    '<g fill="#16b765" stroke="none"><path d="M10 2C4.95 2 1 5.4 1 9.45c0 2.42 1.4 4.47 3.58 5.9l-.85 2.83 3.32-1.69c.65.19 1.44.32 2.17.35a6.6 6.6 0 0 1-.41-2.2c0-3.81 3.6-6.85 8.01-6.85.67 0 1.28.07 1.84.17C17.88 4.52 14.3 2 10 2Z"/><path d="M23.6 14.63c0-3.22-3.03-5.84-6.9-5.84-3.86 0-6.97 2.62-6.97 5.84s3.11 5.8 6.97 5.8c.8 0 1.56-.11 2.31-.29l2.64 1.45-.69-2.4c1.64-1.07 2.64-2.67 2.64-4.56Z"/></g><g fill="white" stroke="none"><circle cx="7" cy="7.55" r="1.18"/><circle cx="13" cy="7.55" r="1.18"/><circle cx="14.3" cy="13" r="1"/><circle cx="19" cy="13" r="1"/></g>',
  code: '<path d="m4 6 6.2-3.2a4 4 0 0 1 3.6 0L20 6a3 3 0 0 1 1.5 2.6v6.8A3 3 0 0 1 20 18l-6.2 3.2a4 4 0 0 1-3.6 0L4 18a3 3 0 0 1-1.5-2.6V8.6A3 3 0 0 1 4 6Z"/><path d="m8 9 3 3-3 3m5 0h3.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 17.5h7M17.5 14v7"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9a2.7 2.7 0 1 1 4 2.4Q12 12 12 13.5M12 17h.01"/>',
  book: '<path d="M2 4.5q5.2-1.6 10 1.5 4.8-3.1 10-1.5v15Q17 18 12 21q-5-3-10-1.5ZM12 6v15"/>',
  clip: '<path d="M21 11.5 12 20.4a6 6 0 1 1-8.5-8.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8l8.4-8.4"/>',
  bulb: '<path d="M9 17c0-2.8-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5.2-4 8Zm1 4h4M12 17v-5l2-2m-2 2-2-2"/>',
  pen: '<path d="m14.2 5.7 4.1 4.1M4 20l4.6-.8L21 6.8a1.7 1.7 0 0 0 0-2.4L19.6 3a1.7 1.7 0 0 0-2.4 0L4.8 15.4ZM12 21h9"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10.5h18M8 15h.1m3.9 0h.1m3.9 0h.1"/>',
  down: '<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  stars:
    '<path d="M10 4C9 10 8 11 2 12c6 1.2 7 2 8 8 1-6 2-6.8 8-8-6-1-7-2-8-8Z" fill="currentColor"/><path d="M18 2v6m-3-3h6m-2 11v4m-2-2h4"/>',
  lock: '<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  bookmark: '<path d="M5 21V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17l-7-5Z"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  back: '<path d="M15 5 8 12l7 7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M15 5q0-2-2-2H5Q3 3 3 5v8q0 2 2 2"/>',
  renew: '<path d="M3 9a9 9 0 1 1 1 9M3 4v6h6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
};
const svg = (key) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  icons[key] +
  '</svg>';
const icon = (key) => '<span class="icon">' + svg(key) + '</span>';
document.querySelectorAll('i[data-icon]').forEach((el) => (el.innerHTML = svg(el.dataset.icon)));
const labels = { life: '随手写', wechat: '微信版', codex: 'Codex 版', custom: '自定义' };
const placeholders = {
  life: $('words').placeholder,
  wechat: '贴几条微信消息，或者写写你们聊过的事。\n我：到家了，别等我啦。\n妈妈：锅里还有一碗汤。',
  codex:
    '今年和 Codex 一起做了什么？也可以直接粘贴任务记录。\n比如，给爷爷做了一个可以听老照片故事的网页……',
  custom: '说说和这个主题有关的几件事，也可以导入文件。',
};
const nowYear = new Date().getFullYear();
for (let y = nowYear; y >= 1900; y--) $('year').add(new Option(y + ' 年', y));
let mode = 'life',
  current = null,
  noticeTimer,
  readingFiles = false;
const drafts = Object.fromEntries(
  Object.keys(labels).map((key) => [key, { text: '', files: [], example: '' }]),
);
const draft = () => drafts[mode];
const year = () => Number($('year').value);
const topic = () => $('topic').value.trim();
function message(text) {
  clearTimeout(noticeTimer);
  const inline = $('modal').open;
  if (inline) $('modal').append($('notice'));
  else document.body.append($('notice'));
  $('notice').textContent = text;
  $('notice').hidden = false;
  noticeTimer = setTimeout(() => ($('notice').hidden = true), 3600);
}
function dialog(title, html) {
  $('dialogTitle').textContent = title;
  $('dialogBody').innerHTML = html;
  $('notice').hidden = true;
  if (!$('modal').open) $('modal').showModal();
  $('dialogBody').scrollTop = 0;
}
function closeDialog() {
  $('modal').close();
}
function update() {
  const d = draft(),
    v = $('words').value;
  d.text = v;
  const filled = !!v.trim(),
    sample = filled && v === d.example;
  $('count').textContent = Suijian.count(v).toLocaleString() + ' 字';
  $('sample').innerHTML = sample
    ? icon('x') + '移除示例'
    : filled
      ? icon('x') + '清空文字'
      : icon('bulb') + '填入示例';
  $('note').hidden = !filled || sample;
  $('files').hidden = !d.files.length;
  $('files').innerHTML = d.files
    .map(
      (f, i) =>
        '<div class="file"><span>' +
        escapeText(f.name) +
        ' · ' +
        f.rows.length +
        ' 条</span><button data-remove="' +
        i +
        '" aria-label="移除文件">' +
        icon('x') +
        '</button></div>',
    )
    .join('');
}
function changeMode(k) {
  mode = k;
  for (const b of document.querySelectorAll('[data-mode]'))
    b.setAttribute('aria-pressed', String(b.dataset.mode === k));
  $('context').hidden = k === 'life';
  $('topicRow').hidden = k !== 'custom';
  $('hint').hidden = !['codex', 'wechat'].includes(k);
  $('hint').innerHTML =
    (k === 'wechat'
      ? '不用导出全部微信记录，复制几条消息就能开始。'
      : '可粘贴任务描述，或导入含用户消息的 JSONL 文件。') +
    '<button data-action="guide">导入说明</button>';
  $('words').value = draft().text;
  $('words').placeholder = placeholders[mode];
  update();
}
$('words').addEventListener('input', update);
$('modal').addEventListener('click', (e) => {
  if (e.target === $('modal')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      closeDialog();
  }
});
const examples = {
  life: '三月，搬进了一间有阳光的屋子。\n五月，和朋友骑车逛了大半个城。\n八月，我第一次独自去看海。\n十月，和妈妈一起种了一盆薄荷。\n十二月，我跑完了人生中第一个十公里。',
  wechat:
    '03-08 19:32 妈妈：到家了吗？\n03-08 19:36 我：到啦，你也早点睡。\n06-13 08:21 阿禾：周末一起去海边吧！\n06-13 08:24 我：好呀，这次换我带相机。\n06-15 20:15 阿禾：照片洗好啦，给你留了一份。\n11-22 18:03 妈妈：周末回家吗？\n11-22 18:04 我：回家，想吃你包的饺子了。',
  codex:
    '02-14 帮我做一个给外婆用的大字版相册\n04-19 给每张照片加上一段语音故事\n04-22 修复手机上播放按钮被遮住的问题\n07-11 把常用的整理步骤写成自动化脚本\n10-06 给家里的老照片做一个可搜索的时间轴\n12-01 把这个网页打包成能离线打开的版本',
  custom:
    '02-25 和朋友完成了今年第一次徒步。\n05-16 第一次在山顶等到日出。\n09-02 山路上落了一地松针。\n11-18 背着相机，拍下第一场雪。',
};
function sample() {
  const d = draft();
  if (d.files.length && !d.text.trim()) return message('请先移除已导入的文件，避免把示例混入真实记录');
  if (d.text.trim() && d.text !== d.example) {
    dialog(
      '清空这些文字？',
      '<p>只清空当前版本的输入框。导入的文件和已保存的片段会保留。</p>' + actions('clear', '清空文字'),
    );
    return;
  }
  if (d.example && d.text === d.example) {
    $('words').value = '';
    if (mode === 'custom' && d.sampleTopic === topic()) $('topic').value = '';
    d.example = '';
  } else {
    const example =
      mode === 'custom' && topic() && topic() !== '周末徒步'
        ? '春天，我把「' +
          topic() +
          '」写进了今年的计划。\n夏天，第一次和朋友分享了这件事。\n年底，我把和「' +
          topic() +
          '」有关的照片做成了一本相册。'
        : examples[mode];
    d.example = example.replace(/^(\d\d-\d\d) /gm, year() + '-$1 ');
    if (mode === 'custom' && !topic()) {
      $('topic').value = '周末徒步';
      d.sampleTopic = '周末徒步';
    }
    $('words').value = d.example;
  }
  update();
}
$('year').addEventListener('change', () => {
  for (const d of Object.values(drafts)) {
    if (d.text && d.text === d.example)
      d.text = d.example = d.text.replace(/^\d{4}-(?=\d\d-\d\d )/gm, year() + '-');
  }
  $('words').value = draft().text;
  update();
});
function actions(id, label, extra = '') {
  return (
    '<div class="actions">' +
    extra +
    '<button class="secondary" data-action="close">取消</button><button class="primary" data-action="' +
    id +
    '">' +
    label +
    '</button></div>'
  );
}
function guide() {
  dialog(
    '使用指南',
    '<h3>从一句话开始</h3><p>选个版本，写几件小事，再选年份和喜欢的诗歌风格。随手写与自定义按换行或句末标点分段。点击「填入示例」可以先看看效果。</p>' +
      '<h3>微信记录怎么导入？</h3><p>挑几段有意义的聊天，逐条复制到输入框即可。也可以手写「妈妈：到家了吗」。有日期时，建议每条一行，例如「' +
      year() +
      '-03-12 19:30 我：到啦」。无法直接读取微信数据库、备份、截图、语音或图片。</p>' +
      '<h3>Codex 和其他文本</h3><p>粘贴任务描述，或导入含用户消息的 Codex 会话 JSONL。可选 TXT、MD、LOG、CSV、JSON 或 JSONL，单文件不超过 12 MB，单个版本合计 24 MB。CSV 首行可用「时间,昵称,内容」，JSON 可用带 time、sender、content 字段的对象数组。</p>' +
      '<h3>报告怎样生成？</h3><p>只统计所选年份和未标年份的文字。字数含标点、忽略空白。小诗会用到你的原话，也会根据内容搭配预先写好的句子。诗里想象的细节不会计入统计。你可以换一首，也可以自己改。</p>' +
      '<h3>留住这一年的片段</h3><p>写完点「存为片段」，年底再从「我的记录」加入输入框。只有主动保存的片段和报告会留在当前浏览器，不会同步。清除浏览器数据可能会丢失这些记录，请另存重要内容。分享长图前请检查摘录和诗句。</p>',
  );
}
async function importFiles(files) {
  if (readingFiles || !files.length) return;
  readingFiles = true;
  const k = mode,
    d = draft(),
    errors = [];
  let added = 0;
  $('make').disabled = true;
  try {
    for (const file of files) {
      try {
        if (!/\.(txt|csv|jsonl?|ndjson|md|log)$/i.test(file.name))
          throw Error('支持 TXT、CSV、JSON、JSONL、MD 或 LOG 文件。');
        if (file.size > 12 * 1024 * 1024) throw Error('单个文件请控制在 12 MB 内。');
        if (file.size + d.files.reduce((s, f) => s + f.size, 0) > 24 * 1024 * 1024)
          throw Error('本次导入超过 24 MB，请分批生成。');
        const key = file.name + '/' + file.size + '/' + file.lastModified;
        if (d.files.some((f) => f.key === key)) throw Error('这个文件已经导入过了。');
        const buf = await file.arrayBuffer(),
          bytes = new Uint8Array(buf);
        let src;
        try {
          src = new TextDecoder(
            bytes[0] === 255 && bytes[1] === 254
              ? 'utf-16le'
              : bytes[0] === 254 && bytes[1] === 255
                ? 'utf-16be'
                : 'utf-8',
            { fatal: true },
          ).decode(buf);
        } catch {
          src = new TextDecoder('gb18030').decode(buf);
        }
        if (src.includes('\u0000')) throw Error('请用纯文本文件。');
        const rows = Suijian.parse(src, k, file.name);
        if (!rows.length) throw Error('没有读到文字，请查看使用指南中的格式。');
        d.files.push({ name: file.name, size: file.size, key, rows });
        added += rows.length;
      } catch (e) {
        errors.push(file.name + ' · ' + e.message);
      }
    }
    if (added && d.example && d.text === d.example) {
      d.text = d.example = '';
      if (mode === k) $('words').value = '';
    }
    if (mode === k) update();
    if (errors.length)
      dialog(
        '部分文件未导入',
        errors.map((s) => '<p>' + escapeText(s) + '</p>').join('') +
          '<div class="actions"><button class="secondary" data-action="guide">查看格式</button><button class="primary" data-action="close">知道了</button></div>',
      );
    else if (added) message(labels[k] + '已读取 ' + added + ' 条文字，生成时将按年份筛选');
  } finally {
    readingFiles = false;
    $('make').disabled = false;
  }
}
$('picker').addEventListener('change', (e) => {
  const files = Array.from(e.target.files);
  e.target.value = '';
  importFiles(files);
});
let dragDepth = 0;
document.addEventListener('dragover', (e) => {
  if (e.dataTransfer.types.includes('Files')) e.preventDefault();
});
document.addEventListener('dragenter', (e) => {
  if (e.dataTransfer.types.includes('Files') && !$('modal').open && !$('compose').hidden) {
    dragDepth++;
    $('drop').hidden = false;
  }
});
document.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) $('drop').hidden = true;
});
document.addEventListener('drop', (e) => {
  if (!e.dataTransfer.types.includes('Files')) return;
  e.preventDefault();
  dragDepth = 0;
  $('drop').hidden = true;
  if (!$('modal').open && !$('compose').hidden) importFiles(Array.from(e.dataTransfer.files));
});
function buildReport() {
  if (readingFiles) return;
  if (mode === 'custom' && !topic()) {
    message('请先写一个报告主题');
    $('topic').focus();
    return;
  }
  const d = draft();
  if (!d.text.trim() && !d.files.length) {
    message('写下一句话，或点击「填入示例」先试一试');
    $('words').focus();
    return;
  }
  if (d.text.length > 2000000) {
    message('输入较长，请另存为文本文件再导入');
    return;
  }
  try {
    const rows = Suijian.parse(d.text, mode).concat(d.files.flatMap((f) => f.rows));
    current = Suijian.build({
      rows,
      mode,
      topic: mode === 'custom' ? topic() : '',
      year: year(),
      style: $('style').value,
    });
    showReport();
    if (current.omitted)
      message(
        '已略过 ' +
          current.omitted +
          ' 条其他年份的记录' +
          (current.undated ? '，保留 ' + current.undated + ' 条未标年份的记录' : ''),
      );
  } catch (e) {
    message(e.message);
  }
}
function monthChart(monthly) {
  if (!monthly) return '';
  const max = Math.max(...monthly);
  return (
    '<section class="memories"><h3>每月记录 <small>仅计可识别月份的片段</small></h3><div class="months">' +
    monthly
      .map((n, i) => {
        const value = n > 999 ? Math.floor(n / 1000) + 'k' : n || '';
        const tip = i + 1 + ' 月 ' + n + ' 条';
        return (
          '<div title="' +
          tip +
          '" aria-label="' +
          tip +
          '"><span>' +
          value +
          '</span><b style="height:' +
          Math.max(2, (60 * n) / max) +
          'px;opacity:' +
          (n ? (n === max ? 1 : 0.66) : 0.2) +
          '"></b>' +
          (i + 1) +
          '</div>'
        );
      })
      .join('') +
    '</div></section>'
  );
}
function showReport(top = true) {
  closeDialog();
  $('compose').hidden = true;
  $('reader').hidden = false;
  document.body.classList.add('reading');
  const r = current,
    esc = escapeText;
  $('save').innerHTML = icon(r.id ? 'check' : 'bookmark') + (r.id ? '已保存' : '保存年报');
  $('report').innerHTML =
    '<p class="eyebrow">' +
    r.year +
    ' 年度报告 · ' +
    labels[r.mode] +
    '</p><h2>' +
    esc(r.headline) +
    '</h2><p class="intro">' +
    esc(r.intro) +
    '</p>' +
    '<div class="numbers">' +
    r.stats.map(([n, t]) => '<div><strong>' + n.toLocaleString() + '</strong>' + t + '</div>').join('') +
    '</div>' +
    '<h3 class="verse-head">《' +
    esc(r.poem.title) +
    '》</h3><p class="poem">' +
    esc(r.poem.lines) +
    '</p>' +
    '<div class="verse-nav"><button data-action="renew">' +
    icon('renew') +
    '换一首</button><button data-action="edit">' +
    icon('pen') +
    '改诗</button><button data-action="copy">' +
    icon('copy') +
    '复制诗歌</button></div>' +
    monthChart(r.monthly) +
    '<section class="memories"><h3>' +
    { life: '这一年的片段', wechat: '对话摘录', codex: '任务摘录', custom: '相关片段' }[r.mode] +
    '</h3>' +
    r.highlights
      .map(
        (h) =>
          '<div class="excerpt">' +
          (h.date ? '<small>' + esc(Suijian.when(h.date)) + '</small>' : '') +
          '<p>' +
          esc(h.text) +
          '</p></div>',
      )
      .join('') +
    (r.omitted || (r.undated && r.undated !== r.stats[0][0])
      ? '<p class="scope">' +
        [
          r.omitted ? '已略过 ' + r.omitted + ' 条其他年份的记录' : '',
          r.undated ? '包含 ' + r.undated + ' 条未标年份的记录' : '',
        ]
          .filter(Boolean)
          .join('，') +
        '</p>'
      : '') +
    '</section><div class="colophon"><img alt="" src="' +
    $('hills').src +
    '"><span>岁笺</span></div>';
  if (top) window.scrollTo(0, 0);
}
function back() {
  $('reader').hidden = true;
  $('compose').hidden = false;
  document.body.classList.remove('reading');
  window.scrollTo(0, 0);
}
function renew() {
  current.version++;
  current.poem = Suijian.poemFor(current, current.version);
  delete current.id;
  showReport(false);
}
function edit() {
  dialog(
    '改一改这首诗',
    '<label for="verseName">标题</label><input type="text" id="verseName" maxlength="30"><label for="verse">正文</label><textarea id="verse" rows="9" maxlength="700"></textarea>' +
      actions('apply', '完成'),
  );
  $('verseName').value = current.poem.title;
  $('verse').value = current.poem.lines;
}
function applyPoem() {
  const title = $('verseName').value.trim(),
    lines = $('verse').value.trim();
  if (!title || !lines) return message('请填好标题和正文');
  if (lines.split('\n').length > 20) return message('为保证长图清晰，请把诗稿控制在 20 行以内');
  current.poem = { title, lines };
  delete current.id;
  showReport(false);
}
async function copy() {
  const s = '《' + current.poem.title + '》\n\n' + current.poem.lines;
  try {
    await navigator.clipboard.writeText(s);
    message('诗歌已复制');
  } catch {
    dialog('复制诗歌', '<textarea readonly id="copyBox" rows="9"></textarea>');
    $('copyBox').value = s;
    $('copyBox').select();
  }
}
const storageKey = 'suijian.library.v1';
const db = () => JSON.parse(localStorage.getItem(storageKey) || '{"notes":[],"reports":[]}');
const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
function persist(data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    return true;
  } catch {
    message('本机存储空间不足或受限，请导出长图或复制文字');
    return false;
  }
}
function saveNote() {
  const d = draft(),
    text = d.text.trim();
  if (!text) return;
  const data = db();
  if (data.notes.some((n) => n.text === text && n.year === year() && n.mode === mode))
    return message('这段话已经保存过了');
  data.notes.unshift({ id: uid(), year: year(), mode, topic: mode === 'custom' ? topic() : '', text });
  if (persist(data)) message('已存入「我的记录」的片段中');
}
function saveReport() {
  if (current.id) {
    library();
    return;
  }
  const data = db(),
    id = uid();
  data.reports.unshift({ ...current, id });
  if (persist(data)) {
    current.id = id;
    showReport(false);
    message('年报已保存到「我的记录」');
  }
}
let libTab = 'reports',
  pendingDelete = '';
function library(tab = 'reports') {
  const data = db();
  libTab = tab;
  const reports = tab === 'reports',
    items = data[tab];
  let html =
    '<div class="lib-tabs"><button data-action="library" class="' +
    (reports ? 'active' : '') +
    '">年报（' +
    data.reports.length +
    '）</button><button data-action="notes" class="' +
    (!reports ? 'active' : '') +
    '">片段（' +
    data.notes.length +
    '）</button></div>';
  if (!items.length)
    html +=
      '<div class="empty">' +
      (reports
        ? '生成年度报告后，点击「保存年报」即可在这里重读。'
        : '写下几句回忆后，点击「存为片段」即可在这里汇总。') +
      '</div>';
  else {
    html += '<p>仅保存在当前浏览器，清除数据后无法恢复。</p>';
    if (!reports)
      html +=
        '<div class="actions"><button class="secondary" data-action="collect">汇总 ' +
        year() +
        ' 年的片段</button></div>';
    for (const x of items) {
      html +=
        '<div class="entry"><small>' +
        x.year +
        ' 年 · ' +
        escapeText(x.topic || labels[x.mode]) +
        (reports ? ' · ' + Suijian.styles[x.style] : '') +
        '</small>' +
        (reports
          ? '<strong>《' + escapeText(x.poem.title) + '》</strong>'
          : '<p>' + escapeText(x.text) + '</p>') +
        '<div class="item-actions"><button class="danger" data-del="' +
        x.id +
        '">删除</button><button data-open="' +
        x.id +
        '">' +
        (reports ? '阅读年报' : '加入输入框') +
        '</button></div></div>';
    }
  }
  dialog('我的记录', html);
}
function appendNotes(notes) {
  if (!notes.length) return message(year() + ' 年还没有保存的片段');
  const d = draft(),
    snippets = notes.map((n) => n.text).filter((t) => !d.text.includes(t));
  if (snippets.length) {
    if (d.text === d.example) d.text = d.example = '';
    $('words').value = [d.text, ...snippets].filter(Boolean).join('\n');
    update();
  }
  closeDialog();
  back();
  message(snippets.length ? '已加入 ' + snippets.length + ' 个片段' : '这些文字已经在输入框里了');
}
function openSaved(id) {
  const item = db()[libTab].find((x) => x.id === id);
  if (!item) return library(libTab);
  if (libTab === 'reports') {
    current = item;
    showReport();
  } else {
    if (!draft().text && !draft().files.length) $('year').value = item.year;
    appendNotes([item]);
  }
}
function deleteItem() {
  const data = db();
  data[libTab] = data[libTab].filter((x) => x.id !== pendingDelete);
  if (persist(data)) {
    if (current?.id === pendingDelete) {
      delete current.id;
      $('save').innerHTML = icon('bookmark') + '保存年报';
    }
    library(libTab);
  }
}
let posterUrl = null;
async function poster() {
  dialog(
    '保存年报长图',
    '<p>长图包含年报摘要、数字和诗稿。诗句可能引用原文，请在保存前检查。</p><label><input type="checkbox" id="withNotes">在长图底部附上原文摘录</label><div id="preview">正在排版…</div><div class="actions"><button class="secondary" data-action="close">关闭</button><button class="primary" data-action="download" id="png" disabled>' +
      icon('download') +
      '下载 PNG</button></div>',
  );
  $('withNotes').onchange = paint;
  await paint();
}
let job = 0;
function release() {
  if (posterUrl) URL.revokeObjectURL(posterUrl);
  posterUrl = null;
}
$('modal').addEventListener('close', () => {
  job++;
  release();
  $('notice').hidden = true;
});
async function paint() {
  const task = ++job,
    r = current,
    withNotes = $('withNotes').checked;
  $('png').disabled = true;
  try {
    await Promise.all([document.fonts.ready, $('hills').decode()]);
    if (task !== job) return;
    const W = 1080,
      cv = document.createElement('canvas'),
      ctx = cv.getContext('2d');
    const song = '"Songti SC","STSong","Noto Serif CJK SC",SimSun,serif',
      sans = '"PingFang SC","Microsoft YaHei",sans-serif';
    const ink = '#162f51',
      blue = '#295a9f',
      muted = '#516984';
    let y = 104;
    const steps = [];
    function line(text, font, color = ink, x = W / 2, align = 'center') {
      const baseline = y;
      steps.push(() => {
        ctx.textAlign = align;
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(text, x, baseline);
      });
    }
    function paragraph(text, font, step, max = 884, color = ink) {
      ctx.font = font;
      for (const para of text.split('\n')) {
        if (!para.trim()) {
          y += step * 0.52;
          continue;
        }
        let buf = '';
        for (const ch of para) {
          if (
            ctx.measureText(buf + ch).width > max &&
            (!/[，。；！？：」》、）]/.test(ch) || ctx.measureText(buf + ch).width > max + 48)
          ) {
            line(buf, font, color);
            buf = '';
            y += step;
          }
          buf += ch;
        }
        if (buf) {
          line(buf, font, color);
          y += step;
        }
      }
    }
    function rule() {
      const top = y;
      steps.push(() => {
        ctx.fillStyle = '#ccd7e3';
        ctx.fillRect(94, top, W - 188, 1.5);
      });
    }
    line('—   ' + r.year + '  年度报告   ·   ' + labels[r.mode] + '   —', '500 29px ' + sans, blue);
    y += 101;
    paragraph(r.headline, '600 59px ' + song, 86);
    paragraph(r.intro, '32px ' + song, 54, 852, muted);
    y += 21;
    rule();
    y += 86;
    r.stats.forEach(([n], j) =>
      line(
        n.toLocaleString(),
        (n >= 1000000 ? '500 44px' : '500 54px') + ' Georgia, serif',
        blue,
        540 + (j - (r.stats.length - 1) / 2) * 320,
      ),
    );
    y += 51;
    r.stats.forEach(([, t], j) =>
      line(t, '27px ' + sans, muted, 540 + (j - (r.stats.length - 1) / 2) * 320),
    );
    y += 47;
    rule();
    y += 103;
    paragraph('《' + r.poem.title + '》', '600 47px ' + song, 75);
    y += 20;
    paragraph(r.poem.lines, '500 39px ' + song, 72);
    if (r.monthly) {
      y += 10;
      rule();
      y += 74;
      line('每 月 记 录', '32px ' + song, blue);
      y += 160;
      const max = Math.max(...r.monthly),
        base = y;
      r.monthly.forEach((n, i) => {
        const h = Math.max(3, (97 * n) / max),
          x = 133 + 74 * i;
        steps.push(() => {
          ctx.fillStyle = n ? (n === max ? '#3c6db0' : '#8eafd8') : '#dce3ed';
          ctx.fillRect(x - 12, base - h, 24, h);
        });
        if (n) {
          y = base - h - 14;
          line(n > 999 ? Math.floor(n / 1000) + 'k' : String(n), '24px ' + sans, blue, x);
        }
        y = base + 39;
        line(i + 1 + '月', '23px ' + sans, muted, x);
      });
      y = base + 80;
    }
    if (withNotes) {
      y += 10;
      rule();
      y += 75;
      line('片 段 摘 录', '32px ' + song, blue);
      y += 72;
      for (const h of r.highlights) {
        paragraph(
          (h.date ? Suijian.when(h.date) + '    ' : '') + h.text,
          '31px ' + song,
          52,
          842,
          muted,
        );
        y += 23;
      }
    }
    y += 48;
    const H = Math.ceil(y + 254);
    cv.width = W;
    cv.height = H;
    ctx.fillStyle = '#fdfbf9';
    ctx.fillRect(0, 0, W, H);
    const h = $('hills'),
      height = (W * h.naturalHeight) / h.naturalWidth;
    ctx.drawImage(h, 0, H - height, W, height);
    const fade = ctx.createLinearGradient(0, H - 482, 0, H - 94);
    fade.addColorStop(0, '#fdfbf9');
    fade.addColorStop(0.47, 'rgba(253,251,249,.94)');
    fade.addColorStop(1, 'rgba(253,251,249,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    line('岁笺', '52px Brush,' + song, ink);
    for (const step of steps) step();
    const blob = await new Promise((resolve) => cv.toBlob(resolve, 'image/png'));
    if (task !== job) return;
    if (!blob) throw Error('图片生成失败');
    release();
    posterUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.alt = '年报长图预览';
    img.src = posterUrl;
    $('preview').replaceChildren(img);
    $('png').disabled = false;
  } catch (e) {
    if ($('preview')) $('preview').textContent = '暂时无法生成图片，请使用离线单文件版或在线版重试。';
  }
}
function download() {
  if (!posterUrl) return;
  const a = document.createElement('a');
  a.href = posterUrl;
  a.download = '岁笺-' + current.year + '-年度报告.png';
  document.body.append(a);
  a.click();
  a.remove();
  message('已请求下载，也可以长按或右键保存预览图');
}
const tasks = {
  import: () => $('picker').click(),
  sample,
  guide,
  make: buildReport,
  note: saveNote,
  back,
  close: closeDialog,
  renew,
  edit,
  apply: applyPoem,
  copy,
  clear: () => {
    closeDialog();
    $('words').value = '';
    draft().example = '';
    update();
    $('words').focus();
  },
  library: () => library(),
  notes: () => library('notes'),
  save: saveReport,
  collect: () =>
    appendNotes(
      db()
        .notes.filter((x) => x.year === year())
        .reverse(),
    ),
  remove: deleteItem,
  poster,
  download,
};
document.addEventListener('click', async (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  const { action, mode: k, remove, del, open } = button.dataset;
  try {
    if (k) changeMode(k);
    else if (remove !== undefined) {
      draft().files.splice(+remove, 1);
      update();
    } else if (open) openSaved(open);
    else if (del) {
      pendingDelete = del;
      dialog('删除这条记录？', '<p>删除后无法恢复这份本机记录。</p>' + actions('remove', '确认删除'));
    } else if (tasks[action]) await tasks[action]();
  } catch (err) {
    if (err.name === 'SecurityError' || err.name === 'QuotaExceededError')
      message('当前浏览器限制了本机存储，请使用普通浏览窗口。');
    else message('操作未完成，请重试。' + err.message);
  }
});
$('words').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing && (e.metaKey || e.ctrlKey)) buildReport();
});
changeMode('life');
