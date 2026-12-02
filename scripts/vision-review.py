from pathlib import Path
import sqlite3,json,urllib.request,base64,os,sys
P=Path(__file__).resolve().parents[1]
c=sqlite3.connect('file:/var/lib/docker/volumes/codex2api-sqlite_sqlite-data/_data/codex2api.db?mode=ro',uri=True)
k=c.execute('select key from api_keys where enabled=1 order by id limit 1').fetchone()[0];c.close()
images=sorted((P/'out').glob('contact-*.jpg'))
if os.environ.get('REVIEW_IMAGES'):images=[P/x for x in os.environ['REVIEW_IMAGES'].split(',')]
prompt='''你是独立动画导演和运动设计审片者，不是本片作者。必须实际看这些图，不准复述题设假装看见。用户上版不满意“无故事、无镜头、无设计”。新版是90秒无对白音乐短片《送灯》，图中每格标帧/时间。请先逐格描述你确实看见的对象、姿势与镜别，再严厉审查：1.能不能认出人、灯、手、船、灯塔；2.人物四肢/手与道具有没有错位、超长、变形；3.构图、视觉焦点、配色、空间方向是否能读；4.是否像粗糙程序图而非设计过的矢量动画；5.列必须修的critical，给精确帧号/位置/修法。不要给源代码性能建议。静帧不能证明动作，勿编造运动评价。目标故事是灯塔熄灭→守灯人带灯赶往灯塔→桥断/灯坠→潜水救灯→爬塔点灯→船转向避礁→人坐下。你的第一任务是找出画面实际没说清的地方，不能因故事告诉你了就默认画面做到。中文回答，分可见事实/critical修正/未验证。'''
if os.environ.get('REVIEW_PROMPT'):prompt=os.environ['REVIEW_PROMPT']
content=[{'type':'text','text':prompt}]
for im in images:content.append({'type':'image_url','image_url':{'url':'data:image/jpeg;base64,'+base64.b64encode(im.read_bytes()).decode(),'detail':'high'}})
models=os.environ.get('REVIEW_MODELS','gpt-5.5,gpt-5.6-sol,gpt-5.6-luna').split(',')
for model in models:
 body={'model':model,'messages':[{'role':'user','content':content}],'max_tokens':8500,'stream':False}
 req=urllib.request.Request('http://127.0.0.1:8091/v1/chat/completions',data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+k,'Content-Type':'application/json'})
 print('VISION REVIEW TRY',model,len(images),'images',flush=True)
 try:
  with urllib.request.urlopen(req,timeout=560) as r:d=json.load(r)
  (P/'out'/f'vision-review-{model}.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
  text=d.get('choices',[{}])[0].get('message',{}).get('content','')
  if not text:raise RuntimeError('empty')
  (P/'out'/os.environ.get('REVIEW_OUT',f'vision-review-{model}.md')).write_text(text)
  print('VISION REVIEW OK',model,flush=True);print(text,flush=True);sys.exit(0)
 except urllib.error.HTTPError as e:print('API ERROR',model,e.code,e.read().decode()[:1800],flush=True)
 except Exception as e:print('FAIL',model,type(e).__name__,str(e)[:700],flush=True)
raise SystemExit('ALL REVIEW MODELS FAILED')
