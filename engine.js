/* 岁笺 · No storage or network dependencies. Works in browsers and in Node tests. */
const Suijian = (() => {
  'use strict';
  const styles = { free: '现代诗', classic: '五言短诗', three: '三行诗' };
  const count = (s) => {
    let n = 0;
    for (const ch of s) if (!/\s/.test(ch)) n++;
    return n;
  };
  const shorten = (s, n) => {
    if (s.length <= n) return s;
    const a = Array.from(s.slice(0, n * 2 + 2));
    return a.length <= n ? s : a.slice(0, n - 1).join('') + '…';
  };
  const tidy = (s) => s.replace(/\s+/g, ' ').trim();
  const mask = (s) =>
    s
      .replace(/https?:\/\/\S+/gi, '〔链接〕')
      .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, '〔邮箱〕')
      .replace(/(?:\+?86[- ]?)?1[3-9]\d[- ]?\d{4}[- ]?\d{4}(?!\d)/g, '〔手机号〕')
      .replace(/\b(?:sk-|ghp_|github_pat_)[\w-]{12,}/g, '〔已隐藏〕');
  const yearRE = /^((?:19|20)\d\d)年/;
  const dateRE =
    /^(?:\[|【|\()?((?:19|20)\d\d)[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:[ T,，]+(?:上午|下午|晚上|凌晨)?\s*(\d{1,2})[:：](\d\d)(?:[:：]\d\d)?(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?)?(?:\]|】|\))?/;
  function asDate(s) {
    if (s == null) return '';
    if (/^\d{10}(?:\.\d+)?$|^\d{13}$/.test(String(s))) {
      const t = new Date(Number(s) * (Number(s) < 1e12 ? 1000 : 1));
      return [t.getFullYear(), t.getMonth() + 1, t.getDate()]
        .map((x) => String(x).padStart(2, '0'))
        .join('-');
    }
    const m = String(s).trim().match(dateRE);
    return m && +m[2] > 0 && +m[2] <= 12 && +m[3] > 0 && +m[3] <= new Date(+m[1], +m[2], 0).getDate()
      ? m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0')
      : '';
  }
  const blocked =
    /^(?:\[(?:图片|视频|语音|文件|动画表情|表情|位置|红包|链接|转账|聊天记录)\]|<(?:\?xml|msg\b|appmsg\b|environment_context\b|permissions instructions\b|turn_aborted\b|user_instructions\b|collaboration_mode\b)|# AGENTS\.md instructions|(?:你|.*? )撤回了一条消息$)/i;
  function add(rows, text, date = '', speaker = '') {
    if (typeof text !== 'string') return;
    text = tidy(text);
    if (!text || blocked.test(text)) return;
    const r = { text, date, speaker: typeof speaker === 'string' ? speaker.trim() : '' };
    if (!date && yearRE.test(text)) r.year = text.slice(0, 4);
    rows.push(r);
  }
  function plain(raw, mode) {
    const rows = [],
      chat = mode === 'wechat',
      code = mode === 'codex';
    let date = '',
      person = '',
      sectionDate = '';
    for (let line of raw.split(/\r?\n|\r/)) {
      line = line.trim();
      if (!line) continue;
      date = sectionDate;
      if (chat && /^(?:以下是|以上是|-----|.*的聊天记录如下|Dear\s)/.test(line)) continue;
      const named =
        chat &&
        line.match(
          /^(.{1,40}?)\s+((?:19|20)\d\d[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:\s+\d\d?[:：]\d{2}(?:[:：]\d{2})?)?)(?:\s+|$)(.*)$/,
        );
      if (named) {
        person = named[1];
        date = asDate(named[2]);
        line = named[3].trim();
        if (!line) {
          sectionDate = date;
          continue;
        }
      }
      const stamp = line.match(dateRE);
      if (!stamp && yearRE.test(line)) sectionDate = date = '';
      if (stamp) {
        date = asDate(stamp[0]);
        line = line.slice(stamp[0].length).replace(/^[\s,，:：-]+/, '');
        if (!line) {
          sectionDate = date;
          continue;
        }
      }
      if (chat || code) {
        const timed = line.match(
          /^(.{1,32}?)\s+(?:下午|上午|晚上|凌晨)?\s*\d{1,2}[:：]\d\d(?::\d\d)?(?:\s+|$)(.*)$/,
        );
        if (timed) {
          person = timed[1];
          line = timed[2];
          if (!line) continue;
        }
        line = line.replace(/^\[?(?:上午|下午|晚上|凌晨)?\s*\d{1,2}[:：]\d\d(?::\d\d)?\]?\s*/, '');
        if (!line) continue;
        const prefix = line.match(/^([^:：\n]{1,32})[:：]\s*(.*)$/);
        if (
          prefix &&
          !/^https?$/i.test(prefix[1]) &&
          (chat || /^(?:我|用户|user|assistant|codex|system|助手|developer)$/i.test(prefix[1]))
        ) {
          person = prefix[1].trim();
          line = prefix[2].trim();
          if (!line) continue;
        }
        if (!code || !/^(?:codex|assistant|system|developer|助手)$/i.test(person))
          add(rows, line, date, person);
        person = '';
      } else {
        for (const chunk of line.split(/(?<=[。！？!?])(?![。！？!?])/u)) add(rows, chunk, date);
      }
    }
    return rows;
  }
  const fieldNames = {
    text: [
      'text',
      'content',
      'message',
      'msg',
      'strcontent',
      'msgcontent',
      'displaycontent',
      'body',
      'prompt',
      'input',
      '内容',
      '消息',
      '消息内容',
      '聊天内容',
      '文本',
      '对话',
      '任务',
      '原文',
    ],
    sender: [
      'sender',
      'sendername',
      'displayname',
      'nickname',
      'name',
      'talker',
      'strtalker',
      'from',
      'author',
      '发送人',
      '昵称',
      '发送者',
      '发言人',
      '姓名',
    ],
    time: [
      'createtime',
      'time',
      'timestamp',
      'date',
      'datetime',
      'createdat',
      'ts',
      '日期',
      '时间',
      '发送时间',
      '消息时间',
      '创建时间',
    ],
  };
  const key = (k) => k.toLowerCase().replace(/[\s_-]/g, '');
  function pick(obj, keys) {
    for (const k of keys) if (obj[k] !== undefined && obj[k] !== '' && obj[k] !== null) return obj[k];
    return '';
  }
  function content(v) {
    if (typeof v === 'string') return v;
    if (Array.isArray(v))
      return v
        .filter((x) => x && (!x.type || ['text', 'input_text'].includes(x.type)))
        .map((x) => content(x))
        .filter(Boolean)
        .join('\n');
    if (v && typeof v === 'object') return content(v.text ?? v.parts ?? v.content ?? '');
    return '';
  }
  function structured(data, mode) {
    const rows = [],
      events = [];
    function visit(node, when = '', depth = 0) {
      if (depth > 15 || node == null) return;
      if (typeof node === 'string') {
        add(rows, node, when);
        return;
      }
      if (Array.isArray(node)) {
        for (const x of node) visit(x, when, depth + 1);
        return;
      }
      if (typeof node !== 'object') return;
      const obj = Object.fromEntries(Object.entries(node).map(([k, v]) => [key(k), v]));
      const date = asDate(pick(obj, fieldNames.time)) || when;
      if (obj.type === 'event_msg') {
        if (obj.payload?.type === 'user_message') add(events, content(obj.payload.message), date);
        return;
      }
      if (obj.type === 'response_item') {
        if (obj.payload?.type === 'message' && obj.payload.role === 'user')
          add(rows, content(obj.payload.content), date);
        return;
      }
      if (
        [
          'session_meta',
          'turn_context',
          'function_call',
          'function_call_output',
          'reasoning',
          'token_count',
        ].includes(obj.type)
      )
        return;
      const role = obj.role || obj.author?.role || obj.message?.role || obj.message?.author?.role;
      if (mode === 'codex' && role && !['user', 'human', '用户', '我'].includes(role)) return;
      for (const k of [
        'messages',
        'records',
        'chats',
        'sessions',
        'conversations',
        'items',
        'list',
        'data',
        'history',
        '聊天记录',
        '消息列表',
      ]) {
        if (obj[k] && typeof obj[k] === 'object') {
          visit(obj[k], date, depth + 1);
          return;
        }
      }
      const sender =
        String(obj.issender) === '1' || obj.issender === true ? '我' : pick(obj, fieldNames.sender);
      add(
        rows,
        content(pick(obj, fieldNames.text)),
        date,
        typeof sender === 'object' ? sender.name : sender,
      );
    }
    visit(data);
    // A Codex rollout often represents one turn as both an event and a response item.
    if (!rows.length) return events;
    if (events.length) {
      const seen = new Map(),
        key = (r) => r.date + ' ' + r.text;
      rows.forEach((r) => seen.set(key(r), (seen.get(key(r)) || 0) + 1));
      for (const e of events) {
        if (seen.get(key(e))) seen.set(key(e), seen.get(key(e)) - 1);
        else rows.push(e);
      }
    }
    return rows;
  }
  function csv(raw, mode) {
    const line = raw.split('\n', 1)[0],
      sep = line.includes('\t') ? '\t' : line.includes(';') && !line.includes(',') ? ';' : ',';
    const rows = [];
    let row = [],
      field = '',
      quoted = false;
    for (let i = 0; i <= raw.length; i++) {
      const ch = raw[i] ?? '\n';
      if (ch === '"' && (quoted || !field)) {
        if (quoted && raw[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = !quoted;
      } else if (!quoted && (ch === sep || ch === '\n' || ch === '\r')) {
        row.push(field.trim());
        field = '';
        if (ch !== sep) {
          if (row.some(Boolean)) rows.push(row);
          row = [];
        }
      } else field += ch;
    }
    if (quoted) throw Error('CSV 引号未闭合，请检查文件。');
    const header = rows.shift() || [];
    if (!header.some((h) => fieldNames.text.includes(key(h)))) {
      if (header.some((h) => asDate(h)) || header.length === 1) {
        rows.unshift(header);
        return rows.flatMap((r) => {
          const a = [];
          add(a, r.at(-1), asDate(r[0]), r.length >= 3 ? r[1] : '');
          return a;
        });
      }
      throw Error('请为 CSV 添加「内容」或 content 列，或将对话另存为 TXT。');
    }
    return structured(
      rows.map((row) => Object.fromEntries(header.map((h, i) => [h, row[i]]))),
      mode,
    );
  }
  function parse(raw, mode, name = '') {
    raw = raw.replace(/^\uFEFF/, '').trim();
    if (!raw) return [];
    const ext = name.split('.').pop().toLowerCase();
    if (
      ext === 'csv' ||
      (!name &&
        /^(?:[^\n]*[,，\t])?(?:消息内容|内容|content|StrContent|text)(?:[,\t]|\s*[\r\n])/i.test(raw))
    )
      return csv(raw, mode);
    const json = ['json', 'jsonl', 'ndjson'].includes(ext);
    if (json || /^(?:\{\s*"|\[\s*[\{"])/.test(raw)) {
      let obj;
      try {
        obj = JSON.parse(raw);
      } catch {
        try {
          obj = raw
            .split(/\r?\n/)
            .filter((s) => s.trim())
            .map((s) => JSON.parse(s));
        } catch {
          if (json) throw Error('JSON 格式不完整，请检查文件或改用纯文本。');
        }
      }
      if (obj !== undefined) return structured(obj, mode);
    }
    return plain(raw, mode);
  }
  // Each motif contains two pairs of free-verse lines and rhyming five-character couplets.
  // The original phrases in the final poem come from the selected records only.
  const motifs = [
    [
      '思念',
      /离世|去世|过世|葬礼|永别|怀念|想念|离开了我们|失去.{0,4}(亲人|爷爷|奶奶|爸爸|妈妈)/,
      '空椅上的光',
      '那把椅子空了很久|午后的光，依旧坐一会儿',
      '有些名字不能轻声读|一读，满树的叶子都要落下来',
      '旧椅留斜照|秋声过短墙',
      '庭中花又发|独自立斜阳',
    ],
    [
      '离别',
      /失恋|分手|告别|散了|离婚|再见|道别|分别|离别/,
      '站台以南',
      '列车开走以后|站台还朝那个方向长了一寸',
      '河的两岸都长满了草|风吹过来，各自低头',
      '别后长亭晚|空阶月似霜',
      '一雁辞秋渚|孤帆入夕阳',
    ],
    [
      '休养',
      /生病|住院|康复|手术|复查|失眠|焦虑|难过|抑郁|痛苦|难熬|崩溃|好累|疲惫|低谷|受伤/,
      '小窗',
      '把日子过小一些|小到只需照看一窗的光',
      '夜里没有催促的钟|水在杯中，慢慢回温',
      '细雨敲窗久|微灯照夜长',
      '一窗容月小|半盏觉茶香',
    ],
    [
      '归家',
      /回家|到家|爸|妈|家人|外婆|外公|爷爷|奶奶|团圆|故乡|老家|父母|年夜饭|姥姥/,
      '灯下有归人',
      '一盏灯把巷子照短了|再走几步，便是我的小名',
      '碗筷轻轻一碰|多少年的路，都在一张桌上合拢',
      '灶火温残雪|灯前话短长',
      '小巷炊烟起|归人认旧墙',
    ],
    [
      '相伴',
      /爱你|结婚|婚礼|相恋|恋爱|牵手|领证|周年|求婚|男朋友|女朋友|爱人|老公|老婆/,
      '并肩',
      '从前，影子只跟着我|如今落日把我们写成一个长句',
      '把伞往你那边挪一点|我便听见了，雨的另一种读法',
      '并影临秋水|同舟过晚塘',
      '一伞分春雨|双衣带晚香',
    ],
    [
      '新生',
      /宝宝|孩子|小孩|出生|女儿|儿子|怀孕|满月|当了爸爸|当了妈妈/,
      '初声',
      '一双很小的手|握住了整个清晨',
      '我重新学着给万物取名|先是月亮，再是你',
      '小手牵衣袖|新声绕画廊',
      '初听庭鸟语|稚子认朝阳',
    ],
    [
      '相聚',
      /朋友|同学|碰面|见面|约饭|聚餐|散步|再聚|重逢|好久不见|聚会|搭子/,
      '留座',
      '把椅子往灯下挪一挪|就能坐下好些年的月光',
      '一句好久不见|把中间的岁月，轻轻折起',
      '故友开门笑|杯中日月长',
      '一席春风暖|重逢在异乡',
    ],
    [
      '潮汐',
      /大海|海边|海风|看海|海浪|赶海|海岛|听海|海岸|海滩|海上|海鸥|青岛|厦门|三亚/,
      '潮汐的回信',
      '潮水退去，沙上留了空白|好让明天的浪，另起一行',
      '我把耳朵贴近黄昏|远方有一封信，在反复拆开',
      '潮落沙痕浅|风来海气凉',
      '白鸟随潮远|孤帆载夕阳',
    ],
    [
      '山野',
      /爬山|登山|徒步|高山|雪山|山顶|山路|露营|山谷|远足|山峰|山林|越野/,
      '山径',
      '一座山，起初只是鞋底的一粒砂|走着走着，竟与云齐平',
      '下山时衣袖空空|一抖，落下半座山的松声',
      '石径穿云去|峰回见夕阳',
      '松风吹满袖|山月照行囊',
    ],
    [
      '远行',
      /旅[行游途]|出发|出国|火车|高铁|机票|飞机|车票|远方|远行|自驾|背包|去了|出差|西藏|云南|大理|新疆|日本|成都|杭州|欧洲/,
      '窗外的里程',
      '车窗把远山一页页翻过|一张薄薄的票，夹在其中',
      '行李里多出一阵风|打开箱子，仍带着远处的口音',
      '远岫随车转|斜阳入客囊',
      '一笛穿山去|千峰送客忙',
    ],
    [
      '新居',
      /搬进|搬到|搬家|搬来|新家|房间|房子|租房|新居|新城市|换了城市|定居|装修/,
      '入户的光',
      '比我先住进来的，是一方日光|它把空屋，慢慢叫作家',
      '钥匙轻轻转动|一座城，有了里面和外面',
      '移灯安小室|开牖纳朝阳',
      '新居无别物|一枕桂花香',
    ],
    [
      '脚步',
      /跑步|跑了|晨跑|夜跑|半马|全马|马拉松|公里|公裏|骑行|骑车|单车|健身|运动|瑜伽|游泳|打球|羽毛球|减重|瘦了/,
      '身体里的钟',
      '脚步一下一下|把很远的地方，敲成了此刻',
      '风翻着日历|身体却只认得自己的节拍',
      '踏月过长堤|衣轻带露凉',
      '足下风初起|前途日渐长',
    ],
    [
      '书页',
      /看书|读书|读完|阅读|本书|图书馆|小说|书店|诗集|页码/,
      '折角',
      '合上书，屋里还亮着|有人在很远的年代，替我留了灯',
      '我在那一页折了角|纸很薄，竟能留住一个下午',
      '掩卷天将暮|余晖落几行',
      '小字藏千里|开编夜未央',
    ],
    [
      '笔墨',
      /画画|绘画|画了|水彩|书法|写作|写字|写诗|日记|写了|创作|文章|随笔|写信/,
      '落笔处',
      '笔尖停顿的地方|恰好够一只燕子，衔泥归来',
      '纸上只落了几笔|墨色却洇过了一整个春天',
      '笔底生春水|笺中有故乡',
      '纸上烟云淡|灯前岁月长',
    ],
    [
      '影像',
      /摄影|拍照|拍了|照片|相机|胶片|相册|剪辑|影片|电影/,
      '取景框',
      '快门合上的一瞬|光也有了，可以回去的地方',
      '四方的纸上没有风|树影却一直在动',
      '小匣收山色|方笺贮夕阳',
      '一瞬留云影|经年有日光',
    ],
    [
      '音乐',
      /钢琴|吉他|唱歌|音乐|乐队|琴声|演唱会|乐器|弹琴|乐曲|歌声|舞蹈|跳舞/,
      '余音',
      '最后一个音落下|窗子还在替它轻轻颤动',
      '把耳朵借给这阵风|听它在休止处，续了半行',
      '一曲随风去|余音绕旧梁',
      '弦上春犹在|庭前月已凉',
    ],
    [
      '烟火',
      /做饭|学会做|晚饭|吃饭|煮|火锅|早餐|烘焙|咖啡|面包|厨房|做菜|下厨|喝茶|一碗|饭菜|热汤/,
      '慢火',
      '一日三餐里的那点热气|把寻常的日子，蒸得柔软',
      '揭开锅盖，白雾散去|人间便近在手边',
      '小灶初生火|推门满屋香',
      '一盏浮云暖|三餐觉日长',
    ],
    [
      '陪伴',
      /猫|狗|小狗|领养|宠物|毛孩子/,
      '小小的脚印',
      '门响了一声|小小的脚步，把空屋跑得很满',
      '日光在地板上挪动|一团毛茸茸的梦，也挪动',
      '小爪敲门急|晴窗午梦长',
      '倦眼追光影|轻眠卧夕阳',
    ],
    [
      '花木',
      /种花|养花|开花|花开|种了|樱花|桂花|植物|阳台|发芽|种菜|花园|绿植/,
      '花期',
      '我只是偶尔浇水|它却把整座春天，推到窗前',
      '一片新叶展开|时间有了可以触摸的纹路',
      '新绿随春长|微风一院香',
      '花事无人问|晴光自过墙',
    ],
    [
      '转身',
      /失业|裁员|被裁|辞职|离职|裸辞|辞了|换工作|跳槽|转行|换了工作|创业|入职|新工作|升职|退休/,
      '一扇门的宽度',
      '在门与门之间|风替我，留了一小段空白',
      '我走出熟悉的街口|影子先我一步，拐了弯',
      '辞枝一叶轻|去路水云长',
      '旧巷回身处|新桥有夕阳',
    ],
    [
      '学习',
      /学习|学了|学会|上课|考试|毕业|考研|读研|大学|论文|答辩|留学|练习|英语|日语|学期|学校|拿证/,
      '未完的那一页',
      '橡皮屑堆成一小截雪|雪化处，又有新字迹',
      '从前绕不过去的问号|如今弯成了，通往别处的小径',
      '夜读听疏雨|晨窗见晓光',
      '一纸千回改|灯前漏刻长',
    ],
    [
      '造物',
      /代码|编程|程序|网页|页面|网站|工具|按钮|实现|部署|上线|脚本|接入|接口|重构|开发|测试|应用|修复|报错|自动化|codex|github|bug|api|python|app\b|debug|fix|build|feat|项目/i,
      '光标以东',
      '光标在空白处一闪一闪|像一把小锤，敲出门的轮廓',
      '删去一行，再添上一行|我把一盏灯，装进了方寸之间',
      '寸屏生万象|长夜试微光',
      '键落如疏雨|灯深见晓光',
    ],
    [
      '天气',
      /下雨|雨天|雨伞|雨声|雨中|下雪|初雪|大雪|日落|晚霞|夕阳|日出|月亮|星空/,
      '天光',
      '窗子没有挪动过|四季却从这里，递来不同的信',
      '我站在天色交替的地方|接住一天，最轻的部分',
      '檐下听风过|窗前见月光',
      '云影漫相逐|一川天色长',
    ],
    [
      '问候',
      /晚安|早安|谢谢|你好|在吗|吃了吗|想你|聊天|开心|哈哈|快乐|消息|回复|收到|约好|约定/,
      '字与字之间',
      '短短几个字，走了很远|落在掌心，还有说话人的温度',
      '字与字之间|空出一点地方，让笑声经过',
      '尺素传千里|相看月一方',
      '雁字横秋水|灯花照短章',
    ],
    [
      '平常',
      /普通|平凡|日常|生活|工作|平淡|休息|日子|忙碌|没什么|没做什么|没发生/,
      '寻常日',
      '日历一页页薄下去|掌心却多了，细密的纹路',
      '把平常的一天迎到窗前|竟也看得见，光里的金屑',
      '檐下光阴慢|杯中岁月长',
      '闲坐听风过|疏帘漏夕阳',
    ],
  ];
  const fallback = [
    '流年',
    null,
    '页边',
    '有些日子，在当时很轻|落到纸上，才听得见回声',
    '我把这一行字，朝光举起|字的背面，仍是那天的风',
    '岁尽翻书坐|微灯照几行',
    '小字留年影|清风过短墙',
  ];
  const mark = (s) => motifs.find((m) => m[1].test(s));
  const endings = [
    ['我在年末把纸折起', '折痕里，仍有风经过'],
    ['若把这一年寄往明天', '就用这一刻，作邮戳'],
    ['日历翻到最后一页', '这些字，还在过它们的春天'],
    ['窗外的树，又添了一圈', '纸上的年轮，只有我读得懂'],
  ];
  const stop = new Set(
    '今年 去年 明年 这一 一年 时候 时间 还有 可能 完成 自己 终于 已经 这个 那个 然后 这样 那样 一些 一个 一次 一下 现在 今天 明天 昨天 我们 你们 他们 一直 也是 可以 所以 真的 还是 感觉 最近 开始 很多 什么 第一次 以及 如果 因为 怎么 今天 没有 一起 帮我 需要 进行 但是 时候 之后 之前 觉得 知道 到了 大家 又是 这次 每天 看到 应该 好像 这是 一段 事情 这里 继续 使用 用户 请把 帮忙 the and this for you from with that please'.split(
      ' ',
    ),
  );
  function analyse(rows) {
    const map = new Map(),
      themes = new Map();
    let chars = 0;
    let truncated = false;
    const seg =
      typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
    let left = 100000;
    for (const r of rows) {
      chars += count(r.text);
      const t = mask(r.text).slice(0, 1200);
      const m = mark(t);
      if (m) themes.set(m, (themes.get(m) || 0) + 1);
      if (left <= 0 || r.text.length > t.length || left < t.length) truncated = true;
      if (left <= 0) continue;
      const sample = t.slice(0, left);
      left -= sample.length;
      const words = seg
        ? Array.from(seg.segment(sample), (v) => v.segment)
        : sample.match(/[a-z]{2,}|[\u4e00-\u9fa5]{2,4}/gi) || [];
      for (const w of words) {
        if (
          !/^(?:[a-zA-Z]{2,15}|[\u4e00-\u9fff]{2,6})$/.test(w) ||
          stop.has(w.toLowerCase()) ||
          /^[了的在把就着到和再也被有跟很]|[着的了过吗呀嘛啦吧呢]$|^(?:一[间只条碗张段份家种首点次座把盆个]|有点|到达|真的|有些|带上|第一次|一个人|一件|以后|发现|帮我|好好|链接|邮箱|手机号|隐藏|上午|下午|晚上|凌晨|谢谢你)$/.test(
            w,
          )
        )
          continue;
        map.set(w, (map.get(w) || 0) + 1);
      }
    }
    const byScore = (map) => Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return {
      chars,
      truncated,
      themes: byScore(themes).map((v) => v[0]),
      words: byScore(map).slice(0, 6),
    };
  }
  const monthLabels = [
    '',
    '一月',
    '二月',
    '三月',
    '四月',
    '五月',
    '六月',
    '七月',
    '八月',
    '九月',
    '十月',
    '十一月',
    '十二月',
  ];
  function monthOf(r) {
    if (r.date) return +r.date.slice(5, 7);
    const m = r.text.match(
      /^(?:今年|\d{4}年)?(十[一二]月|[一二三四五六七八九十]月|(?:1[012]|0?[1-9])月)/,
    );
    return m ? Math.max(monthLabels.indexOf(m[1]), parseInt(m[1]) || 0) : 0;
  }
  const when = (d) => (d ? Number(d.slice(5, 7)) + '月' + Number(d.slice(8, 10)) + '日' : '');
  const named = (m, mode) =>
    m || mark(mode === 'codex' ? '代码' : mode === 'wechat' ? '消息' : '') || fallback;
  function detail(s, theme) {
    const clean = s.replace(/[。；！!?？.，,、]+$/u, '').replace(/^[-*•]\s*/, '');
    if (Array.from(clean).length <= 20) return clean;
    const clauses = clean.split(/[，,。；;！!？?\n]/).filter((x) => x.trim().length >= 3);
    const chosen = clauses.find((x) => theme[1]?.test(x)) || clauses[0] || clean;
    return shorten(chosen.trim(), 21);
  }
  function highlights(rows) {
    const picked = [],
      used = new Set();
    const ordered = rows.map((r, index) => {
      const text = mask(r.text).replace(/\s+/g, ' ').trim();
      let score =
        (text.length >= 6 && text.length <= 60 ? 3 : 0) +
        (mark(text.slice(0, 160)) ? 3 : 0) +
        (r.date ? 1 : 0);
      if (
        /第[一二三四五六七八九十0-9]|终于|记得|想起|后来|决定|再也|学会|谢谢|一起|明年|那天/.test(text)
      )
        score += 2;
      if (index === rows.length - 1 || index === 0) score += 1;
      return { index, text, date: r.date, score };
    });
    const parts = Math.min(3, ordered.length);
    for (let p = 0; p < parts; p++) {
      const batch = ordered.slice(
        Math.floor((ordered.length * p) / parts),
        Math.floor((ordered.length * (p + 1)) / parts),
      );
      const chosen = batch.filter((x) => !used.has(x.text)).sort((a, b) => b.score - a.score)[0];
      if (chosen) {
        used.add(chosen.text);
        picked.push({ date: chosen.date, text: shorten(chosen.text, 86) });
      }
    }
    return picked;
  }
  function poemFor(report, version = 0, style = report.style) {
    const { mode, topic, highlights: hs } = report;
    const pool = hs.map((h) => ({
      line: h.text,
      theme: named(mark(h.text) || mark(topic) || mark(report.keywords.join(' ')), mode),
    }));
    const first = pool[version % pool.length],
      a = first.theme;
    const other = pool.find((x) => x.theme !== a) || pool.find((x) => x !== first);
    const b = other?.theme || fallback;
    const i = version % 2,
      part = (m, n) => m[n].split('|');
    const phrase = (p) => {
      const d = detail(p.line, p.theme) || '……';
      return mode === 'wechat' || mode === 'codex' ? '「' + d + '」' : d;
    };
    let title = a[2],
      lines;
    const word = report.keywords[0] || topic;
    if (a === fallback && word) title = shorten(word, 10) + '，及其余响';
    if (style === 'classic') {
      const closing = [
        '岁晚收笺坐|梅花已过墙',
        '回首来时路|一灯照小窗',
        '明朝新历启|春信在行囊',
        '流年何处寄|小字满诗囊',
      ][version % 4].split('|');
      const four = [...part(a, 5 + i), ...(other && b !== a ? part(b, 5 + i) : closing)];
      lines = four.map((l, j) => l + (j % 2 ? '。' : '，'));
      title = topic ? shorten(topic, 10) + '岁记' : a === fallback ? '岁晚偶题' : a[0] + '小记';
    } else if (style === 'three') {
      lines = [phrase(first), ...part(a, 3 + i)];
    } else {
      const tail = ['思念', '离别', '休养'].includes(a[0])
        ? [
            ['年末的风把纸吹动', '我伸手，轻轻按住这一页'],
            ['今夜就写到这里', '余下的，留给明早的光'],
          ][i]
        : endings[version % endings.length];
      lines = [phrase(first), ...part(a, 3 + i), ''];
      if (other) {
        lines.push(phrase(other), ...part(b, 3 + (b === a ? 1 - i : i)), '');
      } else {
        lines.push(
          [
            '风停了，我再读一遍',
            '一年将尽，我在页边写下日期',
            '我把这一刻，从日历上取下',
            '许久以后，再读到这里',
          ][version % 4],
        );
      }
      lines.push(...tail);
    }
    return { title, lines: lines.join('\n') };
  }
  function build({ rows, mode, topic = '', year, style }) {
    const belongs = (r) => (r.date ? r.date.slice(0, 4) : r.year);
    const selected = rows.filter((r) => !belongs(r) || belongs(r) === String(year));
    if (!selected.length) {
      const found = Array.from(new Set(rows.map(belongs).filter(Boolean))).slice(0, 5);
      throw Error(
        found.length
          ? '没有 ' + year + ' 年的记录。请将年份改为 ' + found.join('、') + ' 年。'
          : '还没有可用文字，请写几句回忆或换一份文本记录。',
      );
    }
    const dated = selected.filter((r) => r.date);
    if (dated.length === selected.length) selected.sort((a, b) => a.date.localeCompare(b.date));
    const { chars, themes, words, truncated } = analyse(selected);
    const days = new Set(dated.map((r) => r.date)),
      speakers = new Set(selected.map((r) => r.speaker).filter(Boolean));
    const months = new Map();
    for (const r of selected) {
      const m = monthOf(r);
      if (!m) continue;
      months.set(m, (months.get(m) || 0) + 1);
    }
    const mentioned = new Set(months.keys());
    const peak = Array.from(months.entries()).sort((a, b) => b[1] - a[1])[0];
    const keywords = Array.from(new Set([...themes.map((m) => m[0]), ...words.map((w) => w[0])])).slice(
      0,
      4,
    );
    const unit = { life: '回忆片段', wechat: '文字消息', codex: '任务记录', custom: '主题片段' }[mode];
    const stats = [
      [selected.length, unit],
      [chars, '文字总数'],
    ];
    if (mode === 'wechat' && speakers.size) stats.push([speakers.size, '对话昵称']);
    else if (days.size) stats.push([days.size, '有记录的天数']);
    else if (mentioned.size) stats.push([mentioned.size, '提到的月份']);
    else if (themes.length) stats.push([themes.length, '诗歌意象']);
    else if (selected.length > 1)
      stats.push([selected.reduce((m, r) => Math.max(m, count(r.text)), 0), '最长一条的字数']);
    const snippets = highlights(selected);
    const report = {
      year,
      mode,
      topic: mask(topic),
      style,
      keywords,
      stats,
      highlights: snippets,
      monthly: months.size >= 2 ? Array.from({ length: 12 }, (_, i) => months.get(i + 1) || 0) : null,
      version: 0,
    };
    const open = {
      life: '这一年，落笔成笺',
      wechat: '这一年，字里有回音',
      codex: '这一年，写在光标之后',
      custom: mask(topic) + ' · 年度手记',
    };
    const dates = Array.from(days).sort();
    const facts = [];
    if (dates.length > 1)
      facts.push(
        '从' + when(dates[0]) + '到' + when(dates.at(-1)) + '，共留下 ' + days.size + ' 天的文字。',
      );
    else if (mentioned.size > 1 && !dates.length)
      facts.push(
        '从' +
          monthLabels[Math.min(...mentioned)] +
          '到' +
          monthLabels[Math.max(...mentioned)] +
          '，共留下 ' +
          selected.length +
          ' 条记录。',
      );
    if (months.size > 1 && Array.from(months.values()).filter((n) => n === peak[1]).length === 1)
      facts.push(peak[0] + ' 月记录最多，共 ' + peak[1] + ' 条。');
    const focus = themes.slice(0, 3).map((m) => m[0]);
    if (mode === 'codex') {
      const changes = selected.filter((r) =>
        /修复|重构|修正|解决|排查|报错|问题|调试|bug|fix|debug/i.test(r.text),
      ).length;
      const works = selected.filter((r) =>
        /新建|写一个|开发|实现|创建|做一|做个|搭建|制作|create|build/i.test(r.text),
      ).length;
      if (works || changes)
        facts.push(
          [
            works ? '有 ' + works + ' 条任务提到新建或实现功能' : '',
            changes ? '有 ' + changes + ' 条提到排查或修正问题' : '',
          ]
            .filter(Boolean)
            .join('，') + '。',
        );
    }
    if (words[0]?.[1] > 1 && !truncated)
      facts.push('「' + words[0][0] + '」在文字里出现了 ' + words[0][1] + ' 次。');
    else if (focus.length > 1)
      facts.push('这些片段里，有' + focus.slice(0, -1).join('、') + '，也有' + focus.at(-1) + '。');
    else if (focus.length) facts.push('给这段时光选一个词，我会写下「' + focus[0] + '」。');
    if (!facts.length) facts.push('把「' + shorten(snippets[0].text, 18) + '」留在这一页。');
    report.headline = open[mode];
    report.intro = facts.join('');
    report.omitted = rows.length - selected.length;
    report.undated = selected.filter((r) => !belongs(r)).length;
    report.poem = poemFor(report);
    return report;
  }
  return { parse, build, poemFor, styles, when, count };
})();
if (typeof module !== 'undefined') module.exports = Suijian;
