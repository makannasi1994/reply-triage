'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const { classify, parse, toCSV } = require('../triage.js');

test('browser script exposes the same standalone API without network or DOM', () => {
  const context = {};
  vm.runInNewContext(readFileSync(require.resolve('../triage.js'), 'utf8'), context);
  assert.deepEqual(Object.keys(context.Triage), ['classify', 'parse', 'toCSV']);
  assert.equal(context.Triage.classify('多少钱').category, 'price');
});

const examples = {
  zh: {
    price: ['印尼语怎么收费？', '这个多少钱一盒？', '两件包邮吗？'],
    buy: ['我想报名周六班，怎么付定金', '预算够，想买印尼语课', '请问在哪里下单？'],
    question: ['雅加达晚班还有名额吗？', '零基础想学，麻烦私信我', '可以先预约试听吗？', '零基础可以吗？'],
    other: ['不是想买，就是看看', '不是来买的', '你上次的发音练习好有用', '暂时不考虑购买，谢谢', '太贵了，怎么买得起？'],
    after: ['需要退款，怎么联系？', '我已付款怎么还没收到？'],
    spam: ['我也教印尼语，需要的联系我']
  },
  id: {
    price: ['Min, harga kelas brp ya?', 'Boleh minta jadwal dan biaya?', 'Kak, berapa harganya?', 'Ongkir ke Bandung berapa?'],
    buy: ['Kak, mau daftar kelas malam', 'Cara bayar DP gimana ya?', 'Bisa minta link beli kak?'],
    question: ['Bisa trial dulu nggak?', 'Masih ada slot Sabtu?', 'Ada kelas online?', 'link dong', 'Masih ada stok?'],
    after: ['Udah bayar, kok belum masuk?', 'Saya sudah transfer, bisa cek?'],
    spam: ['Saya juga buka kursus, DM aja'],
    other: ['Mahal banget, nggak jadi', 'Keren videonya', 'Aku gak mau beli', 'Aku nggak pengen beli']
  },
  en: {
    buy: ['How do I sign up?', 'Where can I buy this?', 'I want to order two'],
    price: ['How much for two?', 'Can you share the price?', 'Course fees?', 'I need a paid course. How much?'],
    question: ['Any spots left?', 'Could you send details?', 'Is this for beginners?'],
    after: ['I paid, when does my course start?', 'Could I get a refund?'],
    spam: ['Follow me for more!', 'Buy followers today'],
    other: ['Not looking to buy, just browsing.', "I don't want to order", 'Great video!', 'What a nice video!']
  }
};
for (const [language, groups] of Object.entries(examples)) {
  test('conversational comments in ' + language, () => {
    for (const [category, texts] of Object.entries(groups)) {
      for (const text of texts) {
        const result = classify(text);
        assert.equal(result.category, category, text);
        assert.equal(result.language, language, text);
        assert.ok(Number.isInteger(result.score) && result.score >= 0 && result.score <= 100);
        assert.match(result.reason, /\p{Script=Han}/u);
        assert.equal(result.score >= 50, ['buy', 'question', 'price'].includes(category));
      }
    }
  });
}
test('literal keywords boost matching prospects without overriding rejection or support', () => {
  assert.equal(classify('😍').language, 'other');
  assert.ok(classify('How much for the C++ course?', ['c++']).score > classify('How much for the C++ course?').score);
  assert.equal(classify('语言课真好', ['语言课']).category, 'other');
  assert.equal(classify('我不想报名', ['报名']).category, 'other');
  assert.equal(classify('已付款，课程在哪？', ['课程']).category, 'after');
  assert.equal(classify('我不是不想买，怎么买？').category, 'buy');
  assert.equal(classify("I don't know how to buy this").category, 'buy');
});

test('pasted comments keep internal commas, tabs, punctuation and quotes', () => {
  const rows = parse('\ufeff\r\nKak, brp ya?\r\n\n"Wow!"\n[笑哭] OK\tOK\r意思是？');
  assert.deepEqual(rows.map(r => r.text), ['Kak, brp ya?', '"Wow!"', '[笑哭] OK\tOK', '意思是？']);
  assert.equal(parse('   ').length, 0);
});

test('recognises aliases, tabs, single-column exports and quoted multiline records', () => {
  assert.deepEqual(parse('user_name\tComment Text\tpost_url\tcreate_time\tstatus\t分类\nMina\t详情\tlink\t2024\t已处理\tprice')[0],
    { author: 'Mina', text: '详情', platform: '', url: 'link', time: '2024', status: 'done', category: 'price', note: '', id: '' });
  assert.equal(parse('text\n"Kak, ada stok?"\n')[0].text, 'Kak, ada stok?');
  assert.equal(parse('评论,昵称\r\n"Kak, ""ada""\r\nstok?",Lis')[0].text, 'Kak, "ada"\r\nstok?');
  assert.equal(parse('komentar;nama\nHalo;Lis')[0].author, 'Lis');
  assert.equal(parse('text,status\nfoo,unknown')[0].status, '');
  assert.throws(() => parse('text,note\n"hi'), /双引号/);
});

test('reads nested social exports, ignores unrelated data, rejects malformed JSON', () => {
  const rows = parse(JSON.stringify({ data: { comments: [
    { cid: '023', text: '试试', user: { nickname: '阿明' } },
    { content: 'Mau', author: { username: 'Lis' } }, { a: 'ignored' }, 'Halo'
  ] } }));
  assert.deepEqual(rows.map(r => [r.text, r.author, r.id]), [['试试', '阿明', '023'], ['Mau', 'Lis', ''], ['Halo', '', '']]);
  for (const row of rows) assert.ok(Object.values(row).every(v => typeof v === 'string'));
  assert.deepEqual(parse('{"message":"ok","data":{"comments":[]}}'), []);
  assert.throws(() => parse('[{"text":}'), /JSON/);
});

test('CSV protects spreadsheet cells and restores original text, metadata, status and overrides', () => {
  const source = ['=1+1', '  +5', '-2', '@name', '\t=1', '\rtest', '＝1', "'=3", '","', '你说\n"hi",对吗？']
    .map((text, i) => ({ text, author: '@m', platform: 'IG', url: 'https://example.org/', time: 'today',
      status: 'working', category: 'buy', note: ' +5', id: '00' + i }));
  const csv = toCSV(source);
  assert.ok(csv.startsWith('\ufeff"评论内容"'));
  for (const cell of source.slice(0, 8)) assert.ok(csv.includes('"\'' + cell.text + '"'));
  assert.deepEqual(parse(csv), source);
  assert.deepEqual(parse(toCSV([])), []);
});
