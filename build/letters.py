import json
from lib import *
CH=ASCII+['’','“','”','–','—','…']
L=[('Recursive','Friendly mono','src/Recursive.ttf',dict(MONO=1,CASL=1,wght=800,slnt=0,CRSV=0)),('Caveat Brush','Paintbrush','src/CaveatBrush-Regular.ttf',None),('Bagel Fat One','Bubbly','src/BagelFatOne-Regular.ttf',None),('Lilita One','Poster','src/LilitaOne-Regular.ttf',None),('Young Serif','Storybook','src/YoungSerif-Regular.ttf',None),('Rubik Mono One','Blocky capitals','src/RubikMonoOne-Regular.ttf',None)]
out=[]
for n,lab,p,loc in L:
    S=Src(p,loc);k=min(1.18,715/S.box('H')[3]);g={}
    for c in CH:
        if ord(c) not in S.cm:continue
        x0,y0,x1,y1=S.box(c);w=(x1-x0)*k;sx=k*min(1,565/w) if w else k
        gl=glyph(lambda p:S.draw(c,p,(sx,0,0,k,300-(x0+x1)/2*sx,0)))
        co=gl.coordinates;f=gl.flags;e=gl.endPtsOfContours
        d=[];px=py=0;fl=''
        for (x,y),o in zip(co,f):d+=[x-px,y-py];px,py=x,y;fl+=str(o&1)
        g[c]=[d,fl,list(e)]
    out.append(dict(name=n,label=lab,g=g));print(n,len(g),round(k,2),sum(len(v[1]) for v in g.values()))
json.dump(out,open('../website/letters.json','w'),separators=(',',':'))
