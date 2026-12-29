# Dựng su.js ở gốc repo từ dich/*.txt. Chạy: python3 -I nguon/dung.py
import re,sys,os,json,unicodedata
G=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,G)
import doc
S=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười']
def so(n):
    if n<=10: return S[n]
    if n<20: return 'mười '+('lăm' if n==15 else S[n-10])
    c,d=divmod(n,10); r=S[c]+' mươi'
    return r+('' if d==0 else ' mốt' if d==1 else ' lăm' if d==5 else ' tư' if d==4 else ' '+S[d])
def thu(n): return 'tư' if n==4 else 'nhất' if n==1 else so(n)
def thang(n): return {1:'giêng',4:'tư',12:'chạp'}.get(n) or so(n)
def viet(t):
    t=re.sub(r'\b([Tt]hứ) (\d{1,2})\b(?! ?%)',lambda m:m[1]+' '+thu(int(m[2])),t)
    t=re.sub(r'\b([Tt]háng) (\d{1,2})\b',lambda m:m[1]+' '+thang(int(m[2])),t)
    t=re.sub(r'\b([Mm]ồng|[Nn]gày) (\d{1,2})\b',lambda m:m[1]+' '+so(int(m[2])),t)
    return t
# trang ảnh trong tệp Commons (bản in 1885): (năm, đời) -> (trang đầu, trang cuối)
A={('Đinh Tiên Hoàng',0):(4,4),('Đinh Tiên Hoàng',979):(7,7),('Đinh Phế Đế',0):(8,8),('Đinh Phế Đế',979):(8,8),('Đinh Phế Đế',980):(9,11),
('Lê Đại Hành',0):(11,11),('Lê Đại Hành',981):(12,12),('Lê Trung Tông',1005):(19,19),('Lê Ngọa Triều',0):(19,19),('Lê Ngọa Triều',1005):(19,20),('Lê Ngọa Triều',1006):(20,20),
('Lý Thái Tổ',0):(25,25),('Lý Thái Tổ',1010):(26,27),('Lý Thái Tổ',1012):(27,28),('Lý Thái Tổ',1014):(28,29)}
def R(a,b,p,d): 
    for y in range(a,b+1): A.setdefault((d,y),(p,p))
D='Đinh Tiên Hoàng';R(968,970,5,D);R(971,978,6,D)
D='Lê Đại Hành';R(982,984,13,D);R(985,987,14,D);R(988,991,15,D);A[(D,992)]=(15,16);R(993,995,16,D);R(996,1000,17,D);A[(D,1001)]=(17,18);R(1002,1005,18,D)
D='Lê Ngọa Triều';R(1007,1008,21,D);A[(D,1009)]=(21,24)
D='Lý Thái Tổ';R(1011,1011,27,D);R(1013,1013,28,D);R(1015,1018,29,D);R(1019,1025,30,D)
MOC=[(31,1026,None),(32,1028,'兵既接戰'),(33,1028,'至於未踰年'),(34,1028,'五月六日，神人'),(35,1028,'誕辰慶賀'),(36,0,'十一年，命為元帥'),(37,1031,None),(38,1034,'佛家之'),(39,1035,'訊胡氏'),(40,1038,None),(41,1039,'武建洞'),(42,1040,'太子之職'),(43,1042,'討文州'),(44,1043,'風浪賊掠我'),(45,1044,'甲辰，發京師'),(46,1044,'帝使設大檻'),(47,1050,None),(48,1054,None),
(49,1056,'報天寺，發銅'),(50,1064,'百姓無知'),(51,1070,'脩文廟'),(52,1073,'因訴于帝曰'),(53,1075,'人，并欽'),(54,1079,None),(55,1088,'作覧山寺'),(56,1102,'大水'),(57,1107,None),(58,1116,'今仸跡山'),(59,1118,'筵宴禮，及慶成七寳'),(60,1119,'等數百人'),(61,1123,'設慶成僊逰廣孝'),(62,1125,'帝自應豊行宫幸蒞仁'),(63,1127,'朕聞生物之動'),(64,1127,'群臣上表，殯'),(65,1128,'黎伯玉爲太尉'),(66,1128,'其状如舞'),(67,1129,'尊親生父'),(68,1129,'魏國寳爲員外郎'),(69,1130,'詔赦都護府囚'),(70,1132,'占城人三'),(71,1135,'占城二國來貢'),(72,1137,'南雩𡊨祈雨'),(73,1138,'嗚呼，邪臣')]
def dung():
    doi,loi=doc.doc(); assert not loi,loi
    ra=[];moc=0;sau=False
    for x in doi:
        ds=[]
        for y in x['nam']:
            if ds and ds[-1]['n']==y['n']: ds[-1]['m']+=y['m']; ds[-1]['han']=ds[-1]['han'] or y['han']; continue
            if y['m']: ds.append(y)
        o={'ten':x['ten'],'han':x['han'].split()[-1],'q':x['q'],'nam':[]}
        for y in ds:
            T=sum(len(m['z']) for m in y['m']);c=0;ms=[]
            if (x['ten'],y['n'])==('Lý Thái Tổ',1026): sau=True
            for i,m in enumerate(y['m']):
                if sau:
                    while moc<len(MOC) and MOC[moc][1]==y['n'] and (MOC[moc][2] is None and i==0 or MOC[moc][2] and MOC[moc][2] in m['z']): moc+=1
                    p=MOC[moc-1][0]
                else:
                    a,b=A[(x['ten'],y['n'])]; p=a+int((b-a+1)*c/T)
                c+=len(m['z'])
                e=[m['k'],m['z'],viet(m['v']),p,m.get('t',[]),[viet(k) for k in m.get('c',[])]]
                while not e[-1]: e.pop()
                ms.append(e)
            vi=viet(y['vi'])
            o['nam'].append([y['n'],y['han'],vi,ms])
        ra.append(o)
    assert moc==len(MOC),MOC[moc]
    return ra
if __name__=='__main__':
    d=dung()
    RA=os.path.dirname(G)  # su.js nằm ở gốc repo
    s=json.dumps(d,ensure_ascii=False,separators=(',',':'))
    assert '—' not in s and '–' not in s
    open(RA+'/su.js','w',encoding='utf8').write('// Chữ Hán: Wikisource tiếng Trung (CC BY-SA 4.0), sửa theo bản in 1885. Lời Việt: Claude dịch, chưa có người soát.\nwindow.SU='+s+';\n')
    print(len(s.encode()),sorted({w for x in d for y in x['nam'] for m in y[3] for w in re.findall(r'\S+ \d+\S*',m[2])}))
    for x in d: print(x['ten'],x['han'],[(y[0],y[3][0][3],y[3][-1][3]) for y in x['nam']][-4:], x['nam'][1][2] if len(x['nam'])>1 else '')
