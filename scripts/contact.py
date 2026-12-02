from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
P=Path(__file__).resolve().parents[1]
files=sorted((P/'out/stills').glob('*.png'))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
for page in range((len(files)+9)//10):
 sel=files[page*10:(page+1)*10];cols=2;rows=(len(sel)+1)//2
 sheet=Image.new('RGB',(1280,rows*400),'#102532');d=ImageDraw.Draw(sheet)
 for i,p in enumerate(sel):
  im=Image.open(p).convert('RGB').resize((640,360),Image.Resampling.LANCZOS);x=(i%2)*640;y=(i//2)*400;sheet.paste(im,(x,y));fr=int(p.stem);d.text((x+12,y+367),f'f{fr:04d} / {fr/30:.2f}s',font=f,fill='#f2e5c4')
 sheet.save(P/f'out/contact-{page+1}.jpg',quality=94)
print('CONTACT SHEETS',len(files))
