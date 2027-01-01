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
const samples=[["生态主体", "有哪些开源社区？", "Participants", "Which open source communities are listed?", "M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 1 0 0 7 M16 4a3 3 0 0 1 0 6 M18 14q4 1 3 6"], ["开放资源", "地图收录了哪些开放资源？", "Resources", "What open resources are available?", "M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5"], ["技术领域", "有哪些 AI 项目？", "Technology", "Which AI projects are listed?", "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"], ["生态关系", "哪些项目后来成立了公司？", "Relationships", "Which projects led to startups?", "M8 12h8 M12 7l2-2a5 5 0 0 1 7 7l-3 3q-1 1-4 1 M12 17l-2 2a5 5 0 0 1-7-7l3-3q1-1 4-1"], ["发展与健康度", "哪些项目的影响力（OpenRank）最高？", "Project health", "Which projects rank highest by OpenRank?", "M2 12h5l3-8 4 16 3-8h5"], ["发展历程", "Apache 项目从入孵到毕业平均要多久？", "Milestones", "How long did Apache incubation take on average?", "M3 10a9 9 0 1 1 2 8 M3 4v6h6 M12 7v5l3 2"], ["研究与洞察", "2025 年报中，哪些项目排名跃升？", "Research", "Which projects rose in the 2025 rankings?", "M4 4h6q2 0 2 2 0-2 2-2h6v15h-6l-2 1-2-1H4z M12 6v14"]]
function initExamples(){
 const en=lang==='en',label=()=>$('see').textContent=$('sampleList').open?(en?'Hide examples':'收起示例'):(en?'Example questions':'查看提问示例')
 $('sampleList').ontoggle=label;label()
 $('questions').innerHTML=samples.map(([n,q,e,a,d],i)=>'<button onclick="sampleRun('+i+')"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg><b>'+(en?e:n)+'</b><span>'+(en?a:q)+'</span></button>').join('')
}
function sampleRun(i){runQuery(samples[i][lang==='en'?3:1]);window.scrollTo(0,0)}
function language(v){
 const en=v==='en',tw=v==='zh-TW'
 lang=v;initExamples();document.documentElement.lang=v
 try{localStorage.setItem('xoLanguage',v)}catch{}
 for(const b of $('langs').children)b.setAttribute('aria-pressed',String(b.lang===v))
 document.title=document.querySelector('.brand b').textContent=en?'China Open Source Map':tw?'中國開源地圖':'中国开源地图'
 document.querySelector('h1').lastChild.data=en?'Explore open source in China':tw?'想了解中國開源的哪一面？':'想了解中国开源的哪一面？'
 field.placeholder=en?'Ask a question or find a project…':tw?'輸入問題、專案或社群名稱…':'输入问题、项目名或社区名…'
 field.setAttribute('aria-label',field.placeholder)
 $('runQuery').textContent=en?'Search':tw?'查詢':'查询'
 document.querySelector('.foot small').innerHTML=en?'Review snapshot · 1 Jan 2027 · v0.9.8':'<button onclick="about()">数据说明</button>　·　v0.9.8　·　评审快照 · 2027 年 1 月 1 日'
 if(previous&&field.value===previous)runQuery(previous)
 traditional()
}
function english(q){
 const j=samples.findIndex(row=>row[3]===q)
 if([1,3,5,6].includes(j)){
  const projects=D.filter(x=>x.f==='Apache'&&elapsed(x)!=null)
  const list=j===1?D.filter(x=>x.resources.length):j===3?D.filter(x=>x.biz[0]==='项目先行'):j===5?projects:reportPool.filter(x=>x.rise)
  const msg=j===1?['Hardware designs','Software repositories','Datasets','Model weights'].map((name,i)=>name+' · '+Object.values(R).filter(r=>r.type===db.resourceTypes[i]).length).join(' / '):
   j===3?list.map(x=>esc(x.n)+' · '+esc(x.biz[1])).join(' / '):j===5?Math.round(projects.reduce((total,x)=>total+elapsed(x),0)/projects.length)+' days on average across '+projects.length+' Apache projects with both dates.':list.length+' examples of rising projects from the 2025 report'
  document.querySelector('main').hidden=false;document.body.classList.remove('empty');$('results').hidden=true;$('tray').replaceChildren()
  $('answer').innerHTML='<div class="note"><button class="reset" onclick="home()">Clear ×</button><b>'+msg+'</b></div><details><summary>Results ('+list.length+')</summary>'+list.map(x=>'<p>'+esc(x.n)+' '+link(x.links?.[0]?.[1]||x.stage||x.biz?.[3],'Source')+'</p>').join('')+'</details>'
  return
 }
 if(/^(which projects rank highest by openrank[?]?|project health|openrank|activity)$/i.test(q)){
  document.querySelector('main').hidden=false;document.body.classList.remove('empty');$('results').hidden=true;$('tray').replaceChildren()
  $('answer').innerHTML='<div class="note"><button class="reset" onclick="home()">Clear ×</button><b>Project health · November 2026</b><div id="leaders"></div></div><details><summary>Health metrics</summary><select aria-label="Metric" id="met"><option value="openrank">Influence · OpenRank</option><option value="activity">Activity</option></select><div id="ranked"></div></details>'
  const sel=$('met')
  sel.value=/^activity$/i.test(q)?'activity':'openrank'
  sel.onchange=()=>{
    const k=sel.value,items=D.filter(x=>last(x,k)!=null).sort((a,b)=>last(b,k)-last(a,k))
    const lines=items.map(x=>esc(x.n)+' · '+source(x,k)+' '+fmt(last(x,k)))
    $('leaders').innerHTML=lines.slice(0,3).join('　')
    $('ranked').innerHTML=lines.map(line=>'<p>'+line+'</p>').join('')
  }
  sel.onchange();return
 }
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
let pendingAnswer=null
function cancelAnswer(){
 pendingAnswer?.abort()
 pendingAnswer=null
 $('inference').replaceChildren()
}
async function answerOnline(question){
 if(!question||location.protocol!=='https:'&&location.hostname!=='localhost')return
 const host=$('inference'),en=lang==='en',controller=new AbortController()
 pendingAnswer=controller
 const timer=setTimeout(()=>controller.abort(),30000)
 try{
  const options={signal:controller.signal,cache:'no-store',redirect:'error'}
  const check=await fetch('/api/xo',options)
  if(!check.ok||!check.headers.get('content-type')?.includes('application/json')||!(await check.json()).provider||pendingAnswer!==controller)return
  host.textContent=en?'Thinking…':'小 O 正在分析…'
  const r=await fetch('/api/xo',{...options,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,locale:lang})})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(pendingAnswer!==controller)return
  if(!data.answer)throw Error()
  const p=document.createElement('p')
  p.style.fontSize='15px'
  p.textContent='小 O · '+data.answer
  host.replaceChildren(p)
 }catch{
  if(pendingAnswer===controller)host.textContent=en?'Online answer unavailable. Showing local results.':'在线回答暂不可用，已保留本地查询结果。'
 }finally{
  clearTimeout(timer)
  if(pendingAnswer===controller)pendingAnswer=null
 }
}
new MutationObserver(traditional).observe(document.body,{childList:true,subtree:true})
home()
let initial='zh-CN'
try{initial=localStorage.getItem('xoLanguage')||initial}catch{}
language(initial)

