import json,re,pickle,sys
from wordfreq import zipf_frequency as z,top_n_list
P='src/package/';W=set()
for t in(10,20,35,40,50,55,60):
    for v in('english','american','british'):W|=set(json.load(open(f'{P}{v}-words-{t}.json')))
W={w.replace('’',"'") for w in W}
CON="i'm i'll i've i'd you're you'll you've you'd he's he'll he'd she's she'll she'd it's it'll it'd we're we'll we've we'd they're they'll they've they'd that's that'll that'd there's there'll here's what's what're what'll who's who'll who'd where's when's why's how's let's don't doesn't didn't isn't aren't wasn't weren't won't wouldn't can't couldn't shouldn't mustn't mightn't needn't haven't hasn't hadn't ain't shan't y'all o'clock could've should've would've might've must've one's everyone's someone's today's world's people's".split()
NEW="tech max pre co pm inc vs st app apps email emails emailed emailing online offline website websites blog blogs blogger blogging internet wifi google googled smartphone smartphones laptop laptops podcast podcasts selfie selfies emoji emojis hashtag login logout username screenshot screenshots chatbot chatbots startup startups ebook ebooks online download downloads upload uploads texting texted texts unfollow vlog streaming binge crowdfunding cryptocurrency bitcoin blockchain covid vaccine vaccines playlist dataset datasets backend frontend javascript html css url urls api apis pdf usb gps ok okay yeah yep nope wow hmm haha lol omg btw hey hi hello bye mom moms dad dads mum mums grandma grandpa kinda gonna wanna gotta cuz tv dvd cd pc ai ui ux vs etc mr mrs ms dr phd usa uk eu tofu ramen sushi pho burrito latte lattes espresso barista karaoke anime manga yoga lego unboxing meme memes gif gifs wiki fintech biotech healthcare childcare caregiver caregivers babysit babysitter babysitting coworker coworkers workflow workflows autocomplete typeface typefaces kerning glyph glyphs typo typos lowercase uppercase proofread proofreader proofreading foxes lantern lanterns".split()
W={w.lower() for w in W if re.fullmatch(r"[A-Za-z']+",w)}|set(CON)|set(NEW)
bad1=[w for w in W if len(w)==1 and w not in 'ai'];W|=set('abcdefghijklmnopqrstuvwxyz')
W-={"alot","thier","teh","ect","wether","calender","cant","wont","dont","im","ive","id's","hes","shes","youre","theyre","didnt","doesnt","isnt","wasnt","wouldnt","couldnt","shouldnt","havent","hasnt","thats","whats","lets'","hr","dian","fro","wit","hist","tho","thru","yer","ye","hie","ell","wale","ave","tine"}
W={w for w in W if len(w)<=18}
# rare short words hide typos ("wether", "calender"), so drop short words people hardly write
drop={w for w in W if len(w)<=4 and z(w,'en')<2.3 and "'" not in w and w not in NEW};W-=drop
FIX={}
HAND={"evrey":"every","evry":"every","tonigth":"tonight","nigth":"night","brilliatn":"brilliant","alot":"a lot","thier":"their","teh":"the","ect":"etc","wether":"whether","calender":"calendar","cant":"can't","wont":"won't","dont":"don't","im":"I'm","ive":"I've","hes":"he's","shes":"she's","youre":"you're","theyre":"they're","didnt":"didn't","doesnt":"doesn't","isnt":"isn't","wasnt":"wasn't","wouldnt":"wouldn't","couldnt":"couldn't","shouldnt":"shouldn't","havent":"haven't","hasnt":"hasn't","thats":"that's","whats":"what's","arent":"aren't","werent":"weren't","hadnt":"hadn't","aswell":"as well","infact":"in fact","incase":"in case","noone":"no one","everytime":"every time","eachother":"each other","atleast":"at least","alright":None,"irregardless":"regardless","hte":"the","adn":"and","nad":"and","taht":"that","waht":"what","becuase":"because","becasue":"because","becouse":"because","beacuse":"because","definately":"definitely","definatly":"definitely","seperate":"separate","recieve":"receive","recieved":"received","tommorow":"tomorrow","tommorrow":"tomorrow","tomorow":"tomorrow","untill":"until","truely":"truly","wich":"which","wierd":"weird","freind":"friend","freinds":"friends","realy":"really","beleive":"believe","acheive":"achieve","neccessary":"necessary","embarass":"embarrass","accomodate":"accommodate","occured":"occurred","goverment":"government","enviroment":"environment","restaraunt":"restaurant","buisness":"business","wendsday":"Wednesday","febuary":"February","grammer":"grammar","sentance":"sentence","writting":"writing","speling":"spelling","mispell":"misspell","mispelled":"misspelled","mispelt":"misspelt","gaurd":"guard","fourty":"forty","ninty":"ninety","suprise":"surprise","suprised":"surprised","wensday":"Wednesday","langauge":"language","pronounciation":"pronunciation","dictionery":"dictionary","dictionnary":"dictionary","knowlege":"knowledge","tounge":"tongue","lightening":None,"hieght":"height","wieght":"weight","lenght":"length","strenght":"strength","begining":"beginning","comming":"coming","happend":"happened","intresting":"interesting","diffrent":"different","favorate":"favorite","beutiful":"beautiful","beatiful":"beautiful","thankyou":"thank you","wanna":None}
for l in open('src/typos.csv'):
    a,*c=l.strip().split(',')
    if len(c)==1 and re.fullmatch('[a-z]+',a) and a not in W and 3<=len(a)<=18 and c[0].lower() in W:FIX[a]=c[0]
N=int(sys.argv[1]) if len(sys.argv)>1 else 12000
r=sorted(FIX,key=lambda a:-(z(a,'en')*1.0+z(FIX[a],'en')*.55));FIX={a:FIX[a] for a in r[:N]}
for n,l in {'Christmas': 'chrismas christams christmass cristmas crismas chritsmas christmans chirstmas chrsitmas', 'merry': 'merrry mery merrey', 'presents': 'presants presnts pressents', 'present': 'presant presnt pressent', 'Santa': 'sanata santaa', 'reindeer': 'raindeer reindeers raindeers reindear', 'holiday': 'holidy', 'holidays': 'holidys hollidays', 'candle': 'candel', 'candles': 'candels', 'cookies': 'cookys cookeis', 'snowman': 'snowmam snoman snowmna', 'decorations': 'decoratoins decorashuns', 'mistletoe': 'misteltoe misletoe mistletow', 'carols': 'carrols', 'sleigh': 'sliegh sleigth', 'gingerbread': 'gingerbred gingebread', 'celebrate': 'celebrat celabrate', 'families': 'familys', 'wishes': 'wishs', 'snowing': 'snowwing', 'jingle': 'jingel', 'tonight': 'tonite'}.items():
    for a in l.split():HAND.setdefault(a,n)
for n in "Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February April June July September October November December English American British Canadian Australian European French German Spanish Italian Chinese Japanese Korean Vietnamese Indian Russian Africa Asia Europe America Canada Australia England London Paris France Germany Spain Italy China Japan Korea Vietnam India Russia Mexico Brazil Christmas".split():
    HAND.setdefault(n.lower(),n)
for a,c in HAND.items():
    if c:FIX[a]=c;W.discard(a)
# words the pair rules must recognise by name
NAMED=set("your should could would must might of their there they're its it's then than more better less bigger rather other to too much many late loose lose the a an welcome right wrong going is are was were been not so very affect i and in it that you we he she this with for on at me my be have amazing awesome beautiful kidding crazy joking lying doing getting gonna being who's whose you're car house own turn smaller faster older younger easier harder taller worse weight course darker brighter lighter stronger weaker higher lower longer shorter richer warmer colder hotter deeper sooner cheaper happier nicer wiser braver louder quieter cleaner closer safer greater fewer earlier later heavier simpler smarter kinder prettier funnier busier wider".split())&W
def dawg():
    # minimise the word tree: nodes with the same label and the same children are one glyph
    root={};lab={}
    def add(w,l):
        n=root
        for c in w:n=n.setdefault(c,{})
        n['$']=l
    for w in W:add(w,('W',w) if w in NAMED else 'ok')
    for a,c in FIX.items():add(a,('F',c))
    reg={};edges=[];labels=[]
    sys.setrecursionlimit(10000)
    def go(n):
        l=n.get('$','');e=tuple(sorted((c,go(k)) for c,k in n.items() if c!='$'));k=(l,e)
        if k not in reg:reg[k]=len(edges);edges.append(e);labels.append(l)
        return reg[k]
    return go(root),edges,labels
if __name__=='__main__':
    r,e,l=dawg();print('words',len(W),'dropped',len(drop),sorted(drop)[:40],'fixes',len(FIX),len(set(FIX.values())),'states',len(e),'edges',sum(map(len,e)))
    print([ (a,FIX[a]) for a in list(FIX)[:15]],list(FIX.items())[4000:4006])
    pickle.dump((r,e,l,W,FIX,NAMED),open('dawg.pkl','wb'))
    # recall on typos we didn't put in
    import random;random.seed(1);al=[l.strip().split(',')[0] for l in open('src/typos.csv')];sm=random.sample(al,5000);print('typo list words flagged',sum(w not in W for w in sm)/5000)
    t=[w for w in top_n_list('en',12000) if re.fullmatch("[a-z']+",w) and w not in W];print('common strings not accepted',len(t),t[:150])
