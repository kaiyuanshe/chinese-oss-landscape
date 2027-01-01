const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const els={},el=id=>els[id]??={children:[],classList:{add(){},remove(){}},lastChild:{},blur(){},setAttribute(){},addEventListener(){},replaceChildren(){},insertAdjacentHTML(){},append(){},showModal(){}}
const document={body:el('body'),documentElement:{},getElementById:el,querySelector:el,createElement:el,createTreeWalker:()=>({nextNode:()=>false})}
const code=fs.readFileSync(__dirname+'/xO-v0.9.8.html','utf8').split('<script>')[1].split('</script>')[0]
vm.runInNewContext(code+`
for(let i=0;i<7;i++){
 runQuery(samples[i][1])
 assert($('answer').innerHTML)
 if(i===4){assert.equal(order,'openrank');assert(cur.every((x,j)=>!j||last(cur[j-1],order)>=last(x,order)))}
}
runQuery('活跃度');assert.equal(order,'activity')
runQuery('健康度');assert.equal(order,'openrank')
for(const t of db.taxonomy){
 runQuery(t)
 assert.strictEqual(cur.length,D.filter(x=>fields(x).includes(t)).length,t)
 assert(cur.length>0)
}
for(const t of ['有哪些 AI 项目？','科学计算','區塊鏈','ABACUS','MinerU','地图收录了多少项目？','DeepSeek、GLM 和 Kimi']){
 runQuery(t)
 console.log(t,cur.length,$('answer').innerHTML.replace(/<[^>]*>/g,'').slice(0,52))
 assert($('answer').innerHTML)
}
language('en')
for(const t of domainsEN){runQuery(t);assert(!$('answer').innerHTML.includes('No matches'),t)}
language('zh-TW')
runQuery('有哪些人工智慧專案？')
assert(cur.length>0&&cur.every(x=>x.kind==='项目'&&fields(x).includes('人工智能')))
`,{console,document,assert,location:{protocol:'file:'},NodeFilter:{},MutationObserver:class{observe(){}}},{displayErrors:false})
