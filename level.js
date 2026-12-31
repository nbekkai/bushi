// Bushi: المرحلة الأولى
(()=>{
const W=2576,H=1450,cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.hidden=true;cv.style.touchAction='none';$('g').append(cv);
const x2=cv.getContext('2d'),M1=img('map1.jpg'),M2=img('map2.jpg'),RAT=img('rat.png'),LAMP=img('lamp2.png'),HUD=img('hud.png'),AN={};
'walk run sneak jump fall land claw'.split(' ').forEach(k=>AN[k]=img(k+'.png'));
let gems=[],score=0;
const anim=(k,n)=>sprite(AN[k],[n%4*512,Math.floor(n/4)*288,512,288],p.x,p.y+5,map?225:170,map?127:96,p.dir);
const K=W/1344,walk=[[249,42,84,42],[365,42,78,42],[488,42,71,42],[592,42,84,42]],HIT=[508,118,75,58],DEAD=[610,148,80,30];
const MAPS=[[[0,400,405],[385,545,450],[220,600,630],[595,915,632],[592,1045,447],[915,985,632,556],[985,1200,556],[1050,1200,447,530],[1043,1290,315],[1068,1215,212]],[[140,695,378]]];
const yAt=(f,x)=>f[3]?f[2]+(f[3]-f[2])*(x-f[0])/(f[1]-f[0]):f[2];
let map=0,floors=MAPS[0],abyss=0;
let p,rats,lamp,msg='',msgT=0,now=0,last=0;const keys=new Map();
function reset(){map=0;abyss=0;floors=MAPS[0];p={x:80,y:405,vy:0,dir:1,hp:4,ground:true,act:'',t:0,safe:0};
rats=[[660,447,610,720],[1095,556,1000,1185],[1150,556,1000,1190],[1105,212,1075,1140],[760,632,620,900]].map(([x,y,a,b])=>({x,y,a,b,dir:-1,hp:2,hit:0}));lamp={a:0,v:0};gems=[];score=0}
const floorAt=(x,y)=>floors.find(f=>x>f[0]&&x<f[1]&&Math.abs(y-yAt(f,x))<9);
const say2=m=>{msg=m;msgT=now+2};
function press(b){if(b=='jump')p.buf=now+.15;
if((b=='claw'||b=='pounce')&&now>p.t){p.act=b;p.t=now+(b=='claw'?.28:.5);tone(b=='claw'?950:300)}
if(b=='top')say2('قريباً')}
const btns=[['jump',2343,908],['claw',1977,1183],['pounce',2348,1225],['top',390,386]];
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
cv.onpointerdown=e=>{const[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
if(Math.hypot(x-311,y-1060)<260)keys.set(e.pointerId,[x,y]);else{const b=btns.find(b=>Math.hypot(x-b[1],y-b[2])<135);if(b)press(b[0])}};
cv.onpointermove=e=>{if(keys.has(e.pointerId))keys.set(e.pointerId,pos(e))};
cv.onpointerup=cv.onpointercancel=e=>keys.delete(e.pointerId);
const kb={};onkeydown=e=>{kb[e.key]=1;if(!e.repeat)press({' ':'jump',x:'claw',c:'pounce'}[e.key])};onkeyup=e=>kb[e.key]=0;
function hurt(from){if(now<p.safe)return;p.hp--;p.safe=now+1.2;p.x+=p.x<from?-45:45;tone(150,.4);if(p.hp<=0){reset();say2('حاول مرة أخرى')}}
function update(d){let mx=(kb.ArrowRight||0)-(kb.ArrowLeft||0),down=kb.ArrowDown;
for(const[x,y]of keys.values()){if(x>336)mx=1;if(x<286)mx=-1;if(y>1150&&Math.abs(x-311)<120)down=true}
if(mx)p.dir=mx;p.run=!!kb.Shift;for(const[x]of keys.values())if(Math.abs(x-311)>125)p.run=true;if(Math.abs(p.vx||0)>260)p.run=true;
if(mx||!p.ground||!p.still)p.still=now;const busy=now<p.t;if(!busy)p.act='';
const speed=p.act=='pounce'?470*p.dir:mx*(down?110:p.run?380:240);
p.vx=(p.vx||0)+(speed-(p.vx||0))*Math.min(1,d*(p.act?30:18));p.x=Math.max(map?150:20,Math.min(1324,p.x+p.vx*d));p.moving=!!mx;p.walk=((p.walk||0)+(mx?Math.abs(speed)*d/9:0))%12;p.down=down;
if(p.ground){const f=floorAt(p.x,p.y);if(f)p.y=yAt(f,p.x);else p.ground=false}
if(p.ground)p.coy=now+.12;
if(now<p.buf&&now<p.coy){p.vy=-800;p.ground=false;p.buf=p.coy=0;tone(500,.12)}
if(!p.ground){const old=p.y;p.vy+=(p.vy<0?1600:1900)*d;p.y+=p.vy*d;
const f=floors.find(f=>p.x>f[0]&&p.x<f[1]&&old<=yAt(f,p.x)+4&&p.y>=yAt(f,p.x));
if(f&&p.vy>0){if(p.vy>450)p.landT=now+.5;p.y=yAt(f,p.x);p.vy=0;p.ground=true}}
if(map){if(p.y>520&&p.x>600){abyss=now;keys.clear()}return}
if(p.ground&&p.x>1232&&p.x<1285&&Math.abs(p.y-315)<12){map=1;floors=MAPS[1];rats=[];gems=[];p.x=200;p.y=378;p.vy=0;p.dir=1;p.ground=true;tone(330,.8);tone(495,1);return}
if(p.y>690){p.hp--;p.x=80;p.y=405;p.vy=0;p.ground=true;p.safe=now+1.2;tone(120,.5);if(p.hp<=0)reset()}
if(Math.abs(p.x-528)<50&&p.y-90<325&&p.y>260&&Math.abs(lamp.v)<1){lamp.v=p.dir*2.6;tone(1200,.5)}
lamp.v+=(-14*lamp.a-.8*lamp.v)*d;lamp.a+=lamp.v*d;
for(const r of rats){if(r.hp<=0)continue;
const dx=p.x-r.x,near=Math.abs(dx)<170&&Math.abs(p.y-r.y)<60;
if(r.v===undefined){r.v=0;r.wait=0;r.hop=0;r.vh=0;r.next=now+2;r.ph=0}
if(now>r.next){r.wait=now+.5+Math.random();r.next=r.wait+1+Math.random()*2.5;if(Math.random()<.4)r.turn=1}
const idle=!near&&now<r.wait;if(r.turn&&!idle){r.dir*=-1;r.turn=0}
if(near&&now>r.hit)r.dir=dx<0?-1:1;
const want=now<r.hit||idle?0:r.dir*(near?125:55);r.v+=(want-r.v)*Math.min(1,d*7);r.x+=r.v*d;r.ph+=Math.abs(r.v)*d/8;
if(r.x<r.a){r.x=r.a;r.dir=1;r.v=0}if(r.x>r.b){r.x=r.b;r.dir=-1;r.v=0}
if(near&&Math.abs(dx)<95&&!r.hop&&now>(r.cool||0)){r.vh=-230;r.cool=now+1.8;tone(2300,.06)}
if(r.vh||r.hop){r.vh+=900*d;r.hop+=r.vh*d;if(r.hop>0){r.hop=0;r.vh=0}}
const front=dx*p.dir<0;
if(p.act&&front&&Math.abs(dx)<110&&Math.abs(p.y-r.y)<80){if(now>r.hit){r.hp--;r.hit=now+.6;tone(220);tone(90,.3);tone(1600,.1);gems.push({x:r.x,y:r.y-30,vx:-p.dir*(Math.random()*200-60),vy:-380,t:now})}}
else if(now>r.hit&&Math.abs(dx)<48&&Math.abs(p.y-r.y-r.hop)<40)hurt(r.x)}}
function collect(d){for(const g of gems){if(now-g.t<.35){g.vy+=1100*d;g.x+=g.vx*d;g.y+=g.vy*d}else{const dx=p.x-g.x,dy=p.y-35-g.y,l=Math.hypot(dx,dy)||1,v=Math.min(l,(320+(now-g.t)*1300)*d);g.x+=dx/l*v;g.y+=dy/l*v;if(l<30){g.got=1;score++;tone(1500,.15);tone(2000,.2)}}}gems=gems.filter(g=>!g.got)}
function sprite(im,f,x,y,w,h,dir){x2.save();x2.translate(x,y);x2.scale(dir,1);x2.drawImage(im,...f,-w/2,-h,w,h);x2.restore()}
function gem(x,y,r){x2.fillStyle='#8fe9ff';x2.strokeStyle='#fff';x2.lineWidth=4;x2.beginPath();x2.moveTo(x,y-r);x2.lineTo(x+r*.8,y);x2.lineTo(x,y+r);x2.lineTo(x-r*.8,y);x2.closePath();x2.fill();x2.stroke()}
function water(t,x,y,w,h){x2.strokeStyle='rgba(190,210,255,.28)';x2.lineWidth=3;x2.beginPath();
for(let i=0;i<w/6;i++){const px=x+(i*47)%w,py=y+(t*(380+i*13%200)+i*91)%h;x2.moveTo(px,py);x2.lineTo(px,py+Math.min(34,y+h-py))}x2.stroke()}
function stream(t,x,y,w,h){
for(let i=0;i<w*1.4;i++){const px=x+(i*37)%w,py=y+((t*(1.1+(i%5)*.12)+i*.137)%1)**1.6*h;x2.strokeStyle=`rgba(200,225,255,${.12+(i%4)*.08})`;x2.lineWidth=1+(i%3)*.5;x2.beginPath();x2.moveTo(px,py);x2.lineTo(px+Math.sin(t*6+i),Math.min(y+h,py+9+i%10));x2.stroke()}
for(let i=0;i<24;i++){const a=(t*1.6+i*.29)%1;x2.fillStyle=`rgba(210,230,255,${.5*(1-a)})`;x2.beginPath();x2.arc(x+w/2+((i*53)%100/50-1)*w*(.4+a),y+h-Math.sin(a*3.14)*(6+i%5*4),1+i%3*.5+a*2,0,7);x2.fill()}}
function sway(t,x,y,w,h){const k=M2.width/1344;for(let r=0;r<h;r+=2){const d=Math.sin(t*2.2+x*.05+r*.06)*3*(1-r/h)**1.5;x2.drawImage(M2,x*k,(y+r)*k,w*k,2*k,x+d,y+r,w,2.5)}}
function outside(t){sway(t,390,285,290,80);sway(t,60,325,120,50);sway(t,0,430,200,55);
for(const[x,y,h]of[[545,420,190],[672,385,120],[628,540,130],[215,610,100]])for(let i=0;i<3;i++){const a=(t*.7+i/3+x*.01)%1;x2.fillStyle=`rgba(190,220,255,${.85*(1-a)})`;x2.beginPath();x2.ellipse(x,y+a*a*h,1.6,3+a*5,0,0,7);x2.fill()}
x2.strokeStyle='rgba(170,190,220,.13)';x2.lineWidth=1.5;x2.beginPath();for(let i=0;i<18;i++){const x=(t*380+i*173)%1600-200,y=(i*103)%756;x2.moveTo(x,y);x2.quadraticCurveTo(x+50,y+Math.sin(t*2+i)*10,x+110,y)}x2.stroke()}
function glow(x,y,r,c,a){const g=x2.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x2.fillStyle=g;x2.fillRect(x-r,y-r,r*2,r*2)}
function atmosphere(t){const high=set.Rain>0;x2.save();
if(!map&&high){for(let r=0;r<90;r+=3){x2.globalAlpha=.28*(1-r/90);x2.drawImage(cv,0,(662-r)*K,600*K,3*K,Math.sin(t*3+r*.3)*(1+r*.05),664+r,600,3.5)}x2.globalAlpha=1}
x2.globalCompositeOperation='screen';
if(!map){const f=.22+.03*Math.sin(t*9)+.02*Math.sin(t*23);glow(531+lamp.a*20,310,210,'255,170,80',f);glow(531,664,90,'255,160,70',f*.7);
for(const[x,y]of[[92,372],[908,425],[1215,532],[1262,268],[903,128]])glow(x,y,65,'90,140,255',.22+.07*Math.sin(t*2+x));
for(const[x,w]of[[1025,70],[1085,35]]){const g=x2.createLinearGradient(0,40,0,460);g.addColorStop(0,`rgba(170,195,255,${.13+.03*Math.sin(t*.8+x)})`);g.addColorStop(1,'rgba(170,195,255,0)');x2.fillStyle=g;x2.beginPath();x2.moveTo(x-25,40);x2.lineTo(x+25,40);x2.lineTo(x-60+w,460);x2.lineTo(x-60-w,460);x2.fill()}}
else for(const[x,y]of[[118,365],[120,470],[303,328]])glow(x,y,75,'100,160,255',.25+.08*Math.sin(t*2+x));
glow(p.x,p.y-35,95,'190,200,255',.13);
for(let i=0;i<(high?60:20);i++){const x=(i*233+t*(6+i%7*3))%1344,y=(i*97+Math.sin(t*.5+i)*30+t*(i%3*4))%756;x2.fillStyle=`rgba(200,215,255,${.12+.2*Math.abs(Math.sin(t+i))})`;x2.fillRect(x,y,1.6,1.6)}
x2.globalCompositeOperation='source-over';
for(let i=0;i<9;i++){const x=(i*190+t*(9+i%3*6))%1700-180,y=(map?600:665)+i%3*35;x2.save();x2.translate(x,y);x2.scale(3,.6);glow(0,0,75,'130,150,190',.11);x2.restore()}
const v=x2.createRadialGradient(672,378,330,672,378,800);v.addColorStop(0,'rgba(0,0,10,0)');v.addColorStop(1,'rgba(0,0,10,.6)');x2.fillStyle=v;x2.fillRect(0,0,1344,756);x2.restore()}
function draw(t){x2.save();x2.scale(K,K);
if(abyss){const a=now-abyss;x2.fillStyle='#02030a';x2.fillRect(0,0,1344,756);
if(a<1){x2.globalAlpha=1-a;x2.drawImage(M2,0,0,1344,756)}x2.globalAlpha=1;for(let i=0;i<26;i++){const r=110+(i*47)%150,x=(i*263)%1500-80+Math.sin(t*.7+i)*30,y=900-(t*(130+i%5*70)+i*137)%1150;
const g=x2.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(150,165,205,${.12+(i%3)*.05})`);g.addColorStop(1,'rgba(150,165,205,0)');x2.save();x2.translate(x,y);x2.scale(1.7,.7);x2.translate(-x,-y);x2.fillStyle=g;x2.fillRect(x-r,y-r,r*2,r*2);x2.restore()}
p.x+=(672-p.x)*.05;p.y=400+Math.sin(t*3)*12;anim('fall',Math.floor(t*14)%12);
x2.fillStyle='#c8ccff';x2.font='30px Georgia';x2.textAlign='center';if(a>1.5)x2.fillText('اللعبة قيد التطوير…',672,620);x2.restore();return}
x2.drawImage(map?M2:M1,0,0,1344,756);
if(!map){stream(t,157,300,36,88);stream(t,604,290,72,160);stream(t,560,522,26,100);stream(t,1003,45,12,90);
x2.strokeStyle='rgba(150,180,255,.3)';x2.lineWidth=2;for(let i=0;i<20;i++){const x=(i*173+t*40)%880,y=665+(i*29)%85;x2.beginPath();x2.moveTo(x,y);x2.quadraticCurveTo(x+20,y+Math.sin(t*3+i)*4,x+40,y);x2.stroke()}
x2.save();x2.translate(528,283);x2.rotate(lamp.a*.35);x2.drawImage(LAMP,-14,0,28,48);x2.restore();
const g=x2.createRadialGradient(1254,265,4,1254,265,50);g.addColorStop(0,`rgba(140,180,255,${.3+.15*Math.sin(t*3)})`);g.addColorStop(1,'rgba(90,110,255,0)');x2.fillStyle=g;x2.fillRect(1204,215,100,100)}
else outside(t);
for(const r of rats){const dead=r.hp<=0,f=dead?DEAD:now<r.hit?HIT:r.hop?[380,112,90,52]:walk[Math.floor(r.ph||0)%4];
x2.fillStyle='rgba(0,0,0,.4)';x2.beginPath();x2.ellipse(r.x,r.y+1,22,4,0,0,7);x2.fill();
const br=!dead&&Math.abs(r.v||0)<8?Math.sin(t*14+r.a)*.05:0;sprite(RAT,f,r.x,r.y+3+(dead?0:r.hop||0),f[2]*.7,f[3]*.7*(1+br),r.dir)}
if(p.ground){x2.fillStyle='rgba(0,0,0,.45)';x2.beginPath();x2.ellipse(p.x,p.y+1,45,6,0,0,7);x2.fill()}
x2.globalAlpha=now<p.safe&&Math.floor(t*12)%2?.35:1;
const loopN=Math.floor(p.walk||0)%12;
if(p.act=='claw')anim('claw',Math.min(7,Math.floor((1-(p.t-now)/.35)*8)));
else if(p.act=='pounce')anim('fall',Math.floor(t*14)%12);
else if(!p.ground){if(p.vy<0)anim('jump',p.vy<-800?1:2);else anim('fall',Math.floor(t*12)%12)}
else if(now<p.landT&&!p.moving)anim('land',Math.min(5,Math.floor((1-(p.landT-now)/.5)*6)));
else if(p.down)anim('sneak',p.moving?loopN:0);
else if(p.moving)anim(p.run?'run':'walk',loopN);
else if(now-(p.still||now)>6)anim('land',6+Math.floor(t)%2);
else anim('jump',6+[0,1,2,3,2,1][Math.floor(t*4)%6]);
x2.globalAlpha=1;
atmosphere(t);for(const g of gems)gem(g.x,g.y,11);x2.restore();
x2.drawImage(HUD,0,0,W,H);
for(const[x,y]of keys.values()){const l=Math.hypot(x-311,y-1060)||1,m=Math.min(l,120)/l;x2.fillStyle='rgba(205,190,255,.65)';x2.beginPath();x2.arc(311+(x-311)*m,1060+(y-1060)*m,62,0,7);x2.fill()}
for(let i=p.hp;i<4;i++){x2.fillStyle='rgba(10,8,25,.85)';x2.beginPath();x2.arc(376+i*90,142,42,0,7);x2.fill()}
gem(2350,140,34);x2.fillStyle='#fff';x2.font='60px Georgia';x2.textAlign='left';x2.fillText('× '+score,2400,160);x2.font='50px Georgia';x2.textAlign='center';if(now<msgT)x2.fillText(msg,W/2,240)}
let amb;function sounds(){if(!ac)return;if(!amb){const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
amb=['lowpass','bandpass'].map(type=>{const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;f.type=type;f.frequency.value=1100;g.gain.value=0;n.connect(f).connect(g).connect(master);n.start();return{f,g}})}
const v=lv('Rain sound'),wind=map||abyss;
amb[0].g.gain.value=wind?0:(.11+Math.random()*.02)*v;amb[1].g.gain.value=wind?(abyss?.6:.3+.15*Math.sin(now*.9))*v:0;amb[1].f.frequency.value=480+250*Math.sin(now*.6);
if(map&&!abyss&&Math.random()<.015)tone(1500+Math.random()*600,.07)}
function loop(n){requestAnimationFrame(loop);now=n/1000;const d=Math.min(now-last,.033);last=now;
if(cv.hidden){if(scr=='load'&&now-loadAt>7.5){reset();scr='level';volumes();$('cv').hidden=true;cv.hidden=false}return}
update(d);collect(d);sounds();draw(now)}
reset();requestAnimationFrame(loop)})();
