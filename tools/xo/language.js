const chars=/*ZH*/, reverse=Object.fromEntries(Object.entries(chars).map(([s,t])=>[t,s]))
const convert=(s,map)=>s.replace(/[一-龥]/g,c=>map[c]||c)
const domainsEN=['System software','Cloud infrastructure','Data technology','Artificial intelligence','Embodied AI and robotics','Application development','Developer tools','Networking and security','Open hardware and chips','IoT and edge computing','Scientific computing and research','Industry and end-user applications','Blockchain and Web3']
const categories=[/system software|operating systems?/,/cloud/,/data technology|databases?/,/artificial intelligence|\bai\b/,/embodied|robot/,/app(lication)? development/,/dev(eloper)? tools/,/security|network/,/hardware|chips?/,/iot|edge computing/,/scientific|science|research/,/industry|end-user/,/blockchain|web3/]
let lang='zh-CN',previous=''
function traditional(){
 if(lang!=='zh-TW')return
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const t=walker.currentNode
  if(t.parentElement.closest('script,style,#langs'))continue
  const value=convert(t.data,chars)
  if(value!==t.data)t.data=value
 }
}
function language(v){
 const en=v==='en',tw=v==='zh-TW'
 lang=v;document.documentElement.lang=v
 try{localStorage.setItem('xoLanguage',v)}catch{}
 for(const b of $('langs').children)b.setAttribute('aria-pressed',String(b.lang===v))
 document.title=document.querySelector('.brand b').textContent=en?'China Open Source Map':tw?'中國開源地圖':'中国开源地图'
 document.querySelector('h1').lastChild.data=en?'Explore open source in China':tw?'想了解中國開源的哪一面？':'想了解中国开源的哪一面？'
 field.placeholder=en?'Ask a question or find a project…':tw?'輸入問題、專案或社群名稱…':'输入问题、项目名或社区名…'
 field.setAttribute('aria-label',field.placeholder)
 $('runQuery').textContent=en?'Search':tw?'查詢':'查询'
 document.querySelector('.foot small').innerHTML=en?'Review snapshot · 1 Jan 2027 · v0.9.7':'<button onclick="about()">数据说明</button>　·　v0.9.7　·　评审快照 · 2027 年 1 月 1 日'
 if(previous&&field.value===previous)runQuery(previous)
 traditional()
}
function english(q){
 const s=q.toLowerCase(),all=/how many|total|all entries|overview|all projects/.test(s)
 let i=domainsEN.findIndex(t=>s.includes(t.toLowerCase()))
 if(i<0)i=categories.findLastIndex(re=>re.test(s))
 const names=D.filter(x=>[short(x.n),x.alias,x.by].some(t=>t&&String(t).length>=3&&s.includes(String(t).toLowerCase())))
 let a=names.length?names:i>=0?D.filter(x=>fields(x).includes(db.taxonomy[i])):/communit/.test(s)?groups:/commercial|startup/.test(s)?D.filter(x=>x.biz.length):/foundation/.test(s)?D.filter(x=>x.f):/model/.test(s)?models:/domains|categories|fields/.test(s)||all?D:D.filter(x=>x.words.includes(norm(q)))
 if(/\bprojects?\b/.test(s))a=a.filter(x=>x.kind==='项目')
 if(/\bmodels?\b/.test(s))a=a.filter(x=>x.kind==='模型')
 const main=document.querySelector('main');main.hidden=false;document.body.classList.remove('empty')
 $('tray').replaceChildren();$('results').hidden=true
 const n=a.filter(x=>x.kind==='项目').length,m=a.filter(x=>x.kind==='模型').length
 $('answer').innerHTML='<div class="note"><button class="reset" onclick="home()">Clear ×</button><b>'+(a.length?a.length+' matches in the review snapshot':'No matches in the review snapshot')+'</b><div class="bodytext">'+(a.length?n+' projects · '+m+' models · '+(a.length-n-m)+' communities and alliances':'Try a project name or select a field.')+'</div></div><details><summary>Technology fields</summary>'+domainsEN.map((t,k)=>'<button class="field" onclick="runQuery(domainsEN['+k+'])">'+t+'</button>').join('')+'</details><details '+(a.length&&a.length<=12?'open':'')+'><summary>Results ('+a.length+')</summary><div id="enRows"></div></details>'
 let pos=0
 function more(){
  const rows=$('enRows')
  for(const x of a.slice(pos,pos+20)){
   const urls=[x.hf,x.gh,...x.links.map(p=>p[1]),x.stage,x.don,x.biz[3],...x.resources.map(r=>R[r].url)].filter(Boolean)
   const tag=fields(x).map(t=>domainsEN[db.taxonomy.indexOf(t)]).filter(Boolean)
   rows.insertAdjacentHTML('beforeend','<p><b>'+esc(x.n)+'</b> · '+(x.kind==='模型'?'Model':x.kind==='项目'?'Project':'Community / alliance')+'<br>'+tag.join(' · ')+' '+[...new Set(urls)].slice(0,3).map((u,j)=>link(u,'Source '+(j+1))).join(' · ')+'</p>')
  }
  pos+=20
  if(pos<a.length){const b=document.createElement('button');b.textContent='Show more';b.onclick=()=>{b.remove();more()};rows.append(b)}
 }
 more()
}
new MutationObserver(traditional).observe(document.body,{childList:true,subtree:true})
home()
let initial='zh-CN'
try{initial=localStorage.getItem('xoLanguage')||initial}catch{}
language(initial)

async function inferenceOption(question){
 const host=$('inference')
 host.replaceChildren()
 if(location.protocol!=='https:'&&location.hostname!=='localhost')return
 let provider
 try{
  const r=await fetch('/api/xo')
  if(r.ok&&r.headers.get('content-type')?.includes('application/json'))provider=(await r.json()).provider
 }catch{}
 if(previous!==question||field.value!==question)return
 const b=document.createElement('button'),en=lang==='en'
 if(!provider){
  host.innerHTML=link('https://udify.app/chat/8t0k1OAPL9NP17lZ',en?'Ask online · Dify (earlier dataset)':'在线问小 O · Dify 旧版资料')
  return
 }
 b.textContent=(en?'Send question to ':'将问题发送至 ')+provider
 host.append(b)
 b.onclick=async()=>{
  b.disabled=true
  b.textContent=en?'Thinking…':'分析中…'
  try{
   const r=await fetch('/api/xo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,locale:lang})})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(!data.answer)throw Error()
   if(!b.isConnected)return
   const p=document.createElement('p')
   p.style.whiteSpace='pre-wrap'
   p.textContent=provider+' · '+data.answer
   host.replaceChildren(p)
  }catch{b.disabled=false;b.textContent=en?'Unavailable · Retry':'暂时无法连接，点击重试'}
 }
}
