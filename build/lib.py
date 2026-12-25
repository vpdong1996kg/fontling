import math,os
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.colorLib.builder import buildCOLR,buildCPAL
ASCII=[chr(i) for i in range(33,127)]
class Src:
    def __init__(s,path,loc=None):
        s.f=TTFont(path);s.cm=s.f.getBestCmap();s.gs=s.f.getGlyphSet(location=loc);s.k=1000/s.f['head'].unitsPerEm
    def rec(s,ch):
        p=DecomposingRecordingPen(s.gs);s.gs[s.cm[ord(ch)]].draw(p);return p
    def adv(s,ch):return s.gs[s.cm[ord(ch)]].width*s.k
    def box(s,ch):
        b=BoundsPen(s.gs);s.gs[s.cm[ord(ch)]].draw(b);return [v*s.k for v in(b.bounds or(0,0,0,0))]
    def draw(s,ch,pen,t=(1,0,0,1,0,0)):
        a,b,c,d,e,f=t;k=s.k;s.rec(ch).replay(TransformPen(pen,(a*k,b*k,c*k,d*k,e,f)))
def glyph(fn):
    p=TTGlyphPen(None);fn(p);g=p.glyph()
    if g.numberOfContours>0:g.flags[0]|=64
    return g
def cw(pts):
    a=sum(pts[i-1][0]*pts[i][1]-pts[i][0]*pts[i-1][1] for i in range(len(pts)));return pts[::-1] if a>0 else pts
def poly(p,pts):
    pts=cw(pts)
    p.moveTo(pts[0]);[p.lineTo(q) for q in pts[1:]];p.closePath()
def smooth(p,pts):
    pts=cw(pts)
    n=len(pts);m=[((pts[i][0]+pts[i-1][0])/2,(pts[i][1]+pts[i-1][1])/2) for i in range(n)]
    p.moveTo(m[0])
    for i in range(n):p.qCurveTo(pts[i],m[(i+1)%n])
    p.closePath()
def oval(p,x,y,rx,ry=None,rot=0):
    ry=ry or rx;c,s=math.cos(rot),math.sin(rot);K=1/math.cos(math.pi/8);P=[]
    for i in range(8):
        a=-(i+.5)*math.pi/4;u,v=math.cos(a)*rx*K,math.sin(a)*ry*K;P.append((x+u*c-v*s,y+u*s+v*c))
    smooth(p,P)
def line(p,pts,w):
    # a stroke with round ends through pts (w: width, or list of widths)
    W=w if isinstance(w,(list,tuple)) else [w]*len(pts);L=[];R=[]
    for i,(x,y) in enumerate(pts):
        a=pts[max(0,i-1)];b=pts[min(len(pts)-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or 1;h=W[i]/2;L.append((x-dy/d*h,y+dx/d*h));R.append((x+dy/d*h,y-dx/d*h))
    poly(p,L+R[::-1])
    for i in(0,-1):oval(p,*pts[i],W[i]/2)
def curve(a,b,c,d,n=12):
    return [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in(0,1)) for t in[j/n for j in range(n+1)]]
hexc=lambda h:tuple(int(h[i:i+2],16)/255 for i in(0,2,4))+((int(h[6:8],16)/255,) if len(h)==8 else (1.,))
def make(name,glyphs,cmap,fea='',colr=None,pal=None,asc=1000,desc=-300,axis=None,gvar=None,ver=0,note=''):
    """glyphs: {name:(glyph,advance)}"""
    empty=glyph(lambda p:None);order=['.notdef']+[g for g in glyphs if g!='.notdef'];fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap);gl={g:glyphs[g][0] if g in glyphs else empty for g in order};fb.setupGlyf(gl);gt=fb.font['glyf']
    fb.setupHorizontalMetrics({g:(round(glyphs[g][1]) if g in glyphs else 500,getattr(gt[g],'xMin',0) or 0) for g in order});fb.setupHorizontalHeader(ascent=asc,descent=desc)
    fb.setupNameTable(dict(familyName=name,styleName='Regular',fullName=name,psName=name.replace(' ','')+'-Regular',version='Version 1.000',copyright=note,licenseDescription='SIL Open Font License, Version 1.1',licenseInfoURL='https://openfontlicense.org'))
    fb.setupOS2(sTypoAscender=asc,sTypoDescender=desc,sTypoLineGap=0,usWinAscent=asc,usWinDescent=-desc,fsType=0);fb.setupPost(keepGlyphNames=False)
    if axis:fb.setupFvar([axis],[]);fb.setupGvar(gvar)
    f=fb.font
    if colr:f['COLR']=buildCOLR(colr,version=ver,glyphMap=f.getReverseGlyphMap());f['CPAL']=buildCPAL([[hexc(c) for c in p] for p in pal])
    if fea:addOpenTypeFeaturesFromString(f,fea)
    fn=name.replace(' ','');os.makedirs('out',exist_ok=True);f.save(f'out/{fn}.ttf');import pickle;pickle.dump(order,open(f'out/{fn}.order','wb'));f.flavor='woff2';f.save(f'out/{fn}.woff2');print(name,len(order),'glyphs',round(os.path.getsize(f'out/{fn}.woff2')/1024,1),'KB')
