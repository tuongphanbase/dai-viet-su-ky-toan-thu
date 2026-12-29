import re,sys,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'dich')
def doc():
    doi=[];cur=None;e=None;loi=[]
    for q,f in [(1,'1a'),(1,'1b'),(1,'1c'),(2,'2a'),(2,'2b'),(2,'2c'),(3,'3a'),(3,'3b'),(3,'3c')]:
        for n,l in enumerate(open(f'{D}/{f}.txt',encoding='utf8'),1):
            l=l.strip()
            if not l: continue
            if l.startswith('## '):
                a=[x.strip() for x in l[3:].split('|')]; cur={'ten':a[0],'han':a[1],'q':q,'nam':[]}; doi.append(cur); y=None
            elif l.startswith('# '):
                a=[x.strip() for x in l[2:].split('|')]
                y={'n':int(a[0]),'han':a[1],'vi':a[2],'m':[]}; cur['nam'].append(y)
            elif re.match(r'^[TCHL]> ',l):
                if y is None:
                    y={'n':0,'han':'','vi':'','m':[]}; cur['nam'].append(y)
                e={'k':l[0],'z':l[3:],'v':'','f':f'{f}:{n}'}; y['m'].append(e)
            elif l.startswith('= '):
                if e['v']: loi.append((f,n,'hai dịch'))
                e['v']=l[2:]
            elif l.startswith('* '): e.setdefault('c',[]).append(l[2:])
            elif l.startswith('@ '): e['t']=[t.strip() for t in l[2:].split(',')]
            elif l.startswith('? '): e.setdefault('nghi',[]).append(l[2:])
            else: loi.append((f,n,l[:60]))
    return doi,loi
if __name__=='__main__':
    d,loi=doc(); print('loi',loi)
    zb={1:0,2:0,3:0}
    for x in d:
        ms=[m for y in x['nam'] for m in y['m']]
        zb[x['q']]+=sum(len(m['z'].encode()) for m in ms)+sum(len(y['han'].encode()) for y in x['nam'])
        print(x['ten'],x['han'],len(x['nam']),len(ms),sum(len(m['z']) for m in ms),sum(len(m['v']) for m in ms),'thieu dich',[m['f'] for m in ms if not m['v']])
        print('  ',[y['n'] for y in x['nam']])
    print(zb)
    print({k:sum(1 for x in d for y in x['nam'] for m in y['m'] if m['k']==k) for k in 'TCHL'})
