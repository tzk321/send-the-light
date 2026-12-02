from pathlib import Path
from fontTools import subset
P=Path(__file__).resolve().parents[1]
o=subset.Options();o.font_number=2;o.flavor='woff2'
f=subset.load_font('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',o)
s=subset.Subsetter(options=o);s.populate(text='送灯暴雨里最后一点光原创音乐影像');s.subset(f);subset.save_font(f,str(P/'public/fonts/LightSC.woff2'),o)
print('FONT SUBSET OK')
