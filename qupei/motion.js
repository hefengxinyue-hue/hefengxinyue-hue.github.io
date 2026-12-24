/* 趣配原型 · 动效与小交互（纯前端演示，不保存任何数据） */
(function(){
var page=document.body.dataset.page, screen=document.querySelector('.qp-screen');
if(!screen) return;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||screen).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||screen).querySelectorAll(s))}
function byText(sel,t){return $$(sel).filter(function(e){return e.textContent.indexOf(t)>-1}).pop()}
/* 同一时间只有一个搜索：搜索进行中时，「趣配」只显示结果页 */
function searching(v){try{if(v===undefined)return sessionStorage.getItem('qp_search')==='1';v?sessionStorage.setItem('qp_search','1'):sessionStorage.removeItem('qp_search')}catch(e){return false}}
if(page==='Main'&&searching()){location.replace('Results.html');return}
if(page==='Results'){searching(true);var cancel=$('a[href="Main.html"]:not(nav a)');if(cancel)cancel.addEventListener('click',function(){searching(false)})}
if(page==='Stealth')searching(false);
$$('nav a[href="Main.html"]').forEach(function(a){if(searching())a.setAttribute('href','Results.html')});
function go(href,ms){setTimeout(function(){location.href=href},reduce?0:ms)}
function stagger(els,step,dur){if(reduce)return;els.forEach(function(el,i){el.style.animation='qp-pop '+(dur||.5)+'s cubic-bezier(.2,.9,.3,1.2) '+(i*step)+'ms backwards'})}
var COLORS=['#FFD83D','#FF5FA2','#6A35FF','#BFE3FF','#B8F0D0'];
function burst(el){
  if(reduce||!el.animate)return; var r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(var i=0;i<14;i++){(function(i){var s=document.createElement('span'),a=Math.PI*2*i/14,d=50+Math.random()*50;
    s.style.cssText='position:fixed;left:'+cx+'px;top:'+cy+'px;width:10px;height:10px;border:2px solid #1B1235;border-radius:'+(i%2?'50%':'3px')+';background:'+COLORS[i%5]+';pointer-events:none;z-index:99';
    document.body.appendChild(s);
    s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+Math.sin(a)*d+'px)) rotate(200deg) scale(.3)',opacity:0}],{duration:650,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=function(){s.remove()}})(i)}
}
function typeInto(set,text,speed,done){if(reduce){set(text);done&&done();return} var i=0;(function step(){set(text.slice(0,++i)); if(i<text.length)setTimeout(step,speed||28); else done&&done()})()}

/* 通用：轻提示和确认弹窗（小程序里用微信自带的样式） */
function toast(text){var old=$('.qp-toast');if(old)old.remove();var t=document.createElement('div');t.className='qp-toast';t.setAttribute('role','status');t.textContent=text;screen.appendChild(t);setTimeout(function(){t.remove()},2000)}
function modal(o,done){
  var back=document.activeElement,m=document.createElement('div');m.className='qp-modal';
  m.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="qp-modal-title"><div id="qp-modal-title"></div><p></p><input type="text"><div><button type="button"></button><button type="button"></button></div></div>';
  var box=m.firstChild,inp=box.querySelector('input'),bs=box.querySelectorAll('button');
  box.firstChild.textContent=o.title;
  if(o.text)box.querySelector('p').textContent=o.text;else box.querySelector('p').remove();
  if(o.placeholder){inp.placeholder=o.placeholder;inp.setAttribute('aria-label',o.placeholder)}else inp.remove();
  bs[0].textContent=o.cancel||'取消';bs[1].textContent=o.ok;if(o.danger)bs[1].style.color='#C2255C';
  function close(ok){m.remove();if(back&&back.focus)back.focus();done(ok,inp.value.trim())}
  bs[0].addEventListener('click',function(){close(false)});bs[1].addEventListener('click',function(){close(true)});
  m.addEventListener('keydown',function(e){if(e.key==='Escape')close(false)});
  screen.appendChild(m);(o.placeholder?inp:bs[1]).focus();
}

/* 通用：内容逐个弹入 */
var cols=$$(':scope > div').filter(function(d){var s=d.getAttribute('style')||'';return s.indexOf('flex-direction: column')>-1&&s.indexOf('position: absolute')<0});
var chat=(page==='Chat'||page==='ChatLocked'||page==='ChatIncoming'||page==='ChatDeclined');
cols.forEach(function(c){stagger(Array.prototype.slice.call(c.children),chat?420:70)});

/* 注册 1：选「05 后」先确认已满 18 岁，确认过就不再问 */
if(page==='Onboard1'){var adult=false;
  screen.addEventListener('click',function(e){var b=e.target.closest('button[aria-pressed]');if(!b||adult||b.textContent!=='05后')return;e.stopPropagation();
    modal({title:'确认年龄',text:'趣配仅限 18 岁以上使用。请确认：我已满 18 岁。',ok:'确认',cancel:'还没有'},function(ok){if(ok){adult=true;b.click()}})},true);
  /* 注销之后再打开小程序 */
  if(location.hash==='#closed'){var ob=cols[0];ob.innerHTML='<div style="background: #FFFFFF; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 6px"><h1 style="margin: 0; font-size: 16px; font-weight: 900">账号已经注销</h1><p style="margin: 0; font-size: 13px; line-height: 1.55; color: #5E5678">这个微信注销过账号，资料已经全部删除。30 天之后可以重新注册。</p></div>';ob.nextElementSibling.remove();return}
}

/* 通用：单选 / 多选胶囊（事件委托，换一批后的新标签也生效） */
function paint(b,on){b.setAttribute('aria-pressed',on);b.style.border=on?'0':'1px solid #CFC5EA';b.style.background=on?'#1B1235':'#FFFFFF';b.style.color=on?'#FFFFFF':'#1B1235';b.style.fontWeight=on?'700':'400';if(on&&!reduce)b.style.animation='qp-bump .3s'}
function countSel(){var n=$$('button[aria-pressed="true"]').length,cta=byText('a','开始趣配');if(cta)cta.textContent=n?'选好了 '+n+' 个，开始趣配':'先不选，开始趣配'}
screen.addEventListener('click',function(e){var b=e.target.closest('button[aria-pressed]');if(!b)return;b.style.animation='';
  if(page==='Onboard2'){paint(b,b.getAttribute('aria-pressed')!=='true');countSel()}
  else{Array.prototype.forEach.call(b.parentElement.children,function(x){paint(x,x===b)})}});
function shuffled(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function kids(el){return Array.prototype.slice.call(el.children)}

/* 通用：开关 */
$$('[role=switch]').forEach(function(sw){var track=sw.firstElementChild,knob=track.firstElementChild;
  function set(on){sw.setAttribute('aria-checked',on);track.style.background=on?'#6A35FF':'#8E86A8';knob.style.right='auto';knob.style.left=on?'23px':'3px'}
  set(sw.getAttribute('aria-checked')==='true');
  setTimeout(function(){knob.style.transition='left .28s cubic-bezier(.3,1.6,.5,1)';track.style.transition='background .2s'},0);
  sw.addEventListener('click',function(){var on=sw.getAttribute('aria-checked')!=='true';set(on);
    if(on&&sw.getAttribute('aria-label')==='隐身模式'){var r=sw.getBoundingClientRect(),p=screen.getBoundingClientRect(),w=document.createElement('div');w.className='qp-wipe';
      var at=(r.left-p.left+r.width/2)+'px '+(r.top-p.top+r.height/2)+'px';w.style.clipPath='circle(0px at '+at+')';screen.appendChild(w);
      requestAnimationFrame(function(){requestAnimationFrame(function(){w.style.clipPath='circle(1100px at '+at+')'})});go('Stealth.html',750)}
  })});

/* 倒计时 */
var cd=byText('span,div','剩 23:41');
if(cd&&!cd.children.length){var pre=cd.textContent.split('剩')[0],left=23*3600+41*60;setInterval(function(){left--;var h=Math.floor(left/3600),m=Math.floor(left%3600/60),s=left%60;cd.textContent=pre+'剩 '+h+':'+(m<10?'0':'')+m+':'+(s<10?'0':'')+s},1000)}

if(page==='Main'){
  var ta=$('#need'),chips=$('#qp-chips');
  var POOL=['吃美食','看电影','跑步','滑板','羽毛球','桌游','玩游戏','玩魔方','乐器','AI编程','创业','旅行','逛街','学语言','摄影','Citywalk','露营','爬山','骑行','剧本杀','看展','健身','探店','飞盘'];
  var CC=['#FFFFFF','#FFD83D','#FFC2D6','#BFE3FF','#B8F0D0','#EBE3FF'],RR=[-2,1.5,-1,2,0,-1.5,1];
  var shown=kids(chips).map(function(b){return b.textContent});
  $('#qp-shuffle').addEventListener('click',function(){
    shown=shuffled(POOL.filter(function(t){return shown.indexOf(t)<0})).slice(0,6);chips.innerHTML='';
    shown.forEach(function(t,i){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='height: 44px; padding: 0 16px; border: 2px solid #1B1235; border-radius: 22px; background: '+CC[(i*5)%6]+'; font-size: 14px; font-weight: 500; color: #1B1235; transform: rotate('+RR[i%7]+'deg)';chips.appendChild(b)});
    stagger(kids(chips),40,.3)});
  chips.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    var text='想找也喜欢「'+b.textContent+'」的搭子，同城优先，新手老手都可以';
    function fill(){typeInto(function(v){ta.value=v},text,22)}
    if(reduce||!b.animate){fill();return}
    var r=b.getBoundingClientRect(),t=ta.getBoundingClientRect(),c=b.cloneNode(true);
    c.style.position='fixed';c.style.left=r.left+'px';c.style.top=r.top+'px';c.style.margin='0';c.style.zIndex=50;c.style.pointerEvents='none';c.style.animation='none';document.body.appendChild(c);
    c.animate([{transform:'translate(0,0) rotate(0) scale(1)',opacity:1},{transform:'translate('+(t.left+40-r.left)+'px,'+(t.top+10-r.top)+'px) rotate(-18deg) scale(.5)',opacity:.2}],{duration:480,easing:'cubic-bezier(.5,-.3,.3,1)'}).onfinish=function(){c.remove();fill()};
  });
  /* 近期版本没有确认页：AI 处理完直接进入搜索 */
  var ai=$('a[href="Results.html"]:not(nav a)');
  ai.addEventListener('click',function(e){if(reduce)return;e.preventDefault();
    var o=document.createElement('div');o.className='qp-ai';o.innerHTML='<svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg><div role="status"></div>';
    screen.appendChild(o);var msgs=['正在读懂你的话…','提取话题和条件…','开始帮你找同频的人…'],k=0,st=o.lastChild;st.textContent=msgs[0];
    setInterval(function(){k++;if(msgs[k])st.textContent=msgs[k]},650);go('Results.html',2000)});
}

if(page==='Confirm'){
  var p=byText('p','TA 想找一起练滑板');
  if(p&&!reduce){var full=p.textContent;p.style.minHeight=p.offsetHeight+'px';p.textContent='';setTimeout(function(){typeInto(function(v){p.textContent=v},full,45)},900)}
  var start=$('a[href="Results.html"]');start.addEventListener('click',function(e){if(reduce)return;e.preventDefault();burst(start);go('Results.html',520)});
}

if(page==='Onboard2'){
  var pool=$('#qp-pool');
  var TAGS=['滑板','美食','摄影','羽毛球','电影','吉他','跑步','旅行','学语言','Citywalk','二次元','魔方','桌游','创业','做饭','露营','玩游戏','AI编程','飞盘','播客','手冲咖啡','爬山','骑行','游泳','瑜伽','剧本杀','看展','追剧','烘焙','钓鱼','滑雪','篮球','健身','读书','画画','唱歌','英语口语','养猫','探店','街舞'];
  function mk(t,on){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='height: 44px; padding: 0 16px; border-radius: 22px; font-size: 14px';paint(b,on);b.style.animation='';return b}
  /* 换一批：已选的保留，没选的换成新的 */
  $('#qp-shuffle').addEventListener('click',function(){
    var keep=$$('button[aria-pressed="true"]',pool).map(function(b){return b.textContent}),old=kids(pool).map(function(b){return b.textContent});
    var rest=shuffled(TAGS.filter(function(t){return old.indexOf(t)<0})).slice(0,Math.max(4,16-keep.length));
    pool.innerHTML='';keep.forEach(function(t){pool.appendChild(mk(t,true))});rest.forEach(function(t){pool.appendChild(mk(t,false))});
    stagger(kids(pool).slice(keep.length),30,.3)});
  var own=$('#own');byText('button','添加').addEventListener('click',function(){var v=own.value.trim();if(!v)return;own.value='';pool.insertBefore(mk(v,true),pool.firstChild);countSel()});
  var fin=byText('a','开始趣配');fin.addEventListener('click',function(e){if(reduce)return;e.preventDefault();burst(fin);go('Main.html',520)});
}

if(page==='ProfileEdit'){
  /* 头像要先审核。没通过时这里写「上次的头像没有通过审核，换一张试试」 */
  var av=$('#qp-avatar'),avNote=$('#qp-avatar-note');
  byText('button','更换照片').addEventListener('click',function(){av.style.background='#BFE3FF';av.style.border='0';av.textContent='新';avNote.textContent='保存后要先审核，通过后别人才能看到'});
  byText('button','用默认头像').addEventListener('click',function(){av.style.background='#EBE3FF';av.style.border='2px solid #1B1235';avNote.textContent='';
    av.innerHTML='<svg width="48" height="31" viewBox="0 0 34 22"><circle cx="11" cy="11" r="9.5" fill="#6A35FF" stroke="#1B1235" stroke-width="2"/><circle cx="23" cy="11" r="9.5" fill="#FFD83D" stroke="#1B1235" stroke-width="2"/><path d="M17 3.63A9.5 9.5 0 0 1 17 18.37A9.5 9.5 0 0 1 17 3.63Z" fill="#FF5FA2" stroke="#1B1235" stroke-width="2"/></svg>'});
  var sv=byText('a','保存');sv.addEventListener('click',function(e){if(reduce)return;e.preventDefault();burst(sv);go('Me.html',450)})}

if(page==='Onboard1'||page==='ProfileEdit'){
  var NAMES=['晒太阳的滑板','半糖去冰','周末不加班','路过的风','芝士就是力量','慢半拍选手','夜跑一号','草莓味汽水'],nick=$('#nick');
  byText('button','随机').addEventListener('click',function(){var n=0,t=setInterval(function(){nick.value=NAMES[Math.floor(Math.random()*NAMES.length)];if(++n>(reduce?0:10))clearInterval(t)},70)});
}

if(page==='Results'){
  var svg=$('svg[width="124"]');
  if(svg){var w=document.createElementNS('http://www.w3.org/2000/svg','path');w.setAttribute('d','M62 62L62 4A58 58 0 0 1 112 33Z');w.setAttribute('fill','#6A35FF');w.setAttribute('opacity','.4');w.setAttribute('class','qp-sweep');svg.insertBefore(w,svg.firstChild)}
  var first=$('a[href="Profile.html"]'),h1=$('h1');
  if(!reduce){h1.textContent='3 位同频';first.style.display='none';
    setTimeout(function(){first.style.display='flex';first.style.animation='qp-drop .7s cubic-bezier(.2,.9,.3,1.3)';h1.textContent='4 位同频';h1.style.animation='qp-bump .5s';burst(first)},1900)}
}

if(page==='Profile'){
  var f=$('a[href="Follows.html"]'),on=false;
  f.addEventListener('click',function(e){e.preventDefault();on=!on;f.textContent=on?'✓ 已关注':'＋ 关注';f.style.background=on?'#FFFFFF':'#FFD83D';if(on)burst(f)});
}

if(page==='ChatLocked'){
  /* 对方回复之前最多发 3 条 */
  var inp=$('input[aria-label="消息输入框"]'),btn=byText('button','发送'),lim=$('#qp-limit'),sent=1;
  function send3(){var v=inp.value.trim();if(!v||sent>=3)return;inp.value='';
    var d=document.createElement('div');d.style.cssText='align-self: flex-end; max-width: 270px; background: #6A35FF; color: #FFFFFF; border-radius: 18px 18px 4px 18px; padding: 10px 14px; font-size: 15px; line-height: 1.5';d.textContent=v;
    if(!reduce)d.style.animation='qp-pop .35s cubic-bezier(.2,.9,.3,1.2)';lim.parentElement.insertBefore(d,lim);sent++;
    if(sent<3){lim.textContent='对方回复之前，你最多可以发 3 条消息，已发 '+sent+' 条。对方回复后，就可以无限互相发了。';inp.placeholder='还可以发 '+(3-sent)+' 条'}
    else{lim.textContent='3 条已经发完。等对方回复后，就可以无限互相发了。';inp.placeholder='等对方回复后，就可以继续聊了';inp.disabled=true;btn.disabled=true;inp.style.background='#E3DBF5';btn.style.background='#E3DBF5';btn.style.color='#5E5678'}}
  btn.addEventListener('click',send3);inp.addEventListener('keydown',function(e){if(e.key==='Enter')send3()});
}

if(page==='ChatIncoming'){
  /* 收到招呼：回复任意一句即解锁；或一键婉拒 */
  var inp2=$('input[aria-label="消息输入框"]'),btn2=byText('button','发送'),card=$('#qp-decide'),list=card.parentElement;
  function bubble(text,mine){var d=document.createElement('div');d.style.cssText=(mine?'align-self: flex-end; background: #6A35FF; color: #FFFFFF; border-radius: 18px 18px 4px 18px':'align-self: center; background: #E3DBF5; color: #5E5678; border-radius: 12px; font-size: 12px; text-align: center')+'; max-width: 270px; padding: '+(mine?'10px 14px; font-size: 15px':'6px 12px')+'; line-height: 1.5';d.textContent=text;if(!reduce)d.style.animation='qp-pop .35s cubic-bezier(.2,.9,.3,1.2)';list.appendChild(d)}
  function reply(){var v=inp2.value.trim();if(!v)return;inp2.value='';if(card.parentElement){card.remove();bubble(v,true);bubble('已回复，现在可以自由聊天了',false);inp2.placeholder='说点什么'}else bubble(v,true)}
  btn2.addEventListener('click',reply);inp2.addEventListener('keydown',function(e){if(e.key==='Enter')reply()});
  $('#qp-decline').addEventListener('click',function(){card.remove();bubble('谢谢，暂时不太合适',true);bubble('你已婉拒，对方不能再给你发消息。这次算作已回复。',false);
    inp2.disabled=true;btn2.disabled=true;inp2.placeholder='这次聊天已结束';inp2.style.background='#E3DBF5';btn2.style.background='#E3DBF5';btn2.style.color='#5E5678'});
}

if(page==='Chat'){
  var input=$('input[aria-label="消息输入框"]'),send=byText('button','发送'),bar=input.parentElement.parentElement,box=cols[0];
  box.style.position='absolute';box.style.left=0;box.style.right=0;box.style.top=box.offsetTop+'px';box.style.bottom=bar.offsetHeight+'px';box.style.overflowY='auto';box.style.boxSizing='border-box';
  var ME='align-self: flex-end; max-width: 270px; background: #6A35FF; color: #FFFFFF; border-radius: 18px 18px 4px 18px; padding: 10px 14px; font-size: 15px; line-height: 1.5; flex: none',
      TA='align-self: flex-start; max-width: 270px; background: #FFFFFF; color: #1B1235; border-radius: 18px 18px 18px 4px; padding: 10px 14px; font-size: 15px; line-height: 1.5; flex: none';
  var REPLY=['哈哈好呀','周六下午我有空，你呢？','那就公园见，我带两块板','可以可以，到时候教我刹车'],ri=0;
  function add(text,css){var d=document.createElement('div');d.style.cssText=css;if(text)d.textContent=text;if(!reduce)d.style.animation='qp-pop .35s cubic-bezier(.2,.9,.3,1.2)';box.appendChild(d);box.scrollTop=box.scrollHeight;return d}
  function submit(){var v=input.value.trim();if(!v)return;input.value='';add(v,ME);
    setTimeout(function(){var t=add('',TA);t.innerHTML='<span class="qp-dots" role="status" aria-label="对方正在输入"><i></i><i></i><i></i></span>';
      setTimeout(function(){t.textContent=REPLY[ri++%REPLY.length];box.scrollTop=box.scrollHeight},1300)},500)}
  send.addEventListener('click',submit);input.addEventListener('keydown',function(e){if(e.key==='Enter')submit()});
}

if(page==='Me'){
  $$('a[href="Follows.html"] span span').forEach(function(s){var n=+s.textContent;if(reduce||!n)return;var i=0;s.textContent='0';var t=setInterval(function(){s.textContent=++i;if(i>=n)clearInterval(t)},160)});
}

if(page==='Follows'){document.addEventListener('click',function(e){if(e.target.closest('[data-i]'))setTimeout(function(){stagger($$('#qp-people > div'),60,.35)},0)});stagger($$('#qp-people > div'),60,.35)}

if(page==='Swap'){var cp=byText('button','复制');cp.addEventListener('click',function(){try{navigator.clipboard.writeText('luna_film_07')}catch(e){}cp.textContent='已复制 ✓';burst(cp);setTimeout(function(){cp.textContent='复制'},1600)})}

if(page==='TagEdit'){$$('[data-remove]').forEach(function(b){b.addEventListener('click',function(){b.parentElement.remove()})});
  var tb=$('#tb'),cnt=byText('div','/ 100');tb.addEventListener('input',function(){cnt.textContent=tb.value.length+' / 100'})}

if(page==='Blocklist'){$$('button').forEach(function(b){b.addEventListener('click',function(){var row=b.parentElement;if(reduce||!row.animate){row.remove();return}
  row.style.overflow='hidden';row.animate([{height:row.offsetHeight+'px',opacity:1},{height:'0px',opacity:0,paddingTop:0,paddingBottom:0}],{duration:350,easing:'ease-in'}).onfinish=function(){row.remove()}})})}

if(page==='Account'){
  var ex=$('#qp-export'),del=$('#qp-delete');
  ex.addEventListener('click',function(){ex.textContent='正在整理…';setTimeout(function(){ex.textContent='一键复制我的资料';toast('内容已复制')},reduce?0:700)});
  del.addEventListener('click',function(){modal({title:'确定要注销吗？',placeholder:'输入「注销」两个字确认',ok:'注销账号',danger:true},function(ok,word){
    if(!ok)return;if(word!=='注销'){toast('没有注销。要先输入「注销」两个字');return}
    del.textContent='正在注销…';searching(false);go('Onboard1.html#closed',900)})});
}

if(page==='Docs'){
  /* 使用介绍、协议、关于我们共用一页，用网址里 # 后面的名字切换 */
  var docs=$$('[data-doc]'),bar2=$('#qp-doc-title'),scroller=docs[0].parentElement;
  function showDoc(){var name=location.hash.slice(1),d=docs.filter(function(x){return x.dataset.doc===name})[0]||docs[0];
    docs.forEach(function(x){x.style.display=x===d?'flex':'none'});bar2.textContent=d.dataset.title;scroller.scrollTop=0;stagger(kids(d),70)}
  addEventListener('hashchange',showDoc);showDoc();
  $('a[aria-label="返回"]').addEventListener('click',function(e){if(history.length>1){e.preventDefault();history.back()}});
  byText('button','查看隐私保护指引').addEventListener('click',function(){toast('小程序里会打开微信的《用户隐私保护指引》')});
}

if(page==='Push'&&!reduce){var note=$('div[style*="border-radius: 12px"]');if(note)note.style.animation='qp-drop .7s cubic-bezier(.2,.9,.3,1.3) 1s backwards'}
})();
