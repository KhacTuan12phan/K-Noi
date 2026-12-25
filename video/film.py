import asyncio,sys,json,base64,subprocess,os,io
from playwright.async_api import async_playwright
TL=json.load(open('tl.json'));FPS=30
async def open_page(p):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--hide-scrollbars','--font-render-hinting=none'])
    c=await b.new_context(viewport={'width':1280,'height':720},device_scale_factor=1.5,timezone_id='Asia/Saigon',locale='vi-VN');g=await c.new_page()
    async def fonts(r):await r.fulfill(path='site/fonts.css',content_type='text/css',headers={'access-control-allow-origin':'*'})
    await c.route('https://fonts.googleapis.com/**',fonts)
    g.on('pageerror',lambda e:print('PAGEERR',e))
    await g.clock.set_fixed_time('2026-12-25T19:20:00+07:00')
    await g.goto('http://localhost:8123/stage.html');n=await g.evaluate('tl=>init(tl)',TL)
    return b,g,await c.new_cdp_session(g)
async def shot(cdp):
    return base64.b64decode((await cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':92,'optimizeForSpeed':True,'clip':{'x':0,'y':0,'width':1280,'height':720,'scale':1.5}}))['data'])
async def seek(g,t):
    x=0
    while x<t:await g.evaluate('t=>frame(t)',x);x+=.25
async def scene(i):
    s=TL['scenes'][i];f0=round(s['a']*FPS);f1=round(s['b']*FPS)
    async with async_playwright() as p:
        b,g,cdp=await open_page(p);await seek(g,max(0,s['a']-.01))
        o=f"seg/{i}.mp4";tmp=f"seg/_{i}.mp4"
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','18','-threads','1','-g','60','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','30000',tmp],stdin=subprocess.PIPE)
        last=None;im=None;n=0
        for f in range(f0,f1):
            sig=await g.evaluate('t=>frame(t)',f/FPS)
            if sig!=last:im=await shot(cdp);n+=1;last=sig
            ff.stdin.write(im)
        ff.stdin.close();assert ff.wait()==0;os.replace(tmp,o)
        print('cảnh',i,f1-f0,'khung,',n,'ảnh',await g.evaluate('window.ERR||[]'),flush=True);await b.close()
async def sheet(ts,out,w=640):
    from PIL import Image
    async with async_playwright() as p:
        b,g,cdp=await open_page(p);ims=[];x=0
        for t in ts:
            while x<t:await g.evaluate('t=>frame(t)',x);x+=.1
            await g.evaluate('t=>frame(t)',t);ims.append(Image.open(io.BytesIO(await shot(cdp))).resize((w,w*9//16)))
        print('ERR',await g.evaluate('window.ERR||[]'));await b.close()
    col=4;r=-(-len(ims)//col);S=Image.new('RGB',(col*(w+6),r*(w*9//16+6)),'#888')
    for i,m in enumerate(ims):S.paste(m,((i%col)*(w+6),(i//col)*(w*9//16+6)))
    S.save(out,quality=88)
if __name__=='__main__':
    if sys.argv[1]=='sheet':
        c=TL['cues'];ts=[]
        for k in c:ts+= [k['a']+k['d']*.45,k['a']+k['d']*.97]
        h=len(ts)//4*2
        for j in range(0,len(ts),24):pass
        a=int(sys.argv[2]);asyncio.run(sheet(ts[a:a+24],f'sheet{a//24}.jpg'))
    else:
        os.makedirs('seg',exist_ok=True)
        for i in map(int,sys.argv[1:]):asyncio.run(scene(i))
