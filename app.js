'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const element = (tag, cls = '', text = '') => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const icons = {
    plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6', prev:'m15 6-6 6 6 6', next:'m9 6 6 6-6 6',
    book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14',
    external:'M14 4h6v6M20 4 10 14M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    sliders:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0m5 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    stars:'m10 4 2 7 7 2-7 2-2 7-2-7-6-2 6-2zM19 2v6m-3-3h6',
    check:'m4 13 5 5L20 6',copy:'M9 9h11v12H9zM5 16H3V3h12v2',
    all:'M5 4h14l3 10v6H2v-6zm-3 10h6l2 3h4l2-3h6',
    buy:'M5 8h14l1 13H4zM9 10V6a3 3 0 0 1 6 0v4',
    price:'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    after:'M3 15v-3a9 9 0 0 1 18 0v4q0 5-7 5h-2M3 11h4v7H5q-2 0-2-2zM21 11h-4v7h3',
    question:'M4 19V5h16v12H8l-4 3M10 9a2 2 0 1 1 3 2l-1 1M12 14v.1'
  };
  function icon(name,size=17) {
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), path=document.createElementNS(ns,'path');
    for(const [key,value] of Object.entries({viewBox:'0 0 24 24',width:size,height:size,
      stroke:'currentColor',fill:'none','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.8,'aria-hidden':'true'})) svg.setAttribute(key,value);
    path.setAttribute('d',icons[name]);
    svg.append(path);
    return svg;
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
  const localServer=location.protocol==='http:' && location.hostname==='127.0.0.1';
  const categories={buy:'购买意向',price:'询价',question:'咨询',after:'售后',other:'其他',spam:'疑似推广'};
  const states={new:'待处理',working:'跟进中',done:'已完成',ignored:'已忽略'};
  const languages={zh:'中文',en:'英语',id:'印尼语',other:'语言待确认'};
  const platforms=['抖音','小红书','TikTok','Instagram'];
  const colors=['#244b53','#e66269','#148b86','#a076cc'];
  const samples=[
    ['我想报名下个月的印尼语晚班，怎么报名？','小禾','小红书','09:42'],
    ['Kak, mau daftar kelas malam. Masih ada tempat?','Ayu','TikTok','09:36'],
    ['我想买一套教材，有购买链接吗？','远山','抖音','09:31'],
    ['How much is the course for two people?','Sam','Instagram','09:25'],
    ['请问零基础班怎么收费？可以按月付吗？','阿林','小红书','09:20'],
    ['Kak, berapa harga buku ini termasuk ongkir?','Dian','TikTok','09:11'],
    ['周末能试听一节课吗？','青豆','抖音','09:08'],
    ['Do you have a free trial for beginners?','Kai','Instagram','08:57'],
    ['你好，我付款了但是没收到上课链接。','海盐','小红书','08:40'],
    ['Saya mau refund, bisa dibantu?','Budi','TikTok','08:21'],
    ['讲得好清楚，谢谢老师！','木棉','抖音','08:15'],
    ['Follow me for free video tips!','Alex','Instagram','07:40']
  ].map(([text,author,platform,time],i)=>({text,author,platform,time,id:'demo-'+(i+1),note:'',url:'',status:i===4?'working':'new'}));
  const drafts={
    zh:{buy:'谢谢你的关注！想先确认一下，你具体想选哪一项？我核对好可选的方案，再告诉你下一步怎么操作。',
      price:'你好！你想了解哪一款、多少人或多少份的价格？我按你的需求核对总费用。',question:'谢谢你的提问！可以再说说你最关心的细节吗？我核实后回复你。',
      after:'抱歉给你添麻烦了。请通过原订单的售后入口联系我们，别在评论区公开个人信息。',other:'谢谢你的留言！'},
    id:{buy:'Terima kasih, Kak! Kakak tertarik dengan pilihan yang mana? Saya cek dulu sebelum menjelaskan langkah selanjutnya.',
      price:'Halo, Kak! Pilihan yang mana dan berapa jumlahnya? Saya bantu cek total biayanya, ya.',question:'Halo, Kak! Boleh tahu detail yang ingin ditanyakan? Saya bantu cek dulu, ya.',
      after:'Maaf atas kendalanya, Kak. Mohon hubungi layanan pelanggan melalui pesanan awal. Jangan kirim data pribadi di komentar, ya.',other:'Terima kasih sudah mampir, Kak!'},
    en:{buy:'Thanks for your interest! Which option would you like? I can check availability and walk you through the next step.',
      price:'Which option and quantity are you interested in? I can check the total cost for you.',question:'Thanks for asking! Which details would be most helpful?',
      after:'Sorry for the trouble. Please contact support through your original order and keep personal details out of public comments.',other:'Thanks for your comment!'}
  };
  const pageSize=10;
  const selected=new Set();
  let rows=[], visible=[], page=0, current=null, kind='', keywords=[], demo=true, dirty=false, sending=false, timer;
  function options(id, entries) {
    $(id).replaceChildren(...entries.map(([value,label])=>new Option(label,value)));
  }
  options('filter',[['','全部状态'],['open','待跟进'],...Object.entries(states)]);
  options('status',Object.entries(states));
  options('category',Object.entries(categories));
  options('kind',[['','全部意向'],...Object.entries(categories)]);
  options('defaultPlatform',[['','未标注'],...platforms.map(p=>[p,p])]);
  function toast(text){
    $('toast').textContent=text;
    $('toast').hidden=false;
    clearTimeout(timer);
    timer=setTimeout(()=>$('toast').hidden=true,3400);
  }
  function resetFilters(){
    for(const id of ['search','platform','filter']) $(id).value='';
    $('sort').value='score';
    kind='';
    page=0;
  }
  function normalizePlatform(raw) {
    const name=(raw||'').trim();
    return new Map([['douyin','抖音'],['xiaohongshu','小红书'],['xhs','小红书'],['rednote','小红书'],
      ['tiktok','TikTok'],['ig','Instagram'],['instagram','Instagram']]).get(name.toLowerCase()) || name;
  }
  function loadData(records, isDemo=false, fallback=''){
    rows=records.map((r,i)=>{
      const local=Triage.classify(r.text);
      const row={...r,...local,platform:normalizePlatform(r.platform||fallback),index:i,status:r.status||'new',method:'本地规则'};
      if(r.category && local.category!==r.category) {
        row.category=r.category; row.method='导入分类';
        row.reason='保留了导入的分类，分数由本地规则重算。';
      }
      return row;
    });
    selected.clear();
    keywords=[];
    current=null;
    dirty=false;
    demo=isDemo;
    const channels=[...new Set(rows.map(r=>r.platform))];
    options('platform',[['','全部平台'],...channels.map((p,i)=>[String(i+1),p||'未标注'])]);
    $('platform').channels=channels;
    resetFilters();
    refresh();
  }
  function metrics(){
    $('metrics').replaceChildren();
    for(const [key,label] of [['','全部评论'],['buy','购买意向'],['price','价格咨询'],['after','售后问题']]){
      const b=element('button','metric');
      const i=element('i',key||'all');
      i.append(icon(key||'all',19));
      b.append(i,element('span','',label),element('b','',key?rows.filter(r=>r.category===key).length:rows.length));
      b.setAttribute('aria-pressed',String(kind===key));
      b.onclick=()=>{const toggle=kind===key; resetFilters();kind=toggle?'':key;refresh();};
      $('metrics').append(b);
    }
  }
  function refresh(prefer=null){
    const q=$('search').value.trim().toLowerCase(), p=$('platform'), state=$('filter').value;
    visible=rows.filter(r=>(!kind||r.category===kind)&&(!p.value||r.platform===p.channels[Number(p.value)-1])
      &&(!state||(state==='open'?['new','working'].includes(r.status):r.status===state))
      &&(!q||[r.text,r.author,r.note].some(s=>s.toLowerCase().includes(q))));
    if($('sort').value==='score')visible.sort((a,b)=>b.score-a.score);
    if(prefer&&visible.includes(prefer)) page=Math.floor(visible.indexOf(prefer)/pageSize);
    page=Math.max(0,Math.min(page,Math.ceil(visible.length/pageSize)-1));
    const slice=currentPage();
    current=slice.includes(prefer)?prefer:slice[0]||null;
    $('summary').textContent=demo?'试用 12 条模拟评论，导入后会替换示例。':
      rows.length?'已导入 '+rows.length+' 条评论，'+rows.filter(r=>['new','working'].includes(r.status)).length+' 条待跟进。关闭页面前请导出保存。':'导入有权处理的评论，或载入示例体验。';
    $('source').textContent=demo?'示例数据':'本机数据';
    $('source').className='tag '+(demo?'demo':'buy');
    $('export').disabled=!rows.length;
    $('more').classList.toggle('subtle',!!(kind||keywords.length));
    $('more').replaceChildren(icon('sliders'),kind?categories[kind]:keywords.length?'业务词':'筛选');
    metrics(); renderRows(); detail();
  }
  function currentPage(){return visible.slice(page*pageSize,(page+1)*pageSize);}
  function updateSelection(){
    const slice=currentPage(), num=slice.filter(r=>selected.has(r)).length;
    $('checkPage').checked=!!num&&num===slice.length;
    $('checkPage').indeterminate=!!num&&num<slice.length;
    $('checkPage').disabled=!slice.length;
    $('count').textContent=selected.size?'已选 '+selected.size+' 条':'全选本页';
    $('ai').replaceChildren(icon('stars'),'AI 复核');
  }
  function renderRows(){
    $('rows').replaceChildren();
    const slice=currentPage();
    if(!slice.length){
      const box=element('div','empty',rows.length?'当前条件下没有评论':'还没有导入评论');
      const b=element('button','',rows.length?'清除筛选':'导入评论');
      b.onclick=()=>{if(rows.length){resetFilters(); refresh();}else $('import').click();};
      box.append(b);
      $('rows').append(box);
    }
    for(const r of slice){
      const item=element('div','entry'+(current===r?' active':''));
      const checkbox=element('input');
      checkbox.type='checkbox';
      checkbox.checked=selected.has(r);
      checkbox.setAttribute('aria-label','选择评论 '+(r.index+1));
      checkbox.onchange=()=>{if(checkbox.checked)selected.add(r);else selected.delete(r);updateSelection();};
      const b=element('button');
      b.setAttribute('aria-current',String(current===r));
      const msg=element('span','msg'),meta=element('span','meta'),platform=element('i','',r.platform||'未标注');
      const color=colors[platforms.indexOf(r.platform)];
      if(color)platform.style.setProperty('--dot',color);
      meta.append(platform,[r.author||'匿名',r.time].filter(Boolean).join(' · '));
      msg.append(element('span','snippet',r.text),meta);
      const score=element('span','points'+(r.score<50?' low':''),r.score);
      score.title='意向分，不代表成交概率';
      b.append(msg,element('span','tag '+r.category,categories[r.category]),element('span','rowstate',states[r.status]),score);
      b.onclick=()=>{
        current=r;
        $('rows').querySelectorAll('.entry').forEach(el=>{el.classList.toggle('active',el===item);el.querySelector('button').setAttribute('aria-current',String(el===item));});
        detail();
        if(matchMedia('(max-width:880px)').matches){$('detail').focus({preventScroll:true});$('detail').scrollIntoView();}
      };
      item.append(checkbox,b);
      $('rows').append(item);
    }
    updateSelection();
    $('showing').textContent='共 '+visible.length+' 条';
    $('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(visible.length/pageSize));
    $('prev').disabled=page===0;
    $('next').disabled=(page+1)*pageSize>=visible.length;
  }
  function safeURL(url){
    try{
      const u=new URL(url);
      if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port &&
        ['douyin.com','xiaohongshu.com','xhslink.com','tiktok.com','instagram.com'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))return u.href;
    }catch{}
    return '';
  }
  function replyFor(r){
    if(['buy','price','question'].includes(r.category)){
      if(r.language==='zh' && /报名|课程|晚班|零基础|试听/.test(r.text)){
        if(r.category==='price')return '你好，学费和班型、课时有关。你想了解小班还是一对一？我一起核对费用和付款方式。';
        if(/晚班/.test(r.text))return '你好！想报晚班的话，方便说一下你现在的语言基础和晚上方便的时段吗？我帮你核对班次、名额和报名步骤。';
        if(/试听/.test(r.text))return '你好！你方便试听的日期和时间是？我先核对一下课程安排。';
      }
      if(r.language==='zh' && /教材/.test(r.text))return '你好！你想要哪个级别的教材？我可以帮你核对版本、价格和购买入口。';
      if(r.language==='id' && /kelas|daftar/i.test(r.text))return 'Halo, Kak! Boleh tahu level dan jadwal yang cocok? Saya bantu cek pilihan kelas, kuota, dan cara daftarnya.';
      if(r.language==='id' && /ongkir/i.test(r.text))return 'Halo, Kak! Tujuan pengirimannya ke kota mana? Cukup nama kotanya saja, ya. Saya bantu cek total harga dan ongkir.';
      if(r.language==='en' && /course|class|trial/i.test(r.text))return 'Thanks for reaching out! Which level and days work best for you? I can check the available classes and fees.';
    }
    return drafts[r.language]?.[r.category];
  }
  function detail(){
    const r=current;
    $('card').hidden=!r;
    $('blank').hidden=!!r;
    $('language').textContent=r?languages[r.language]:'';
    if(!r){
      for(const id of ['author','quote','reason','reply'])$(id).textContent='';
      $('note').value='';
      $('origin').removeAttribute('href');
      return;
    }
    $('author').textContent=[r.author||'匿名',r.platform,r.time].filter(Boolean).join(' · ');
    $('quote').textContent=r.text;
    const link=safeURL(r.url);
    $('origin').hidden=!link;
    if(link)$('origin').href=link; else $('origin').removeAttribute('href');
    $('badge').className='tag '+r.category;
    $('badge').textContent=categories[r.category];
    $('score').textContent='意向分 '+r.score;
    $('method').textContent=r.method;
    $('reason').textContent=r.reason;
    $('category').value=r.category;
    $('status').value=r.status;
    $('note').value=r.note;
    const draft=replyFor(r);
    $('reply').textContent=draft||(r.category==='spam'?'建议先核实是否为广告，暂缓回复。':'请先确认评论语言，再手动撰写回复。');
    $('copy').hidden=!draft;
    $('finish').disabled=['done','ignored'].includes(r.status);
    $('finish').replaceChildren(icon('check'),$('finish').disabled?states[r.status]:'完成并查看下一条');
  }
  function confirmReplace(){
    return !dirty||confirm('当前修改还没有完整导出。继续将丢失未保存的进度，是否继续？');
  }
  $('search').oninput=$('platform').onchange=$('filter').onchange=$('sort').onchange=()=>{page=0;refresh();};
  $('prev').onclick=()=>{page--;refresh();};
  $('next').onclick=()=>{page++;refresh();};
  $('checkPage').onchange=()=>{
    for(const r of currentPage())if($('checkPage').checked)selected.add(r);else selected.delete(r);
    renderRows();
  };
  $('back').onclick=()=>document.querySelector('.entry.active button')?.focus();
  $('status').onchange=()=>{current.status=$('status').value;dirty=true;refresh(current);};
  $('note').oninput=()=>{current.note=$('note').value;dirty=true;};
  $('category').onchange=()=>{
    current.category=$('category').value;
    current.method='人工修正';
    current.reason='你已手动修改分类，意向分保留上一次分析结果。';
    dirty=true;
    refresh(current);
  };
  $('finish').onclick=()=>{
    current.status='done';
    dirty=true;
    const i=visible.indexOf(current);
    const next=visible.slice(i+1).concat(visible.slice(0,i)).find(r=>['new','working'].includes(r.status));
    refresh(next||current);
    toast(next?'已完成，已切换到下一条':'当前列表没有其他待跟进评论');
  };
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText($('reply').textContent);
      toast('已复制，请核对后再发送');
    }catch{
      const range=document.createRange();
      range.selectNodeContents($('reply'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      toast('已选中草稿，请手动复制');
    }
  };
  $('more').onclick=()=>{
    $('kind').value=kind;
    $('keywords').value=keywords.join('，');
    $('filterDialog').showModal();
  };
  function applyKeywords(terms){
    keywords=terms;
    for(const r of rows){
      if(r.method==='本地规则')Object.assign(r,Triage.classify(r.text,keywords));
    }
    page=0;
    refresh();
    $('filterDialog').close();
  }
  $('apply').onclick=()=>{
    kind=$('kind').value;
    applyKeywords($('keywords').value.split(/[,，、;；]/).map(s=>s.trim()).filter(Boolean).slice(0,20));
  };
  $('reset').onclick=()=>{resetFilters();applyKeywords([]);};
  $('sample').onclick=()=>{if(confirmReplace())loadData(samples,true);};
  $('clear').onclick=()=>{
    if(rows.length&&!confirm('清空当前评论和备注？没有导出的进度将无法恢复。'))return;
    loadData([]);
  };
  $('help').onclick=()=>$('helpDialog').showModal();
  document.querySelectorAll('.close').forEach(b=>b.onclick=()=>{if(!sending)b.closest('dialog').close();});
  document.querySelectorAll('.guideBtn').forEach(b=>b.onclick=()=>{
    if(sending)return;
    $('aiDialog').close();$('helpDialog').showModal();
  });
  document.querySelectorAll('#guides a').forEach(a=>{a.target='_blank';a.rel='noreferrer';});
  const fileHint=$('filename').textContent;
  const maxSize=5*1024*1024;
  $('import').onclick=()=>{
    $('defaultPlatform').value='';
    $('importError').textContent='';
    $('importDialog').showModal();
    $('raw').focus();
  };
  $('importDialog').onclose=()=>{
    $('raw').value='';
    $('file').value='';
    $('filename').textContent=fileHint;
  };
  $('openFile').onclick=()=>$('file').click();
  $('file').onchange=async()=>{
    const file=$('file').files[0];
    if(!file)return;
    $('raw').value='';
    $('importError').textContent='';
    $('filename').textContent=fileHint;
    if(file.size>maxSize){$('importError').textContent='一次最多导入 5 MB，请拆分文件。';return;}
    $('run').disabled=true;
    try{
      const data=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if($('file').files[0]!==file||!$('importDialog').open)return;
      if(data.includes('\0'))throw Error();
      $('raw').value=data;
      $('filename').textContent=file.name;
    }catch{$('importError').textContent='读取失败，请另存为 UTF-8 格式的文本文件。';}
    finally{$('run').disabled=false;}
  };
  $('raw').oninput=()=>{$('filename').textContent=fileHint;$('file').value='';$('importError').textContent='';};
  $('run').onclick=()=>{
    try{
      const text=$('raw').value;
      if(new Blob([text]).size>maxSize)throw Error('内容超过 5 MB，请分批导入。');
      const records=Triage.parse(text);
      if(!records.length)throw Error('没有可读评论。请粘贴正文，或检查表格是否有 text 列。');
      if(records.length>10000)throw Error('一次最多导入 10,000 条评论，请拆分后重试。');
      if(records.some(r=>r.text.length>10000))throw Error('单条评论过长，请检查表格格式或将长文本拆分。');
      if(!confirmReplace())return;
      loadData(records,false,$('defaultPlatform').value);
      $('importDialog').close();
      toast('已在本机筛选 '+records.length+' 条评论');
    }catch(e){$('importError').textContent=e.message;}
  };
  function download(data,name){
    const a=element('a');
    const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));
    a.href=url;
    a.download=name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  $('template').onclick=()=>download(Triage.toCSV(samples),'demo.csv');
  $('export').onclick=()=>{
    const choices=[['allCsv','全部评论',rows],['filteredCsv','当前筛选',visible],['checkedCsv','仅已勾选',[...selected]]];
    for(const [id,label,items] of choices){
      $(id).textContent=label+' · '+items.length+' 条';
      $(id).disabled=!items.length;
      $(id).onclick=()=>{
        download(Triage.toCSV(items),'ReplyTriage-'+label+'-'+new Date().toISOString().slice(0,10)+'.csv');
        if(items.length===rows.length)dirty=false;
        $('exportDialog').close();
        toast('已请求下载，请检查文件是否保存成功');
      };
    }
    $('exportDialog').showModal();
  };
  function clearKey(){
    $('key').value='';
    $('consent').checked=false;
    $('send').disabled=true;
  }
  function canSend(){
    return localServer&&!sending&&$('consent').checked&&$('key').value.trim().length>=8&&
      !!selected.size&&selected.size<=10&&[...selected].every(r=>Array.from(r.text).length<=800);
  }
  $('consent').onchange=$('key').oninput=()=>{$('send').disabled=!canSend();};
  $('aiDialog').oncancel=e=>{if(sending)e.preventDefault();};
  $('aiDialog').onclose=()=>{clearKey();$('preview').replaceChildren();};
  $('ai').onclick=()=>{
    clearKey();
    $('offline').hidden=localServer;
    $('online').hidden=!localServer;
    $('reviewError').textContent='';
    const validCount=selected.size>0&&selected.size<=10;
    const withinSize=validCount&&[...selected].every(r=>Array.from(r.text).length<=800);
    $('reviewHint').textContent=!validCount?'请先在列表左侧勾选 1–10 条评论。选中的评论会跨页保留。':
      !withinSize?'单条正文不能超过 800 字符。请取消勾选长评论，或先删减后再导入。':
      '仅复核以下 '+selected.size+' 条评论（含其他页已勾选项）。请逐条核对后再发送。';
    $('sendArea').hidden=!withinSize;
    $('preview').replaceChildren(...(withinSize?[...selected].map(r=>element('li','',r.text)):[]));
    $('aiDialog').showModal();
  };
  $('send').onclick=async()=>{
    if(!canSend())return;
    const batch=[...selected];
    const body=JSON.stringify({key:$('key').value.trim(),texts:batch.map(r=>r.text)});
    clearKey();
    sending=true;
    $('send').textContent='复核中，请稍候…';
    $('key').disabled=$('consent').disabled=true;
    $('aiDialog').querySelectorAll('button').forEach(b=>b.disabled=true);
    $('reviewError').textContent='';
    try{
      const response=await fetch('/api/review',{method:'POST',mode:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
        headers:{'Content-Type':'application/json','X-Reply-Triage':'1'},body,signal:AbortSignal.timeout(60000)});
      const data=await response.json();
      if(!response.ok){
        $('reviewError').textContent=data.error||'复核失败，请检查本地服务。';
        return;
      }
      const results=data.results;
      if(!Array.isArray(results)||results.length!==batch.length||results.some(r=>!Object.hasOwn(categories,r.category)
        ||!Number.isInteger(r.score)||r.score<0||r.score>100||typeof r.reason!=='string'))throw Error();
      results.forEach(({category,score,reason},i)=>Object.assign(batch[i],{category,score,reason,method:'AI 复核'}));
      dirty=true;
      selected.clear();
      refresh(current);
      $('aiDialog').close();
      toast('已复核 '+batch.length+' 条，请人工检查后导出');
    }catch{
      $('reviewError').textContent='没有收到可用的复核结果。原记录已保留，请核对服务商用量后再决定是否重试。';
    }finally{
      sending=false;
      $('aiDialog').querySelectorAll('button').forEach(b=>b.disabled=false);
      $('key').disabled=$('consent').disabled=false;
      clearKey();
      $('send').textContent='确认发送';
    }
  };
  window.addEventListener('pagehide',clearKey);
  window.addEventListener('beforeunload',e=>{if(dirty||sending){e.preventDefault();e.returnValue=true;}});
  if(localServer)$('mode').textContent='本机服务已启用';
  loadData(samples,true);
})();
