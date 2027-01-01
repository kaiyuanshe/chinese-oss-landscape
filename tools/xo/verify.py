from pathlib import Path
import sqlite3,json
root=Path(__file__).resolve().parent
g=json.loads((root/'map.json').read_text(encoding='utf-8'))
c=sqlite3.connect((root/('xO-v'+g['version']+'.sqlite')).as_uri()+'?mode=ro',uri=True)
assert c.execute('pragma integrity_check').fetchone()==('ok',)
assert not c.execute('pragma foreign_key_check').fetchall()
for table,key in [('relation','relations'),('metric','observations'),('event','events'),('resource','resources'),('taxonomy','taxonomy')]:
 assert c.execute('select count(*) from '+table).fetchone()[0]==len(g[key])
assert not c.execute("select id from resource except select resource from assignment").fetchall()
assert not c.execute("select entity from event where date(date||case when length(date)=7 then '-01' else '' end) is null").fetchall()
print('各类记录',list(c.execute("select pool,kind,count(*) from entity group by pool,kind")))
print('统计期与样本',list(c.execute("select scope,min(period),max(period),count(distinct entity),count(*) from metric group by scope")))
print('Apache 毕业样本及平均天数',c.execute("""select count(*),round(avg(julianday(b.date)-julianday(a.date))) from event a join event b using(entity) where a.event='进入 Apache 孵化器' and b.event='从 Apache 孵化器毕业'""").fetchone())
