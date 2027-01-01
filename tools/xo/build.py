"""Run python build.py with Python 3.10+. Only the standard library is needed."""
from pathlib import Path
import sqlite3,json,collections
root=Path(__file__).resolve().parent
g=json.loads((root/'map.json').read_text(encoding='utf-8'))
out=root/('xO-v'+g['version'])
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
db=sqlite3.connect(':memory:')
db.executescript("""
pragma foreign_keys=on;
create table entity(id text primary key,name text not null unique,kind text,pool text,profile text);
create table party(id text primary key,name text);
create table source(id text primary key,url text unique);
create table resource(id text primary key,type text,url text,unique(type,url));
create table assignment(entity references entity(id),resource references resource(id),primary key(entity,resource));
create table domain(entity references entity(id),tag text,primary key(entity,tag));
create table relation(entity references entity(id),role text,party references party(id),target references entity(id),source text not null references source(id),detail text,check((party is null)!=(target is null)));
create table metric(entity references entity(id),metric text,period text,value real,scope text,source text not null references source(id),primary key(entity,metric,period,scope));
create table event(entity references entity(id),date text,event text,source text not null references source(id),primary key(entity,date,event));
create table report(id text primary key,name text,source references source(id),note text);
create table mention(report references report(id),entity references entity(id),detail text,primary key(report,entity));
create index by_party on relation(party);
create index by_date on event(date);
create index by_metric on metric(metric,period);
""")
def insert(table,*vals):db.execute('insert into '+table+' values ('+','.join('?'*len(vals))+')',vals)
def check(test,msg):
 if not test:raise ValueError(msg)
for k,u in g['sources'].items():
 check(u.startswith('https://'),k);insert('source',k,u)
for k,n in g['parties'].items():insert('party',k,n)
for k,a in g['resources'].items():
 check(a['type'] in g['resourceTypes'] and a['url'].startswith('https://'),k);insert('resource',k,a['type'],a['url'])
rows=g['entities']
for i,x in rows.items():
 check(i==x['id'] and x['pool'] in ('directory','candidate'),i)
 insert('entity',i,x['n'],x['kind'],x['pool'],dump(x))
db.execute('create table taxonomy(name text primary key)')
for name in g['taxonomy']:insert('taxonomy',name)
for name,ids in g['domains'].items():
 for i in ids:insert('domain',i,name)
for i,ids in g['assignments'].items():
 for r in ids:insert('assignment',i,r)
for k,a in g['reports'].items():
 insert('report',k,a['name'],a['source'],dump({t:v for t,v in a.items() if t!='items'}))
 for i,v in a['items'].items():
  insert('mention',k,i,dump(v))
  for t in v.get('sources',[]):check(t in g['sources'],t)
 for x in a.get('extra',[]):
  insert('entity',x['id'],x['n'],'年报条目','report',dump(x));insert('mention',k,x['id'],dump(x))
for a in g['relations']:
 insert('relation',a['entity'],a['role'],a.get('party'),a.get('target'),a['source'],dump(a))
 for t in a.get('more',[]):check(t in g['sources'],t)
for table,keys in [('metric','entity metric period value scope source'),('event','entity date event source')]:
 for a in g['observations' if table=='metric' else 'events']:insert(table,*(a[k] for k in keys.split()))
check(not db.execute('pragma foreign_key_check').fetchall(),'dangling FK')
db.commit()
with sqlite3.connect(str(out)+'.sqlite') as target:db.backup(target)
# Reconstruct the small browser projection from the same records.
for i,x in rows.items():
 tags=[k for k,v in g['domains'].items() if i in v];check(tags,i)
 x['cat']=x.pop('primary',tags[0]);check(x['cat'] in tags,i)
 x['domains']=[x['cat']]+[t for t in tags if t!=x['cat']]
 x['resources']=g['assignments'].get(i,[])
 for k in ['hf','gh']:
  if x.get(k):check(x[k] in x['resources'],i)
 for t in x.get('materials',[]):
  if len(t)==2:check(t[1] in x['resources'],i)
 for r in g['reports'].values():
  x.update({key:v for key,v in r['items'].get(i,{}).items() if key in ['annual','pos','pos2','rise','week']})
for a in g['relations']:
 x=rows[a['entity']];k=a['role'];u=g['sources'][a['source']];name=g['parties'].get(a.get('party'))
 if k in ('捐赠','基金会阶段'):
  check(x.get('f',name)==name,'multiple foundations require display policy')
  x.setdefault('don','');x.setdefault('stage','');x.setdefault('phase','');x.setdefault('dontext','');x['f']=name
  if k=='捐赠':x.update(don=u,dontext=a['basis'])
  else:x.update(stage=u,phase=a['phase'])
 elif k=='融资公告':x.setdefault('fund',[]).append([name,a['round'],a['date'],u])
 elif k=='商业化':x['biz']=[a['path'],name,a['note'],u]+[g['sources'][v] for v in a['more']]
 elif k=='产品与服务':x.setdefault('rel',[]).append(dict(a['detail'],party=name,url=u))
 elif k=='关联项目':x['parentId']=a['target'];check(x['hf'] in rows[a['target']]['resources'],x['id'])
 elif k=='发布团队':x['by']=name
 elif k=='应用案例':x.setdefault('uses',[]).append([name,a['note'],u])
 elif 'actorType' in a:x.setdefault('roles',[]).append(dict(actor=name,actorType=a['actorType'],role=k,scope=a['scope'],source=u))
for a in g['events']:rows[a['entity']].setdefault('history',[]).append([a['date'],a['event'],g['sources'][a['source']]])
for a in g['observations']:
 x=rows[a['entity']];k=a['metric'];t=a['period'];v=a['value']
 if k in ('rank','score','dev'):x[k]=v
 elif k in ('openrank','activity'):
  if '2026-06'<=t<='2026-11':x.setdefault(k,[None]*6)[int(t[-2:])-6]=v
 elif 'Compass' in a['scope']:
  obj=x.setdefault('compass',{})
  if k not in obj or t>obj[k][0]:obj[k]=[t,v]
for x in rows.values():
 if 'history' in x:x['history'].sort()
web={k:g[k] for k in ('version','snapshot','resourceTypes','resources')}
web['taxonomy']=g['taxonomy']
web['entries']=[x for x in rows.values() if x['pool']=='directory']
web['candidates']=[x for x in rows.values() if x['pool']=='candidate']
web['years']={k:dict(url=g['sources'].get(v['source']),ids=list(v['items'])) for k,v in g['reports'].items() if k.isdigit()}
web['extra']=g['reports']['2025']['extra'][0]
web['extra']['url']=g['sources'][web['extra']['source']]
web['adoption']=g['reports']['us']['scope']
src=(root/'template.html.in').read_text(encoding='utf-8')
check(src.count('/*DATA*/')==1,'template')
src=src.replace('/*LANG*/',(root/'language.js').read_text(encoding='utf8')).replace('/*ZH*/',(root/'traditional.json').read_text(encoding='utf8'))
html=src.replace('/*DATA*/',dump(web).replace('<',r'\u003c'))
Path(str(out)+'.html').write_text(html,encoding='utf-8')
print([(k,db.execute('select count(*) from '+k).fetchone()[0]) for k in ('entity','assignment','domain','relation','event','metric','mention')])

# Generate a Dify DSL in JSON (valid YAML) from the same directory.
import base64,zlib
entries=web['entries']
def fact(x):
 names=[x['n'],x.get('alias',''),x['n'].removeprefix('Apache ')]
 data=[x['n'],x['kind'],*x['domains'],x.get('desc',''),x.get('by',''),x.get('f',''),x.get('phase',''),x.get('dontext',''),*x.get('biz',[])[:3]]
 if x.get('annual'):data.append('2025 OpenRank '+str(x['annual']))
 if x.get('openrank'):data.append('2026-06至11月 OpenRank '+str(x['openrank']))
 if x.get('activity'):data.append('2026-06至11月 Activity '+str(x['activity']))
 urls=[x.get('don'),x.get('stage'),*x.get('biz',[])[3:4],*[u for n,u in x.get('links',[])],*[g['resources'][r]['url'] for r in x['resources']]]
 return [list(filter(None,names)),' '.join(str(t) for t in data if t)+' '+' '.join(list(dict.fromkeys(filter(None,urls)))[:3])]
counts=collections.Counter(x['kind'] for x in entries)
totals={k:sum(k in x['domains'] for x in entries) for k in g['taxonomy']}
assert len(totals)==13 and min(totals.values())>0
stats=f"评审版 {g['version']} {g['snapshot']} 目录共 {len(entries)} 条 {dump(counts)}。跨领域重叠 {dump(totals)}。非全国总数。"
for metric in ('openrank','activity'):
 measured=[x for x in entries if x.get(metric) and x[metric][-1] is not None]
 measured.sort(key=lambda x:x[metric][-1],reverse=True)
 stats+=f" 2026年11月 {metric} 有值仓库 {len(measured)} 个，前3 名 "+'、'.join(f"{x['n']} {x[metric][-1]}" for x in measured[:3])
stats+='。健康度默认展示 OpenRank，按用户指明的指标回答。'
packed=base64.b64encode(zlib.compress(dump([stats,list(map(fact,entries))]).encode(),9)).decode()
flow=json.loads((root/'chatflow.json').read_text(encoding='utf8'))
flow['workflow']['graph']['nodes'][1]['data']['code']=(root/'retrieve.py').read_text(encoding='utf8').replace('__DATA__',packed)
(root/'xo.yml').write_text(dump(flow),encoding='utf8')
(root/'context.mjs').write_text('export const stats='+dump(stats)+',rows='+dump(list(map(fact,entries)))+'\n',encoding='utf8')
