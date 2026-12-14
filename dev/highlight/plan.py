import json,numpy as np
clips=json.load(open('clips.json')); S=json.load(open('scores.json'))
B0,IBI,FPS=0.116,0.464399,30
def bt(k): return B0+k*IBI
def fr(t): return int(round(t*FPS))
# (clip index, beats, manual start or None)
prep=[(4,4,None),(5,4,None),(6,4,None),(8,4,None),(7,4,None),(0,4,19.5),(3,4,None),(1,4,None),
      (0,2,None),(0,2,None),(2,2,8.5),(1,2,13.567),(2,2,13.5),(0,2,None),(2,2,19.0),(0,2,None),(1,2,3.0),(0,2,None),(3,2,None),(1,2,20.3),(4,4,9.0),(1,4,8.0)]
day1=[(9,4,None),(10,4,0.5),(12,4,None),(11,4,None),(13,4,None),(14,4,None),(15,4,None),(16,4,None),
      (17,2,None),(24,2,None),(26,2,None),(29,2,None),(30,2,None),(27,2,None),(31,2,None),(32,2,None),
      (20,2,None),(25,2,None),(22,2,None),(40,2,None),(43,2,None),(44,2,None),(42,2,None),(24,2,None),
      (18,2,None),(19,2,None),(21,2,None),(23,2,None),(28,2,None),(33,2,None),(34,2,None),(35,2,None),
      (36,2,None),(37,2,None),(38,2,None),(39,2,None),(16,2,None),(26,2,None),(41,4,None)]
assert sum(b for _,b,_ in prep)==64, sum(b for _,b,_ in prep)
assert sum(b for _,b,_ in day1)==96, sum(b for _,b,_ in day1)
used={}
def pick(ci,L,manual):
    c=clips[ci]; a=np.array(S[c['id']]); t,sh,br,sk=a.T
    z=lambda v:(v-v.mean())/(v.std()+1e-6)
    zs,zk=z(np.log(sh+1)),z(sk)
    if manual is not None: s=manual
    else:
        best=None
        for s in np.arange(0.4,max(0.41,c['dur']-L-0.25),1/6):
            if any(not(s+L+0.6<u0 or s>u1+0.6) for u0,u1 in used.get(ci,[])): continue
            m=(t>=s)&(t<=s+L)
            if m.sum()<2: continue
            score=zs[m].mean()-0.5*zk[m].mean()-0.4*zk[m].max()-0.02*abs(br[m].mean()-120)/10
            if best is None or score>best[0]: best=(score,s)
        if best is None: s=0.4
        else: s=best[1]
    used.setdefault(ci,[]).append((s,s+L)); return round(float(s),3)
shots=[];k=0
for sec,lst in (('prep',prep),('day1',day1)):
    for ci,nb,man in lst:
        f0,f1=fr(bt(k)) if k else 0,fr(bt(k+nb)); L=(f1-f0)/FPS
        shots.append(dict(sec=sec,ci=ci,id=clips[ci]['id'],k=k,nb=nb,f0=f0,nf=f1-f0,start=pick(ci,L,man),dur=clips[ci]['dur']))
        k+=nb
json.dump(shots,open('shots.json','w'),indent=0)
print(len(shots),'shots, end frame',shots[-1]['f0']+shots[-1]['nf'], (shots[-1]['f0']+shots[-1]['nf'])/30)
for s in shots: print(s['sec'],s['ci'],s['k'],s['nb'],s['start'])
