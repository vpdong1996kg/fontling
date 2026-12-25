// Fontling engine: letters + character + colours + a ready-made spelling brain -> a real font file.
// Plain script, no dependencies. Works in the page and in Node.
(function(root){
const {sin,cos,abs,PI,hypot,round,min,max}=Math;
// ---------------------------------------------------------------- shapes
// A contour is {p:[[x,y]...], o:[1 on the curve, 0 control]}. A shape is a list of contours.
const cw=P=>{let a=0;for(let i=0,n=P.length;i<n;i++){const q=P[(i+n-1)%n],r=P[i];a+=q[0]*r[1]-r[0]*q[1]}return a>0?[...P].reverse():P};
const poly=P=>[{p:cw(P),o:P.map(()=>1)}];
const smooth=P0=>{const P=cw(P0),n=P.length,p=[],o=[];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i];p.push([(a[0]+b[0])/2,(a[1]+b[1])/2],b);o.push(1,0)}return[{p,o}]};
const ovalM=(M,x,y,rx,ry=rx,r=0)=>{const K=1/cos(PI/8),c=cos(r),s=sin(r),P=[];for(let i=0;i<8;i++){const a=-(i+.5)*PI/4,u=cos(a)*rx*K,v=sin(a)*ry*K;P.push(M([x+u*c-v*s,y+u*s+v*c]))}return smooth(P)};
const I=p=>p,oval=(x,y,rx,ry,r)=>ovalM(I,x,y,rx,ry,r);
const line=(P,w)=>{const W=Array.isArray(w)?w:P.map(()=>w),L=[],R=[];P.forEach(([x,y],i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1,h=W[i]/2;L.push([x-dy/d*h,y+dx/d*h]);R.push([x+dy/d*h,y-dx/d*h])});return[...poly([...L,...R.reverse()]),...oval(...P[0],W[0]/2),...oval(...P[P.length-1],W[W.length-1]/2)]};
const curve=(a,b,c,d,n=9)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
const turn=(a,cx,cy,dx=0,dy=0)=>{a*=PI/180;const c=cos(a),s=sin(a);return p=>[cx+(p[0]-cx)*c-(p[1]-cy)*s+dx,cy+(p[0]-cx)*s+(p[1]-cy)*c+dy]};
const map=(s,M)=>s.map(c=>({p:c.p.map(M),o:c.o}));
const star=(x,y,r)=>poly(Array.from({length:8},(_,i)=>{const a=PI/2-i*PI/4,q=i%2?r*.3:r;return[x+cos(a)*q,y+sin(a)*q]}));
const shade=(h,f)=>'#'+[1,3,5].map(i=>round(min(255,parseInt(h.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
const WALK=q=>q[0]==='w'&&q!=='wob'?+q[1]:null;
// ---------------------------------------------------------------- the fox, drawn by hand
function fox(pose,t,c){
 const mood=pose;if(pose==='love')pose='cheer';const hide=pose==='hide';
 const S=sin(2*PI*t),C=cos(2*PI*t)-1,out=[],q=WALK(pose),D='#1c1230',K='#fff3df',W='#ffffff',FX=c.fur,FS=shade(c.fur,.84),CO=c.coat,CS=shade(c.coat,.7),SCF=c.scarf,ST='#ffe07a',sc=1.5;
 const L=(col,s,k=0)=>out.push({c:col,s,k});let lean=0,lift=0,tail=0,head=0,arm=[150,-40],eye='open',lit=true,feet;const f=q===null?0:q/8*2*PI;
 if(q!==null){feet=[[120*cos(f),max(0,-70*sin(f))],[-120*cos(f),max(0,70*sin(f))]];lift=16*abs(sin(f));lean=-5;tail=12*sin(f);head=3*sin(f*2)}
 else if(pose==='jump'){feet=[[-215,170],[195,215]];lift=210+C*6;lean=-10;tail=-34;eye='joy';arm=[150,120]}
 else if(pose==='cheer'){feet=[[-60,60+C*18],[80,60+C*18]];lift=95-C*26;lean=4;eye='joy';arm=[105,235];tail=20}
 else if(pose==='think'){feet=[[-45,0],[65,0]];head=11+S*2;arm=[140,-75];tail=6;eye='up'}
 else if(pose==='sit'){feet=[[120,8],[215,8]];lift=-165;lean=3;eye='shut';arm=[170,-120];tail=30}
 else if(pose==='bow'){feet=[[-70,0],[60,0]];lean=-34-S*5;head=-8;arm=[215,60];eye='joy';tail=-20}
 else if(hide){feet=[[-60,0],[70,0]];lean=3+C*1.5;head=-4+S*4;arm=[120,-60];eye='wide';tail=-30}
 else if(pose==='wob'){feet=[[20,0],[150+S*16,120]];lean=15+S*7;head=-7;arm=[185,40];eye='wide';tail=-46}
 else{feet=[[-90,70+S*20],[-150,-40-S*20]];eye='dizzy';lit=false;tail=20}
 const trip=pose==='trip',G=trip?turn(-92,0,150,120,-20):I;tail+=S*9;if(q===null)head+=S*1.2;
 const T=p=>[p[0]*sc,p[1]*sc],hip=[0,215+lift],U0=turn(lean,...hip),U=p=>T(G(U0([p[0],p[1]+lift]))),Hd=turn(head,0,560),H=p=>U(Hd(p)),N=p=>T(G(p)),lin=(P,w)=>line(P,Array.isArray(w)?w.map(v=>v*sc):w*sc),E=(M,...a)=>ovalM(M,...a);
 const sh=[62,470],hand=[sh[0]+arm[0],sh[1]+arm[1]],hw=U(hand),sg=(S*13+(q===null?0:9*sin(q/8*4*PI)))*PI/180;
 const LM=trip?p=>T([930-p[1],52+p[0]]):p=>[hw[0]+(p[0]*cos(sg)-p[1]*sin(sg))*sc,hw[1]+(p[0]*sin(sg)+p[1]*cos(sg))*sc];
 if(lit)for(const[a,r]of[['16',450],['16',370],['20',290],['20',215],['34',150]])L('#ffd98a'+a,E(LM,0,-128,r*(1+.05*S)));
 if(pose==='jump'||pose==='cheer')L('#00000040',E(T,0,4,150,16));
 const b=[-95,275],ta=tail*PI/180,R=(x,y)=>[b[0]+x*cos(ta)-y*sin(ta),b[1]+x*sin(ta)+y*cos(ta)],tc=curve(b,R(-150,-40),R(-270,30),R(-250,235),14).map(([x,y],i)=>[x,y+S*3*i/4]),tw=[36,52,70,88,102,112,118,120,116,108,96,80,60,38,16];
 L(FS,lin(tc.map(U),tw));L(FX,lin(tc.map(([x,y])=>U([x+10,y+12])),tw.map(w=>w*.78)));L(K,lin(tc.slice(10).map(U),tw.slice(10)));
 const leg=(hx,ft)=>{const h=U([hx,232]),g=N(ft),kx=(h[0]+g[0])/2+26*sc,ky=(h[1]+g[1])/2+8*sc;return[...lin(curve(h,[(h[0]+kx)/2,(h[1]+ky)/2],[kx,ky],[g[0],g[1]+34*sc],8),46),...smooth([[-34,52],[26,52],[78,22],[74,-2],[-38,-2]].map(([a,d])=>[g[0]+a*sc,g[1]+d*sc]))]};
 L(D,leg(-42,feet[0]));
 const fa={cheer:[-150,190],wob:[-190,90],jump:[-190,60],trip:[120,150],bow:[-150,70]}[pose]||[-70-(q===null?0:40*sin(f)),-150];
 if(pose!=='think')L(CS,lin(curve([-40,470],[-60,430],[-40+fa[0]*.7,470+fa[1]*.6],[-40+fa[0],470+fa[1]],8).map(U),58));
 const fly=q!==null?-22*(sin(q/4*2*PI)*.6+.6):pose==='jump'?-70:S*8;
 L(CO,smooth([[-84,560],[84,560],[118,420],[140,238],[60,205],[-60,208],[-158+fly,214-fly*.35],[-118,400]].map(U)));L(CS,smooth([[-84,555],[-40,550],[-52,400],[-40,215],[-70,207],[-158+fly,214-fly*.35],[-118,400]].map(U)));
 L(K,[...E(U,72,400,11),...E(U,80,330,11)]);L(D,leg(48,feet[1]));
 if(pose==='sit')L(CO,smooth([[-90,300],[70,320],[150,250],[130,170],[-60,160],[-130,190]].map(U)));
 L(FX,[...poly([[-112,720],[-126,935],[18,800]].map(H)),...poly([[12,800],[92,950],[132,745]].map(H)),...smooth([[-128,650],[-100,775],[10,815],[120,762],[208,682],[262,640],[248,596],[150,566],[20,546],[-100,574]].map(H))]);
 L(D,[...poly([[-124,925],[-119,862],[-84,892]].map(H)),...poly([[92,940],[66,892],[104,880]].map(H))]);L(K,smooth([[-60,560],[10,640],[110,628],[200,650],[262,640],[248,596],[150,564],[20,545]].map(H)));L(D,E(H,256,642,24,20));
 eyes(L,H,eye,[-14,700],[92,706],26,sc,D,W);if(c.hat)santa(L,H,-2,812,150,t,q===null?0:8*sin(f*2),'#d8283a');
 if(eye==='joy'||eye==='wide')L(D,smooth([[150,602],[206,612],[204,578],[172,562],[146,578]].map(H)));
 const wv=S*16+(q!==null?18*sin(q/8*4*PI):pose==='jump'?60:0);
 L(SCF,[...smooth([[-104,586],[0,556],[112,584],[120,524],[10,498],[-108,526]].map(U)),...lin(curve([-80,545],[-150,540],[-190,500+wv],[-255,510+wv*1.6],8).map(U),[50,50,48,46,44,42,42,44,48])]);
 L(D,[...lin(curve([-40,-70],[-44,10],[44,10],[40,-70],8).map(LM),10),...poly([[-62,-66],[-30,-34],[30,-34],[62,-66]].map(LM)),...poly([[-58,-196],[58,-196],[58,-176],[-58,-176]].map(LM))]);
 L(lit?'#ffe9a3':'#55798f',poly([[-46,-68],[46,-68],[50,-178],[-50,-178]].map(LM)));L(lit?W:D,smooth([[0,-88-S*8],[20,-128],[14,-164],[-14,-164],[-20,-128]].map(LM)));L(D,[-46,46].flatMap(x=>lin([[x,-66],[x*1.06,-178]].map(LM),8)));
 const ah=trip?[sh[0]+110,sh[1]-120]:hand;L(CS,lin(curve(sh,[sh[0]+20,sh[1]-70],[ah[0]-60,ah[1]-50],ah,9).map(U),60));L(FX,E(U,...ah,34));
 if(pose==='think')L(FS,lin(curve([-40,460],[30,380],[120,430],[128,556],8).map(U),50));
 plaster(L,H,36,772,1);L(W,[...poly([[66,905],[116,890],[112,866],[64,882]].map(H)),...poly([[60,868],[114,850],[114,828],[58,846]].map(H)),...poly([[-70,300],[100,270],[104,300],[-66,330]].map(U))],2);
 thoughts(L,T,mood,t,ST,[-150,900],[270,900],[760,400]);return out}
// parts every character shares
function eyes(L,H,eye,a,b,r,sc,D,W){const two=(f)=>[...f(a),...f(b)];
 if(eye==='open'||eye==='up'||eye==='wide'){const k=eye==='wide'?1.4:1,o=eye==='up'?[r*.27,r*.46]:[r*.35,r*.08],m=eye==='wide'?.62:1;
  L(W,two(e=>ovalM(H,...e,r*1.22*k,r*1.38*k)));L(D,two(e=>ovalM(H,e[0]+o[0],e[1]+o[1],r*.78*k*m,r*.94*k*m)));L(W,two(e=>ovalM(H,e[0]+o[0]+r*.3,e[1]+o[1]+r*.38,r*.27)))}
 else if(eye==='joy')L(D,two(([x,y])=>line(curve([x-r*1.15,y-r*.4],[x-r*.7,y+r*1.3],[x+r*.7,y+r*1.3],[x+r*1.15,y-r*.4],8).map(H),r*.62*sc)));
 else if(eye==='shut')L(D,two(([x,y])=>line(curve([x-r*1.1,y+r*.3],[x-r*.6,y-r*.9],[x+r*.6,y-r*.9],[x+r*1.1,y+r*.3],8).map(H),r*.58*sc)));
 else L(D,two(([x,y])=>[[-1,-1,1,1],[-1,1,1,-1]].flatMap(v=>line([[x+v[0]*r,y+v[1]*r],[x+v[2]*r,y+v[3]*r]].map(H),r*.5*sc))))}
function santa(L,M,x,y,w,t,sw,c){const S=sin(2*PI*t)*9+sw,k=(u,v)=>M([x+u*w,y+v*w]),tip=[1.02+S*.004,.5-S*.008];L(c,smooth([k(-.5,0),k(-.46,.42),k(-.2,.86),k(.22,1.04),k(.66,.92),k(...tip),k(.8,.6),k(.5,.66),k(.52,.3),k(.5,0)]));L(shade(c,.78),smooth([k(.5,0),k(.5,.34),k(.48,.68),k(.82,.62),k(...tip),k(.62,.8),k(.3,.6),k(.24,0)]));L('#ffffff',smooth([k(-.6,-.12),k(-.62,.08),k(-.44,.18),k(0,.13),k(.44,.18),k(.62,.08),k(.6,-.12),k(.42,-.17),k(0,-.12),k(-.42,-.17)]));L('#ffffff',ovalM(M,x+(tip[0]+.03)*w,y+(tip[1]-.06)*w,.17*w))}
function plaster(L,H,x,y,s){L('#ffffff',[[.8,.6],[.6,-.8]].flatMap(([c,k])=>poly([[-46,-15],[46,-15],[46,15],[-46,15]].map(([u,v])=>H([x+(u*c-v*k)*s,y+(u*k+v*c)*s])))),1)}
const C2=t=>sin(2*PI*t);
function thoughts(L,T,pose,t,ST,l,r,d){const S=sin(2*PI*t),s=(x,y,z)=>star(...T([x,y]),z*1.4);
 if(pose==='love'){const h=(x,y,z)=>smooth([[0,-1],[-1.05,-.05],[-1.15,.75],[-.55,1.1],[0,.6],[.55,1.1],[1.15,.75],[1.05,-.05]].map(([a,c])=>T([x+a*z,y+c*z])));L('#ff4f79',[...h(l[0]-70,l[1]-60+C2(t)*26,54),...h(r[0]+80,l[1]+40-C2(t)*26,64),...h(l[0]+40,l[1]+150+C2(t)*18,38)])}
 if(pose==='hide')L('#8fdcff',[[l[0]+10,l[1]+20+S*14],[r[0]-10,l[1]+70-S*14]].flatMap(([x,y])=>smooth([[x,y+34],[x+17,y-6],[x,y-24],[x-17,y-6]].map(T))));
 if(pose==='cheer')L(ST,[...s(l[0]-60,l[1]-40,46+16*S),...s(r[0]+60,l[1]+80,56-16*S),...s(l[0]+30,l[1]+150,34+14*S),...s(r[0]+130,l[1]-380,38+14*S)]);
 if(pose==='bow')L(ST,[...s(l[0]+20,l[1]-80,60+18*S),...s(l[0]+200,l[1]+60,40-14*S),...s(l[0]-110,l[1]-260,36-14*S)]);
 if(pose==='trip')L(ST,[0,1,2].flatMap(i=>s(d[0]+130*cos(2*PI*(t+i/3)),d[1]+34*sin(2*PI*(t+i/3)),40)));
 if(pose==='think'){const b=S*14,x=r[0]-25,y=r[1]+75;L(ST,[...line([...curve([x,y],[x+7,y+120],[x+157,y+100],[x+119,y-10],10),[x+81,y-55],[x+77,y-95]].map(([a,c])=>T([a,c+b])),50),...ovalM(T,x+77,y-163+b,24)])}
 if(pose==='wob')L('#8fdcff',[[l[0]-40,l[1]-40+S*16],[l[0]-85,l[1]-160-S*16],[r[0]+30,l[1]-S*14]].flatMap(([x,y])=>smooth([[x,y+34],[x+17,y-6],[x,y-24],[x-17,y-6]].map(T))))}
// ---------------------------------------------------------------- any drawing at all, with its own rig
// body: {w,h,layers:[{c,s}]}, feet at y=0, centred on x=0.
// o.j holds the joints as fractions of the body: f face, a0 a1 arms, l0 l1 legs. o.move, o.fall, o.happy, o.hold and o.extra are its habits.
const JOINTS={f:[.05,.6],a0:[-.44,.42],a1:[.44,.42],l0:[-.2,.05],l1:[.2,.05],h:[0,.93]};
function pal(body,pose,t,o){
 const mood=pose;if(pose==='love')pose='cheer';const hide=pose==='hide';if(hide)o={...o,legs:0,arms:0,hold:'none'};
 const S=sin(2*PI*t),C=cos(2*PI*t)-1,out=[],L=(c,s,k=0)=>out.push({c,s,k}),q=WALK(pose),f=q===null?0:q/8*2*PI,Z=o.size||1,en=o.energy??1,fit=min(1000/body.h,940/body.w)*Z,w=body.w*fit,h=body.h*fit,mv=o.move||'walk',fall=o.fall||'flat',hap=o.happy||'jump',J={...JOINTS,...o.j},trip=pose==='trip';
 const legs=o.legs&&mv!=='float'&&mv!=='roll'&&!(trip&&fall==='melt'),LL=legs?(mv==='waddle'?165:290)*Z:0,D='#1c1230',lw=60*Z,pc=o.prop||'#ff5a7a';
 let lean=0,lift=0,sx=1,sy=1+.014*S*en,eye='open',feet=[[-90,0],[90,0]],arms=[[-150,-190],[150,-190]],cx=0,cy=null,pv=0,jelly=mv==='wobble'?26*en*S:0,twirl=1;
 const step=(a,b)=>{feet=[[a*cos(f),max(0,-b*sin(f))],[-a*cos(f),max(0,b*sin(f))]]},swing=k=>{arms=[[-150+110*k*sin(f),-190+30*abs(sin(f))],[150+110*k*sin(f),-190+30*abs(sin(f))]]};
 if(q!==null){const j=abs(sin(f));
  if(mv==='walk'){step(165*en,105*en);lift=26*j*en;lean=(-4+3*sin(f))*en;swing(en);if(!legs){lift=150*j*en;sy=.92+.13*j;sx=1.06-.09*j;lean=-7*cos(f)*en}}
  if(mv==='hop'){lift=210*j*en;sy*=.88+.2*j;sx=1.08-.12*j;lean=-6*en;feet=[[-80,150*j*en],[80,150*j*en]];arms=[[-170,-150+260*j],[170,-150+260*j]]}
  if(mv==='waddle'){step(105*en,60*en);lift=14*j;lean=13*cos(f)*en;arms=[[-190,-70],[190,-70]]}
  if(mv==='roll'){lean=-q*45;pv=h/2;lift=abs(sin(q*PI/4))*max(0,(hypot(w,h)-h)/2)*.75}
  if(mv==='wobble'){step(140*en,70*en);jelly=62*en*sin(f)+16*S;sy*=1+.06*cos(2*f);sx=1-.05*cos(2*f);swing(.7);if(!legs)lift=30*j}
  if(mv==='float'){lift=130+34*sin(f)+18*S;lean=-9*en;jelly=40*en*sin(f+t*2*PI);arms=[[-200,-60+40*sin(f)],[200,-60-40*sin(f)]]}}
 else if(pose==='idle'){sy=1;jelly=0;lift=mv==='float'?60:0}
 else if(pose==='jump'){feet=[[-290,120],[280,190]];lift=300+C*8;lean=-11*en;sx=.95;sy*=1.07;eye='joy';arms=[[-230,150],[230,190]];if(mv==='roll'){lean=-25;pv=h/2}}
 else if(pose==='cheer'){eye='joy';arms=[[-190,290],[190,290]];feet=[[-90,40+C*25],[110,40+C*25]];lift=120-C*38*en;lean=4;
  if(hap==='twirl'){twirl=cos(2*PI*t);if(abs(twirl)<.1)twirl=t<.5?.12:-.12;lift=90;lean=0;feet=[[-60,60],[60,60]];arms=[[-210,200],[210,200]]}
  if(hap==='dance'){lean=16*S*en;lift=20-C*20;feet=[[-110,0],[110,S>0?90*S:0]];arms=[[-200,120+190*S],[200,120-190*S]]}
  if(hap==='grow'){const g=1.02-C*.13*en;sx=g;sy=g;lift=0;lean=0;feet=[[-110,0],[110,0]];arms=[[-250,120],[250,120]]}}
 else if(hide){eye='wide';lift=max(-120,790-J.f[1]*h)+14*C;lean=3*S}
 else if(pose==='think'){feet=[[-90,0],[100,0]];lean=7+S*2;eye='up';arms=[[-150,-190],[60,130]]}
 else if(pose==='sit'){feet=[[180*Z,14],[330*Z,14]];lift=-LL+20;lean=3;eye='shut';arms=[[-150,-200],[130,-200]]}
 else if(pose==='bow'){lean=-30-S*5;eye='joy';arms=[[-230,110],[210,-60]]}
 else if(pose==='wob'){feet=[[20,0],[230+S*20,190]];lean=15+S*8*en;eye='wide';arms=[[-250,110+S*30],[250,130-S*30]];if(mv==='wobble')jelly=80*S*en}
 else{eye='dizzy';arms=[[-60,190],[120,150]];
  if(fall==='flat'){lean=-94;feet=[[-380,300+S*28],[-450,120-S*28]];cx=-170;cy=w*.51+30}
  if(fall==='splat'){sy=.3+.03*S;sx=1.32-.04*S;cy=26;cx=max(0,w*.66-260);feet=[[cx-w*.66-110,24],[cx+w*.66+110,24]];arms=[[-150,60],[150,60]]}
  if(fall==='flip'){lean=180+S*5;cy=h+8;cx=max(0,w*.5-230);feet=[[cx-90+S*70,h+LL*.92],[cx+110-S*70,h+LL*.92]];arms=[[-170,-150],[170,-150]]}
  if(fall==='melt'){sy=.5+.03*S;cy=8;cx=max(0,w*.95-260);arms=[[-190,-60],[190,-60]]}
  if(fall==='daze'){lean=13*S*en;cy=14;cx=max(0,w*.5-250);feet=[[cx+w*.3+130,30],[cx-w*.3-130,30]];arms=[[-170,-170],[170,-170]]}}
 const sg=o.flip?-1:1,flat=trip&&fall==='flat';if(cy===null)cy=LL+lift;const A=turn(lean,0,pv,cx,cy),melt=trip&&fall==='melt',bend=p=>{const k=min(1.2,max(0,p[1]/h));if(melt){const u=1-min(1,k);return[p[0]*(.92+1.05*u*u)+18*S*sin(k*5),p[1]*(.62+.38*k)]}return[p[0]+(mv==='float'?jelly*(1-k)*(1-k)*1.5:jelly*sin(k*2.6)*(.35+k*.65)),p[1]]},B=p=>{const b=bend(p);return A([b[0]*sx*twirl,b[1]*sy])},BF=p=>B([p[0]*fit*sg,p[1]*fit]),at=(j,dx=0,dy=0)=>[J[j][0]*w+dx,J[j][1]*h+dy];
 if(pose==='jump'||pose==='cheer'||mv==='float'&&!trip)L('#00000030',oval(cx,6,min(w*.42,300)*(mv==='float'&&q!==null?.7-.1*sin(f):1),20));
 const extra=o.extra;if(melt){const m=body.layers[0].c;L(shade(m,.86),smooth([[-1.12,.0],[-1.0,.07],[-.6,.1],[0,.12],[.55,.1],[1.02,.07],[1.15,0],[.8,-.035],[.2,-.05],[-.5,-.05],[-.95,-.03]].map(([x,y])=>[cx+x*w*(1+.03*S),y*h*.8+10])))}
 if(extra==='cape'){const u=(q!==null?60*sin(f):0)+34*S,a=at('a0'),b=at('a1');L(shade(pc,.78),smooth([[a[0]*.8,a[1]+h*.12],[b[0]*.8,b[1]+h*.12],[b[0]*.9,h*.1],[a[0]*.4,h*.02+u*.3],[a[0]-w*.3-60-u,h*.06+u*.5],[a[0]*1.1-30,h*.3]].map(B)))}
 if(extra==='tail'){const a=[-w*.26,h*.14],k=30*S+(q!==null?46*sin(f):0),P=curve(a,[a[0]-160*Z,a[1]-60],[a[0]-300*Z,a[1]+60+k],[a[0]-250*Z,a[1]+300*Z+k],12);L(pc,line(P.map(B),P.map((_,i)=>(38+34*sin(i/12*PI))*Z)))}
 if(extra==='wings'){const u=((q!==null?26*sin(f*2):0)+22*S)*en*PI/180;for(const s of[-1,1]){const a=at(s<0?'a0':'a1',0,h*.1),R=(x,y)=>[a[0]*.8+s*(x*cos(u)-y*sin(u)),a[1]+x*sin(u)+y*cos(u)];L(s<0?shade(pc,.82):pc,smooth([R(-20,-30),R(90*Z,150*Z),R(250*Z,250*Z),R(330*Z,150*Z),R(250*Z,30*Z),R(270*Z,-50*Z),R(120*Z,-70*Z)].map(B)))}}
 if(extra==='antenna')for(const s of[-1,1]){const k=20*S+(q!==null?26*sin(f):0),P=curve([s*w*.11,h*.93],[s*w*.12,h*1.06],[s*w*.2+k*.5,h+90*Z],[s*w*.24+k,h+170*Z],8);L(o.limb,line(P.map(B),22*Z));L(pc,ovalM(B,P[8][0],P[8][1]+14,36*Z))}
 if(extra==='lights'){const HB=k=>B([k[0]/560*w,k[1]/880*h]),an='#f0cf9c',u=5*S+(q!==null?9*sin(f*2):0),P=s=>[[s*78,850],[s*120,960],[s*206,1040],[s*214,1180]];
  for(const s of[-1,1])L(an,[...line(curve(...P(s),9).map(HB),50*Z),...line([[s*142,985],[s*92,1075],[s*88,1140]].map(HB),40*Z),...line([[s*200,1040],[s*290,1078],[s*318,1140]].map(HB),40*Z)]);
  const off=trip,wire=[[-318,1150],[-214,1185],[-88,1145],[0,1000+u],[88,1145],[214,1185],[318,1150]],BC=['#ff3b4e','#ffd02e','#35c46a','#ff3b4e','#ffd02e','#35c46a','#ff3b4e'];L('#0f5a34',line(wire.map(HB),9*Z));
  wire.forEach(([x,y],i)=>{const on=i%2?S:-S,c=off?'#4b4f58':BC[i],y2=y-20;if(!off)if(mood==='love'||pose==='cheer')L(c+'48',ovalM(HB,x,y2,78+16*on));L(c,ovalM(HB,x,y2,off?26:34+4*on,off?34:44+4*on))});
  if(off)L('#ffd02e',[[-330,1200],[330,1215]].flatMap(([x,y],i)=>{const k=1+(i?S:-S)*.35;return poly([[x,y+60*k],[x+30*k,y+58*k],[x+8,y+14*k],[x+36*k,y+16*k],[x-14*k,y-62*k],[x,y-10*k],[x-26*k,y-8*k]].map(HB))}))}
 const leg=(n,g)=>{const a=B(at(n)),kx=(a[0]+g[0])/2+(trip?0:44*Z),ky=(a[1]+g[1])/2+14;return[...line(curve(a,[(a[0]+kx)/2,(a[1]+ky)/2],[kx,ky],[g[0],g[1]+(trip&&fall==='flip'?-10:46*Z)],8),lw),...smooth([[-52,78],[40,78],[122,34],[116,-2],[-58,-2]].map(([u,v])=>[g[0]+u*Z,g[1]+(trip&&fall==='flip'?-v+40:v)*Z]))]};
 // feet are planted under the hips they belong to
 const mid=(J.l0[0]+J.l1[0])/2*w,wide=trip||pose==='sit'?0:(J.l1[0]-J.l0[0]-.4)*w*.5,ft=i=>trip?feet[i]:[feet[i][0]+mid+(i?wide:-wide),feet[i][1]];
 const arm=i=>{const s=i?1:-1,a=at(i?'a1':'a0'),e=[a[0]+arms[i][0]*Z,a[1]+arms[i][1]*Z];return curve(a,[a[0]+s*70*Z,a[1]-20],[(a[0]+e[0])/2+s*70*Z,(a[1]+e[1])/2-30],e,8).map(B)},limb=P=>[...line(P,lw*.82),...oval(...P[8],lw*.68)];
 if(o.arms)L(o.limb,limb(arm(0)));if(legs)L(o.limb,leg('l0',ft(0)));if(o.arms&&pose!=='think')L(o.limb,limb(arm(1)));if(legs&&pose!=='sit')L(o.limb,leg('l1',ft(1)));
 for(const l of body.layers)L(l.c,map(l.s,BF));
 if(legs&&pose==='sit')L(o.limb,leg('l1',ft(1)));
 const fx=J.f[0]*w,fy=J.f[1]*h,r=max(34,min(62,w*.085))*(o.eye||1),ex=max(r*1.55,min(w*.19,150));
 if(o.face){eyes(L,B,eye,[fx-ex,fy],[fx+ex,fy],r,1,D,'#ffffff');const m=fy-r*1.75,mw=r*.75;
  if(eye==='joy'||eye==='wide')L(D,smooth([[fx-mw,m+r*.3],[fx+mw,m+r*.3],[fx+mw*.9,m-r*.6],[fx,m-r*1.05],[fx-mw*.9,m-r*.6]].map(B)));else L(D,line(curve([fx-mw,m],[fx-mw*.5,m-r*.7],[fx+mw*.5,m-r*.7],[fx+mw,m],8).map(B),r*.36));
  L('#ff6f8f70',[...ovalM(B,fx-ex*1.62,fy-r*1.35,r*.72,r*.46),...ovalM(B,fx+ex*1.62,fy-r*1.35,r*.72,r*.46)])}
 const nx=body.top?(J.f[0]-body.topAt[0])*body.w*sg:0,ny=body.top?(J.f[1]-body.topAt[1])*body.h:0;for(const l of body.top||[])L(l.c,map(l.s,p=>BF([p[0]+nx,p[1]+ny]))); // noses and such, over the face
 if(o.arms&&pose==='think'){const a=at('a1');L(o.limb,line(curve(a,[a[0]+90*Z,a[1]-140*Z],[a[0]*.8+60*Z,a[1]-60*Z],[fx+w*.12,fy-r*2.9],8).map(B),lw*.82))}
 // what it carries hangs from the hand and lags behind it
 const hd=o.hold;if(hd&&hd!=='none'&&!trip&&pose!=='think'){const H=o.arms?arm(1)[8]:B(at('a1',50*Z,-60*Z)),g=(S*9+(q!==null?10*sin(f):0))*en,K=turn(g,0,0,H[0],H[1]),k=(x,y)=>K([x*Z,y*Z]),W='#ffffff',dk=shade(pc,.78);
  if(hd==='flag'){L(D,line([k(0,-60),k(0,330)],18*Z));L(pc,smooth([k(4,330),k(120,345+16*S),k(250,315-16*S),k(240,215-14*S),k(120,215+14*S),k(4,185)]))}
  if(hd==='balloon'){L(D,line(curve(k(0,0),k(20,120),k(-20+S*14,240),k(10,360),8),9*Z));L(pc,[...ovalM(K,10*Z,480*Z,105*Z,128*Z),...poly([k(-14,340),k(34,340),k(10,372)])]);L('#ffffffa0',ovalM(K,-26*Z,528*Z,22*Z,34*Z,.4))}
  if(hd==='umbrella'){L(D,line([k(0,-70),k(0,360)],16*Z));L(pc,poly([...Array.from({length:13},(_,i)=>k(-230*cos(i/12*PI),330+170*sin(i/12*PI))),k(155,300),k(78,332),k(0,300),k(-78,332),k(-155,300)]));L(dk,poly([k(0,500),k(78,332),k(0,300),k(-78,332)]))}
  if(hd==='lamp'){for(const[a,z]of[['1c',250],['2c',160]])L('#ffcf70'+a,ovalM(K,0,-120*Z,z*Z*(1+.05*S)));L(D,[...poly([k(-52,-50),k(-26,-14),k(26,-14),k(52,-50)]),...poly([k(-50,-190),k(50,-190),k(50,-168),k(-50,-168)])]);L('#fff0b8',poly([k(-42,-52),k(42,-52),k(42,-170),k(-42,-170)]));L(pc,smooth([k(0,-72-9*S),k(18,-112),k(12,-152),k(-12,-152),k(-18,-112)]))}
  if(hd==='pencil'){const P=[[-22,-150],[22,-150],[22,190],[-22,190]].map(p=>k(...p));L(pc,poly(P));L('#f6d3a4',poly([k(-22,190),k(22,190),k(0,258)]));L(D,poly([k(-8,234),k(8,234),k(0,258)]));L(W,poly([k(-22,-150),k(22,-150),k(22,-118),k(-22,-118)]))}
  if(hd==='candy'){const P=[k(0,-120),k(0,40),k(0,200),...Array.from({length:9},(_,i)=>k(62-62*cos(i/8*PI),200+62*sin(i/8*PI))),k(124,160)];L(W,line(P,46*Z));const n=P.length;L(pc,[0,1,2,3,4,5,6].flatMap(i=>{const u=(i+.5)/7*(n-1),a=Math.floor(u),v=u-a,p=[P[a][0]+(P[a+1][0]-P[a][0])*v,P[a][1]+(P[a+1][1]-P[a][1])*v],dx=P[a+1][0]-P[a][0],dy=P[a+1][1]-P[a][1],m=hypot(dx,dy)||1,X=dx/m,Y=dy/m,r=23*Z,s=11*Z,g=9*Z;return poly([[p[0]-Y*r-X*(s+g),p[1]+X*r-Y*(s+g)],[p[0]-Y*r+X*(s-g),p[1]+X*r+Y*(s-g)],[p[0]+Y*r+X*(s+g),p[1]-X*r+Y*(s+g)],[p[0]+Y*r-X*(s-g),p[1]-X*r-Y*(s-g)]])}))}
  if(hd==='gift'){const b=(x0,y0,x1,y1)=>poly([k(x0,y0),k(x1,y0),k(x1,y1),k(x0,y1)]);L(pc,b(-92,-30,92,130));L(dk,b(-92,-30,-40,130));L(pc,b(-106,118,106,170));L('#ffd84a',[...b(-18,-30,18,170),...smooth([k(0,168),k(-70,250+6*S),k(-96,196),k(-50,168)]),...smooth([k(0,168),k(70,250-6*S),k(96,196),k(50,168)])])}
  if(hd==='heart')L(pc,smooth([k(0,-10),k(-95,80),k(-105,170),k(-50,205),k(0,160+12*S),k(50,205),k(105,170),k(95,80)]))}
 if(extra==='hat'){const a=at('h');santa(L,B,a[0],a[1],w*(o.hs||.55),t,(q!==null?10*sin(f*2):0)*en,o.hatc||pc)}
 const px=o.face?fx+ex*.9:w*.12,py=o.face?min(h*.9,fy+r*2.7):h*.72;plaster(L,B,px,py,1.35);L('#ffffff',poly([[-w*.3,h*.17],[w*.22,h*.09],[w*.24,h*.125],[-w*.28,h*.205]].map(B)),2);plaster((c,s)=>L(c,s,2),B,px-ex*2.1,py-r*.5,1.1);
 const dz=flat?[cx+h*.8,w*1.02+130]:fall==='splat'?[cx,h*.3+190]:fall==='flip'?[cx+w*.5+90,h*.5]:fall==='melt'?[cx,h*.5+(o.extra==='hat'?w*.55:0)+150]:[cx,h+110];
 thoughts(L,I,mood,t,o.star||'#ffb400',[-w/2-70,LL+h*.86],[w/2+60,LL+h*.86],dz);return out}
// Read a drawing and rig it: arms at its real edges, legs under its base, face on its widest calm part, habits to suit its build.
function autoRig(b,seed=0){
 const C=b.layers.flatMap(l=>l.s),span=y=>{let a=1e9,z=-1e9;for(const c of C)for(let i=0,n=c.p.length;i<n;i++){const p=c.p[i],q=c.p[(i+1)%n];if((p[1]>y)!==(q[1]>y)){const x=p[0]+(y-p[1])*(q[0]-p[0])/(q[1]-p[1]);a=min(a,x);z=max(z,x)}}return z>a?[a/b.w,z/b.w]:null},cl=(v,a,z)=>min(z,max(a,v)),near=y=>span(y*b.h)||span((y+.05)*b.h)||[-.4,.4];
 let fy=.6,best=-1;for(let y=.38;y<=.8;y+=.03){const s=span(y*b.h);if(!s)continue;const v=(s[1]-s[0])-abs(y-.62)*.55;if(v>best){best=v;fy=y}}const W=y=>{const s=near(y);return s[1]-s[0]};let neck=0,deep=.93;for(let y=.36;y<=.84;y+=.02){let up=0,dn=0,uy=0;for(let k=y+.04;k<=.97;k+=.02)if(W(k)>up){up=W(k);uy=k}for(let k=y-.04;k>=.1;k-=.02)dn=max(dn,W(k));const v=W(y)/min(up,dn);if(up>.3&&v<deep){deep=v;neck=y;fy=uy}}
 const F=near(fy),ay=neck?cl(neck-.1,.2,.62):cl(fy-.2,.2,.62),A=near(ay),G=near(.05),gw=max(.16,min(.62,G[1]-G[0])),gm=(G[0]+G[1])/2,R=v=>round(v*1000)/1000;
 const area=C.length?abs(b.layers[0].s.reduce((s,c)=>s+c.p.reduce((a,q,i)=>{const r=c.p[(i+1)%c.p.length];return a+q[0]*r[1]-r[0]*q[1]},0)/2,0))/(b.w*b.h):.7,q=b.w/b.h,ball=q>.86&&q<1.16&&area>.7&&area<.84;
 let h=2166136261+seed*7919;for(const c of C.slice(0,12))for(const p of c.p.slice(0,9))h=Math.imul(h^round(p[0]*7+p[1]*13),16777619);const pick=(a,k)=>a[((h>>>k)&1023)%a.length];
 const tp=near(.9),hs=cl((near(.84)[1]-near(.84)[0])*.95,.28,.8);return{hs:R(hs),j:{h:[R((tp[0]+tp[1])/2),.92],f:[R(cl((F[0]+F[1])/2+.04,-.3,.3)),R(fy)],a0:[R(A[0]+.03),R(ay)],a1:[R(A[1]-.03),R(ay)],l0:[R(gm-gw*.3),.05],l1:[R(gm+gw*.3),.05]},move:pick(ball?['walk','hop','roll']:q>1.2?['waddle','hop']:q<.55?['hop','wobble','walk']:['walk','waddle','hop','wobble'],2),fall:pick(['flat','splat','flip','daze'],9),happy:pick(['jump','twirl','dance','grow'],14),energy:[.85,1,1.2][(h>>>20)%3]}}
// ready-made bodies
const PENCIL={w:330,h:1010,layers:[['#ff8fa3',smooth([[-150,0],[150,0],[165,30],[165,130],[-165,130],[-165,30]])],['#e36d86',smooth([[-150,0],[-60,0],[-70,60],[-70,130],[-165,130],[-165,30]])],['#c9d3dd',poly([[-165,105],[165,105],[165,215],[-165,215]])],['#93a2b1',[...poly([[-165,128],[165,128],[165,144],[-165,144]]),...poly([[-165,176],[165,176],[165,192],[-165,192]])]],['#ffc933',poly([[-165,215],[165,215],[165,700],[-165,700]])],['#eda51a',poly([[-165,215],[-75,215],[-75,700],[-165,700]])],['#ffdf7d',poly([[85,215],[165,215],[165,700],[85,700]])],['#f6d3a4',poly([[-165,690],[-120,735],[-75,695],[0,740],[85,695],[125,735],[165,690],[48,925],[-48,925]])],['#dcae76',poly([[-165,690],[-120,735],[-75,695],[-48,925]])],['#2b2f45',smooth([[-58,900],[0,925],[58,900],[30,965],[0,1020],[-30,965]])]].map(([c,s])=>({c,s}))};
const pearl=[[-120,48],[-60,40],[0,46],[62,40],[120,50],[-92,98],[-30,92],[34,96],[96,100],[-128,146],[-62,150],[4,142],[72,150],[132,142],[-20,196],[-96,200],[104,196]];
const BOBA={w:560,h:1010,layers:[['#ff5c8a',poly([[60,640],[118,640],[196,1010],[136,1010]])],['#d93b6c',poly([[60,640],[84,640],[160,1010],[136,1010]])],['#f1c9a0',poly([[-190,0],[190,0],[252,660],[-252,660]])],['#e0ae7e',poly([[-190,0],[-120,0],[-165,660],[-252,660]])],['#fbe7cf',poly([[-240,530],[-200,505],[-150,540],[-90,500],[-20,545],[50,505],[120,545],[180,505],[240,530],[252,660],[-252,660]])],['#43201f',pearl.flatMap(([x,y])=>oval(x,y,31))],['#7a4a45',pearl.flatMap(([x,y])=>oval(x+9,y+10,8))],['#fffaf2',[...smooth([[-255,665],[-240,790],[-120,862],[0,872],[120,862],[240,790],[255,665],[0,655]])]],['#ffe3ec',poly([[-280,640],[280,640],[280,700],[-280,700]])],['#ffffff',poly([[165,120],[190,120],[222,460],[196,460]])]].map(([c,s])=>({c,s}))};
const SNOW={w:600,h:920,layers:[['#ffffff',[...oval(0,275,300,275),...oval(0,690,218,215)]],['#cfe0f3',[...smooth([[-300,275],[-250,455],[-120,530],[-190,400],[-215,240],[-130,60],[-40,2],[-180,40],[-285,150]]),...smooth([[-218,690],[-190,820],[-70,900],[-140,790],[-150,660],[-90,540],[-30,480],[-150,530],[-205,610]])]],['#2f8f5b',[...smooth([[-215,560],[-110,505],[0,490],[110,505],[215,560],[222,490],[110,430],[0,415],[-110,430],[-222,490]]),...poly([[70,470],[165,455],[205,235],[120,215]])]],['#d8283a',[...poly([[-150,532],[-95,512],[-105,428],[-165,452]]),...poly([[-28,494],[28,494],[28,412],[-28,412]]),...poly([[100,512],[152,532],[166,452],[108,428]]),...poly([[96,360],[186,340],[194,298],[106,312]])]],['#2a2238',[...oval(0,335,25),...oval(0,245,25),...oval(0,155,25)]]].map(([c,s])=>({c,s}))};
const CARROT=[['#ff8a2a',smooth([[-14,676],[-10,722],[60,712],[176,684],[60,664]])],['#e06a12',smooth([[-14,676],[60,664],[176,684],[60,682]])]].map(([c,s])=>({c,s}));SNOW.top=CARROT;SNOW.topAt=[.03,.77];
// a reindeer who walked into the Christmas lights; the lights themselves are drawn in pal (extra: 'lights')
const DEER={w:560,h:880,layers:[['#a4633a',[...oval(-232,770,92,44,-.42),...oval(232,770,92,44,.42)]],['#f8d9b6',[...oval(-236,768,56,22,-.42),...oval(236,768,56,22,.42)]],['#c07a45',oval(0,255,218,255)],['#a4633a',smooth([[-218,255],[-196,410],[-90,500],[-150,370],[-165,230],[-100,60],[-20,0],[-130,30],[-205,130]])],['#f8e2c0',oval(24,215,128,172)],['#c07a45',oval(0,680,216,200)],['#a4633a',smooth([[-216,680],[-190,800],[-80,876],[-140,780],[-155,660],[-100,550],[-30,484],[-140,520],[-205,600]])],['#f8e2c0',oval(24,618,138,98)],['#d8283a',smooth([[-196,520],[-90,470],[0,458],[90,470],[196,520],[204,450],[100,398],[0,384],[-100,398],[-204,450]])],['#ffc933',oval(0,378,46)],['#a87412',[...oval(0,364,12),...poly([[-5,364],[5,364],[5,334],[-5,334]])]]].map(([c,s])=>({c,s}))};
DEER.top=[['#3a2118',oval(26,686,46,32)],['#ffffffa0',oval(12,698,13,8)]].map(([c,s])=>({c,s}));DEER.topAt=[.03,.83];
// ---------------------------------------------------------------- binary font writing
class Bin{constructor(n=1024){this.b=new Uint8Array(n);this.v=new DataView(this.b.buffer);this.n=0}need(k){if(this.n+k>this.b.length){const c=new Uint8Array(max(this.b.length*2,this.n+k));c.set(this.b);this.b=c;this.v=new DataView(c.buffer)}}
 u8(x){this.need(1);this.b[this.n++]=x;return this}u16(x){this.need(2);this.v.setUint16(this.n,x);this.n+=2;return this}i16(x){this.need(2);this.v.setInt16(this.n,x);this.n+=2;return this}u32(x){this.need(4);this.v.setUint32(this.n,x);this.n+=4;return this}tag(t){for(const c of t)this.u8(c.charCodeAt(0));return this}raw(a){this.need(a.length);this.b.set(a,this.n);this.n+=a.length;return this}pad(){while(this.n&3)this.u8(0);return this}out(){return this.b.slice(0,this.n)}}
const ri=s=>s.map(c=>({p:c.p.map(([x,y])=>[round(x),round(y)]),o:c.o}));
function simple(sh){const w=new Bin(256);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0;for(const c of sh)for(const[x,y]of c.p){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
 w.i16(sh.length).i16(x0).i16(y0).i16(x1).i16(y1);for(const c of sh){n+=c.p.length;w.u16(n-1)}w.u16(0);const fl=[],X=new Bin(256),Y=new Bin(256);let px=0,py=0;
 for(const c of sh)c.p.forEach(([x,y],i)=>{let f=c.o[i]|(fl.length?0:64);const dx=x-px,dy=y-py;px=x;py=y;if(!dx)f|=16;else if(abs(dx)<256){f|=2|(dx>0?16:0);X.u8(abs(dx))}else X.i16(dx);if(!dy)f|=32;else if(abs(dy)<256){f|=4|(dy>0?32:0);Y.u8(abs(dy))}else Y.i16(dy);fl.push(f)});
 w.raw(Uint8Array.from(fl)).raw(X.out()).raw(Y.out());return{d:w.pad().out(),n,box:[x0,y0,x1,y1]}}
function composite(parts,boxes){const w=new Bin(64);let b=[1e9,1e9,-1e9,-1e9];for(const{g,m,x,y}of parts){const q=boxes[g];if(!q)continue;for(const[a,c]of[[q[0],q[1]],[q[2],q[1]],[q[0],q[3]],[q[2],q[3]]]){const X=a*m[0]+c*m[2]+x,Y=a*m[1]+c*m[3]+y;b=[min(b[0],X),min(b[1],Y),max(b[2],X),max(b[3],Y)]}}
 w.i16(-1);b.map(round).forEach(v=>w.i16(v));parts.forEach(({g,m,x,y},i)=>{const id=m[0]===1&&m[3]===1&&!m[1]&&!m[2];w.u16(0x1003|(id?0:0x80)|(i?0:0x400)|(i<parts.length-1?0x20:0)).u16(g).i16(round(x)).i16(round(y));if(!id)m.forEach(v=>w.i16(round(v*16384)))});return{d:w.pad().out(),box:b.map(round)}}
const packed=a=>{const w=new Bin(a.length+8);let i=0;while(i<a.length){if(!a[i]){let j=i;while(j<a.length&&!a[j]&&j-i<64)j++;w.u8(0x80|(j-i-1));i=j}else{const wide=abs(a[i])>127;let j=i;while(j<a.length&&j-i<64&&a[j]&&(wide?1:abs(a[j])<=127))j++;w.u8((wide?0x40:0)|(j-i-1));for(;i<j;i++)wide?w.i16(a[i]):w.u8(a[i]&255)}}return w.out()};
function variation(k){ // k: the same shape at life 0, .25, .5, .75
 const T=[];[[1,0,.25,.5],[2,.25,.5,.75],[3,.5,.75,1]].forEach(([j,a,p,b])=>{const X=[],Y=[];let any=0;k[0].forEach((c,ci)=>c.p.forEach((pt,i)=>{const q=k[j][ci].p[i],x=q[0]-pt[0],y=q[1]-pt[1];if(x||y)any=1;X.push(x);Y.push(y)}));if(any)T.push({r:[p,a,b],d:[packed([...X,0,0,0,0]),packed([...Y,0,0,0,0])]})});if(!T.length)return null;
 const h=new Bin(64),f=v=>h.i16(round(v*16384));h.u16(0x8000|T.length).u16(4+T.length*10);for(const t of T){h.u16(t.d[0].length+t.d[1].length).u16(0xC000);t.r.forEach(f)}h.u8(0);for(const t of T)h.raw(t.d[0]).raw(t.d[1]);return h.pad().out()}
const decode=([d,f,e])=>{let x=0,y=0,i=0;return e.map(z=>{const p=[],o=[];for(;i<=z;i++){x+=d[2*i];y+=d[2*i+1];p.push([x,y]);o.push(+f[i])}return{p,o}})};
const POSE={FW:'wob',FJ:'jump',FT:'trip',FC:'cheer',FQ:'think',FS:'sit',FL:'love',FN:'hide'};
// walk along the top of a letter and lay snow wherever it is flat enough to hold
function snowOn(sh){const pts=sh.map(c=>{const P=[],n=c.p.length;let i=0;while(i<n){const a=c.p[i],b=c.p[(i+1)%n];if(c.o[i]&&!c.o[(i+1)%n]){const d=c.o[(i+2)%n]?c.p[(i+2)%n]:[(b[0]+c.p[(i+2)%n][0])/2,(b[1]+c.p[(i+2)%n][1])/2];for(let k=0;k<6;k++){const t=k/6,u=1-t;P.push([u*u*a[0]+2*u*t*b[0]+t*t*d[0],u*u*a[1]+2*u*t*b[1]+t*t*d[1]])}i+=2}else if(!c.o[i]){const z=c.p[(i+n-1)%n],s=[(z[0]+a[0])/2,(z[1]+a[1])/2],e=c.o[(i+1)%n]?b:[(a[0]+b[0])/2,(a[1]+b[1])/2];for(let k=0;k<6;k++){const t=k/6,u=1-t;P.push([u*u*s[0]+2*u*t*a[0]+t*t*e[0],u*u*s[1]+2*u*t*a[1]+t*t*e[1]])}i++}else{P.push(a);i++}}return P});
 const top=x=>{let m=-1e9;for(const P of pts)for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];if((a[0]>x)!==(b[0]>x))m=max(m,a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]))}return m},out=[];let run=[];const end=()=>{if(run.length>4){const n=run.length-1,U=run.map(([x,y],i)=>[x+(i===0?-14:i===n?14:0),y+8+30*sin(PI*min(1,max(.12,(i+.6)/(n+1.2))))+6*sin(x*.05)]),D=run.map(([x,y])=>[x,y-22-15*abs(sin(x*.034+1))]).reverse();out.push(...smooth([...U,...D]))}run=[]};
 for(let x=5;x<=595;x+=14){const y=top(x);if(y<150||run.length&&abs(y-run[run.length-1][1])>17){end();if(y<150)continue}run.push([x,y])}end();return out}
// Words people chose. The rules hold 48 spare slots that never match; each word takes two of them:
// "not if the word goes on", then "this is a word he loves (or hates)". Longest first, so "cart" is tried before "car".
const cleanWords=(t,n=12)=>[...new Set(String(t||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").split(/[^\p{L}\p{M}\p{N}']+/u).map(w=>w.replace(/^'+|'+$/g,'')).filter(w=>/^[a-z']+$/.test(w)&&w.length>1&&w.length<17))].slice(0,n);
function withWords(gsub,brain,ids,loves=[],hates=[]){
 const L=loves.slice(0,12),W=[...L.map(w=>[w,brain.own.love]),...hates.filter(w=>!L.includes(w)).slice(0,12).map(w=>[w,brain.own.hate])].sort((a,b)=>b[0].length-a[0].length);if(!W.length)return gsub;
 const o=new Bin(gsub.length+20000).raw(gsub),v=new DataView(gsub.buffer,gsub.byteOffset),ll=v.getUint16(8),lk=ll+v.getUint16(ll+2+2*brain.own.own),id=c=>c==="'"?ids.ap:ids['c'+c.charCodeAt(0)],ext=[];let slot=0;
 // offsets inside a rule only point forward, so each rule carries its own copies of what it needs
 const put=(w,act,more)=>{o.pad();const at=o.n,seq=[...w],k=seq.length+(more?1:0),head=6+2+2+2*k+(act===undefined?2:6),b=new Bin(256);b.u16(3).u16(0).u16(1);const covs=[['VT0','VO0','VB0','VX0'].map(n=>ids[n]),...seq.map(c=>c==="'"?[id(c)]:[id(c),id(c.toUpperCase())]),...(more?[[ids.ap,...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c,i)=>i?id(c):c)]:[])],pos={};let off=head;const body=new Bin(256),offs=covs.map(a=>{const key=a.join();if(!(key in pos)){pos[key]=off;a=[...a].sort((x,y)=>x-y);body.u16(1).u16(a.length);a.forEach(x=>body.u16(x));off+=4+2*a.length}return pos[key]});
  b.u16(offs[0]).u16(k);offs.slice(1).forEach(x=>b.u16(x));if(act===undefined)b.u16(0);else b.u16(1).u16(0).u16(act);o.raw(b.out()).raw(body.out());const e=lk+v.getUint16(lk+6+2*slot++);ext.push([e,at-e])};
 for(const[w,act]of W){put(w,undefined,true);put(w,act,false)}
 const r=o.out(),d=new DataView(r.buffer);for(const[e,x]of ext)d.setUint32(e+4,x);return r}
// letters: {char:[deltas,flags,ends]}; draw(pose,t) -> layers; colors; brain {names,core,tables}
function build({letters,draw,colors:c,brain,snow=false,name='Fontling',notes='',loves=[],hates=[]}){
 const ids={};brain.names.forEach((n,i)=>ids[n]=i);const G=new Array(brain.core).fill(null),box={},va={},colr=[],pals=[],pi={};let mp=0,mc=0;
 const col=h=>{h=h.toLowerCase();if(!(h in pi)){pi[h]=pals.length;pals.push(h)}return pi[h]};
 const addS=(sh,g=G.length)=>{sh=ri(sh);const r=simple(sh);G[g]=r.d;box[g]=r.box;mp=max(mp,r.n);mc=max(mc,sh.length);return g},addC=(parts,g=G.length)=>{const r=composite(parts,box);G[g]=r.d;box[g]=r.box;return g};
 const chars={};for(const n of brain.names){const m=/^c(\d+)$/.exec(n);if(m)chars[String.fromCharCode(+m[1])]=n}
 const src=ch=>letters[ch]||letters["'"],one=[1,0,0,1];const base={};for(const ch in chars){const s=src(ch);base[ch]=addS(decode(s),ids[chars[ch]])}base.ap=addS(decode(src("'")),ids.ap);
 const depth=(g,m,x,y)=>addC([1,2,3,4,5].map(j=>({g,m,x:x+j*7,y:y-j*9}))),crack=addS(line(Array.from({length:9},(_,i)=>[300+30*(i%2?-1:1)*(i%3?1:.3),760-i*105]),[5,16,22,26,28,26,22,16,5]));
 const top=ch=>letters[ch]?box[base[ch]][3]:0,hT=top('d')||725,hS=min(hT,top('x')||545);
 const tilt=(a,dy,dx=0)=>{a*=PI/180;const k=cos(a),s=sin(a);return[[k,s,-s,k],300-300*k+250*s+dx,250-300*s-250*k+dy]};
 const V={lit:[one,0,0],red:[one,0,0],t0:tilt(-13,-34),t1:tilt(11,-6),t2:tilt(-6,-58,8),crk:tilt(9,-46)};
 for(const[ch,g]of Object.entries(base)){const nm=ch==='ap'?'ap':chars[ch],letter=ch==='ap'||/[A-Za-z]/.test(ch);const d0=depth(g,one,0,0),sn=snow?snowOn(decode(src(ch==='ap'?"'":ch))):[],cap=sn.length?[[addS(sn),c.snow||'#ffffff']]:[];colr.push([g,letter?[[d0,c.wait2],[g,c.wait]]:[[d0,c.lit2],[g,c.lit],...cap]]);
  if(letter)for(const v in V){const id=ids[nm+'.'+v],[m,x,y]=V[v];addC([{g,m,x,y}],id);const dd=m===one?d0:depth(g,m,x,y),ok=v==='lit';colr.push([id,[[dd,ok?c.lit2:c.bad2],[id,ok?c.lit:c.bad],...(ok?cap:[]),...(v==='crk'?[[crack,'#1c1230']]:[])]])}}
 for(const n of brain.names){const m=/^k(\d+)_(ap|sp|\d+)$/.exec(n);if(!m||m[2]==='sp')continue;const g=m[2]==='ap'?base.ap:base[String.fromCharCode(+m[2])];addC([{g,m:[.62,0,0,.62],x:6+m[1]*364,y:-545}],ids[n]);colr.push([ids[n],[[ids[n],c.fix]]])}
 // the character: draw each pose once, then stand copies of it at each height
 const cache={},frames={},shapeId={};const ph=[0,.25,.5,.75];
 const pose=p=>frames[p]||=(()=>{const k=ph.map(t=>draw(p,t));return k[0].map((l,i)=>{const s=k.map(f=>ri(map(f[i].s,([x,y])=>[x+300,y]))),key=JSON.stringify(s);let g=shapeId[key];if(g===undefined){g=shapeId[key]=addS(s[0]);const v=variation(s);if(v)va[g]=v}return{g,c:l.c,k:l.k}})})();
 const at=(g,y,x=0)=>y||x?cache[g+'@'+y+'/'+x]??=addC([{g,m:one,x,y}]):g;
 for(const n of brain.names){if(n[0]!=='F')continue;const[a,k,h]=n.split('.'),p=/^F\d/.test(a)?'w'+a[1]:a==='FS'&&k==='0'?'bow':POSE[a],Y=round(h?({t:hT,s:hS,l:160}[h]-(a==='FW'?20:0)):{FJ:hS-115,FT:0,FC:hT,FQ:hT,FS:165,FN:0}[a]),dx=a==='FN'?600:0;const L=pose(p).filter(l=>l.k<=+k).map(l=>[at(l.g,Y,dx),l.c]);const id=ids[n];addC([{g:L.find(l=>l[1].length<9)[0],m:one,x:0,y:0}],id);colr.push([id,L])}
 // tables
 const N=G.length;if(N>65500)throw Error('This character has too many shapes. Try a simpler drawing.');const T={},glyf=new Bin(1<<20),loca=new Bin(N*4+4);for(let i=0;i<N;i++){loca.u32(glyf.n);if(G[i])glyf.raw(G[i])}loca.u32(glyf.n);T.glyf=glyf.out();T.loca=loca.out();
 const wide=n=>/^(c\d|ap|sp)/.test(n);let last=0;brain.names.forEach((n,i)=>{if(wide(n))last=i});const nh=last+2,hm=new Bin(N*2+nh*4);for(let i=0;i<N;i++){const l=box[i]?box[i][0]:0;if(i<nh)hm.u16(i===0||wide(brain.names[i]||'')?600:0);hm.i16(l)}T.hmtx=hm.out();
 let bb=[0,-700,3000,2600];let topY=0;for(const[g,L]of colr)if(/^F/.test(brain.names[g]||''))for(const[x]of L)topY=max(topY,box[x][3]);const A=min(3100,max(2330,topY+30)),De=-770;bb[3]=A;T.head=new Bin(54).u32(0x10000).u32(0x10000).u32(0).u32(0x5F0F3CF5).u16(3).u16(1000).u32(0).u32(3870000000).u32(0).u32(3870000000).i16(bb[0]).i16(bb[1]).i16(bb[2]).i16(bb[3]).u16(0).u16(8).i16(2).i16(1).i16(0).out();
 T.hhea=new Bin(36).u32(0x10000).i16(A).i16(De).i16(0).u16(600).i16(0).i16(0).i16(3000).i16(1).i16(0).i16(0).u32(0).u32(0).i16(0).u16(nh).out();
 T.maxp=new Bin(32).u32(0x10000).u16(N).u16(mp).u16(mc).u16(min(65535,mp*5)).u16(min(65535,mc*5)).u16(2).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(5).u16(2).out();
 T['OS/2']=new Bin(96).u16(4).i16(600).u16(400).u16(5).u16(0).i16(650).i16(600).i16(0).i16(75).i16(650).i16(600).i16(0).i16(350).i16(50).i16(300).i16(0).raw(new Uint8Array(10)).u32(1).u32(0).u32(0).u32(0).tag('NONE').u16(0xC0).u16(32).u16(0xFFFF).i16(A).i16(De).i16(0).u16(A).u16(-De).u32(1).u32(0).i16(round(hS)).i16(700).u16(0).u16(32).u16(2).out();
 T.post=new Bin(32).u32(0x30000).u32(0).i16(-100).i16(50).u32(0).u32(0).u32(0).u32(0).u32(0).out();
 const ps=name.replace(/[^A-Za-z0-9]/g,'')||'Fontling',nm=[[0,notes],[1,name],[2,'Regular'],[3,'1.000;'+ps],[4,name],[5,'Version 1.000'],[6,ps+'-Regular'],[256,'Life']],st=new Bin(512),nt=new Bin(256);nt.u16(0).u16(nm.length).u16(6+12*nm.length);for(const[i,s]of nm){nt.u16(3).u16(1).u16(0x409).u16(i).u16(s.length*2).u16(st.n);for(let j=0;j<s.length;j++)st.u16(s.charCodeAt(j))}T.name=nt.raw(st.out()).out();
 T.fvar=new Bin(36).u32(0x10000).u16(16).u16(2).u16(1).u16(20).u16(0).u16(8).tag('LIFE').u32(0).u32(0).u32(0x10000).u16(0).u16(256).out();
 const gv=new Bin(1<<18),go=new Bin(N*4+4);for(let i=0;i<N;i++){go.u32(gv.n);if(va[i])gv.raw(va[i])}go.u32(gv.n);T.gvar=new Bin(1<<18).u16(1).u16(0).u16(1).u16(0).u32(20+go.n).u16(N).u16(1).u32(20+go.n).raw(go.out()).raw(gv.out()).out();
 colr.sort((a,b)=>a[0]-b[0]);const bg=new Bin(),la=new Bin();let nl=0;for(const[g,L]of colr){bg.u16(g).u16(nl).u16(L.length);for(const[x,h]of L){la.u16(x).u16(col(h));nl++}}T.COLR=new Bin().u16(0).u16(colr.length).u32(14).u32(14+bg.n).u16(nl).raw(bg.out()).raw(la.out()).out();
 const cp=new Bin().u16(0).u16(pals.length).u16(1).u16(pals.length).u32(14).u16(0);for(const h of pals){const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));cp.u8(v[2]).u8(v[1]).u8(v[0]).u8(h.length>7?parseInt(h.slice(7,9),16):255)}T.CPAL=cp.out();
 Object.assign(T,brain.tables);T.GSUB=withWords(T.GSUB,brain,ids,loves,hates);const tags=Object.keys(T).sort((a,b)=>a<b?-1:1),n=tags.length,e=Math.floor(Math.log2(n)),F=new Bin(2e6);F.u32(0x10000).u16(n).u16(16<<e).u16(e).u16(n*16-(16<<e));let off=12+16*n;const sum=a=>{let s=0;for(let i=0;i<a.length;i+=4)s=(s+(((a[i]<<24)|((a[i+1]||0)<<16)|((a[i+2]||0)<<8)|(a[i+3]||0))>>>0))>>>0;return s};
 for(const t of tags){F.tag(t).u32(sum(T[t])).u32(off).u32(T[t].length);off+=T[t].length+3&~3}let hp=0;for(const t of tags){if(t==='head')hp=F.n;F.raw(T[t]).pad()}const r=F.out();new DataView(r.buffer).setUint32(hp+8,(0xB1B0AFBA-sum(r))>>>0);return{ttf:r,glyphs:N,colors:pals.length}}
async function deflate(a){const s=new Blob([a]).stream().pipeThrough(new CompressionStream('deflate'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function woff(ttf){const v=new DataView(ttf.buffer,ttf.byteOffset),n=v.getUint16(4),E=[];for(let i=0;i<n;i++){const o=12+16*i,at=v.getUint32(o+8),len=v.getUint32(o+12),raw=ttf.subarray(at,at+len),z=await deflate(raw);E.push({t:ttf.subarray(o,o+4),cs:v.getUint32(o+4),len,d:z.length<len?z:raw})}
 let off=44+20*n;const w=new Bin(1e6);let tot=off;for(const e of E)tot+=e.d.length+3&~3;w.tag('wOFF').u32(0x10000).u32(tot).u16(n).u16(0).u32(12+16*n+E.reduce((a,e)=>a+(e.len+3&~3),0)).u16(1).u16(0);for(let i=0;i<5;i++)w.u32(0);for(const e of E){w.raw(e.t).u32(off).u32(e.d.length).u32(e.len).u32(e.cs);off+=e.d.length+3&~3}for(const e of E)w.raw(e.d).pad();return w.out()}
function zip(files){const tb=Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xEDB88320^(i>>>1):i>>>1;return i>>>0}),crc=a=>{let c=~0;for(const b of a)c=tb[(c^b)&255]^(c>>>8);return~c>>>0},w=new Bin(1e6),cd=new Bin(),en=new TextEncoder();const p2=v=>w.b;let k=0;const le=(b,v,n)=>{for(let i=0;i<n;i++)b.u8((v>>>(8*i))&255)};
 for(const[n,d0]of files){const d=typeof d0==='string'?en.encode(d0):d0,nm=en.encode(n),c=crc(d),at=w.n;const hd=b=>{le(b,20,2);le(b,0x800,2);le(b,0,2);le(b,0,2);le(b,0x5C99,2);le(b,c,4);le(b,d.length,4);le(b,d.length,4);le(b,nm.length,2);le(b,0,2)};le(w,0x04034b50,4);hd(w);w.raw(nm).raw(d);le(cd,0x02014b50,4);le(cd,20,2);hd(cd);le(cd,0,2);le(cd,0,2);le(cd,0,2);le(cd,0,4);le(cd,at,4);cd.raw(nm);k++}
 const at=w.n;w.raw(cd.out());le(w,0x06054b50,4);le(w,0,4);le(w,k,2);le(w,k,2);le(w,cd.n,4);le(w,at,4);le(w,0,2);return w.out()}
async function loadBrain(j){const bin=Uint8Array.from(atob(j.data),c=>c.charCodeAt(0)),raw=new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),tables={};let o=0;j.tags.forEach((t,i)=>{tables[t]=raw.slice(o,o+=j.len[i])});return{names:j.names,core:j.core,own:j.own,tables}}
root.Fontling={build,cleanWords,woff,zip,loadBrain,fox,pal,autoRig,JOINTS,PENCIL,BOBA,SNOW,DEER,shapes:{poly,smooth,oval,line,curve},shade};
})(typeof window==='undefined'?globalThis:window);
