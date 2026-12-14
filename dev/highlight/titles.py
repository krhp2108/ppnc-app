from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import os,subprocess,math
F='/usr/share/fonts/opentype/inter/InterDisplay-BlackItalic.otf'
FW='/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf'
FL='/usr/share/fonts/opentype/inter/Inter-Medium.otf'
RED=(224,38,63)
def label(text,size):
    f=ImageFont.truetype(F,size); x0,y0,x1,y1=f.getbbox(text)
    pw,ph=int(size*0.45),int(size*0.28)
    w,h=x1-x0+2*pw,y1-y0+2*ph
    im=Image.new('RGBA',(w+40,h+40),(0,0,0,0)); d=ImageDraw.Draw(im)
    # shadow
    sh=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((20,26,20+w,26+h),radius=int(size*0.18),fill=(0,0,0,150))
    im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(12))); d=ImageDraw.Draw(im)
    d.rounded_rectangle((20,20,20+w,20+h),radius=int(size*0.18),fill=RED+(255,))
    d.text((20+pw-x0,20+ph-y0),text,font=f,fill=(255,255,255,255))
    return im
def title(text,name,n=96,size=104):
    os.makedirs(name,exist_ok=True); L=label(text,size)
    for i in range(n):
        fr=Image.new('RGBA',(1440,1080),(0,0,0,0))
        # dark vignette behind
        a=min(1,i/6)*(1 if i<n-14 else max(0,(n-i)/14))
        if a>0:
            v=Image.new('L',(1440,1080),0); ImageDraw.Draw(v).ellipse((170,340,1270,740),fill=int(120*a))
            fr=Image.alpha_composite(fr,Image.merge('RGBA',(Image.new('L',(1440,1080),0),)*3+(v.filter(ImageFilter.GaussianBlur(80)),)))
        e=min(1,i/9); sc=1.25-0.25*(1-(1-e)**3)
        if i>=n-12: sc=1+0.04*(i-(n-12))/12
        im=L.resize((int(L.width*sc),int(L.height*sc)),Image.LANCZOS)
        alpha=1.0 if 2<=i<n-12 else (i/2 if i<2 else max(0,(n-i)/12))
        x=(1440-im.width)//2; y=(1080-im.height)//2
        if i<7:  # RGB split
            off=int((7-i)*5)
            r,g,b,al=im.split()
            for dx,ch in ((-off,(r,Image.new('L',r.size,0),Image.new('L',r.size,0))),(off,(Image.new('L',r.size,0),g,b))):
                lay=Image.new('RGBA',(1440,1080),(0,0,0,0)); lay.paste(Image.merge('RGBA',ch+(al.point(lambda p:p*0.7*alpha),)),(x+dx,y))
                fr=Image.alpha_composite(fr,lay)
        lay=Image.new('RGBA',(1440,1080),(0,0,0,0)); lay.paste(Image.merge('RGBA',im.split()[:3]+(im.split()[3].point(lambda p:int(p*alpha)),)),(x,y))
        fr=Image.alpha_composite(fr,lay); fr.save(f'{name}/{i:03d}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{name}/%03d.png','-c:v','qtrle',f'{name}.mov'],check=True)
title('PREPARATION PPNC','t_prep',n=100,size=96)
title('PPNC DAY 1','t_day1',n=100,size=120)
# end card 5.5s
os.makedirs('t_end',exist_ok=True); n=165
f1=ImageFont.truetype(FW,92); f2=ImageFont.truetype(FL,34)
def spaced(d,text,font,y,fill,sp):
    ws=[font.getlength(c) for c in text]; tw=sum(ws)+sp*(len(text)-1); x=(1440-tw)/2
    for c,w in zip(text,ws): d.text((x,y),c,font=font,fill=fill); x+=w+sp
for i in range(n):
    fr=Image.new('RGB',(1440,1080),'black'); d=ImageDraw.Draw(fr)
    a=min(1,max(0,(i-6)/18)); a*= 1 if i<n-30 else max(0,(n-i)/30)
    c1=tuple(int(255*a) for _ in range(3)); c2=tuple(int(v*a) for v in RED)
    spaced(d,'PPNC INDONESIA',f1,440,c1,14)
    w=int(260*min(1,max(0,(i-14)/16))*(a>0)); d.rectangle((720-w,572,720+w,576),fill=c2)
    spaced(d,'BORN TO BE A LEADER',f2,606,c2,12)
    fr.save(f't_end/{i:03d}.png')
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i','t_end/%03d.png','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','t_end.mp4'],check=True)
print('ok')
