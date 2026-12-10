import re
s=open('src-v2.html').read()
def R(a,b):
    global s
    assert s.count(a)>=1,("missing",a[:70])
    s=s.replace(a,b)
R("<title>PenPal: Collect people, not paper</title>","<title>PenPal: Collect people, not paper (v2)</title>")
R("PADS.forEach(p=>{const e=mk('pad',L.stat);put(e,p[0],p[1]);});","const PADEL=PADS.map(p=>{const e=mk('pad',L.stat);put(e,p[0],p[1]);return e;});")
R("[[0,0,'00 START'],[1800,0,'01 TAP']","[[1800,0,'01 TAP']")
R("['grid','net','stat','netn','nodes','route','hero','fx']","['grid','net','stat','netn','nodes','route','plate','hero','fx']")
R("const SVGNS=","const plate=C(L.plate,1500,1750,'',{background:'radial-gradient(ellipse closest-side,rgba(19,15,26,.96) 0%,rgba(19,15,26,.92) 62%,rgba(19,15,26,0) 100%)'});put(plate,HUB[0],HUB[1]-110);\nlet FADE=i=>1;\nconst SVGNS=")
R("const f=C(L.fx,120,120,'',{borderRadius:'50%',background:'#C9B8FF'});return{r,f,x,y};","const f=C(L.fx,10,10,'',{});vis(f,0);return{r,f,x,y};")
R("const u=(t-t0)/.25;if(u>0&&u<1){put(R.f,R.x,R.y,.5+1.5*u);vis(R.f,.8*(1-u));}else vis(R.f,0);}","}")
R("const fu=(t-T.lock2)/.5;if(fu>0&&fu<1){put(lockFlash,cx,cy,1+.25*fu);vis(lockFlash,.9*(1-fu));}else vis(lockFlash,0);","vis(lockFlash,0);")
R("const shsub=mk('a',hud,'watch one card build a network',{left:'80px',top:'810px',fontFamily:'Instrument Serif',fontStyle:'italic',fontSize:'60px',color:'#9A93A8'});",
  "const shsub={style:{}};\nconst promise=mk('a',hud,'Watch one card build a network in 30 seconds.',{left:'80px',top:'664px',fontFamily:'Instrument Serif',fontStyle:'italic',fontSize:'54px',color:'#C9B8FF'});")
R("hook.style.opacity=hk*(t<.3?.55+t/.3*.45:1);","hook.style.opacity=hk;promise.style.opacity=seg(t,.45,.8)*hk;promise.style.display=hk<=0?'none':'block';")
R("hook.style.transform=`translateY(${-40*(1-hk)}px) scale(${1+.05*Math.exp(-t*10)})`;","hook.style.transform=`translateY(${-40*(1-hk)}px)`;")
R("lerp(1.5,99,","lerp(.9,99,")
R("(.4*ra)","(.3*ra)");R("(.8*ra)","(.6*ra)")
R("Math.log(.28)],[b(45),Math.log(.28)]","Math.log(.31)],[b(45),Math.log(.31)]")
R("[T.pull+1.3,930],[b(45),930]","[T.pull+1.3,885],[b(45),885]")
R("[T.send+.1,Math.log(AN[3][2])],[T.send+.8,Math.log(AN[4][2])]","[T.send+.05,Math.log(AN[3][2])],[T.send+.65,Math.log(AN[4][2])]")
R("for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.3,r=330+rr()*130;","for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.5,r=390+rr()*90;")
R("Math.hypot(x-n.x,y-n.y)<215","Math.hypot(x-n.x,y-n.y)<300")
R("NET.length<36&&tries++<20000","NET.length<30&&tries++<40000")
R("const u=k/35;","const u=k/29;")
R("C(L.netn,100,100,inner,{borderRadius:'50%',overflow:'hidden',border:'6px solid #A58BFA'","C(L.netn,150,150,inner,{borderRadius:'50%',overflow:'hidden',border:'8px solid #A58BFA'")
R("vis(n.e,1);}","vis(n.e,t<dep?FADE(i):1);}")
R("vis(n.dot,t>=dep?1:0)","vis(n.dot,t>=dep?FADE(i):0)")
R("drawPile(t);drawS1(t);",
"""const pp0=ease(seg(t,T.pull,T.pull+1.2));
 FADE=i=>Math.max(1-ease(seg(Math.hypot(c.x-PADS[i][0],c.y-PADS[i][1]),750,1350)),pp0);
 const ghost=1-.88*ease(seg(t,T.pull+.3,T.pull+1.2));
 PADEL.forEach((e,i)=>e.style.opacity=FADE(i).toFixed(3));
 [s1.parentNode,s2.parentNode,s3,s4.parentNode,s5].forEach((e,i)=>e.style.opacity=(FADE(i)*ghost).toFixed(3));
 drawPile(t);drawS1(t);""")
R("const dm=ease(seg(t,24.6,25.8))*.45+.17*ease(seg(t,T.cta-.2,T.cta+.5));[L.stat,L.net,L.netn,L.nodes,L.route].forEach(e=>e.style.opacity=(1-dm).toFixed(3));",
"const dm=ease(seg(t,24.6,25.8))*.45+.30*ease(seg(t,T.cta-.2,T.cta+.5));const bl=5*ease(seg(t,T.cta-.3,T.cta+.5));[L.stat,L.net,L.netn,L.nodes,L.route].forEach(e=>{e.style.opacity=(1-dm).toFixed(3);e.style.filter=bl>.1?`blur(${bl.toFixed(1)}px)`:'';});vis(plate,ease(seg(t,T.cta-.3,T.cta+.5)));")
R("rvOut.connect(out);","rvOut.connect(out);let D=out;const sfxBus=ctx.createGain();sfxBus.gain.value=.4;sfxBus.connect(out);const SFX=f=>(...a)=>{const p=D;D=sfxBus;try{return f(...a);}finally{D=p;}};")
s=s.replace("gn.connect(out);","gn.connect(D);")
for n in ['whoosh','tick','pop','bell','impact','riser']:
    R("const %s="%n,"let %s="%n)
R(" const ROOT="," whoosh=SFX(whoosh);tick=SFX(tick);pop=SFX(pop);bell=SFX(bell);const marS=SFX(mar),TNs=SFX(TN),Ns=SFX(N);\n const ROOT=")
s=re.sub(r"(?<![A-Za-z])TN\(T\.","TNs(T.",s)
s=re.sub(r"(?<![A-Za-z])N\(T\.","Ns(T.",s)
s=s.replace("mar(T.","marS(T.").replace("mar(d+","marS(d+").replace("mar(n.lit","marS(n.lit")
R("hat(t,.8);hat(t+BEAT/2,1,true);if(bar>=3&&bar!=9){hat(t+BEAT/4,.5);hat(t+BEAT*.75,.5);}","hat(t,.45);hat(t+BEAT/2,.55,true);if(bar>=3&&bar!=9){hat(t+BEAT/4,.25);hat(t+BEAT*.75,.25);}")
R("impact(T.slide[1],.55);","TNs(T.slide[1],.4,{f:90,f2:45,fd:.2,g:.5});")
R("bell(T.tap1+.05,1568,.6);","")
R("riser(b(36),T.pull);impact(T.pull,1.3);whoosh(T.pull,1.3,false,.7);pad(T.pull,BEAT*8,[57,60,64,69],2);","pad(b(37),BEAT*3,[57,60,64,69],2.2);TNs(T.pull,1,{f:75,f2:40,fd:.3,g:.55});pad(T.pull,BEAT*8,[57,60,64,69],2);")
R("whoosh(b(45),T.cta-b(45),true,.6);riser(b(45),T.cta);impact(T.cta,.9);","TNs(T.cta,.9,{f:75,f2:40,fd:.3,g:.45});")
open('src-v2.html','w').write(s)
print('ok')
