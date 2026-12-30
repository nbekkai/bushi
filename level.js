// Bushi: المرحلة الأولى
(()=>{
const W=2576,H=1450,cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.hidden=true;cv.style.touchAction='none';$('g').append(cv);
const x2=cv.getContext('2d'),BG=img('bg.jpg'),CAT=img('cat.png'),RAT=img('rat.png'),LAMP=img('lamp.png');
const F={idle:[40,500,420,170],run:[0,110,455,230],jump:[470,30,380,300],claw:[900,20,400,320],pounce:[465,430,420,250],land:[920,395,360,280]};
const walk=[[249,42,84,42],[365,42,78,42],[488,42,71,42],[592,42,84,42]],HIT=[508,118,75,58],DEAD=[610,148,80,30];
const floors=[[0,1290,872],[1215,1715,1012],[1895,2576,990]];
let p,rats,lamp,msg='',msgT=0,now=0,last=0;const keys=new Map();
function reset(){p={x:850,y:872,vy:0,dir:1,hp:4,ground:true,act:'',t:0,safe:0};
rats=[[2150,990,1900,2400],[2420,990,1900,2500],[1450,1012,1260,1680]].map(([x,y,a,b])=>({x,y,a,b,dir:-1,hp:2,hit:0}));lamp={a:0,v:0}}
const floorAt=(x,y)=>floors.find(f=>x>f[0]&&x<f[1]&&Math.abs(y-f[2])<1);
const say2=m=>{msg=m;msgT=now+2};
function press(b){if(b=='jump'&&p.ground){p.vy=-1350;p.ground=false;tone(500)}
if((b=='claw'||b=='pounce')&&now>p.t){p.act=b;p.t=now+(b=='claw'?.35:.55);tone(b=='claw'?950:300)}
if(b=='top')say2('قريباً')}
const btns=[['jump',2343,908],['claw',1977,1183],['pounce',2348,1225],['top',390,386]];
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
cv.onpointerdown=e=>{const[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
if(Math.hypot(x-311,y-1060)<260)keys.set(e.pointerId,[x,y]);else{const b=btns.find(b=>Math.hypot(x-b[1],y-b[2])<135);if(b)press(b[0])}};
cv.onpointermove=e=>{if(keys.has(e.pointerId))keys.set(e.pointerId,pos(e))};
cv.onpointerup=cv.onpointercancel=e=>keys.delete(e.pointerId);
const kb={};onkeydown=e=>{kb[e.key]=1;if(!e.repeat)press({' ':'jump',x:'claw',c:'pounce'}[e.key])};onkeyup=e=>kb[e.key]=0;
function hurt(from){if(now<p.safe)return;p.hp--;p.safe=now+1.2;p.x+=p.x<from?-90:90;tone(150,.4);if(p.hp<=0){reset();say2('حاول مرة أخرى')}}
function update(d){let mx=(kb.ArrowRight||0)-(kb.ArrowLeft||0),down=kb.ArrowDown;
for(const[x,y]of keys.values()){if(x>360)mx=1;if(x<262)mx=-1;if(y>1150)down=true}
if(mx)p.dir=mx;const busy=now<p.t;if(!busy)p.act='';
const speed=p.act=='pounce'?900*p.dir:mx*(down?220:520);
p.x=Math.max(90,Math.min(W-90,p.x+speed*d));p.moving=!!mx;p.down=down;
if(p.ground&&!floorAt(p.x,p.y))p.ground=false;
if(!p.ground){const old=p.y;p.vy+=3000*d;p.y+=p.vy*d;
const f=floors.find(f=>p.x>f[0]&&p.x<f[1]&&old<=f[2]+1&&p.y>=f[2]);
if(f&&p.vy>0){p.y=f[2];p.vy=0;p.ground=true;p.landT=now+.2}}
if(p.y>1400){p.hp--;p.x=850;p.y=872;p.vy=0;p.ground=true;p.safe=now+1.2;tone(120,.5);if(p.hp<=0)reset()}
if(Math.abs(p.x-1686)<120&&p.y-190<600&&p.y>470&&Math.abs(lamp.v)<1){lamp.v=p.dir*2.6;tone(1200,.5)}
lamp.v+=(-14*lamp.a-.8*lamp.v)*d;lamp.a+=lamp.v*d;
for(const r of rats){if(r.hp<=0)continue;
const dx=p.x-r.x,near=Math.abs(dx)<420&&Math.abs(p.y-r.y)<120;
if(now>r.hit){if(near)r.dir=dx<0?-1:1;r.x+=r.dir*(near?190:100)*d;if(r.x<r.a){r.x=r.a;r.dir=1}if(r.x>r.b){r.x=r.b;r.dir=-1}}
const front=dx*p.dir<0;
if(p.act&&front&&Math.abs(dx)<260&&Math.abs(p.y-r.y)<170){if(now>r.hit){r.hp--;r.hit=now+.6;tone(220)}}
else if(now>r.hit&&Math.abs(dx)<110&&Math.abs(p.y-r.y)<80)hurt(r.x)}}
function sprite(im,f,x,y,w,h,dir){x2.save();x2.translate(x,y);x2.scale(dir,1);x2.drawImage(im,...f,-w/2,-h,w,h);x2.restore()}
function water(t,x,y,w,h){x2.strokeStyle='rgba(190,210,255,.28)';x2.lineWidth=3;x2.beginPath();
for(let i=0;i<w/6;i++){const px=x+(i*47)%w,py=y+(t*(380+i*13%200)+i*91)%h;x2.moveTo(px,py);x2.lineTo(px,py+Math.min(34,y+h-py))}x2.stroke()}
function draw(t){x2.drawImage(BG,0,0,W,H);
water(t,465,525,135,270);water(t,1945,495,215,390);
x2.strokeStyle='rgba(150,180,255,.3)';x2.lineWidth=3;
for(let i=0;i<22;i++){const y=1250+(i*37)%190,x=720+(i*211+t*90)%1150;x2.beginPath();x2.moveTo(x,y);x2.quadraticCurveTo(x+35,y+Math.sin(t*3+i)*7,x+70,y);x2.stroke()}
x2.save();x2.translate(1686,455);x2.rotate(lamp.a*.35);
const g=x2.createRadialGradient(0,95,5,0,95,190);g.addColorStop(0,'rgba(255,180,80,.45)');g.addColorStop(1,'rgba(255,180,80,0)');
x2.fillStyle=g;x2.fillRect(-190,-95,380,380);x2.drawImage(LAMP,-46,0);x2.restore();
for(const r of rats){const dead=r.hp<=0,f=dead?DEAD:now<r.hit?HIT:walk[Math.floor(t*8)%4];sprite(RAT,f,r.x,r.y+6,f[2]*2,f[3]*2,r.dir)}
const s=p.act||(!p.ground?(p.vy>500?'land':'jump'):now<p.landT?'land':p.moving&&!p.down?'run':'idle'),f=F[s];
const bob=s=='run'?Math.abs(Math.sin(t*14))*14:s=='idle'?Math.sin(t*3)*3:0;
x2.globalAlpha=now<p.safe&&Math.floor(t*12)%2?.35:1;sprite(CAT,f,p.x,p.y+12-bob,f[2]*.62,f[3]*.62,p.dir);x2.globalAlpha=1;
for(let i=p.hp;i<4;i++){x2.fillStyle='rgba(10,8,25,.85)';x2.beginPath();x2.arc(376+i*90,142,42,0,7);x2.fill()}
x2.fillStyle='#fff';x2.font='50px Georgia';x2.textAlign='center';if(now<msgT)x2.fillText(msg,W/2,240)}
function loop(n){requestAnimationFrame(loop);now=n/1000;const d=Math.min(now-last,.033);last=now;
if(cv.hidden){if(scr=='load'&&now-loadAt>7.5){reset();scr='level';volumes();$('cv').hidden=true;cv.hidden=false}return}
update(d);draw(now)}
reset();requestAnimationFrame(loop)})();
