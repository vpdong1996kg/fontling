from lib import *
from fox import *
import pickle,sys,re,time,copy
from fontTools.ttLib.tables import otTables as ot
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.otlLib.builder import buildCoverage
T0=time.time();root,edges,labels,W,FIX,NAMED=pickle.load(open('dawg.pkl','rb'))
S=Src('src/Recursive.ttf',dict(MONO=1,CASL=1,wght=800,slnt=0,CRSV=0));SM=Src('src/Recursive.ttf',dict(MONO=1,CASL=1,wght=700,slnt=0,CRSV=1))
U=lambda c:f'c{ord(c)}';ADV=600;g={};colr={};var={}
low='abcdefghijklmnopqrstuvwxyz';LET=list(low+low.upper());PUN=[c for c in ASCII if c not in LET]+['’','“','”','–','—','…']
# ---------- letters: stone, lit, and four ways to be broken
def rotd(c,a,dy,dx=0,s=1):
    a=math.radians(a);co,si=math.cos(a)*s,math.sin(a)*s;cx,cy=300,250
    return (co,si,-si,co,cx-cx*co+cy*si+dx,cy-cx*si-cy*co+dy)
def pair(n,c,t,face,side,ch=None):
    ch=ch or c
    g[n]=(glyph(lambda p:S.draw(ch,p,t)),ADV);k=n+'.d';g[k]=(glyph(lambda p:[S.draw(ch,p,(*t[:4],t[4]+j*7,t[5]-j*9)) for j in range(1,6)]),0);colr[n]=[(k,side),(n,face)]
I=(1,0,0,1,0,0)
for c in LET+["'"]:
    b='ap' if c=="'" else U(c);pair(b,c,I,STONE,STONES);pair(b+'.lit',c,I,LIT,LITS);pair(b+'.red',c,I,BAD,BADS)
    pair(b+'.t0',c,rotd(c,-13,-34),BAD,BADS);pair(b+'.t1',c,rotd(c,11,-6),BAD,BADS);pair(b+'.t2',c,rotd(c,-6,-58,8),BAD,BADS)
    pair(b+'.crk',c,rotd(c,9,-46),BAD,BADS);x0,y0,x1,y1=S.box(c)
    zz=[(300+30*(-1)**i*(1 if i%3 else .3),760-i*105) for i in range(9)];g[b+'.z']=(glyph(lambda p:line(p,zz,[5,16,22,26,28,26,22,16,5])),0);colr[b+'.crk'].append((b+'.z',DARK))
for c in PUN:pair(U(c),c,I,LIT,LITS)
g['sp']=(glyph(lambda p:None),ADV)
cmap={**{ord(c):U(c) for c in LET+PUN},32:'sp',160:'sp'}
E0=(glyph(lambda p:None),0)
# ---------- the correction, pencilled under the word
SMC=low+low.upper()+"' ";slots=20
def scode(c):return 'ap' if c=="'" else 'sp' if c==' ' else str(ord(c))
used={(i,c) for v in set(FIX.values())|{"you're",'have',"there","their","it's","its","than","too","lose","an","a","effect","your","twice"} for i,c in enumerate(v)}
for i,c in sorted(used):
    n=f'k{i}_{scode(c)}'
    if c==' ':g[n]=E0
    else:g[n]=(glyph(lambda p:SM.draw(c,p,(.62,0,0,.62,6+i*364,-545))),0);colr[n]=[(n,FIXC)]
small=lambda w:' '.join(f'k{i}_{scode(c)}' for i,c in enumerate(w))
# ---------- fox
ztop=lambda c:S.box(c)[3];TALL=[c for c in LET if ztop(c)>600];SHORT=[c for c in LET if c not in TALL];hT,hS=725,545
FSC=1.5
def putfox(name,pose,inj,Y):
    ph=[fox(pose,inj,300,Y,t,FSC) for t in(0,.25,.5,.75)];lay=[]
    for i,(col,fn) in enumerate(ph[0]):
        gs=[glyph(ph[j][i][1]) for j in range(4)];key=(tuple(gs[0].coordinates),tuple(gs[0].endPtsOfContours),tuple(tuple(x.coordinates) for x in gs[1:]))
        k=seen.get(key)
        if not k:
            k=f'fx{len(seen)}';seen[key]=k;g[k]=(gs[0],0);v=[]
            for j,ax in((1,(0,.25,.5)),(2,(.25,.5,.75)),(3,(.5,.75,1))):
                assert len(gs[j].coordinates)==len(gs[0].coordinates),(pose,i)
                d=[(b[0]-a[0],b[1]-a[1]) for a,b in zip(gs[0].coordinates,gs[j].coordinates)]
                if any(abs(x)+abs(y)>0 for x,y in d):v.append(TupleVariation({'LIFE':ax},d+[(0,0)]*4))
            if v:var[k]=v
        lay.append((k,col))
    g[name]=(glyph(lambda p:oval(p,300,Y+400,200,380)),0);colr[name]=lay
seen={};FX=[]
for k in range(3):
    for q in range(8):
        for h,Y in(('t',hT),('s',hS),('l',160)):putfox(f'F{q}.{k}.{h}',f'w{q}',k,Y);FX.append(f'F{q}.{k}.{h}')
    for h,Y in(('t',hT),('s',hS),('l',160)):putfox(f'FW.{k}.{h}','wob',k,Y-20);FX.append(f'FW.{k}.{h}')
    for n,p,Y in(('FJ','jump',430),('FT','trip',0),('FC','cheer',hT),('FQ','think',hT),('FS','sit' if k else 'bow',165)):putfox(f'{n}.{k}',p,k,Y);FX.append(f'{n}.{k}')
for h,Y in(('t',hT),('s',hS),('l',160)):putfox(f'FL.0.{h}','cheer',0,Y);FX.append(f'FL.0.{h}')
putfox('FN.0','wob',0,0);FX.append('FN.0')
print('drawn',len(g),'layers',len(seen),round(time.time()-T0,1),'s')
# ---------- hidden glyphs
grp=lambda l:0 if l=='ok' else 1 if l and l[0]=='W' else 2 if l=='' else 3
CASE={v for v in set(FIX.values()) if v[0].isupper() and v.lower() in FIX and v!="I'm"}
idx=sorted(range(len(edges)),key=lambda i:(3.5 if grp(labels[i])==3 and labels[i][1] in CASE else grp(labels[i]),i));sid={i:f's{n:05d}' for n,i in enumerate(idx)}
rng=lambda a:' '.join(sid[i] for i in a)
G3=lambda f:[i for i in idx if f(i)]
ACC=G3(lambda i:grp(labels[i])<2);NON=G3(lambda i:grp(labels[i])==2);FXS=G3(lambda i:grp(labels[i])==3 and labels[i][1] not in CASE);CAS=G3(lambda i:grp(labels[i])==3 and labels[i][1] in CASE)
wn={labels[i][1]:sid[i] for i in idx if labels[i] and labels[i][0]=='W'};fixs={labels[i][1]:sid[i] for i in idx if labels[i] and labels[i][0]=='F'}
CC=low+"'";cn=lambda c:'capo' if c=="'" else 'x'+c
states=[sid[i] for i in idx];marks=['nul','up','sA','sN','sF','sC']+[f'm{q}' for q in range(8)]+[f'wm{q}' for q in range(8)]+[cn(c) for c in CC]+[f'V{v}{k}' for v in 'TOBX' for k in range(3)]+[f'P{q}.{k}' for q in range(8) for k in range(3)]+[f'PW.{k}' for k in range(3)]+['VH','VS','PL','hid']
for m in marks+states:g[m]=E0
B=lambda c:'ap' if c=="'" else U(c)
LL=[U(c) for c in LET]+['ap'];suf=lambda s:[x+s for x in LL];SEP=[U(c) for c in PUN]+['sp']
f="languagesystem DFLT dflt;languagesystem latn dflt;\n"
C=lambda n,x:cl(n,x)
def cl(n,x):return f"@{n}=[{' '.join(x)}];\n"
f+=cl('L',LL)+cl('UP',[U(c) for c in low.upper()])+cl('LO',[U(c) for c in low]+['ap'])+cl('SEP',SEP)+cl('ANY',LL+SEP)+cl('GLUE',[U(c) for c in '0123456789@_/\\#$%&+=~^*'])+cl('M',[f'm{q}' for q in range(8)])+cl('WM',[f'wm{q}' for q in range(8)])+cl('C',[cn(c) for c in CC])
f+=f"@ACC=[{rng(ACC)}];\n@NON=[{rng(NON)}];\n@FXS=[{rng(FXS)}];\n@CAS=[{rng(CAS)}];\n@S=[@ACC @NON @FXS @CAS];\n"
for n,s in(('LIT','.lit'),('RED','.red'),('T0','.t0'),('T1','.t1'),('T2','.t2'),('CRK','.crk')):f+=cl(n,suf(s))+f"lookup to{n} {{sub @L by @{n};}} to{n};\n"
f+=cl('TALL',[U(c) for c in TALL])+cl('SHORT',[U(c) for c in SHORT])
for v in 'TOBX':f+=cl('V'+v,[f'V{v}{k}' for k in range(3)])
for k in range(3):f+=cl(f'Va{k}',[f'V{v}{k}' for v in 'TOBX'])+cl(f'Vg{k}',[f'V{v}{k}' for v in 'TO'])+cl(f'Vb{k}',[f'V{v}{k}' for v in 'BX'])
f+=cl('V',[f'V{v}{k}' for v in 'TOBX' for k in range(3)]+['VH','VS'])+cl('PP',[f'P{q}.{k}' for q in range(8) for k in range(3)]+[f'PW.{k}' for k in range(3)]+['PL'])
mk=marks+[n for n in g if n[0]=='k' and '_' in n]+FX
f+="table GDEF {GlyphClassDef [@SEP], [@L @LIT @RED @T0 @T1 @T2 @CRK], ["+' '.join(m for m in mk)+" @S], ;} GDEF;\n"
aps=[U("'"),U('’')]
f+=f"lookup AP {{sub [{' '.join(aps)}] by ap;}} AP;\n"+''.join(f"lookup N{q} {{sub m0 by m{q};}} N{q};\n" for q in range(1,8))+"lookup NUL {sub @M by nul;} NUL;\n"+"lookup AFT {"+''.join(f"sub {x} by {x} m0;" for x in LL+SEP if x!='sp')+"} AFT;\n"
f+="lookup ADDS {"+''.join(f"sub {B(c)} by {sid[root]} {B(c)};" for c in low+"'")+''.join(f"sub {U(c)} by up {sid[root]} {U(c)};" for c in low.upper())+"} ADDS;\n"
f+=cl('A',['sA',wn['a'],wn['an']])+cl('K',['sA','sN','sF','sC',wn['a'],wn['an']])
for v in 'TOBX':f+=f"lookup v{v} {{sub [@K] by V{v}0;}} v{v};\n"
fl=[(sid[i],labels[i][1]) for i in FXS+CAS];FN=700;NF=(len(fl)-1)//FN+1
for n in range(NF):f+=cl(f'FX{n}',[a for a,_ in fl[n*FN:n*FN+FN]])+f"lookup SPELL{n} useExtension {{"+''.join(f"sub {a} by {small(b)};" for a,b in fl[n*FN:n*FN+FN])+f"}} SPELL{n};\n"
def fx(n,w,frm):
    global f;f+=f"lookup {n} {{"+''.join(f"sub {wn[a]} by VB0 {small(w)};" for a in frm)+f"}} {n};\n"
fx('Fyoure',"you're",['your']);fx('Fyour',"your",["you're"]);fx('Fhave',"have",['of']);fx('Fthere',"there",['their']);fx('Ftheir',"their",['there',"they're"]);fx('Fits',"its",["it's"]);fx('Fit_s',"it's",["its"]);fx('Fthan',"than",['then']);fx('Ftoo',"too",['to']);fx('Flose',"lose",['loose']);fx('Fan',"an",['a']);fx('Fa',"a",['an']);fx('Feff',"effect",['affect'])
DUP=[w for w in "the a an and to of in is it for with on you we he she this are was be my at have not".split() if w in wn];fx('Fdup',"twice",DUP)
for n in range(3):
    f+=''.join(f"lookup K{v}{n} {{sub V{v}0 by V{v}{n};}} K{v}{n};\n" for v in 'TOBX')
    f+=''.join(f"lookup J{nm}{n} {{sub [@M @WM] by {nm}.{n};}} J{nm}{n};\n" for nm in('FJ','FT','FC','FQ','FS'))
    f+=f"lookup JP{n} {{"+''.join(f"sub m{q} by P{q}.{n};" for q in range(8))+f"}} JP{n};\nlookup JW{n} {{sub @WM by PW.{n};}} JW{n};\nlookup JV{n} {{"+''.join(f"sub wm{q} by P{q}.{n};" for q in range(8))+f"}} JV{n};\n"
for h in 'tsl':f+=f"lookup H{h} {{"+''.join(f"sub P{q}.{k} by F{q}.{k}.{h};" for q in range(8) for k in range(3))+''.join(f"sub PW.{k} by FW.{k}.{h};" for k in range(3))+f"sub PL by FL.0.{h};}} H{h};\n"
v0=' '.join(f'V{v}0' for v in 'TOBX')
f+=f"lookup toVH {{sub [{v0}] by VH;}} toVH;\nlookup toVS {{sub [{v0}] by VS;}} toVS;\nlookup JL {{sub [@M @WM] by PL;}} JL;\nlookup toHid {{sub [@M @WM] by hid;}} toHid;\nlookup toHD {{sub VS by VS FN.0;}} toHD;\n"
f+="lookup toWM {"+''.join(f"sub m{q} by wm{q};" for q in range(8))+"} toWM;\n"
w=lambda s:'['+' '.join(wn[x] for x in s.split() if x in wn)+']'
NP=18;SC="lookupflag IgnoreLigatures UseMarkFilteringSet [@S @C];"
f+="feature rlig {\n"
f+=f" lookup A1 {{ sub @L [{' '.join(aps)}]' lookup AP @L; }} A1;\n"
# The marker for a space hangs on the character before it, never on the space: Safari stretches every glyph that belongs to a space.
NS=[x for x in LL+SEP if x!='sp'];FAR="lookupflag IgnoreBaseGlyphs IgnoreLigatures UseMarkFilteringSet [@M];"
f+=" lookup A2 {"+''.join(f"sub {x} by m0 {x};" for x in NS)+"} A2;\n lookup A2b { sub ["+' '.join(NS)+"]' lookup AFT sp; } A2b;\n lookup A3 { "+FAR+"\n"+''.join(f"  sub m{q-1} m0' lookup N{q};\n" for q in range(1,8))+" } A3;\n lookup A4 { "+FAR+" sub @M' lookup NUL @M; } A4;\n"
f+=" lookup A5 { lookupflag 0; "+''.join(f"sub {B(c)} by {B(c)} {cn(c.lower())};" for c in LET+["'"])+"} A5;\n lookup A6 { lookupflag UseMarkFilteringSet [@C]; ignore sub @C @L'; sub @L' lookup ADDS; } A6;\n"
f+=''.join(f" lookup LG{n} {{ {SC} sub {states[0]} xa by {states[n+1]}; }} LG{n};\n" for n in range(NP))
f+=f""" lookup PAIR {{ {SC}
  sub {w('your')}' lookup Fyoure sp {w('welcome right wrong going a an the so not very amazing awesome beautiful kidding crazy joking lying doing getting gonna being')} @SEP;
  sub {wn["you're"]}' lookup Fyour sp {w('own car house turn weight')} @SEP;
  ignore sub {w('should could would must might')} sp {wn['of']}' sp {sid[[i for i in idx if labels[i]==('W','course')][0]] if ('W','course') in labels else wn['of']};
  sub {w('should could would must might')} sp {wn['of']}' lookup Fhave @SEP;
  sub {wn['their']}' lookup Fthere sp {w('is are was were')} @SEP;
  sub [{wn['there']} {wn["they're"]}]' lookup Ftheir sp {w('own car house weight turn')} @SEP;
  sub {wn['its']}' lookup Fit_s sp {w('a an the been not so very going too being getting')} @SEP;
  sub {wn["it's"]}' lookup Fits sp {w('own weight turn')} @SEP;
  sub {w('more better less bigger rather smaller faster older younger easier harder taller worse darker brighter lighter stronger weaker higher lower longer shorter richer warmer colder hotter deeper sooner cheaper happier nicer wiser braver louder quieter cleaner closer safer greater fewer earlier later heavier simpler smarter kinder prettier funnier busier wider')} sp {wn['then']}' lookup Fthan @SEP;
  sub {wn['to']}' lookup Ftoo sp {w('much many late')} @SEP;
  sub {wn['loose']}' lookup Flose sp {w('the my your weight it this')} @SEP;
  sub {w('a an the')} sp {wn['affect']}' lookup Feff @SEP;
"""+''.join(f"  sub {wn[d]} sp {wn[d]}' lookup Fdup @SEP;\n" for d in DUP)+" } PAIR;\n"
al=lambda s:'['+' '.join(U(c) for c in s)+']'
keep={wn["a"],wn["an"]}
def blocks(nm,items,n):
    return ''.join(f" lookup {nm}{i//n} useExtension {{"+''.join(items[i:i+n])+f"}} {nm}{i//n};\n" for i in range(0,len(items),n))
f+=blocks('SORTA',[f"sub {sid[i]} by sA;" for i in ACC if sid[i] not in keep]+[f"sub {sid[i]} by sN;" for i in NON],9000)+blocks('SORTB',[f"sub {sid[i]} by sF {sid[i]};" for i in FXS]+[f"sub {sid[i]} by sC {sid[i]};" for i in CAS],2000)
f+=f""" lookup ART {{ lookupflag UseMarkFilteringSet [@K up];
  ignore sub {wn['a']}' {al('aA')} sp @K {U('e')} {U('u')}; ignore sub {wn['a']}' {al('aA')} sp @K {U('o')} {U('n')};
  sub {wn['a']}' lookup Fan {al('aA')} sp @K {al('aeio')} @LO;
  sub {wn['an']}' lookup Fa {al('aA')} {U('n')} sp @K {al('bcdfgjklmnpqrstvwyz')} @LO;
 }} ART;
 lookup JUDGE {{ lookupflag IgnoreLigatures UseMarkFilteringSet [@K @C up];
  sub @GLUE @K' lookup vO; sub @GLUE up @K' lookup vO; sub @K' lookup vO @GLUE;
  sub up @K' lookup vO @C; sub up sN' lookup vO @SEP; sub up sC' lookup vO @SEP;
  sub @A' lookup vX capo xs @C; sub @A' lookup vO capo xs @SEP; sub @A' lookup vT capo xs;
  sub @K' lookup vX @C; sub @A' lookup vO @SEP; sub sN' lookup vB @SEP; sub [sF sC]' lookup vB @SEP; sub @K' lookup vT;
 }} JUDGE;
 lookup OWN {{ lookupflag UseMarkFilteringSet [@V]; sub [{v0}]' lookup toVH nul; }} OWN;
 lookup WRITE {{ lookupflag UseMarkFilteringSet [@V @FXS @CAS]; """+''.join(f"sub VB0 @FX{n}' lookup SPELL{n}; " for n in range(NF))+f"""}} WRITE;
 lookup CARRY {{ lookupflag IgnoreBaseGlyphs IgnoreLigatures UseMarkFilteringSet [@V];
"""+''.join(f"  sub @Vb{k} V{v}0' lookup K{v}{min(2,k+1)};\n"+(f"  sub @Vg{k} V{v}0' lookup K{v}{k};\n" if k else '') for k in range(3) for v in 'TOBX')+" } CARRY;\n"
f+=" lookup TEETER { lookupflag UseMarkFilteringSet [@M @C]; sub @M' lookup toWM @L @C; } TEETER;\n lookup HIDE1 { lookupflag IgnoreLigatures UseMarkFilteringSet [@V @M @WM]; sub VS [@M @WM]' lookup toHid; sub VS @SEP [@M @WM]' lookup toHid @SEP; } HIDE1;\n lookup HIDE2 { lookupflag IgnoreLigatures UseMarkFilteringSet [@V hid]; sub VS' lookup toHD hid; sub VS' lookup toHD @SEP hid; } HIDE2;\n lookup ACT { lookupflag IgnoreLigatures UseMarkFilteringSet [@V @M @WM];\n  sub VH [@M @WM]' lookup JL;\n"
MM='[@M @WM]'
def act(pre,k,bad):
    r=''
    if bad:r+=f"  sub {pre} {MM}' lookup JFT{min(2,k+1)} @SEP;\n";return r
    for ch,n in(('sp','FJ'),(U('!'),'FC'),(U('?'),'FQ'),(U('.'),'FS')):r+=f"  sub {pre} {MM}' lookup J{n}{k} {ch};\n"
    return r+f"  sub {pre} {MM}' lookup JP{k} @SEP;\n"
for k in range(3):f+=act(f'@Vb{k}',k,True)+act(f'@Vg{k}',k,False)
for n in(1,2,3):
    for k in range(3):f+=act(f'@Vg{k}'+' @SEP'*n,k,False)+act(f'@Vb{k}'+' @SEP'*n,min(2,k+1),False)
for k in range(3):f+=f"  sub VX{k} @WM' lookup JW{k};\n  sub @Va{k} @WM' lookup JV{k};\n  sub @Va{k} @M' lookup JP{k};\n"
f+=act('',0,False)+f"  sub @M' lookup JP0;\n }} ACT;\n lookup STAND {{ lookupflag UseMarkFilteringSet [@PP]; sub @PP' lookup Ht [@TALL]; sub @PP' lookup Hs [@SHORT]; sub @PP' lookup Hl [@ANY]; }} STAND;\n"
f+=""" lookup LOOK { lookupflag UseMarkFilteringSet [@V @C];
  sub [@VO VH VS @LIT] @L' lookup toLIT; sub @LIT @C @L' lookup toLIT;
  sub [@VB @T2] @L' lookup toT0; sub @T0 @L' lookup toT1; sub @T1 @L' lookup toT2;
  sub [@VX @RED] @L' lookup toCRK @C; sub [@VX @RED] @L' lookup toRED;
  sub [@CRK @T2] @C @L' lookup toT0; sub @T0 @C @L' lookup toT1; sub @T1 @C @L' lookup toT2;
 } LOOK;
} rlig;
"""
open('fox.fea','w').write(f)
# ---------- the word tree as ligatures: (where we are) + (next letter) -> (where that leads)
def ligs(order):
    gm={n:i for i,n in enumerate(order)};subs=[];cur={};cnt=0
    def flush():
        nonlocal cur,cnt
        if cur:
            st=ot.LigatureSubst();st.Format=1;st.ligatures=cur;subs.append(st)
        cur={};cnt=0
    for i in idx:
        if not edges[i]:continue
        L=[]
        for c,j in edges[i]:
            l=ot.Ligature();l.Component=[cn(c)];l.CompCount=2;l.LigGlyph=sid[j];L.append(l)
        cur[sid[i]]=L;cnt+=6+8*len(L)
        if cnt>50000:flush()
    flush();return subs
import struct
from fontTools.ttLib.tables.DefaultTable import DefaultTable
import struct
from fontTools.ttLib.tables.DefaultTable import DefaultTable
def after(font,order):
    t=font['GSUB'].table;fl=next(r for r in t.FeatureList.FeatureRecord if r.FeatureTag=='rlig').Feature.LookupListIndex;at=[]
    for li in fl:
        st=t.LookupList.Lookup[li].SubTable[0];r=getattr(st,'ExtSubTable',st)
        if type(r).__name__=='LigatureSubst' and states[0] in r.ligatures:at.append(li)
    assert len(at)==NP,len(at)
    subs=ligs(order);ex=[]
    for x in subs:
        e=ot.ExtensionSubst();e.Format=1;e.ExtSubTable=x;ex.append(e)
    lk=t.LookupList.Lookup[at[0]];lk.LookupType=7;lk.SubTable=ex;lk.SubTableCount=len(ex)
    L=t.LookupList.Lookup;sg=lambda a,b:next(i for i,l in enumerate(L) if type(l.SubTable[0]).__name__=='SingleSubst' and l.SubTable[0].mapping.get(a)==b)
    global META;iH,iS=sg('VT0','VH'),sg('VT0','VS');own=[i for i in fl if L[i].LookupType==6 and any(getattr(x,'LookupListIndex',-1)==iH for st in L[i].SubTable for x in (getattr(st,'SubstLookupRecord',None) or [y for q in (getattr(st,'ChainSubRuleSet',None) or getattr(st,'ChainSubClassSet',None) or []) if q for u in (getattr(q,'ChainSubRule',None) or getattr(q,'ChainSubClassRule',None)) for y in u.SubstLookupRecord]))];assert len(own)==1,own
    gm=font.getReverseGlyphMap();ex=[]
    for k in range(48):
        c=ot.ChainContextSubst();c.Format=3;c.BacktrackCoverage=[];c.InputCoverage=[buildCoverage(['nul',states[k]],gm)];c.LookAheadCoverage=[buildCoverage([states[k+1]],gm)];c.SubstLookupRecord=[];c.BacktrackGlyphCount=0;c.InputGlyphCount=c.LookAheadGlyphCount=1;c.SubstCount=0
        e=ot.ExtensionSubst();e.Format=1;e.ExtSubTable=c;ex.append(e)
    L[own[0]].LookupType=7;L[own[0]].SubTable=ex;L[own[0]].SubTableCount=48;META=dict(own=own[0],love=iH,hate=iS)
    print('compiling tree,',len(subs),'pieces',round(time.time()-T0),'s',flush=True)
    d=bytearray(font['GSUB'].compile(font));lo=struct.unpack('>H',d[8:10])[0];o0=d[lo+2+2*at[0]:lo+4+2*at[0]]
    for li in at[1:]:d[lo+2+2*li:lo+4+2*li]=o0
    n=DefaultTable('GSUB');n.data=bytes(d);font.tables['GSUB']=n;print('rules',len(d)//1024,'KB',round(time.time()-T0),'s',flush=True)
import lib
src=open('lib.py').read()
fea_add=lib.addOpenTypeFeaturesFromString
def patched(font,fea):
    print('fea',round(time.time()-T0),flush=True);fea_add(font,fea);print('fea done',round(time.time()-T0),flush=True);after(font,font.getGlyphOrder())
lib.addOpenTypeFeaturesFromString=patched

core=[n for n in g if not(n.startswith('fx') or n.endswith('.d') or n.endswith('.z'))]
draw=[n for n in core if n not in set(states)];rest=[n for n in g if n not in set(core)]
order=draw+states+rest;order=[x for x in order]
g={n:g[n] for n in order};NCORE=len(draw)+len(states)+1
make('Studio Brain',g,cmap,f,colr,[PAL,PALL],asc=2330,desc=-640,axis=('LIFE',0,0,1,'Life'),gvar=var,note='Letters derived from Recursive, Copyright 2020 The Recursive Project Authors (https://github.com/arrowtype/recursive). Word list from SCOWL, typo fixes from the typos project (MIT).')
print(round(time.time()-T0),'s')

from fontTools.ttLib import TTFont
import json,gzip,base64
F=TTFont('out/StudioBrain.ttf');rd=F.reader
R={t:rd[t] for t in('GSUB','GDEF','cmap')}
names=['.notdef']+draw;blob=b''.join(R.values())
st=gzip.compress(blob,9)
json.dump(dict(own=META,names=names,core=NCORE,len=[len(v) for v in R.values()],tags=list(R),data=base64.b64encode(st).decode()),open('../website/brain.json','w'),separators=(',',':'))
print('core',NCORE,'draw',len(draw),'raw',len(blob)//1024,'gz',len(st)//1024)
