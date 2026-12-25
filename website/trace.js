// Turns any picture into a few flat, layered shapes that a font can hold.
(function(root){
function trace(img,{colors=6,cut=true}={}){
 const iw=img.naturalWidth||img.width||512,ih=img.naturalHeight||img.height||512,k=400/Math.max(iw,ih),w=Math.max(8,Math.round(iw*k)),h=Math.max(8,Math.round(ih*k)),P=4,W=w+2*P,H=h+2*P,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});cx.imageSmoothingQuality='high';cx.drawImage(img,P,P,w,h);const D=cx.getImageData(0,0,W,H).data,N=W*H,on=new Uint8Array(N);let full=0;
 for(let i=0;i<N;i++){on[i]=D[4*i+3]>127?1:0;full+=on[i]}
 const at=(x,y)=>y*W+x;let removed=false;
 if(cut&&full>w*h*.97){ // no transparency: clear the plain colour that touches the edges
  const cs=[[P+1,P+1],[W-P-2,P+1],[P+1,H-P-2],[W-P-2,H-P-2]].map(([x,y])=>4*at(x,y)),m=[0,1,2].map(c=>cs.reduce((a,i)=>a+D[i+c],0)/4),d=i=>Math.hypot(D[4*i]-m[0],D[4*i+1]-m[1],D[4*i+2]-m[2]);
  if(cs.every(i=>d(i/4)<30)){const q=[];for(let x=P;x<W-P;x++)q.push(at(x,P),at(x,H-P-1));for(let y=P;y<H-P;y++)q.push(at(P,y),at(W-P-1,y));while(q.length){const i=q.pop();if(!on[i]||d(i)>44)continue;on[i]=0;removed=true;q.push(i-1,i+1,i-W,i+W)}}}
 const px=[];for(let i=0;i<N;i++)if(on[i])px.push(i);if(px.length<60)throw Error('That picture looks empty. Try one with a clear shape.');
 // find the main colours
 const bins=new Map();for(const i of px){const b=(D[4*i]>>4)<<8|(D[4*i+1]>>4)<<4|D[4*i+2]>>4;bins.set(b,(bins.get(b)||0)+1)}
 const top=[...bins].sort((a,b)=>b[1]-a[1]).map(([b,n])=>[(b>>8)*16+8,(b>>4&15)*16+8,(b&15)*16+8,n]);let C=[];for(const t of top){if(C.length>=colors)break;if(C.every(c=>Math.hypot(c[0]-t[0],c[1]-t[1],c[2]-t[2])>48))C.push(t.slice(0,3))}
 const near=(i)=>{let b=0,bd=1e9;for(let c=0;c<C.length;c++){const x=D[4*i]-C[c][0],y=D[4*i+1]-C[c][1],z=D[4*i+2]-C[c][2],d=x*x+y*y+z*z;if(d<bd){bd=d;b=c}}return b};
 for(let r=0;r<7;r++){const s=C.map(()=>[0,0,0,0]);for(let j=0;j<px.length;j+=2){const i=px[j],b=near(i);s[b][0]+=D[4*i];s[b][1]+=D[4*i+1];s[b][2]+=D[4*i+2];s[b][3]++}C=C.map((c,b)=>s[b][3]?s[b].slice(0,3).map(v=>v/s[b][3]):c)}
 let L=new Int8Array(N).fill(-1);for(const i of px)L[i]=near(i);
 for(let r=0;r<3;r++){const M=L.slice();for(const i of px){const c=new Uint8Array(C.length);let b=L[i],m=0;for(const d of[-W-1,-W,-W+1,-1,0,1,W-1,W,W+1]){const v=L[i+d];if(v>=0&&(c[v]+=d?1:2)>m){m=c[v];b=v}}M[i]=b}L=M}
 const ar=C.map((_,c)=>px.reduce((a,i)=>a+(L[i]===c),0)),ord=C.map((_,c)=>c).filter(c=>ar[c]>px.length*.002).sort((a,b)=>ar[b]-ar[a]),rank=new Int8Array(C.length).fill(0);ord.forEach((c,r)=>rank[c]=r);
 let x0=W,x1=0,y0=H,y1=0;for(const i of px){const x=i%W,y=i/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const mx=(x0+x1)/2,layers=ord.map((c,r)=>{const F=new Float32Array(N);for(const i of px)F[i]=rank[L[i]]>=r?1:0;const cs=loops(blur(F,W,H),W,H).filter(p=>Math.abs(area(p))>7).map(p=>simplify(p,.42)).filter(p=>p.length>2).map(p=>({p:p.map(([x,y])=>[x-mx,y1+.5-y]),o:p.map(()=>1)}));return{c:'#'+C[c].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),s:cs}}).filter(l=>l.s.length);
 // notes for the picture check: is a background left over, and how many separate things are there?
 const sil=layers[0].s.map(c=>area(c.p)),big=sil.reduce((m,v)=>Math.abs(v)>Math.abs(m)?v:m,0),pieces=sil.filter(v=>v*big>0&&Math.abs(v)>Math.abs(big)*.06).length;
 return{w:x1-x0+1,h:y1-y0+1,layers,removed,pieces,boxed:!removed&&full>w*h*.97,src:Math.max(iw,ih),points:layers.reduce((a,l)=>a+l.s.reduce((b,c)=>b+c.p.length,0),0)}}
const blur=(F,W,H)=>{const A=new Float32Array(F.length),B=new Float32Array(F.length);for(let i=1;i<F.length-1;i++)A[i]=(F[i-1]+2*F[i]+F[i+1])/4;for(let i=W;i<F.length-W;i++)B[i]=(A[i-W]+2*A[i]+A[i+W])/4;return B};
const area=p=>p.reduce((a,q,i)=>{const r=p[(i+1)%p.length];return a+q[0]*r[1]-r[0]*q[1]},0)/2;
// marching squares; edges: 0 top, 1 right, 2 bottom, 3 left
const SEG={8:[3,0],7:[0,3],4:[0,1],11:[1,0],2:[1,2],13:[2,1],1:[2,3],14:[3,2],12:[3,1],3:[1,3],6:[0,2],9:[2,0],5:[0,1,2,3],10:[3,0,1,2]};
function loops(F,W,H){const next=new Map(),pt=new Map();for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const i=y*W+x,a=F[i],b=F[i+1],c=F[i+W+1],d=F[i+W],m=(a>.5?8:0)|(b>.5?4:0)|(c>.5?2:0)|(d>.5?1:0),s=SEG[m];if(!s)continue;const id=e=>e===0?2*i:e===1?2*(i+1)+1:e===2?2*(i+W):2*i+1,g=(u,v)=>(.5-u)/(v-u),P=e=>e===0?[x+g(a,b),y]:e===1?[x+1,y+g(b,c)]:e===2?[x+g(d,c),y+1]:[x,y+g(a,d)];for(let k=0;k<s.length;k+=2){next.set(id(s[k]),id(s[k+1]));pt.set(id(s[k]),P(s[k]))}}
 const out=[];while(next.size){const st=next.keys().next().value;let e=st;const p=[];while(next.has(e)){p.push(pt.get(e));const n=next.get(e);next.delete(e);e=n}out.push(p)}return out}
function simplify(p,eps){if(p.length<8)return p;let a=0,far=0,fd=-1;p.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0][0],q[1]-p[0][1]);if(d>fd){fd=d;far=i}});const dp=(s,e,L)=>{const keep=new Set([s,e]),st=[[s,e]];while(st.length){const[i,j]=st.pop(),A=L[i],B=L[j%L.length],dx=B[0]-A[0],dy=B[1]-A[1],n=Math.hypot(dx,dy)||1;let m=0,mi=-1;for(let k=i+1;k<j;k++){const d=Math.abs((L[k][0]-A[0])*dy-(L[k][1]-A[1])*dx)/n;if(d>m){m=d;mi=k}}if(m>eps){keep.add(mi);st.push([i,mi],[mi,j])}}return keep};
 const k=new Set([...dp(0,far,p),...dp(far,p.length,p)]);k.delete(p.length);return[...k].sort((x,y)=>x-y).map(i=>p[i])}
root.traceImage=trace;
})(window);
