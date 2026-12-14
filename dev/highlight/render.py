import json,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
shots=json.load(open('shots.json')); clips=json.load(open('clips.json'))
rot={c['id']:c['rot'] for c in clips}
FLASH={0,32,64,96,112,128,156}
def job(i):
    s=shots[i]; out=f'seg/{i:03d}.mp4'
    if os.path.exists(out) and '-f' not in sys.argv: return
    portrait = rot[s['id']] in ('-90','90')
    yo={'1eDMlZicPUlUQ2Kx852BhdBSGqDpE71BZ':0.38,'1_QCVjHATh4Mc_5wU4s4KfixZktc-rUN0':0.55}.get(s['id'],0.4)
    crop = f"crop=iw:iw*3/4:0:(ih-iw*3/4)*{yo}" if portrait else "crop=ih*4/3:ih:(iw-ih*4/3)/2:0"
    vf=[crop,"scale=1440:1080:flags=lanczos","fps=30","eq=contrast=1.07:saturation=1.2:gamma=0.97"]
    if s['sec']=='day1' and 96<=s['k']<128 and i%2==0:
        vf+=["scale=w='trunc(1440*(1+0.004*n)/2)*2':h=-2:eval=frame","crop=1440:1080"]
    elif s['nb']>=4:
        vf+=["scale=w='trunc(1440*(1+0.0012*n)/2)*2':h=-2:eval=frame","crop=1440:1080"]
    if s['k'] in FLASH: vf.append("fade=in:st=0:d=0.25:color=white")
    vf.append("format=yuv420p")
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s['start']),'-i',f"raw/{s['id']}.mov",'-vf',','.join(vf),
        '-frames:v',str(s['nf']),'-an','-c:v','libx264','-preset','fast','-crf','16','-r','30',out],check=True)
    n=int(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','csv=p=0',out],capture_output=True,text=True).stdout.strip())
    if n!=s['nf']: print('FRAMES MISMATCH',i,n,s['nf'])
with ThreadPoolExecutor(6) as ex: list(ex.map(job,range(len(shots))))
print('done')
