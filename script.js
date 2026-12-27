const mapLabels={"HTTPS": "https", "Go 语言": "go", "前端基础": "web", "密码学": "crypto", "net/http": "http", "Fetch API": "fetch", "TLS": "tls", "数字证书": "cert", "HTTP 客户端": "client", "数字签名": "sign", "RAG": "notes", "量子信息": "quantum", "软件工程": "software", "数据挖掘": "mining", "数值计算": "numerical", "数字设计": "digital", "密码学原理与实践": "cryptography", "算法": "algorithms", "正交投影": "projection", "信息量": "bits", "随机性": "randomness"};
'use strict';
const $=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const menu=$('.menu'), small=$('#smallnav');
function nav(show){
 menu.setAttribute('aria-expanded',String(show));
 menu.setAttribute('aria-label',show?'关闭导航':'打开导航');
 small.hidden=!show;
}
menu.onclick=()=>nav(small.hidden);
document.addEventListener('click',e=>{if(!e.target.closest('header.frame'))nav(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!small.hidden){nav(false);menu.focus()}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea')){
  e.preventDefault();if($('input[type=search]'))$('input[type=search]').focus();else location.href=$('a.search').href
 }
})
if($('.lesson,.essay')){
 const line=document.createElement('div');line.className='progress';document.body.append(line)
 const progress=()=>line.style.width=100*window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight)+'%'
 progress();window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress)
}
for(const code of all('pre code')){
 if(code.childElementCount)continue
 const body=code.textContent,frag=document.createDocumentFragment()
 const expr=/(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:package|import|func|return|var|const|let|for|of|range|go|type|struct|if|else|interface|break|switch|case|default|defer|select|chan|make|int|float64|string|bool|true|false|nil|async|await|function|throw|class|new|document)\b)/g
 let end=0
 for(const hit of body.matchAll(expr)){
  frag.append(body.slice(end,hit.index))
  const token=document.createElement('span')
  token.className=hit[0].startsWith('//')?'cmt':(/^["']/.test(hit[0])?'str':'kwd')
  token.textContent=hit[0];frag.append(token);end=hit.index+hit[0].length
 }
 frag.append(body.slice(end));code.replaceChildren(frag)
}
for(const button of all('.copyit')){
 const markup=button.innerHTML
 button.onclick=async()=>{
 const pre=$('pre',button.closest('.codebox,.code-card'))
 let copied=false
 try{await navigator.clipboard.writeText(pre.innerText);copied=true}catch{}
 if(!copied){
 const t=document.createElement('textarea');t.value=pre.innerText;t.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(t);t.select()
 try{copied=document.execCommand('copy')}catch{} t.remove();button.focus({preventScroll:true})
 }
 if(!copied){const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r)}
 button.textContent=copied?'已复制':'请手动复制';setTimeout(()=>button.innerHTML=markup,2000)
 }
}
if($('.filters')){
 function filter(){const category=['#ai','#go','#network'].indexOf(location.hash)+1
 for(const b of all('[data-category]')){const checked=+b.dataset.category===category;b.classList.toggle('active',checked);b.setAttribute('aria-pressed',checked)}
 for(const item of all('[data-group]'))item.hidden=category!==0&&category!==+item.dataset.group
 }
 for(const b of all('[data-category]'))b.onclick=()=>{location.hash=['all','ai','go','network'][+b.dataset.category];filter()}
 filter();window.addEventListener('hashchange',filter)
}
if($('.chart')){
 const chart=$('.chart'), list=$('.mapindex'),detail=$('#details');
 for(const text of all('.chart text')){
 const key=mapLabels[text.textContent];if(!key)continue;
 const group=text.closest('g')||text;
 const node=group.localName==='g'?group:text;
 node.setAttribute('role','link');node.setAttribute('tabindex','0');node.setAttribute('aria-label',text.textContent+' 关联阅读');node.dataset.key=key
 const visit=()=>{if(location.hash!=='#'+node.dataset.key)history.pushState(null,'','#'+node.dataset.key);selectTopic(true)}
 node.addEventListener('click',visit);node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();visit()}}
 if(group===text&&text.previousElementSibling?.localName==='circle'){text.previousElementSibling.onclick=visit;text.previousElementSibling.style.cursor='pointer'}
 }
 const labels=all('.chart text[data-course]')
 const courseIds=new Set(labels.map(t=>t.dataset.id))
 for(const tab of all('.switch a'))tab.onclick=e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
  e.preventDefault()
  if(tab.hash!==location.hash)history.pushState(null,'',tab.hash)
  selectTopic()
 }
 function selectTopic(scroll=false){
 const id=location.hash.slice(1),isList=id==='list',focus=Object.values(mapLabels).includes(id)?id:'https'
 list.hidden=!isList;chart.hidden=detail.hidden=isList
 const courses=courseIds.has(focus)
 const active=isList?'listBtn':courses?'courseBtn':'graphBtn'
 for(const tab of all('.switch a')){
  tab.classList.toggle('current',tab.id===active)
  tab.setAttribute('aria-current',tab.id===active?'true':'false')
 }
 for(const t of labels){
  const caption=courses?t.dataset.course:t.dataset.network
  const node=t.closest('[data-key]')
  node.dataset.key=mapLabels[caption]
  t.textContent=caption==='密码学原理与实践'?'密码学':caption
  node.setAttribute('aria-label',caption+' 关联阅读')
 }
 for(const t of all('[data-info]'))t.hidden=t.dataset.info!==focus
 for(const n of all('[data-key]')){const yes=n.dataset.key===focus;n.classList.toggle('chosen',yes);n.setAttribute('aria-current',yes?'true':'false')}
 if(scroll&&!isList)detail.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 selectTopic(!!location.hash&&location.hash!=='#list');window.addEventListener('hashchange',()=>selectTopic(true))
}
if($('#searchForm')){
 const input=$('input[type=search]'),out=$('#results'),empty=$('#empty')
 const norm=s=>s.toLowerCase().replace(/\s+/g,'')
 function run(){
 const s=input.value.trim(),q=norm(s);out.replaceChildren()
 const data=q?window.notes.map(n=>({...n,rank:norm(n.name).includes(q)?3:norm(n.category+n.keywords).includes(q)?2:norm(n.plain).includes(q)?1:0})).filter(n=>n.rank).sort((a,b)=>b.rank-a.rank):['golang.html','cryptography-tls.html','frontend.html','map.html','rag.html'].map(f=>window.notes.find(n=>n.file===f))
 $('.found').textContent=q?'找到 '+data.length+' 条笔记':'推荐阅读'
 empty.hidden=!!data.length
 for(const item of data){
 const a=document.createElement('a');a.href=item.file
 for(const [tag,msg] of [['small',item.category],['strong',item.name],['span','↗']]){const el=document.createElement(tag);el.textContent=msg;a.append(el)}out.append(a)
 }
 }
 input.value=new URLSearchParams(location.search).get('q')||''
 input.addEventListener('input',run);$('#searchForm').onsubmit=e=>{e.preventDefault();run();if(input.value.trim()&&out.childElementCount===1)location.href=out.firstElementChild.href}
 run();input.focus({preventScroll:true})
}
for(const a of all('.chapter'))if(a.getAttribute('href')===localStorageSafe('last-'+location.pathname))a.classList.add('selected')
function localStorageSafe(k,v){try{if(v!==undefined)sessionStorage.setItem(k,v);return sessionStorage.getItem(k)}catch{return null}}
for(const a of all('.chapter'))a.addEventListener('click',()=>localStorageSafe('last-'+location.pathname,a.getAttribute('href')))


const aliases = {
 'frontend.html': {dom:'front-01.html',attributes:'front-02.html',syntax:'front-03.html'},
 'cryptography-tls.html': {key:'crypto-01.html',symmetric:'crypto-01.html',asymmetric:'crypto-02.html',signature:'crypto-03.html',https:'crypto-04.html',handshake:'crypto-04.html',dh:'crypto-05.html',authentication:'crypto-06.html'}
}
function routeLegacy() {
 const url=aliases[location.pathname.split('/').pop()]?.[location.hash.slice(1)]
 if(typeof url==='string')location.replace(url)
}
window.addEventListener('hashchange',routeLegacy);routeLegacy()

const here=document.querySelector('.course .toc li.now')
if(here){
 const side=here.parentNode
 const locate=()=>{
  if(side.clientHeight&&side.scrollHeight>side.clientHeight)side.scrollTop=here.offsetTop-(side.clientHeight-here.offsetHeight)/2
 }
 locate()
 document.fonts.ready.then(locate)
 window.addEventListener('resize',locate)
}

{
 const prior=document.querySelector('.prosebody .prior')
 if(prior){
  const body=prior.parentElement,sections=[]
  for(const node of Array.from(body.children)){
   if(node.localName==='h2'){
    const part=document.createElement('section')
    part.className='lessonpart';node.before(part);sections.push(part)
   }
   if(sections.length)sections.at(-1).append(node)
  }
  const steps=[],start=[],pieces=[]
  sections.forEach((s,i)=>{
   start[i]=steps.length
   const lines=[]
   let line=null
   for(const node of s.children){
    if(node.matches('h3')){line=[];lines.push(line)}
    if(line)line.push(node)
   }
   if(lines.length===0){
    const list=s.querySelector(':scope > ol')
    if(list)for(const item of list.children)lines.push([item])
   }
   if(!lines.length)lines.push([])
   lines.forEach((nodes,j)=>{
    const id=steps.length
    for(const el of nodes)pieces.push({el,id})
    steps.push({i,j,nodes})
   })
  })
  let pos=0,one=false
  const nav=document.createElement('nav'),bar=document.createElement('div')
  nav.className='readsteps';nav.setAttribute('aria-label','本篇步骤')
  bar.className='walk';bar.hidden=true
  const btn=(parent,label,fn)=>{
   const el=document.createElement('button');el.type='button';el.textContent=label
   el.onclick=fn;parent.append(el);return el
  }
  const mode=btn(nav,'逐步阅读',()=>{one=!one;show(pos,one)})
  const choices=sections.map((s,i)=>btn(nav,s.firstElementChild.textContent,()=>show(start[i],true)))
  prior.after(nav);body.append(bar)
  const back=btn(bar,'← 上一步',()=>show(pos-1,true))
  const count=bar.appendChild(document.createElement('span'))
  count.setAttribute('aria-live','polite')
  const next=btn(bar,'下一步 →',()=>{if(pos+1<steps.length)show(pos+1,true);else{one=false;show(0,false);nav.scrollIntoView({block:'start'})}})
  function show(index,scroll){
   const previous=steps[pos].i
   pos=Math.max(0,Math.min(index,steps.length-1))
   const current=steps[pos]
   const section=sections[current.i]
   for(const node of body.querySelectorAll('.crypto-figure [data-stage]')){
    const active=one&&section.contains(node)&&Number(node.dataset.stage)===current.j+1
    node.classList.toggle('active-stage',active)
   }
   mode.setAttribute('aria-pressed',one);mode.textContent=one?'阅读全篇':'逐步阅读'
   sections.forEach((s,i)=>{s.hidden=one&&current.i!==i;choices[i].setAttribute('aria-current',one&&i===current.i?'step':'false')})
   for(const {el,id} of pieces){
    el.hidden=one&&id!==pos
    if(el.localName==='li'){
     if(one)el.value=steps[id].j+1
     else el.removeAttribute('value')
    }
   }
   bar.hidden=!one;back.disabled=pos===0;count.textContent=(pos+1)+' / '+steps.length
   next.textContent=pos===steps.length-1?'回看全篇':'下一步 →'
   if(scroll){
    const h=section.firstElementChild
    const focus=one&&current.nodes.length?current.nodes[0]:h
    focus.tabIndex=-1;focus.focus({preventScroll:true})
    const tall=one&&section.getBoundingClientRect().height+bar.offsetHeight>innerHeight-55
    const anchor=tall&&previous===current.i&&!section.querySelector('.crypto-figure')?focus:h
    anchor.scrollIntoView({block:'start'})
    if(one&&current.nodes.length&&bar.getBoundingClientRect().bottom>innerHeight-12&&bar.getBoundingClientRect().bottom-focus.getBoundingClientRect().top<innerHeight-44)bar.scrollIntoView({block:'end'})
   }
   window.dispatchEvent(new Event('scroll'))
  }
  window.addEventListener('hashchange',()=>{const i=sections.findIndex(s=>'#'+s.firstElementChild.id===location.hash);if(i>=0)show(start[i],true)})
 }
}
