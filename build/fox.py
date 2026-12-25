from lib import *
import math
# palette slots
FOX,FOXS,CREAM,COAT,COATS,SCARF,DARK,GL1,GL2,FLAME,PLAST,STAR,STONE,STONES,LIT,LITS,BAD,BADS,FIXC,SHAD,GL3=range(21)
PAL=['ff8b2b','d9620f','fff3df','3e63dd','2b469f','f0386b','1c1230','ffd98a16','ffd98a20','ffe9a3','ffffff','ffe07a','a9c6d8','55798f','ffe9b0','c08a3c','ff6a5a','9c2436','8ff5cf','00000040','ffd98a34']
PALL=['f57d1a','c4560a','fff3df','3457cf','263f94','e02a5d','1c1230','ffb52e33','ffb52e44','ffdf80','ffffff','f0a800','6d8294','b9c6d0','1d3557','a9b8cc','d92d3a','f3b4b4','0a8f62','00000022','ffb52e55']
POSES=[f'w{q}' for q in range(8)]+['jump','trip','wob','cheer','think','sit','bow']
def mat(a,cx,cy,dx=0,dy=0,s=1):
    a=math.radians(a);c,k=math.cos(a)*s,math.sin(a)*s;return lambda p:(cx+(p[0]-cx)*c-(p[1]-cy)*k+dx,cy+(p[0]-cx)*k+(p[1]-cy)*c+dy)
def fox(pose,inj,X,Y,t,sc=1.0):
    """list of (colour, draw(pen)) at life-phase t in 0..1; same structure for every t"""
    S,C=math.sin(2*math.pi*t),math.cos(2*math.pi*t)-1;out=[]
    q=int(pose[1]) if pose[0]=='w' and pose[1:].isdigit() else None
    lean=0;lift=0;tail=0;head=0;arm=(150,-40);lampup=0;eye='open';lit=True;G=lambda p:p;hipd=0
    if q is not None:
        f=q/8*2*math.pi;A=(-120*math.cos(f),max(0,70*math.sin(f)));B=(120*math.cos(f),max(0,-70*math.sin(f)));lift=16*abs(math.sin(f));lean=-5;tail=12*math.sin(f);head=3*math.sin(f*2);feet=[B,A]
    elif pose=='jump':feet=[(-215,170),(195,215)];lift=210+C*6;lean=-10;tail=-34;eye='joy';arm=(150,120)
    elif pose=='cheer':feet=[(-60,60+C*18),(80,60+C*18)];lift=95-C*26;lean=4;eye='joy';arm=(105,235);tail=20
    elif pose=='think':feet=[(-45,0),(65,0)];head=11+S*2;arm=(140,-75);tail=6;eye='up'
    elif pose=='sit':feet=[(120,8),(215,8)];lift=-165;lean=3;eye='shut';arm=(170,-120);tail=30
    elif pose=='bow':feet=[(-70,0),(60,0)];lean=-34-S*5;head=-8;arm=(215,60);eye='joy';tail=-20
    elif pose=='wob':feet=[(20,0),(150+S*16,120)];lean=15+S*7;head=-7;arm=(185,40);eye='wide';tail=-46
    elif pose=='trip':feet=[(-90,70+S*20),(-150,-40-S*20)];lean=0;eye='dizzy';lit=False;tail=20
    if pose=='trip':G0=mat(-92,0,150,120,-20);G=lambda p:G0(p)
    tail+=S*9;lift+=0;head+=S*1.2 if q is None else 0
    T=lambda p:(X+p[0]*sc,Y+p[1]*sc);hip=(0,215+lift);U0=mat(lean,hip[0],hip[1]);U=lambda p:T(G(U0((p[0],p[1]+lift))));Hd=mat(head,0,560);H=lambda p:U(Hd(p));N=lambda p:T(G(p));sw=lambda w:w*sc
    def L(c,fn):out.append((c,fn))
    lin=lambda pts,w:(lambda p:line(p,pts,[sw(v) for v in w] if isinstance(w,(list,tuple)) else sw(w)))
    sm=lambda pts:(lambda p:smooth(p,pts));po=lambda pts:(lambda p:poly(p,pts))
    def ov(M,x,y,rx,ry=None,r=0):
        ry=ry or rx;K=1/math.cos(math.pi/8);cr,sr=math.cos(r),math.sin(r);P=[]
        for i in range(8):
            a=-(i+.5)*math.pi/4;u,v=math.cos(a)*rx*K,math.sin(a)*ry*K;P.append(M((x+u*cr-v*sr,y+u*sr+v*cr)))
        return lambda p:smooth(p,P)
    multi=lambda *f:(lambda p:[g(p) for g in f])
    # lantern position first, the glow goes behind everything
    sh=(62,470);hand=(sh[0]+arm[0],sh[1]+arm[1]);hw=U(hand);swg=math.radians(S*13+(0 if q is None else 9*math.sin(q/8*4*math.pi)))
    if pose=='trip':hw=T((1000,150))
    LM=(lambda p:(hw[0]+(p[0]*math.cos(swg)-p[1]*math.sin(swg))*sc,hw[1]+(p[0]*math.sin(swg)+p[1]*math.cos(swg))*sc)) if pose!='trip' else (lambda p:T((930-p[1],52+p[0])))
    if lit:
        fl=1+.05*S
        for c,r in((GL1,450),(GL1,370),(GL2,290),(GL2,215),(GL3,150)):L(c,ov(LM,0,-128,r*fl))
    if pose in('jump','cheer'):L(SHAD,ov(T,0,4,150,16))
    # tail: a thick curve with a cream tip
    base=(-95,275);ta=math.radians(tail);R=lambda x,y:(base[0]+x*math.cos(ta)-y*math.sin(ta),base[1]+x*math.sin(ta)+y*math.cos(ta))
    tc=curve(base,R(-150,-40),R(-270,30),R(-250,235),14);tc=[(x,y+S*3*i/4) for i,(x,y) in enumerate(tc)];tw=[36,52,70,88,102,112,118,120,116,108,96,80,60,38,16]
    L(FOXS,lin([U(p) for p in tc],tw));L(FOX,lin([U((x+10,y+12)) for x,y in tc],[w*.78 for w in tw]));L(CREAM,lin([U(p) for p in tc[10:]],tw[10:]))
    # legs
    def leg(hx,foot,c):
        h=U((hx,232));f=N(foot);kx=(h[0]+f[0])/2+26*sc;ky=(h[1]+f[1])/2+8*sc
        return multi(lin(curve(h,((h[0]+kx)/2,(h[1]+ky)/2),(kx,ky),(f[0],f[1]+34*sc),8),46),(lambda p:smooth(p,[(f[0]-34*sc,f[1]+52*sc),(f[0]+26*sc,f[1]+52*sc),(f[0]+78*sc,f[1]+22*sc),(f[0]+74*sc,f[1]-2*sc),(f[0]-38*sc,f[1]-2*sc)])))
    L(DARK,leg(-42,feet[0],0))
    # far arm
    fa={'cheer':(-150,190),'wob':(-190,90),'jump':(-190,60),'think':(70,120),'trip':(120,150),'bow':(-150,70)}.get(pose,(-70-40*(math.sin(q/8*2*math.pi) if q is not None else 0),-150))
    if pose!='think':L(COATS,lin([U(p) for p in curve((-40,470),(-60,430),(-40+fa[0]*.7,470+fa[1]*.6),(-40+fa[0],470+fa[1]),8)],58))
    # coat with a tail that lags behind
    fly=-22*(math.sin(q/4*2*math.pi)*.6+.6) if q is not None else (-70 if pose=='jump' else S*8)
    coat=[(-84,560),(84,560),(118,420),(140,238),(60,205),(-60,208),(-158+fly,214-fly*.35),(-118,400)]
    L(COAT,sm([U(p) for p in coat]));L(COATS,sm([U(p) for p in[(-84,555),(-40,550),(-52,400),(-40,215),(-70,207),(-158+fly,214-fly*.35),(-118,400)]]))
    L(CREAM,multi(ov(U,72,400,11),ov(U,80,330,11)));L(DARK,leg(48,feet[1],1))
    if pose=='sit':L(COAT,sm([U(p) for p in[(-90,300),(70,320),(150,250),(130,170),(-60,160),(-130,190)]]))
    # head
    hb=[(-128,650),(-100,775),(10,815),(120,762),(208,682),(262,640),(248,596),(150,566),(20,546),(-100,574)]
    L(FOX,multi(po([H(p) for p in[(-112,720),(-126,935),(18,800)]]),po([H(p) for p in[(12,800),(92,950),(132,745)]]),sm([H(p) for p in hb])))
    L(DARK,multi(po([H(p) for p in[(-124,925),(-119,862),(-84,892)]]),po([H(p) for p in[(92,940),(66,892),(104,880)]])))
    L(CREAM,sm([H(p) for p in[(-60,560),(10,640),(110,628),(200,650),(262,640),(248,596),(150,564),(20,545)]]))
    L(DARK,ov(H,256,642,24,20))
    if eye in('open','up','wide'):
        r={'open':(24,29),'up':(24,29),'wide':(33,40)}[eye];bl=1
        L(PLAST,multi(ov(H,92,706,r[0]*1.28,r[1]*1.2),ov(H,-14,700,r[0]*1.2,r[1]*1.2)));o=(9,2) if eye!='up' else (7,12);k=.82 if eye!='wide' else .5
        L(DARK,multi(ov(H,92+o[0],706+o[1],r[0]*k,r[1]*k),ov(H,-14+o[0],700+o[1],r[0]*k,r[1]*k)));L(PLAST,multi(ov(H,100+o[0],716+o[1],7),ov(H,-6+o[0],710+o[1],7)))
    elif eye=='joy':L(DARK,multi(*[lin([H(p) for p in curve((x-30,692),(x-18,738),(x+18,738),(x+30,692),8)],16) for x in(-14,94)]))
    elif eye=='shut':L(DARK,multi(*[lin([H(p) for p in curve((x-28,712),(x-16,682),(x+16,682),(x+28,712),8)],15) for x in(-14,94)]))
    else:L(DARK,multi(*[lin([H((x+a*26,704+b*26)) for a,b in d],13) for x in(-14,94) for d in(((-1,-1),(1,1)),((-1,1),(1,-1)))]))
    if eye in('joy','wide'):L(DARK,sm([H(p) for p in[(150,602),(206,612),(204,578),(172,562),(146,578)]]))
    # scarf with a loose end
    wv=S*16+(18*math.sin(q/8*4*math.pi) if q is not None else (60 if pose=='jump' else 0))
    L(SCARF,multi(sm([U(p) for p in[(-104,586),(0,556),(112,584),(120,524),(10,498),(-108,526)]]),lin([U(p) for p in curve((-80,545),(-150,540),(-190,500+wv),(-255,510+wv*1.6),8)],[50,50,48,46,44,42,42,44,48])))
    # lantern and near arm
    fc=FLAME if lit else STONES
    L(DARK,multi(lin([LM(p) for p in curve((-40,-70),(-44,10),(44,10),(40,-70),8)],10),po([LM(p) for p in[(-62,-66),(-30,-34),(30,-34),(62,-66)]]),po([LM(p) for p in[(-58,-196),(58,-196),(58,-176),(-58,-176)]])))
    L(fc,po([LM(p) for p in[(-46,-68),(46,-68),(50,-178),(-50,-178)]]))
    L(PLAST if lit else DARK,sm([LM(p) for p in[(0,-88-S*8),(20,-128),(14,-164),(-14,-164),(-20,-128)]]));L(DARK,multi(*[lin([LM(p) for p in((x,-66),(x*1.06,-178))],8) for x in(-46,46)]))
    ah=(sh[0]+110,sh[1]-120) if pose=='trip' else hand
    L(COATS,lin([U(p) for p in curve(sh,(sh[0]+20,sh[1]-70),(ah[0]-60,ah[1]-50),ah,9)],60));L(FOX,ov(U,ah[0],ah[1],34))
    if pose=='think':L(FOXS,lin([U(p) for p in curve((-40,460),(30,380),(120,430),(128,556),8)],50))
    # bandages collect with every fall
    if inj>=1:L(PLAST,multi(*[po([H((36+u*c-v*s,772+u*s+v*c)) for u,v in((-46,-15),(46,-15),(46,15),(-46,15))]) for c,s in((.8,.6),(.6,-.8))]))
    if inj>=2:
        L(PLAST,multi(*[po([H(p) for p in q4]) for q4 in([(66,905),(116,890),(112,866),(64,882)],[(60,868),(114,850),(114,828),(58,846)])],*[po([U(p) for p in q4]) for q4 in([(-70,300),(100,270),(104,300),(-66,330)],)]))
        L(SCARF,ov(U,20,300,10))
    # what's on his mind
    sp=lambda x,y,r:po([T((x+math.cos(a)*(r if i%2==0 else r*.3),y+math.sin(a)*(r if i%2==0 else r*.3))) for i,a in enumerate([math.pi/2-i*math.pi/4 for i in range(8)])])
    if pose=='cheer':L(STAR,multi(sp(-230,850,46+16*S),sp(330,980,56-16*S),sp(-120,1050,34+14*S),sp(400,520,38+14*S)))
    if pose=='bow':L(STAR,multi(sp(-120,820,60+18*S),sp(60,960,40-14*S),sp(-260,640,36-14*S)))
    if pose=='trip':L(STAR,multi(*[sp(760+130*math.cos(2*math.pi*(t+i/3)),400+34*math.sin(2*math.pi*(t+i/3)),40) for i in range(3)]))
    if pose=='think':
        b=S*14;L(STAR,multi(lin([T((x+30,y+b)) for x,y in curve((215,985),(222,1105),(372,1085),(334,975),10)+[(296,930),(292,890)]],36),ov(T,322,822+b,24)))
    if pose=='wob':L(FIXC,multi(*[sm([T(p) for p in[(x,y+34),(x+17,y-6),(x,y-24),(x-17,y-6)]]) for x,y in((-190,860+S*16),(-235,740-S*16),(300,900-S*14))]))
    return out
