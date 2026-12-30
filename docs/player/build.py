"""Gabungkan shell.html + tiga HTML di sumber/ menjadi satu file. Pakai: python3 build.py keluaran.html"""
import base64, json, pathlib, sys
D = pathlib.Path(__file__).parent
rd = lambda n: (D / 'sumber' / n).read_text(encoding='utf-8')
def sub(s, *pairs):
    for a, b in pairs:
        assert a in s, 'pola tidak ditemukan: ' + a[:70]
        s = s.replace(a, b)
    return s
rek0 = rd('Rekognisi PPNC.html')
css = rek0[rek0.index('@font-face'):rek0.index('/* ---------- operator')]
css = '\n'.join(l for l in css.split('\n') if not l.startswith(('html,body{', 'button,input')))
pick = lambda a, b: rek0[rek0.index(a):rek0.index(b)]
engine = pick('const PINS=', 'const DEFAULT=') + pick('const esc=', 'const IS_STAGE') + pick('function parseNames', '/* ================= state & nav')
engine = sub(engine, ('function slideHTML(sl,d){', "function slideHTML(sl,d){if(sl.k==='m')return matHTML(d.blocks[sl.bi],d);"),
             ("layer._kind=bgOf(sl.k);layer._var=sl.k;", "layer._kind=sl.k==='m'?(d.bg||'blue'):bgOf(sl.k);layer._var=sl.k==='m'?'cover':sl.k;"),
             ('JSON.stringify([d.aspect,', 'JSON.stringify([d.aspect,d.bg,'),
             ('  const P=particles(kind,W,H);', '  if(BG[kind])return BG[kind](ctx,W,H,t);\n  const P=particles(kind,W,H);'))
rek = sub(rek0, ("location.hash==='#stage'", 'false'), ("const KEY='ppnc-rekognisi-v1'", "const KEY=window.__KEY+'-rekognisi-v1'"),
          ('stageWin=null,', 'stageWin=window.__PEER,') if 'stageWin=null,' in rek0 else ('stageWin=null', 'stageWin=window.__PEER'),
          ('e.source===stageWin', 'true'), ('confirm(', '__confirm('),
          ('</style>', '#bStage,#bFull,#stinfo{display:none}@media(max-width:820px){html,body{height:auto}#op{display:block}#main{display:flex;flex-direction:column}#pvcol{order:-1}#pv{aspect-ratio:16/9;flex:none}#list,#form{border:0}#strip{max-width:100vw}}</style>'))
raj = sub(rd('Rajawali AI.html'), ("location.hash==='#stage' ? 'stage' : 'presenter'", "window.__MODE==='stage' ? 'stage' : 'presenter'"),
          ('stageWin=null, stageState', 'stageWin=window.__PEER, stageState'), ('e.source!==window.opener', 'false'), ('e.source===stageWin', 'true'),
          ('window.opener', 'window.__PEER'), ('window.self!==window.top', 'false'), ('fs:!!document.fullscreenElement', 'fs:true'), ('confirm(', '__confirm('),
          ("if(m.cmd==='key') handleKey(m.k);", "if(m.cmd==='resume') ac.resume(); else if(m.cmd==='key'){ ac.resume(); handleKey(m.k); }"),
          ('<title>', '<style>#fsHint,#btnStart,#btnClose{display:none!important}</style><title>'))
timer = sub(rd('Timer PPNC.html'), ('else take(d)});', "else if(d.cmd==='go')startPause();else if(d.cmd==='reset')reset();else take(d)});"),
            ('</style>', '#openTv,#fullTv,#fullHere,#tvStat,#tvSlot~.hint{display:none!important}#ctl{max-width:none}</style>'),
            ("location.hash==='#tv'", 'false'), ("'serviceWorker' in navigator", 'false'))
js = lambda s: json.dumps(s, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\u0021--')
logo = 'data:image/webp;base64,' + base64.b64encode((D.parent.parent / 'web/logo-header.webp').read_bytes()).decode()
o = (D / 'shell.html').read_text(encoding='utf-8')
for k, v in {'/*__SLIDE_CSS__*/': css, '/*__ENGINE__*/': engine, '__LOGO__': logo, '__REK__': js(rek), '__RAJ__': js(raj), '__TIMER__': js(timer)}.items():
    assert o.count(k) == 1, k
    o = o.replace(k, v)
pathlib.Path(sys.argv[1]).write_text(o, encoding='utf-8')
print(sys.argv[1], round(len(o) / 1e6, 2), 'MB')
