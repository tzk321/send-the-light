from pathlib import Path
from PIL import Image
import sqlite3,json,urllib.request,base64,sys,os
P=Path(__file__).resolve().parents[1]
c=sqlite3.connect('file:/var/lib/docker/volumes/codex2api-sqlite_sqlite-data/_data/codex2api.db?mode=ro',uri=True)
K=c.execute('select key from api_keys where enabled=1 order by id limit 1').fetchone()[0];c.close()
def ask(img,question,model='gpt-5.6-luna'):
 im=Image.open(img).convert('RGB');im.thumbnail((980,980),Image.Resampling.LANCZOS)
 tmp=Path(f'/dev/shm/q-{os.getpid()}-{img.stem}.jpg');im.save(tmp,quality=84)
 body={'model':model,'messages':[{'role':'user','content':[{'type':'text','text':question},{'type':'image_url','image_url':{'url':'data:image/jpeg;base64,'+base64.b64encode(tmp.read_bytes()).decode()}}]}],'max_tokens':700}
 req=urllib.request.Request('http://127.0.0.1:8091/v1/chat/completions',data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+K,'Content-Type':'application/json'})
 with urllib.request.urlopen(req,timeout=180) as r:d=json.load(r)
 return d['choices'][0]['message']['content']
if __name__=='__main__':
 shot=sys.argv[1];frame=sys.argv[2]
 q=f'''这是一支90秒无对白扁平矢量动画的第{shot}号镜头（{frame}帧）静帧。故事：暴雨夜灯塔熄灭，守灯人提灯赶往灯塔，桥断灯落水，他潜水捞灯、爬塔、点亮灯室，引船避开暗礁。
只依据画面回答，不要根据故事补全：
1) 你实际看见哪些物体？（人/灯/船/塔/桥/海/房间…）
2) 人物能辨认吗？姿势是什么？手和道具的位置关系是否合理，有没有断开的肢体、过长的手臂、浮在空中的部件？
3) 画面最大问题是什么（构图/焦点/辨识度/比例/颜色）？用一句话说。
4) 如果这帧是一张海报，它及格吗？给1-10分并说理由。
中文，简洁，不要客套。'''
 print(ask(P/'out/stills'/f'{frame}.png',q))
