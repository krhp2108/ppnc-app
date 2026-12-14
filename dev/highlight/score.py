import cv2,json,numpy as np,sys
from concurrent.futures import ProcessPoolExecutor
clips=json.load(open('clips.json'))
def sc(c):
    cap=cv2.VideoCapture(f"raw/{c['id']}.mov"); fps=cap.get(cv2.CAP_PROP_FPS) or 30
    step=max(1,int(round(fps/6))); i=0; out=[]; prev=None
    while True:
        ok=cap.grab()
        if not ok: break
        if i%step==0:
            ok,f=cap.retrieve()
            if not ok: break
            g=cv2.cvtColor(cv2.resize(f,(320,int(320*f.shape[0]/f.shape[1]))),cv2.COLOR_BGR2GRAY).astype(np.float32)
            sharp=cv2.Laplacian(g,cv2.CV_32F).var(); bright=g.mean()
            shake=0.0
            if prev is not None:
                (dx,dy),_=cv2.phaseCorrelate(prev,g); shake=float(np.hypot(dx,dy))
            prev=g; out.append((i/fps,float(sharp),float(bright),shake))
        i+=1
    return c['id'],out
with ProcessPoolExecutor(8) as ex:
    res=dict(ex.map(sc,clips))
json.dump(res,open('scores.json','w'))
print(len(res))
