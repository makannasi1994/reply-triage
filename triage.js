(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Triage = api;
})(globalThis, function () {
  'use strict';

  const fold = value => String(value ?? '').normalize('NFKC').toLowerCase()
    .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

  function detectLanguage(s) {
    if (/\p{Script=Han}/u.test(s)) return 'zh';
    if (/\b(?:kak\w*|min|gan|sis(?:ta)?|halo|hai|mau|saya|aku|kamu|punya|ada|gimana|gmn|bagaimana|cara|banget|bgt|aja|ya|dong|nih|kalau|kalo|bisa|boleh|minta|pengen|p[ei]ngin|ingin|dimana|mana|apa|kapan|berapa|brp|harg\w*|hrg|biaya\w*|ongkir\w*|diskon|mahal|murah|beli|pesan|jualan|jual|bayar\w*|daftar\w*|kelas\w*|kursus|jadwal\w*|stok\w*|masih|nggak|ngga|gak|ga|gk|tidak|bukan|belum|udah|sudah|tertarik|keren|bagus|makasih|terima|kasih|terus|mantap|videonya|dari|untuk|berapaan|dulu|ini|itu|berminat|minat|mohon|tolong|kirim\w*|tanya|suka|keranjang|alamat|butuh|wkwk\w*)\b/.test(s)) return 'id';
    if (/\b(?:any|follow|spots?|a|the|i|we|my|you|it|your|is|are|there|do|can|could|will|would|what|which|where|when|who|why|how|much|for|to|costs?|pricing|prices?|fees?|shipping|enroll|enrol|sign|register|order|buy|purchase|want|interested|stock|available|trial|class|course|book|link|dm|please|pls|refund|hi|hello|thanks?|great|good|love|cool|nice|amazing|beautiful|video|free|schedule|discount|delivery)\b/.test(s)) return 'en';
    return 'other';
  }

  // Patterns use bounded gaps. Each match gets a fixed explanation independent of user text.
  const rules = [
    ['spam', 2, '疑似推广或引流，建议人工确认', [
      /(?:我也|我们也|本人)(?:在)?(?:教|卖|做代购|提供|开班)|需要的(?:人|朋友)?(?:可以)?(?:私|加|找|联)|有需要的?联系我|加[我群微v]领|互粉|刷粉|日赚|招代理|免费引流|代运营接单/,
      /\b(?:saya|aku|kami) (?:juga )?(?:buka kursus|jual\w*|menjual|buka kelas)|\b(?:cek profil|jasa followers|promosi di|yang minat (?:dm|wa)|dm (?:aja|untuk promo))\b/,
      /\b(?:check out my|visit my|follow me|follow for follow|buy followers|i (?:also )?(?:sell|teach|offer)|earn money|make money fast|dm me for (?:promo|deals?|free))\b/
    ]],
    ['after', 24, '涉及已有订单、付款问题或售后', [
      /退款|退钱|退[货课费班款]|换货|售后|投诉|漏发|补发|没收到|未收到|还没发货|查物流|订单号|取消订单|付(?:款|费)失败|(?:已(?:经)?|刚刚?|昨天)(?:付款|付了|买了|下单|报[过了]?名|交了钱)|(?:付|买|拍)了.{0,12}(?:还没|没有|不[能到]|怎么用)|无法登录|打不开课程/,
      /\b(?:refund|retur|komplain|pengembalian|belum (?:sampai|masuk|terima)|tidak sampai|gagal bayar|(?:sudah|udah|sdh) (?:aku |saya )?(?:bayar|transfer|beli|pesan|daftar|order|checkout)|pesanan (?:saya|aku)|pesananku|batal(?:kan)? (?:order|pesanan))\b/,
      /\b(?:refunds?|return (?:my|this|it|the)|exchange my|my order|track (?:my|the)|(?:already |i |we |just |have )(?:paid|ordered|purchased|bought)|^paid(?! (?:course|class|plan))|haven't received|never arrived|cancel (?:my|the)|payment failed|can't log in)\b/
    ]],
    ['other', 6, '明确表示暂不购买或没有兴趣', [
      /不是(?:来|要|想|来想)?(?:买|下单|报名|学)|(?<!不是)不(?:想|打算|准备|考虑|会|要|用|需要|再|太想)?(?:购买|买|报名|下单|参加|学了)|没有?兴趣|不感兴趣|暂时不(?:要|需要)|买不起|怎么买得起|劝退|只是看看|就(?:是)?看看|买了个寂寞/,
      /\b(?:tidak|tak|ngg?ak|ngga|gak|ga|gk|enggak|bukan|belum) (?:mau |ingin |pengen |pingin |jadi )?(?:minat|tertarik|beli|daftar|pesan|order|ikut|jadi)\b|\bcuma (?:lihat|liat)\b/,
      /\b(?:not|never|don't|do not|won't|no longer) (?:really )?(?:interested|buying|buy|ordering|order|(?:looking|going|want|here|planning) to (?:buy|join|order|register|sign up))\b|\b(?:just browsing|can't afford|no thanks|no interest)\b/
    ]],
    ['buy', 96, '主动询问或表达购买、报名、付款意愿', [
      /(?:想|准备|打算|我要|我来|我也要|需要|如何|怎么[样才]?|在哪[里儿]?|哪里|哪儿|能不能|可以|帮我|求)(?:直接|现在|马上|在线|先|在这|上网|去|再|给孩子|给我|找你|向你)?(?:购买|买|下单|订购|预订|报名|报班|报课|参[加与]|预约(?!试听|试用|体验)|付款|支付|付[钱定订尾款]|交[费钱]|加入)|(?:报名|购买|下单|付款|支付|订购)(?:方式|入口|链接|流程|地址|渠道|吗|一下|怎么)|[求发给要](?:个|我|一下|下)?(?:购买|报名|商品|下单)?链接|给我来|帮我留|怎么买|有[没无]有?购买链接|包邮我就买/,
      /\b(?:mau|ingin|pengen|pingin|pgn|bisa|boleh|cara(?:nya)?|gimana|gmn|bagaimana|dimana|di mana|link|minta) (?:cara(?:nya)? |ikut |langsung |untuk |link )?(?:beli|pesan|order|checkout|daftar|join|ikut|bayar|transfer|booking|registrasi|co)(?:nya|kan)?\b|\b(?:beli|belinya|daftar|daftarnya|bayar|pesan|order|checkout) (?:di ?mana|gimana|gmn|lewat|dp|sekarang|dong)\b/,
      /\b(?:want|like|looking|ready|need|trying) to (?:buy|order|book|purchase|join|enroll?|register|pay|reserve|sign ?up|check out)\b|\b(?:how|where|can|could|may) (?:do |can |could |to |should )?(?:i |we )?(?:buy|order|pay|enroll?|register|book|join|purchase|sign ?up|check ?out)\b|\b(?:buy|order|registration|payment|signup|purchase) link\b|\b(?:i'll take|sign me up|send me (?:a |the )?link)\b/
    ]],
    ['price', 92, '询问价格、费用、运费或优惠', [
      /多少[钱元块米]|(?:价格|费用|学费|报名费|运费|邮费|价位|报价|定金|订金|价钱|多少钱|收费|几块|几米|多钱|啥价|什么价|几折|打折吗|优惠吗|有优惠|便宜点|包邮吗|怎么卖|怎么收钱|怎么付费|求价|求个价|询价|问价|几钱)|多少(?:一|\/|$|\?)/,
      /\b(?:harga\w*|hrg|biaya\w*|brp|ongkir\w*|diskon\w*|berapaan|berapa duit|berapa (?:sih|kak|ya|per|rupiah)|bayar berapa|promo(?:nya)? (?:ada|apa)|ada promo|bisa nego)\b|^berapa[ ?!]*$/,
      /\b(?:how much|prices?|pricing|costs?|fees?|tuition|discounts?|quote|shipping rate|free shipping|on sale|payment plans?)\b/
    ]],
    ['question', 77, '咨询名额、产品详情、试用或联系方式', [
      /还有(?:吗|货|名额|位置|库存|课|班)|有(?:没有)?(?:货|库存|名额|现货|链接|试[听用]|体验课|优惠券)|试[听用穿]|体验课|开班|开课|课程表|上课时间|想(?:了解|学|试试|咨询|要)|感兴趣|咨询一下|零基础.{0,8}(?:可以|能|行)|怎么联系|联系[你我]|私信|求[个]?链接|求教|求带|求资料|求详情|发一下|在哪(?:上课|学)|能发货|多久到|发[到往]|尺码|求购|有[没无]有实体店/,
      /\b(?:masih ada|ada (?:kelas|stok|slot|ukuran|link)|jadwal\w*|trial|coba dulu|stok\w*|tersedia|tertarik|minat|berminat|mau belajar|minta (?:info|link)|info dong|boleh tanya|bisa kirim|kirim ke|kapan mulai|hubungi|boleh dm|di ?mana|ukuran|linknya|link dong|info harga)\b/,
      /\b(?:in stock|stock left|available|availability|schedule|start date|free trial|trial|interested|would love to|ship to|deliver to|send (?:details|info)|more info|tell me more|dm me|contact|details please|what sizes?|any spots?|any slots?|link please|for beginners)\b/
    ]],
    ['question', 56, '可能是提问，需结合上下文判断', [
      /\?|[吗么嘛呢][呀啊哦!。~]*$|能不能|可不可以|请问|怎么办|为什么|哪[里儿个]|什么时候|要多久/,
      /\b(?:apa(?:kah)?|boleh|bisa|kapan|bagaimana|gimana|gmn|kenapa|berapa)\b/,
      /\b(?:what(?! (?:an? |a$))|when|where|why|how|which|can i|can you|is this|do you|could you|is it|are you)\b/
    ]]
  ];

  function classify(text, keywords = []) {
    const s = fold(text);
    const language = detectLanguage(s);
    const hit = Array.isArray(keywords) && keywords.some(k => {
      const term = fold(k);
      return term.length > 0 && s.includes(term);
    });
    for (const [category, score, reason, patterns] of rules) {
      if (patterns.some(pattern => pattern.test(s))) {
        const boost = hit && ['buy', 'price', 'question'].includes(category);
        return { category, score: boost ? Math.min(score + 4, 100) : score,
          reason: boost ? reason + '，匹配关键词' : reason, language };
      }
    }
    return { category: 'other', score: hit ? 32 : 12,
      reason: hit ? '提及关键词，尚无明确咨询意向' : '未发现明确的购买或咨询意向', language };
  }

  const columns = {
    text: '评论内容 bodyText text comment comments commentText commentContent content body message textOriginal textDisplay isi komentar 评论 评论正文 正文 留言 留言内容 内容 文本 评价',
    author: '昵称 author authorName user username nickname commenter ownerUsername userNickname displayName name authorDisplayName nama 评论人 用户名 作者 评论者 用户 用户昵称 评论者昵称',
    platform: '平台 platform source channel 平台名称 来源 来源平台',
    url: '链接 url link permalink commentUrl postUrl videoUrl webVideoUrl 视频链接 作品链接 来源链接 原文链接 评论链接 笔记链接',
    time: '评论时间 time createdAt createdTime date timestamp createTime createTimeISO publishedAt 时间 创建时间 发布时间 日期',
    status: '处理状态 status state followUpStatus 状态 跟进状态',
    category: '分类 category label intent 意向 类型 意向分类 类别',
    note: '备注 note notes memo 记录 跟进备注',
    id: '评论ID id cid commentId 编号',
    score: '优先分 score 分数',
    reason: '判断依据 reason 原因',
    language: '语言 language lang'
  };
  const fields = Object.keys(columns);
  const header = fields.map(key => columns[key].split(' ')[0]);
  const inputKeys = fields.slice(0, 9);
  const keyName = name => fold(name).replace(/[\s._-]+/g, '');
  const aliases = new Map();
  for (const key of inputKeys) {
    for (const name of columns[key].split(' ')) aliases.set(keyName(name), key);
  }
  const states = new Map([
    ['new', 'new'], ['working', 'working'], ['done', 'done'], ['ignored', 'ignored'],
    ['待处理', 'new'], ['未处理', 'new'], ['待回复', 'new'], ['跟进中', 'working'],
    ['处理中', 'working'], ['已处理', 'done'], ['已完成', 'done'], ['已回复', 'done'],
    ['已忽略', 'ignored'], ['忽略', 'ignored']
  ]);
  const categories = new Set(['buy', 'price', 'question', 'after', 'other', 'spam']);
  const scalar = v => ['string', 'number', 'boolean'].includes(typeof v) ? String(v) : '';

  function record(pairs) {
    const row = Object.fromEntries(inputKeys.map(key => [key, '']));
    for (const [name, value] of pairs) {
      const key = aliases.get(keyName(name));
      if (!key || row[key]) continue;
      if (key === 'author' && value && typeof value === 'object') {
        row.author = scalar(value.nickname ?? value.username ?? value.name ?? value.unique_id ?? value.uniqueId);
      } else row[key] = scalar(value);
    }
    row.status = states.get(fold(row.status)) || '';
    row.category = categories.has(fold(row.category)) ? fold(row.category) : '';
    return row.text.trim() ? row : null;
  }

  function jsonRows(data, depth = 0) {
    if (depth > 10 || data == null) return [];
    if (Array.isArray(data)) return data.flatMap(item => jsonRows(item, depth + 1));
    if (typeof data === 'string') {
      const row = record([['text', data]]);
      return row ? [row] : [];
    }
    if (typeof data !== 'object') return [];
    for (const key of ['comments', 'items', 'list', 'results', 'records', 'data', 'edges',
      'node', 'aweme_list', 'snippet', 'topLevelComment', 'edge_media_to_comment']) {
      const child = data[key];
      if (child && typeof child === 'object') {
        const rows = jsonRows(child, depth + 1);
        if (rows.length || (!data.text && !data.content && !data.comment)) return rows;
      }
    }
    const row = record(Object.entries(data));
    return row ? [row] : [];
  }

  // Treat quotes as CSV syntax only when a text header identified the table.
  function splitTable(source, delimiter, firstOnly = false) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i <= source.length; i++) {
      const c = source[i];
      if (quoted) {
        if (c === undefined) throw new Error('表格里有未闭合的双引号，请检查后重试。');
        if (c !== '"') cell += c;
        else if (source[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (c === '"' && !cell.length) quoted = true;
      else if (c === delimiter || c === '\r' || c === '\n' || c === undefined) {
        row.push(cell);
        cell = '';
        if (c !== delimiter) {
          if (firstOnly) return row;
          rows.push(row);
          row = [];
          if (c === '\r' && source[i + 1] === '\n') i++;
        }
      } else cell += c;
    }
    return rows;
  }

  // Prefix spreadsheet formulas and literal leading apostrophes. Undo exactly one
  // prefix only on re-import of our own schema, never on arbitrary pasted text.
  const unsafeCell = s => /^[\s\u0000-\u001f\u200b-\u200f]*[=+\-@']|^[\t\r\n]/.test(s.normalize('NFKC'));
  function toCSV(rows) {
    function quote(value) {
      const s = scalar(value);
      return '"' + (unsafeCell(s) ? "'" : '') + s.replace(/"/g, '""') + '"';
    }
    const lines = [header.map(quote).join(',')];
    for (const row of rows) lines.push(fields.map(key => quote(row[key])).join(','));
    return '\ufeff' + lines.join('\r\n') + '\r\n';
  }

  function parse(text) {
    const source = String(text ?? '').replace(/^\ufeff/, '').replace(/^(?:[ \t]*[\r\n])+/, '');
    if (!source.trim()) return [];
    if (/^\s*(?:\{\s*["}]|\[\s*["{\]])/.test(source)) {
      let data;
      try { data = JSON.parse(source); }
      catch { throw new Error('无法读取 JSON，请检查引号、逗号和括号。'); }
      return jsonRows(data);
    }
    const first = source.split(/[\r\n]/, 1)[0];
    for (const delimiter of ['\t', ',', ';']) {
      let names;
      try { names = splitTable(first, delimiter, true); }
      catch { continue; }
      if (!names.some(n => aliases.get(keyName(n)) === 'text')) continue;
      if (names.length === 1 && delimiter !== ',') continue;
      const own = names.length === header.length && names.every((n, i) => n === header[i]);
      const rows = splitTable(source, delimiter);
      rows.shift();
      return rows.map(cells => record(names.map((name, i) => {
        const value = names.length === 1 ? cells.join(delimiter) : cells[i] ?? '';
        return [name, own && value[0] === "'" && unsafeCell(value.slice(1)) ? value.slice(1) : value];
      }))).filter(Boolean);
    }
    return source.split(/\r\n|\r|\n/).map(line => record([['text', line.trim()]])).filter(Boolean);
  }

  return Object.freeze({ classify, parse, toCSV });
});
