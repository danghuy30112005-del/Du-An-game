/* ===== crew.js: PHÒNG MÁY + KHU NGỦ THỦY THỦ (tầng hầm) + BẾP LỚN (tầng tiệc) cho du thuyền Danova =====
   Nạp CUỐI CÙNG (sau indream.js):  <script src="../js/crew.js"></script>
   Không cần sửa file cũ.
   - Tầng hầm: phòng máy (2 động cơ, bàn đồ nghề, bảng điều khiển, máy phát) + khu ngủ nghỉ 6 giường, cửa thông nhau.
   - Tầng tiệc: bếp lớn dưới quầy bar (tủ lạnh, bếp lửa, bàn sơ chế, quầy chuyển món, bồn rửa, bàn nhân viên, 3 giường).
   - 6 thủy thủ: ăn (ở bếp), ngủ (2 ca), nói chuyện, kiểm tra / bảo trì máy, sửa động cơ khi hỏng.
   - 3 đầu bếp: sơ chế -> nấu -> bày đĩa -> bưng món ra bàn tiệc; rảnh thì rửa bồn, nói chuyện, ăn, ngủ.
   - Hoạt động ở giấc mơ (nhìn từ trên xuống); ở thế giới kí ức có bản đứng yên tại chỗ làm việc. */
(()=>{
const need=['putIn','allPl','drawIn','person','bfs','startAct','endAct','rel','think','nav','arrive','actTick','step','gen','mkPeople','snapP','hour','MEAL','LN','LOOKS','LOOKHT','LG','FL','IW','IH','T','hOf','ri','rnd','hs','chat','canTalk','sprite'];
const miss=need.filter(n=>{try{return new Function('return typeof '+n)()==='undefined'}catch(_){return true}});
if(miss.length||!window.yachtDream||typeof window.yachtDream.floors!=='function'||!window.BSM){
  console.warn('crew.js: hãy nạp CUỐI CÙNG (sau indream.js).'+(miss.length?' Thiếu: '+miss.join(', '):''));return}

const YT=window.yachtDream;
const F0=27,FM=32,NF=5,DX0=14,DY0=12,WALL=62,BI=4,KI=1;
const AX=l=>DX0+l,AY=l=>DY0+l;
const isY=f=>f>=F0&&f<F0+NF,isM=f=>f>=FM&&f<FM+NF;
const R=(c,a,b,w,h)=>{cx.fillStyle=c;cx.fillRect(Math.round(a),Math.round(b),w,h)};
const dsc=(c,x,y,r)=>{cx.fillStyle=c;r=Math.round(r);for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));cx.fillRect(Math.round(x-w),Math.round(y+j),w*2,1)}};
const rf=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const warned={};const oops=(n,e)=>{if(!warned[n]){warned[n]=1;console.error('[crew] lỗi trong '+n+':',e)}};
const SXof=i=>i===0?116:92,MIDof=i=>i===0?60:49,LANDR=j=>j===0?113:89;
const CHAIN=[4,0,1,2,3];                       /* thứ tự tầng theo cầu thang: hầm - ngủ - tiệc - bể bơi - thượng */

/* ---------- trạng thái ---------- */
let SPK={},JOBS=[],ORD=[],DISH=[],LY=null,ORDT=15,JT=0,ANN={};

/* ================= HÌNH DÁNG NHÂN VẬT ================= */
LOOKS.sailorA=(R,s)=>{
  const sk='#f1c9a0',nv='#243a7a',wh='#f2f4fa',hr='#4a3320';
  LG(R,'#1c2238','#0a0c12',s);
  R(wh,-4,-10,8,6);R('#c9cfdc',2,-10,2,6);R(nv,-4,-9,8,1);R(nv,-4,-7,8,1);R(nv,-4,-5,8,1);
  R(wh,-5,-10,1,5);R(wh,4,-10,1,5);R(sk,-5,-5,1,1);R(sk,4,-5,1,1);R('#c0392b',-1,-10,2,1);
  R(sk,-3,-15,6,5);R(hr,-3,-15,2,1);R(hr,1,-15,2,1);R(hr,-4,-14,1,2);R(hr,3,-14,1,2);
  R('#222',-2,-13,1,1);R('#222',1,-13,1,1);R('#b5655a',-1,-11,2,1);
  R(wh,-4,-18,8,3);R(nv,-4,-16,8,1);R('#e8ecf6',-3,-19,6,1);R('#c9a04c',-1,-18,2,1)};
LOOKS.sailorB=(R,s)=>{
  const sk='#d9a878',or='#e0701a',dk='#a84e0a',hh='#f2c820';
  LG(R,dk,'#14110c',s);
  R(or,-4,-10,8,6);R(dk,2,-10,2,6);R(or,-5,-10,1,5);R(or,4,-10,1,5);R(sk,-5,-5,1,1);R(sk,4,-5,1,1);
  R('#d8d8d0',-4,-8,8,1);R('#8a3c08',-3,-7,2,2);R('#2a2018',1,-9,2,1);
  R(sk,-3,-15,6,5);R('#222',-2,-13,1,1);R('#222',1,-13,1,1);R('#2a2018',-1,-11,2,1);
  R(hh,-4,-18,8,3);R('#c9a010',-5,-16,10,1);R('#fff6a0',-3,-18,3,1);R('#fff',2,-17,2,1)};
LOOKS.sailorC=(R,s)=>{
  const sk='#c68642',gr='#6a7480',bd='#3a2a1a';
  LG(R,'#4a525c','#0e0f12',s);
  R(gr,-4,-10,8,6);R('#4f5762',2,-10,2,6);R(gr,-5,-10,1,5);R(gr,4,-10,1,5);R(sk,-5,-5,1,1);R(sk,4,-5,1,1);
  R('#e8c020',-4,-5,8,1);R('#3a414a',-1,-10,2,5);
  R(sk,-3,-15,6,5);R(bd,-3,-12,6,2);R(bd,-2,-10,4,1);R('#222',-2,-13,1,1);R('#222',1,-13,1,1);
  R('#15171c',-4,-18,8,3);R('#15171c',-3,-19,6,1);R('#2a2f38',-4,-16,8,1)};
LOOKS.chefA=(R,s)=>{
  const sk='#e8c09a',wh='#fbfbff',sd='#d6dae4';
  LG(R,'#3a3a46','#14141a',s);
  R(wh,-4,-10,8,6);R(sd,2,-10,2,6);R(wh,-5,-10,1,5);R(wh,4,-10,1,5);R(sk,-5,-5,1,1);R(sk,4,-5,1,1);
  R('#9aa0b0',-2,-9,1,1);R('#9aa0b0',-2,-7,1,1);R('#9aa0b0',1,-9,1,1);R('#9aa0b0',1,-7,1,1);R('#c0392b',-1,-10,2,1);
  R(sk,-3,-15,6,5);R('#222',-2,-13,1,1);R('#222',1,-13,1,1);R('#3a2a1a',-2,-11,4,1);
  R(wh,-3,-22,6,5);R(wh,-4,-21,8,3);R(sd,2,-21,2,3);R('#c9ced6',-4,-17,8,1)};
LOOKS.chefB=(R,s)=>{
  const sk='#b88458',wh='#fbfbff',sd='#d6dae4';
  LG(R,'#2a2a36','#0e0e12',s);
  R(wh,-4,-10,8,6);R(sd,2,-10,2,6);R(wh,-5,-10,1,5);R(wh,4,-10,1,5);R(sk,-5,-5,1,1);R(sk,4,-5,1,1);
  R('#d8392b',-2,-10,4,2);R('#9aa0b0',0,-8,1,1);R('#9aa0b0',0,-6,1,1);
  R(sk,-3,-15,6,5);R('#15171c',-3,-15,6,1);R('#222',-2,-13,1,1);R('#222',1,-13,1,1);R('#a05a48',-1,-11,2,1);
  R(wh,-3,-20,6,4);R(wh,-4,-19,8,2);R(sd,2,-19,2,2)};
LOOKS.chefC=(R,s)=>{
  const sk='#f1c27d',wh='#fbfbff',sd='#d6dae4',ap='#3a6fb0',hr='#4a2f17';
  LG(R,'#2a2a36','#0e0e12',s);
  R(wh,-4,-10,8,6);R(sd,2,-10,2,6);R(wh,-5,-10,1,5);R(wh,4,-10,1,5);R(sk,-5,-5,1,1);R(sk,4,-5,1,1);
  R(ap,-3,-8,6,6);R('#2c5088',2,-8,1,6);R(ap,-3,-10,1,2);R(ap,2,-10,1,2);
  R(sk,-3,-15,6,5);R(hr,-4,-15,1,4);R(hr,3,-15,1,4);R('#222',-2,-13,1,1);R('#222',1,-13,1,1);R('#c25a4a',-1,-11,2,1);
  R(wh,-4,-18,8,3);R(wh,-3,-19,6,1);R(hr,-2,-21,4,3);R('#e8548a',-1,-19,2,1)};
LOOKHT.sailorA=19;LOOKHT.sailorB=20;LOOKHT.sailorC=19;LOOKHT.chefA=23;LOOKHT.chefB=21;LOOKHT.chefC=21;
LN.sl=['Máy chạy êm thật.','Phải kiểm tra dầu bôi trơn.','Ca đêm lạnh thật.','Khách trên kia ăn tiệc suốt đêm.'];
LN.ch=['Nước sốt cần thêm chút tiêu.','Khách đông, nhanh tay lên!','Hải sản hôm nay rất tươi.','Món tráng miệng xong chưa?'];
const SAILCH=['Động cơ số 2 hôm nay rung lạ lắm.','Nghe tiếng piston đều chưa? Êm như ru.','Dầu bôi trơn sắp hết, phải lấy thêm.','Ca đêm lạnh thật, pha cho tôi cốc cà phê.','Khách trên kia ăn tiệc cả đêm.','Bếp trưởng nấu món cá ngon lắm.','Tuần sau phải thay gioăng máy phát.','Tôi nghe có tiếng lạ dưới kho lạnh...','Máy mà hỏng giữa vịnh thì khổ.'];
const CHEFCH=['Nước sốt này cần thêm chút tiêu.','Hải sản vừa lên hôm qua đó.','Ai lấy mất con dao thái của tôi rồi?','Khách đông, bàn số 3 đang đợi.','Thủy thủ dưới hầm ăn khỏe như voi.','Món tráng miệng nhớ để lạnh.','Tối nay làm cá hấp gừng nhé.'];
const SAILTALK=[['Động cơ ổn định rồi,','quý khách cứ yên tâm.'],['Tôi trông máy','suốt cả đêm đấy.'],['Đừng chạm vào','cần gạt nhé!'],['Máy hỏng là tôi','phải lao đi sửa ngay.']];
const CHEFTALK=[['Mời quý khách','dùng bữa!'],['Hôm nay có cá hấp','gừng hành.'],['Cẩn thận, nồi','đang sôi đấy!'],['Đồ ăn ra ngay,','quý khách chờ chút.']];

/* ================= DỮ LIỆU NHÂN VIÊN ================= */
const SDEF=[
 {role:'Thợ máy trưởng',look:'sailorB',k:'man',c:'#e0701a',skin:'#d9a878',hair:'#2a2018',grp:0},
 {role:'Thủy thủ',look:'sailorA',k:'man',c:'#243a7a',skin:'#f1c9a0',hair:'#4a3320',grp:1},
 {role:'Thủy thủ',look:'sailorC',k:'man',c:'#6a7480',skin:'#c68642',hair:'#15171c',grp:0},
 {role:'Thợ máy',look:'sailorB',k:'man',c:'#e0701a',skin:'#f1c27d',hair:'#6a3d1e',grp:1},
 {role:'Thủy thủ',look:'sailorA',k:'man',c:'#243a7a',skin:'#e0ac69',hair:'#111111',grp:0},
 {role:'Thủy thủ',look:'sailorC',k:'man',c:'#6a7480',skin:'#8d5524',hair:'#2b1b0f',grp:1}];
const CDEF=[
 {role:'Bếp trưởng',look:'chefA',k:'man',c:'#fbfbff',skin:'#e8c09a',hair:'#3a2a1a'},
 {role:'Đầu bếp',look:'chefB',k:'man',c:'#fbfbff',skin:'#b88458',hair:'#15171c'},
 {role:'Phụ bếp',look:'chefC',k:'woman',c:'#fbfbff',skin:'#f1c27d',hair:'#4a2f17'}];
const ICON={repair:'🔧',check:'📋',maint:'🛢️',bench:'🔩',serve:'🍽️'};

/* ================= DỰNG MAP ================= */
function setT(f,lx,ly,k,wall){const x=AX(lx),y=AY(ly);f.kd[y][x]=k;if(wall){f.im[y][x]=WALL;f.rid[y][x]=0}else{f.im[y][x]=0;f.rid[y][x]=1}}
function mkO(f,k,lx,ly,w,h,o,nb){
  const p=Object.assign({k,x:AX(lx),y:AY(ly),w,h,px:AX(lx)*T,py:AY(ly)*T,ay:(AY(ly)+h)*T,ax:(AX(lx)+w/2)*T},o||{});
  f.O.push(p);
  if(!nb)for(let j=0;j<h;j++)for(let i=0;i<w;i++)f.im[AY(ly+j)][AX(lx+i)]=WALL;
  return p}
function clearRect(f,x0,y0,x1,y1){
  f.O=f.O.filter(o=>{
    const lx=o.x-DX0,ly=o.y-DY0;
    if(lx<=x1&&lx+o.w-1>=x0&&ly<=y1&&ly+o.h-1>=y0){
      for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){f.im[o.y+j][o.x+i]=0;f.rid[o.y+j][o.x+i]=1}
      return false}
    return true})}
function addSpot(f,idx,k,lx,ly,ex){
  const s=Object.assign({k,fl:F0+idx,wx:AX(lx),wy:AY(ly),o:null,crew:1},ex||{});
  f.S.push(s);YT.spots().push(s);return s}
const plate=(lx,ly,txt,col)=>()=>{
  const x=AX(lx)*T,y=AY(ly)*T+1,w=txt.length*4+8;
  R('#1a1410',x,y,w,7);R(col,x+1,y+1,w-2,5);
  cx.save();cx.textAlign='center';cx.font='bold 5px monospace';cx.fillStyle='#1a1410';cx.fillText(txt,x+w/2,y+5.5);cx.restore()};

function buildEngine(f){
  f.eng=true;
  clearRect(f,62,0,86,12);
  for(let y=1;y<=11;y++)for(let x=63;x<=85;x++)setT(f,x,y,x<=74?11:2,false);
  for(let y=1;y<=12;y++){setT(f,62,y,12,true);setT(f,75,y,12,true);setT(f,86,y,12,true)}
  for(let x=62;x<=86;x++)setT(f,x,12,12,true);
  [68,69,70].forEach(x=>setT(f,x,12,11,false));
  [80,81].forEach(x=>setT(f,x,12,2,false));
  setT(f,75,8,11,false);
  /* --- phòng máy --- */
  const mkES=n=>({n,broken:false,fix:0,next:rf(40,70),hp:100});
  const eA=mkO(f,'engine',63,2,6,4,{es:mkES(1)}),eB=mkO(f,'engine',69,2,6,4,{es:mkES(2)});
  f.engs=[
    {o:eA,sp:[addSpot(f,BI,'ework',65,6),addSpot(f,BI,'ework',66,6)]},
    {o:eB,sp:[addSpot(f,BI,'ework',71,6),addSpot(f,BI,'ework',72,6)]}];
  mkO(f,'workbench',63,10,4,1);addSpot(f,BI,'bench',64,9);addSpot(f,BI,'bench',65,9);
  mkO(f,'ctrlp',70,10,3,1);addSpot(f,BI,'ctrl',70,9);addSpot(f,BI,'ctrl',71,9);
  mkO(f,'gen',73,10,2,2);addSpot(f,BI,'gen',73,9);
  [67,68].forEach(x=>{mkO(f,'stool',x,10,1,1,null,true);addSpot(f,BI,'csit',x,10,{seat:1})});
  mkO(f,'barrel',74,6,1,1);mkO(f,'barrel',74,7,1,1);
  mkO(f,'crate',63,7,2,2);
  /* --- khu ngủ thủy thủ: 6 giường --- */
  [[76,1,0],[76,5,1],[76,9,2],[82,1,3],[82,5,4],[82,9,5]].forEach(([bx,by,idx])=>{
    const bo=mkO(f,'bed',bx,by,4,3,{col:idx%4,d:'n'});
    addSpot(f,BI,'cbed',bx<80?80:81,by+1,{sx:bo.px+21,sy:bo.py+17,who:'s',idx})});
  mkO(f,'plant',80,1,1,1);
  [[81,4],[80,8]].forEach(([x,y])=>{mkO(f,'stool',x,y,1,1,null,true);addSpot(f,BI,'csit',x,y,{seat:1})});
  /* --- trang trí --- */
  f.DEC.push(plate(64,12,'PHÒNG MÁY','#d8b04a'));
  f.DEC.push(plate(77,12,'KHU THỦY THỦ','#9ab0c8'));
  f.DEC.push(()=>{
    for(let x=63;x<=74;x++)R((x+((frame>>4)&1))%2?'#d8b020':'#1a1c20',AX(x)*T,AY(6)*T+5,T,3);   /* vạch an toàn trước máy */
    R('#7a2e3e',AX(80)*T,AY(2)*T,16,AY(11)*T-AY(2)*T);R('#9a4a5a',AX(80)*T+2,AY(2)*T,12,AY(11)*T-AY(2)*T)});   /* thảm lối đi */
  f.FR.push(()=>{
    const vw=CW/IS,vh=CH/IS;
    cx.save();cx.globalCompositeOperation='lighter';
    f.engs.forEach(e=>{
      const o=e.o,es=o.es,br=es.broken,x=o.px+24,y=o.py+16;
      if(x<camX-80||x>camX+vw+80||y<camY-80||y>camY+vh+80)return;
      const a=br?(((frame>>3)&1)?.32:.05):.12+.03*Math.sin(frame*.1),g=cx.createRadialGradient(x,y,4,x,y,72);
      g.addColorStop(0,br?'rgba(255,60,40,'+a.toFixed(3)+')':'rgba(80,220,200,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(0,0,0,0)');
      cx.fillStyle=g;cx.fillRect(x-72,y-72,144,144)});
    cx.restore();cx.globalAlpha=1})}

function buildKitchen(f){
  f.kit=true;
  clearRect(f,33,23,63,31);
  const SP=YT.spots(),inK=s=>{const lx=s.wx-DX0,ly=s.wy-DY0;return s.fl===F0+KI&&lx>=33&&lx<=63&&ly>=23&&ly<=31};
  for(let q=SP.length-1;q>=0;q--)if(inK(SP[q]))SP.splice(q,1);
  f.S=f.S.filter(s=>!inK(s));
  for(let y=24;y<=30;y++)for(let x=34;x<=62;x++)setT(f,x,y,4,false);
  for(let y=23;y<=31;y++){setT(f,33,y,8,true);setT(f,63,y,8,true)}
  for(let x=33;x<=63;x++){setT(f,x,23,8,true);setT(f,x,31,8,true)}
  [47,48,49].forEach(x=>setT(f,x,23,4,false));
  /* thiết bị */
  mkO(f,'fridge',34,24,2,2);mkO(f,'shelf',36,24,3,1);
  const stv=mkO(f,'stove',39,24,3,1,{on:0});
  mkO(f,'kcounter',42,24,4,1);
  mkO(f,'kcounter',50,24,4,1,{dish:0});
  mkO(f,'ksink',54,24,2,1);mkO(f,'shelf',56,24,3,1);
  mkO(f,'fridge',59,24,2,2);mkO(f,'plant',62,24,1,1);
  const pA=mkO(f,'kprep',42,26,4,2),pB=mkO(f,'kprep',47,26,4,2);
  f.stove=stv;f.preps=[pA,pB];
  mkO(f,'tbl',35,28,2,2);mkO(f,'tbl',40,28,2,2);
  [[34,28],[37,28],[34,29],[37,29],[39,28],[42,28],[39,29],[42,29]].forEach(([x,y])=>{
    mkO(f,'chair',x,y,1,1,null,true);addSpot(f,KI,'ceat',x,y,{seat:1})});
  [[51,0],[55,1],[59,2]].forEach(([bx,idx])=>{
    const bo=mkO(f,'bed',bx,28,4,3,{col:(idx+1)%4,d:'n'});
    addSpot(f,KI,'cbed',bx+1,27,{sx:bo.px+21,sy:bo.py+17,who:'c',idx})});
  addSpot(f,KI,'kfr',36,25);
  [39,40,41].forEach(x=>addSpot(f,KI,'kstove',x,25,{st:stv}));
  [[43,28],[44,28],[48,28],[49,28]].forEach(([x,y])=>addSpot(f,KI,'kprep',x,y));
  [51,52].forEach(x=>addSpot(f,KI,'kpass',x,25));
  [54,55].forEach(x=>addSpot(f,KI,'ksink',x,25));
  f.DEC.push(plate(43,23,'BẾP','#e8e0c8'));
  f.DEC.push(()=>{DISH.forEach(d=>{
    const x=d.x,y=d.y;
    R('#ffffff',x-3,y-2,6,4);R('#cfd3d8',x-3,y+1,6,1);R(d.c,x-2,y-1,4,2);R('#fff3a0',x-1,y-1,1,1);
    cx.globalAlpha=.5;R('#ffffff',x,y-4-((frame>>3)%3),1,2);cx.globalAlpha=1})});
  f.FR.push(()=>{
    if(!stv.on)return;
    const x=stv.px+12,y=stv.py+8;
    cx.save();cx.globalCompositeOperation='lighter';
    const g=cx.createRadialGradient(x,y,2,x,y,46);g.addColorStop(0,'rgba(255,150,60,'+(.24+.06*Math.sin(frame*.3)).toFixed(3)+')');g.addColorStop(1,'rgba(255,120,40,0)');
    cx.fillStyle=g;cx.fillRect(x-46,y-46,92,92);cx.restore();cx.globalAlpha=1})}

function indexSpots(Y){
  SPK={};
  Y.forEach(f=>f.S.forEach(s=>{if(s.crew)(SPK[s.k]||(SPK[s.k]=[])).push(s)}))}
function apply(){
  const Y=YT.floors();
  if(!Y||!Y[BI]||!Y[KI]||!FL[F0+BI])return false;
  if(LY!==Y){LY=Y;JOBS=[];ORD=[];DISH=[];ins=ins.filter(p=>!p.sail&&!p.chef&&!p.mcrew2)}
  if(Y[BI].eng&&Y[KI].kit)return true;
  try{
    if(!Y[BI].eng)buildEngine(Y[BI]);
    if(!Y[KI].kit)buildKitchen(Y[KI]);
    indexSpots(Y)
  }catch(e){oops('apply',e);return false}
  return true}

/* ================= HÌNH VẼ 2D ================= */
const D2=BSM.draw;
const anyBroken=()=>{const f=YT.floors()[BI];return !!(f&&f.engs&&f.engs.some(e=>e.o.es.broken))};
D2.engine=function(o){
  const x=o.px,y=o.py,es=o.es||{},br=!!es.broken,t=frame,run=!br,W=48,H=32;
  R('rgba(0,0,0,.35)',x+1,y+H-1,W,3);
  R('#14171d',x,y+2,W,H-2);R('#394353',x+1,y+3,W-2,H-5);R('#4d5a6e',x+1,y+3,W-2,2);
  for(let i=0;i<W;i+=4)R(i%8?'#d8b020':'#1a1c20',x+i,y+H-4,4,3);
  for(let i=0;i<4;i++){
    const hx=x+3+i*9,up=run?Math.round(Math.abs(Math.sin(t*.28+i*1.57))*3):0;
    R('#0c0f13',hx,y+4,8,17);
    R(br?'#6a3328':'#276d7c',hx+1,y+5-up,6,12);R(br?'#9a5444':'#4fb6c9',hx+1,y+5-up,6,2);R(br?'#7a3a2e':'#1d5360',hx+5,y+7-up,2,10);
    R('#8d98a8',hx+3,y+18-up,2,4+up);R('#1a1d24',hx+2,y+22,4,2)}
  R('#7d8798',x+2,y+2,44,2);R('#aab4c4',x+2,y+2,44,1);
  [8,26].forEach(a=>{R('#5b6474',x+a,y-4,5,7);R('#8d98a8',x+a,y-4,5,1);R('#2a2f38',x+a+4,y-4,1,7)});
  dsc('#1a1d24',x+42,y+17,7);dsc('#6d7888',x+42,y+17,6);dsc('#2a2f38',x+42,y+17,3);
  const a0=run?t*.18:0;
  for(let k=0;k<4;k++){const a=a0+k*Math.PI/2;R('#aab4c4',x+42+Math.cos(a)*4,y+17+Math.sin(a)*4,1,1);R('#aab4c4',x+42+Math.cos(a)*5,y+17+Math.sin(a)*5,1,1)}
  dsc('#0b0f14',x+14,y+26,3);dsc('#c9ced6',x+14,y+26,2);
  const na=run?-2+Math.sin(t*.1)*.4:1.2;R('#ff5a3a',x+14+Math.cos(na)*2,y+26+Math.sin(na)*2,1,1);
  R(br?(((t>>3)&1)?'#ff4040':'#4a1414'):'#4aff7a',x+2,y+25,3,3);
  cx.save();cx.font='bold 4px monospace';cx.fillStyle='#d8e8f0';cx.textAlign='center';cx.fillText('MÁY '+(es.n||''),x+27,y+28);cx.restore();
  if(br){
    for(let i=0;i<6;i++){const age=((t*.7+i*9)%45)/45,sx=x+10+((i%2)*18)+Math.sin(t*.1+i)*3,sy=y-6-age*26;
      cx.globalAlpha=(1-age)*.6;dsc('#2a2a2e',sx,sy,2+age*4)}
    cx.globalAlpha=1}
  else{
    for(let i=0;i<3;i++){const age=((t*.5+i*14)%40)/40;cx.globalAlpha=(1-age)*.35;R('#e8f4ff',x+10+(i%2)*18+Math.sin(t*.07+i)*2,y-6-age*16,2,2)}
    cx.globalAlpha=1}
  if(es.fix)for(let i=0;i<5;i++){const k=hs(i,t>>1);R(k%2?'#ffd23f':'#ffffff',x+(k%44),y+8+((k>>5)%18),1,1)}};
D2.kcounter=function(o){
  const x=o.px,y=o.py,w=o.w*8;
  R('rgba(0,0,0,.3)',x,y+7,w,2);R('#3a414a',x,y,w,8);R('#c9d2da',x,y,w,5);R('#eef3f6',x,y,w,1);R('#8d98a4',x,y+5,w,1);
  for(let i=0;i<w;i+=8)R('#2a3038',x+i,y+5,1,3);
  for(let i=0;i<o.w;i++){
    const v=hs(o.x+i,o.y)%5,bx=x+i*8;
    if(v===0){R('#ffffff',bx+1,y+1,6,3);R('#cfd3d8',bx+1,y+3,6,1)}
    else if(v===1){R('#8a909c',bx+2,y+1,4,3);R('#555a63',bx+2,y+1,4,1)}
    else if(v===2){R('#58c25e',bx+2,y+2,3,2);R('#e8453a',bx+5,y+1,2,2)}}};
D2.stove=function(o){
  const x=o.px,y=o.py;
  R('rgba(0,0,0,.3)',x,y+7,24,2);R('#1b1e23',x-1,y-1,26,10);R('#2e333b',x,y,24,8);R('#4a525c',x,y,24,1);
  for(let i=0;i<3;i++){
    const bx=x+4+i*8,by=y+4;
    dsc('#111317',bx,by,3);dsc('#55606e',bx,by,2);dsc('#111317',bx,by,1);
    if(o.on){dsc('#ff8a3d',bx,by,2);R('#ffd23f',bx-1,by-1,2,2);R('#8a909c',bx-2,by-3,4,3);R('#c9ced6',bx-2,by-3,4,1)}}};
D2.ksink=function(o){
  const x=o.px,y=o.py;
  R('rgba(0,0,0,.3)',x,y+7,16,2);R('#3a414a',x,y,16,8);R('#c9d2da',x,y,16,6);
  R('#7a8a98',x+2,y+1,5,4);R('#9fb4c4',x+3,y+2,3,2);R('#7a8a98',x+9,y+1,5,4);R('#9fb4c4',x+10,y+2,3,2);
  R('#9aa0aa',x+7,y,2,1);R('#9aa0aa',x+7,y+1,1,2)};
D2.kprep=function(o){
  const x=o.px,y=o.py,busy=ins.some(p=>p.chef&&p.act==='cook'&&p.cs&&p.cs.k==='kprep'&&Math.hypot(p.x-(x+16),p.y-(y+8))<30),j=busy?((frame>>2)&1):0;
  R('rgba(0,0,0,.3)',x,y+15,32,2);R('#2a2f36',x-1,y-1,34,18);R('#7b8794',x,y,32,16);R('#d8dde3',x+1,y+1,30,14);
  R('#b8864f',x+4,y+3,10,6);R('#d8a86a',x+4,y+3,10,1);
  R('#58c25e',x+6,y+4+j,3,2);R('#e8453a',x+10,y+6,3,2);R('#ffd23f',x+8,y+7,2,1);
  R('#c0c8d0',x+16+j,y+5,6,1);R('#6a4a2a',x+22+j,y+5,3,1);
  dsc('#8a909c',x+25,y+11,3);dsc('#555a63',x+25,y+11,2)};
D2.workbench=function(o){
  const x=o.px,y=o.py;
  R('rgba(0,0,0,.3)',x,y+7,32,2);R('#2a1a0e',x-1,y-1,34,10);R('#7a5434',x,y,32,8);R('#a87a4c',x,y,32,1);
  R('#444b55',x+3,y+1,5,4);R('#7a8494',x+3,y+1,5,1);R('#c0c8d0',x+12,y+3,8,1);R('#c0c8d0',x+12,y+5,6,1);
  R('#d8a020',x+23,y+2,4,5);R('#1a1c20',x+24,y+1,2,1);R('#c0392b',x+29,y+3,2,3)};
D2.ctrlp=function(o){
  const x=o.px,y=o.py,br=anyBroken();
  R('rgba(0,0,0,.3)',x,y+7,24,2);R('#0b1120',x-1,y-1,26,10);R('#1d2a47',x,y,24,8);R('#3a4f7e',x,y,24,1);
  for(let i=0;i<3;i++){
    const sx=x+2+i*8;R('#08101c',sx,y+1,6,4);
    const c=br&&i===1?(((frame>>3)&1)?'#ff4040':'#5a1a1a'):'#3dff7a';
    R(c,sx+1,y+2+((frame>>4)+i)%3,4,1);R(c,sx+1,y+4,2,1)}
  R(br?'#ff4040':'#4aff7a',x+1,y+6,2,1);R('#ffd23f',x+20,y+6,2,1)};
D2.gen=function(o){
  const x=o.px,y=o.py;
  R('rgba(0,0,0,.3)',x,y+15,16,2);R('#14171c',x,y,16,16);R('#d8a020',x+1,y+1,14,12);R('#f4c542',x+1,y+1,14,2);
  R('#2a2f38',x+3,y+4,10,5);R('#4aff7a',x+4,y+5,2,1);R('#8d98a8',x+9,y+5,3,3);R('#1a1d24',x+1,y+13,14,2)};

/* ================= HÌNH VẼ 3D (kí ức) ================= */
const P3={
 engine(C,o,a){
  const es=(o&&o.es)||{},br=!!es.broken,t=frame,u=a*4,k=Math.floor(u),fk=u-k;
  C('#14171d',0,.72);C('#394353',.02,.7);C('#4d5a6e',.62,.7);
  C(((a*24)|0)%2?'#1a1c20':'#d8b020',0,.07);
  if(fk>.12&&fk<.88){const up=br?0:Math.abs(Math.sin(t*.28+k*1.57))*.06;C('#0c0f13',.2,.62);C(br?'#6a3328':'#276d7c',.22,.6+up);C(br?'#9a5444':'#4fb6c9',.56+up,.6+up)}
  if(((a*8)|0)===1||((a*8)|0)===4)C('#5b6474',.7,.92);
  if(a>.82)C('#6d7888',.15,.55);
  if(Math.abs(a-.06)<.015)C(br?(((t>>3)&1)?'#ff4040':'#4a1414'):'#4aff7a',.1,.16)},
 kcounter(C,o,a){C('#3a414a',0,.4);C('#c9d2da',.36,.44);C('#eef3f6',.43,.44);if(((a*12)|0)%4===1)C('#ffffff',.44,.5)},
 stove(C,o,a){
  const on=!!(o&&o.on);C('#1b1e23',0,.42);C('#2e333b',.02,.4);C('#55606e',.4,.44);
  if(((a*6)|0)%2===0&&Math.abs((a*3)%1-.5)<.25){C(on?'#ff8a3d':'#111317',.44,.46);if(on)C('#8a909c',.46,.62)}},
 ksink(C,o,a){C('#3a414a',0,.4);C('#c9d2da',.38,.44);if(Math.abs(a-.5)<.04)C('#9aa0aa',.44,.6)},
 kprep(C,o,a){
  C('#6a7480',0,.36);C('#d8dde3',.34,.4);
  if(a>.15&&a<.45){C('#b8864f',.4,.42);if(((a*20)|0)%3===0)C('#58c25e',.42,.46)}
  if(a>.75&&a<.9)C('#8a909c',.4,.55)},
 workbench(C,o,a){
  C('#5a3a1e',0,.36);C('#a87a4c',.34,.4);
  if(a>.1&&a<.25)C('#444b55',.4,.55);
  C('#7a6a4a',.5,.9,.9);
  [.3,.5,.7].forEach(v=>{if(Math.abs(a-v)<.04)C('#c0c8d0',.58,.8)})},
 ctrlp(C,o,a){
  const br=anyBroken();C('#1d2a47',0,.5);C('#3a4f7e',.48,.52);
  if(((a*9)|0)%3!==2){C('#0b1120',.52,.8);C(br&&((a*9)|0)%3===1?(((frame>>3)&1)?'#ff4040':'#5a1a1a'):'#3dff7a',.6+((frame>>4)%3)*.04,.64+((frame>>4)%3)*.04)}},
 gen(C,o,a){C('#14171c',0,.55);C('#d8a020',.04,.5);C('#f4c542',.44,.5);if(Math.abs(a-.5)<.12)C('#2a2f38',.2,.38)}};
const _bp=BSM.paint;
BSM.paint=function(kind,C,o,a){const f=P3[kind];if(f){f(C,o,a);return true}return _bp(kind,C,o,a)};

/* ================= NHÂN VIÊN ================= */
const sleepWin=(p,h)=>p.chef?(h>=23.5||h<5.5):(p.grp===0?(h>=22||h<5.5):(h>=8&&h<14));
const kitchenOpen=h=>h>=6.5&&h<23.5;
const free=s=>!s.o||!ins.includes(s.o)||s.o.cs!==s||(s.o.act==='idle'&&!s.o.goal);
function mkNpc(d,sp,chef,i){
  const X=sp.wx*T+4,Y=sp.wy*T+4;
  return{k:d.k,pl:0,cls:chef?'ch':'sl',sail:chef?0:1,chef:chef?1:0,sid:i,role:d.role,look:d.look,c:d.c,skin:d.skin,hair:d.hair,grp:d.grp|0,
    x:X,y:Y,tx:X,ty:Y,sp:.42+Math.random()*.06,path:[],ph:1,wait:ri(10,60),moving:0,vis:1,delay:0,hide:0,fl:sp.fl,
    n:{hu:ri(10,40),fa:ri(0,25),sl:ri(0,20)},act:'idle',t:0,cd:0,goal:null,say:'',tool:null}}
function spawnCrew(){
  clearCrew();
  const pick=ks=>{const L=[];ks.forEach(k=>(SPK[k]||[]).forEach(s=>L.push(s)));return L.length?L[rnd(L.length)]:null};
  SDEF.forEach((d,i)=>{
    const sp=pick(['ctrl','ework','bench','csit','gen']);if(!sp)return;
    const p=mkNpc(d,sp,0,i);p.bed=(SPK.cbed||[]).find(s=>s.who==='s'&&s.idx===i)||null;ins.push(p)});
  CDEF.forEach((d,i)=>{
    const sp=pick(['kprep','kstove','kpass','ksink','kfr']);if(!sp)return;
    const p=mkNpc(d,sp,1,i);p.bed=(SPK.cbed||[]).find(s=>s.who==='c'&&s.idx===i)||null;ins.push(p)})}
function clearCrew(){
  ins=ins.filter(p=>!p.sail&&!p.chef);
  JOBS=[];ORD=[];
  Object.keys(SPK).forEach(k=>SPK[k].forEach(s=>{s.o=null}))}
function spawnMemCrew(){
  ins=ins.filter(p=>!p.mcrew2);
  const pick=ks=>{const L=[];ks.forEach(k=>(SPK[k]||[]).forEach(s=>L.push(s)));return L.length?L[rnd(L.length)]:null};
  const add=(d,sp)=>{
    if(!sp)return;const X=sp.wx*T+4,Y=sp.wy*T+4;
    ins.push({k:d.k,pl:0,cls:'y',mem:1,mcrew2:1,mroom:0,evt:1,role:d.role,look:d.look,c:d.c,skin:d.skin,hair:d.hair,
      x:X,y:Y,tx:X,ty:Y,sp:.35,path:[],ph:1,wait:ri(20,200),moving:0,vis:1,delay:0,hide:0,fl:FM+(sp.fl-F0),
      n:{hu:20,fa:10,sl:5},act:'idle',t:0,cd:1e9,goal:null,say:'',tool:null,
      g2:{st:'act',t:1e9,sp0:.35,plan:[],rp:0,fail:0,wt:0,tgt:null,rm:null,walk:0,wlim:1e9}})};
  SDEF.forEach(d=>add(d,pick(['ework','ctrl','bench','gen'])));
  CDEF.forEach(d=>add(d,pick(['kprep','kstove','kpass','kfr'])))}

/* ---------- di chuyển, đổi tầng ---------- */
function safeLocal(j,lx,ly){
  const f=YT.floors()[j];
  for(let r=0;r<12;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    const X=lx+dx,Y2=ly+dy,x=AX(X),y=AY(Y2),k=f.kd[y]&&f.kd[y][x];
    if(k&&f.im[y][x]===0&&k!==5&&k!==6&&k!==7&&!f.RID[y][x])return[X,Y2]}
  return[lx,ly]}
function hop(p,ni,left){
  const s=safeLocal(ni,left?6:LANDR(ni),15);
  p.fl=F0+ni;p.x=p.tx=(AX(s[0])+.5)*T;p.y=p.ty=(AY(s[1])+.5)*T;p.path=[]}
function cross(p,g,tx,ty){
  const i=p.fl-F0,j=g.fl-F0,pi=CHAIN.indexOf(i),pj=CHAIN.indexOf(j);
  if(pi<0||pj<0||pi===pj){p.fl=g.fl;return true}
  const d=pj>pi?1:-1,ni=CHAIN[pi+d],left=(tx-DX0)<MIDof(i),sx=AX(left?2:SXof(i)+1),sy=AY(d>0?9:22);
  if(Math.abs(tx-sx)<=1&&Math.abs(ty-sy)<=1){hop(p,ni,left);return true}
  const a=bfs(p.fl,tx,ty,sx,sy);
  if(a&&a.length){p.path=a;p.fail=0;return true}
  if((p.fail=(p.fail|0)+1)>=3){hop(p,ni,left);p.fail=0}
  return true}
function cnav(p){
  const g=p.goal;if(!g)return false;
  const tx=Math.floor(p.x/T),ty=Math.floor(p.y/T);
  if(p.fl!==g.fl)return cross(p,g,tx,ty);
  if(tx===g.x&&ty===g.y)return false;
  const a=bfs(p.fl,tx,ty,g.x,g.y);
  if(a&&a.length){p.path=a;p.fail=0;return true}
  if((p.fail=(p.fail|0)+1)>=3){p.x=p.tx=g.x*T+4;p.y=p.ty=g.y*T+4;p.path=[];p.fail=0;return false}
  return true}

function goSpot(p,kinds){
  const L=[];
  kinds.forEach(k=>(SPK[k]||[]).forEach(s=>{if(s.o===p||free(s))L.push(s)}));
  if(!L.length)return false;
  const s=L[rnd(L.length)];s.o=p;p.cs=s;p.goal={fl:s.fl,x:s.wx,y:s.wy,kind:'cs',s};p.path=[];return true}
function goBed(p){const s=p.bed;if(!s)return false;s.o=p;p.cs=s;p.goal={fl:s.fl,x:s.wx,y:s.wy,kind:'cs',s};p.path=[];return true}
function adjFree(fl,x,y){
  const im=FL[fl].im;
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const r=im[y+b];if(r&&r[x+a]===0)return[x+a,y+b]}
  return[x,y]}
function goChat(p){
  const L=ins.filter(q=>(q.sail||q.chef)&&q!==p&&!q.dead&&q.fl===p.fl&&canTalk(q)&&!q.goal&&!q.job);
  if(!L.length)return false;
  const q=L[rnd(L.length)],t=adjFree(q.fl,Math.floor(q.x/T),Math.floor(q.y/T));
  p.goal={fl:q.fl,x:t[0],y:t[1],kind:'chat',q};p.path=[];return true}

/* ---------- ngủ / thức ---------- */
const _actTick=actTick;
actTick=function(p){
  if((p.sail||p.chef)&&p.act==='sleep'){
    p.moving=0;p.t-=DM;
    if(!sleepWin(p,hour())||p.job){endAct(p);p.n.sl=0}
    return true}
  return _actTick(p)};

/* ---------- hoạt động tại điểm ---------- */
function startSpotAct(p,s){
  switch(s.k){
    case 'cbed':startAct(p,'sleep',0);break;
    case 'ceat':{const hungry=p.n.hu>=40||p.eatNow;p.eatNow=0;startAct(p,hungry?'eat':'rest',hungry?ri(16,24):ri(10,18));break}
    case 'ework':startAct(p,'maint',ri(10,18));{const e=(YT.floors()[BI].engs||[]).find(q=>q.sp.includes(s));if(e)e.o.es.next+=rf(30,60)}break;
    case 'gen':startAct(p,'maint',ri(8,14));break;
    case 'ctrl':startAct(p,'check',ri(6,10));break;
    case 'bench':startAct(p,'bench',ri(8,16));break;
    case 'csit':startAct(p,'rest',ri(10,20));break;
    case 'ksink':startAct(p,'clean',ri(8,14));break;
    case 'kfr':startAct(p,'cook',ri(5,9));break;
    default:startAct(p,'cook',ri(6,12))}}
function carrive(p){
  const g=p.goal;p.goal=null;p.wait=ri(40,110);
  if(!g)return;
  if(g.kind==='job'){
    const j=p.job;if(!j)return;
    p.x=p.tx=g.x*T+4;p.y=p.ty=g.y*T+4;p.path=[];
    startAct(p,'repair',9999);if(p===j.main)j.go=1;return}
  if(g.kind==='ord'){
    const o=p.ord;
    if(!o||o.own!==p){p.ord=null;return}
    p.x=p.tx=g.x*T+4;p.y=p.ty=g.y*T+4;p.path=[];
    if(o.st===3)startAct(p,'serve',ri(4,6));
    else startAct(p,'cook',o.st===0?ri(8,12):o.st===1?ri(12,18):ri(4,6));
    p.ordRun=1;return}
  if(g.kind==='chat'){
    const q=g.q;
    if(q&&!q.dead&&ins.includes(q)&&Math.hypot(p.x-q.x,p.y-q.y)<30&&canTalk(p)&&canTalk(q)){
      chat(p,q);
      p.say=(p.sail?SAILCH:CHEFCH)[rnd(p.sail?SAILCH.length:CHEFCH.length)];
      q.say=(q.sail?SAILCH:CHEFCH)[rnd(q.sail?SAILCH.length:CHEFCH.length)];
      p.t=q.t=ri(8,12)}
    return}
  if(g.kind==='cs'){
    const s=g.s;
    if(s.sx!==undefined){p.x=p.tx=s.sx;p.y=p.ty=s.sy;p.sn=s}
    else{p.x=p.tx=s.wx*T+4;p.y=p.ty=s.wy*T+4}
    p.cs=s;p.seat=s.seat?1:0;p.path=[];
    startSpotAct(p,s)}}

/* ---------- thủy thủ ---------- */
function sailThink(p){
  const h=hour();p.wait=ri(40,110);
  if(p.job)return;
  if(sleepWin(p,h)&&goBed(p))return;
  const ms=MEAL(h),mk=Math.floor(gm/1440)*3+ms;
  if(((ms>=0&&p.ate!==mk)||p.n.hu>=72)&&!sleepWin(p,h)){
    if(ms>=0)p.ate=mk;p.eatNow=1;
    if(goSpot(p,['ceat']))return}
  const W=[['ctrl',3],['ework',3],['bench',2],['gen',1],['csit',2],['chat',2]];
  let tot=0;W.forEach(w=>tot+=w[1]);
  for(let t=0;t<4;t++){
    let r=Math.random()*tot,k=W[0][0];
    for(const w of W){r-=w[1];if(r<=0){k=w[0];break}}
    if(k==='chat'?goChat(p):goSpot(p,[k]))return}
  startAct(p,'rest',ri(6,12))}

/* ---------- đầu bếp ---------- */
function servePts(){
  const f=YT.floors()[KI];if(f.serv)return f.serv;
  const out=[],seen=new Set(),seat=new Set();
  f.O.forEach(o=>{if(o.k==='chair'||o.k==='stool')seat.add(o.y*IW+o.x)});
  const inK=(x,y)=>{const lx=x-DX0,ly=y-DY0;return lx>=33&&lx<=63&&ly>=23&&ly<=31};
  const ok=(x,y)=>{const r=f.im[y];if(!r||r[x]!==0||inK(x,y))return false;const k=f.kd[y][x];return(k===1||k===2||k===3)&&!seat.has(y*IW+x)};
  f.O.forEach(o=>{
    if((o.k!=='tbl'&&o.k!=='banq')||inK(o.x,o.y))return;
    for(let y=o.y-1;y<=o.y+o.h;y++)for(let x=o.x-1;x<=o.x+o.w;x++){
      if(!(x===o.x-1||x===o.x+o.w||y===o.y-1||y===o.y+o.h))continue;
      const key=y*IW+x;if(seen.has(key)||!ok(x,y))continue;
      seen.add(key);out.push({x:x-DX0,y:y-DY0,gx:x,gy:y,o})}});
  f.serv=out;return out}
function startStage(p,o){
  if(o.st===3){
    const t=o.tgt;if(!t){ORD=ORD.filter(q=>q!==o);return false}
    o.own=p;p.ord=o;p.carry=1;p.goal={fl:F0+KI,x:t.gx,y:t.gy,kind:'ord',s:null};p.path=[];return true}
  const k=['kprep','kstove','kpass'][o.st],L=(SPK[k]||[]).filter(s=>s.o===p||free(s));
  if(!L.length)return false;
  const s=L[rnd(L.length)];s.o=p;p.cs=s;o.own=p;p.ord=o;p.goal={fl:s.fl,x:s.wx,y:s.wy,kind:'ord',s};p.path=[];return true}
function claim(p){
  const pref=p.role==='Bếp trưởng'?[1,2,0,3]:p.role==='Phụ bếp'?[3,0,2,1]:[0,1,2,3];
  for(const st of pref){const o=ORD.find(q=>!q.own&&q.st===st);if(o&&startStage(p,o))return true}
  return false}
function advance(p){
  const o=p.ord;p.ordRun=0;p.ord=null;
  if(!o)return;
  o.own=null;
  if(o.st===3){
    p.carry=0;
    const t=o.tgt,ob=t&&t.o;
    if(ob)DISH.push({x:ob.px+3+rnd(Math.max(1,ob.w*8-6)),y:ob.py+3+rnd(Math.max(1,ob.h*8-6)),t:40,c:['#c0392b','#d4a63a','#5aa845','#e8a030'][rnd(4)]});
    ORD=ORD.filter(q=>q!==o);
    p.shout=['Mời quý khách dùng bữa!'];p.sT=3;return}
  o.st++;
  if(o.st===2||o.st===3){
    if(o.st===3)p.carry=1;
    if(!startStage(p,o)&&o.st===3)p.carry=0}}
function chefThink(p){
  const h=hour();p.wait=ri(30,80);
  if(p.ord){if(p.ord.own===p&&p.ordRun)return;if(p.ord.own===p)p.ord.own=null;p.ord=null;p.carry=0}
  if(sleepWin(p,h)&&goBed(p))return;
  const ms=MEAL(h),mk=Math.floor(gm/1440)*3+ms;
  if(kitchenOpen(h)&&claim(p))return;
  const hungry=(ms>=0&&p.ate!==mk)||p.n.hu>=70;
  if(hungry&&!ORD.some(o=>!o.own)){if(ms>=0)p.ate=mk;p.eatNow=1;if(goSpot(p,['ceat']))return}
  const r=Math.random();
  if(r<.35&&goSpot(p,['ksink']))return;
  if(r<.6&&goChat(p))return;
  if(r<.8&&goSpot(p,['kfr']))return;
  goSpot(p,['ceat'])}
const _think=think;
think=function(p){return p.sail?sailThink(p):p.chef?chefThink(p):_think(p)};
const _nav=nav;
nav=function(p){return(p.sail||p.chef)?cnav(p):_nav(p)};
const _arrive=arrive;
arrive=function(p){return(p.sail||p.chef)?carrive(p):_arrive(p)};
const _snapP=snapP;
snapP=function(){const I=ins;ins=I.filter(p=>!p.sail&&!p.chef);try{return _snapP()}finally{ins=I}};

/* ---------- động cơ hỏng + sửa chữa ---------- */
function pickWorker(e,excl){
  let best=null,bs=1e9;
  ins.forEach(p=>{
    if(!p.sail||p.job||p===excl||p.dead)return;
    let d=Math.hypot(p.x-e.o.ax,p.y-e.o.ay);
    if(p.fl!==F0+BI)d+=1500;if(p.act==='sleep')d+=400;if(p.act==='eat')d+=200;
    if(d<bs){bs=d;best=p}});
  return best}
function startJobFor(p,e,main,j){
  if(p.act!=='idle')endAct(p);
  if(p.cs&&p.cs.o===p)p.cs.o=null;
  p.goal=null;p.path=[];p.sn=null;p.seat=0;p.job=j;
  const sp=main?e.sp[0]:e.sp[1];
  p.goal={fl:F0+BI,x:sp.wx,y:sp.wy,kind:'job',s:sp};p.wait=0;
  p.shout=main?['Có sự cố động cơ!','Tôi tới ngay!']:['Để tôi phụ một tay!'];p.sT=4}
function assignJob(e){
  const m=pickWorker(e);if(!m)return false;
  const j={e,main:m,help:null,go:0,start:0,rem:0,age:0};
  startJobFor(m,e,true,j);
  const h=Math.random()<.7?pickWorker(e,m):null;
  if(h){j.help=h;startJobFor(h,e,false,j)}
  JOBS.push(j);return true}
function release(p){if(!p)return;p.job=null;if(p.act==='repair')endAct(p);p.goal=null;p.path=[]}
function breakEngine(e){
  const es=e.o.es;es.broken=true;es.fix=0;
  const P=allPl().find(p=>p.pl===sel&&isY(p.fl));
  if(P)cap('Động cơ số '+es.n+' đột ngột bốc khói và rung bần bật! Còi báo động vang lên...');
  assignJob(e)}
function jobTick(dt){
  JOBS=JOBS.filter(j=>{
    j.age+=dt;
    if(!ins.includes(j.main)||j.main.dead){release(j.help);j.e.o.es.fix=0;return false}
    if(j.help&&!ins.includes(j.help))j.help=null;
    if(j.go&&!j.start){j.start=1;j.rem=ri(14,22);j.main.shout=['Để tôi xem nào...'];j.main.sT=3}
    if(!j.go&&j.age>45){const sp=j.e.sp[0];j.main.x=j.main.tx=sp.wx*T+4;j.main.y=j.main.ty=sp.wy*T+4;j.main.path=[];j.main.goal=null;j.main.fl=F0+BI;carrive(Object.assign(j.main,{goal:{kind:'job',x:sp.wx,y:sp.wy}}))}
    if(j.start){
      j.rem-=dt;
      if(j.rem<=0){
        const es=j.e.o.es;es.broken=false;es.hp=100;es.fix=0;es.next=rf(120,260);
        j.main.shout=['Xong rồi!','Máy chạy ngon lành.'];j.main.sT=4;
        release(j.main);release(j.help);
        const P=allPl().find(p=>p.pl===sel&&isY(p.fl));
        if(P)cap('Các thủy thủ đã sửa xong động cơ số '+es.n+'.');
        return false}}
    return true})}
function engTick(dt){
  const f=YT.floors()[BI];if(!f||!f.engs)return;
  const crew=ins.some(p=>p.sail);
  f.engs.forEach(e=>{
    const es=e.o.es;
    es.fix=JOBS.some(j=>j.e===e&&j.start)?1:0;
    if(es.broken)return;
    if(crew){es.next-=dt;if(es.next<=0)breakEngine(e)}});
  JT-=dt;
  if(JT<=0){JT=1;f.engs.forEach(e=>{if(e.o.es.broken&&!JOBS.some(j=>j.e===e))assignJob(e)})}}

/* ---------- bếp ---------- */
function ordTick(dt){
  const f=YT.floors()[KI];if(!f||!f.kit)return;
  f.stove.on=ins.some(p=>p.chef&&p.act==='cook'&&p.cs&&p.cs.k==='kstove')?1:0;
  DISH.forEach(d=>d.t-=dt);DISH=DISH.filter(d=>d.t>0);
  const h=hour();
  if(!kitchenOpen(h)||!ins.some(p=>p.chef))return;
  ORDT-=dt;if(ORDT>0)return;
  const peak=MEAL(h)>=0||(h>=18&&h<22.5);
  ORDT=peak?rf(9,18):rf(20,40);
  if(ORD.length>=5)return;
  const L=servePts();if(!L.length)return;
  ORD.push({st:0,own:null,tgt:L[rnd(L.length)]})}

/* ---------- tương tác (E) ---------- */
function nearCrew(P){
  let b=null,bd=26;
  ins.forEach(p=>{if(!(p.sail||p.chef)||p.fl!==P.fl||p.act==='sleep')return;const d=Math.hypot(P.x-p.x,P.y-p.y);if(d<bd){bd=d;b=p}});
  return b}
function nearEng(P){
  if(P.fl!==F0+BI)return null;
  const f=YT.floors()[BI];if(!f||!f.engs)return null;
  return f.engs.find(e=>Math.hypot(P.x-(e.o.px+24),P.y-(e.o.py+36))<30)||null}
function talk(P,c){
  let L;
  if(c.job)L=[['Đang sửa gấp,','tránh ra cho tôi nhờ!']];
  else L=c.sail?SAILTALK:CHEFTALK;
  const ln=L[rnd(L.length)];
  c.goal=null;c.path=[];c.tx=c.x;c.ty=c.y;c.wait=Math.max(c.wait,120);c.shout=ln;c.sT=4;
  cap(c.role+': "'+ln.join(' ')+'"')}
function engInfo(e){
  const es=e.o.es;
  if(es.broken){
    const j=JOBS.find(q=>q.e===e);
    cap('Động cơ số '+es.n+' đang bốc khói đen, đèn đỏ nhấp nháy dữ dội! '+
      (j?(j.start?'Các thủy thủ đang cắm cúi sửa chữa.':'Thủy thủ đang chạy tới.'):'Chưa có ai tới kịp...'))}
  else if(es.fix)cap('Động cơ số '+es.n+' vừa được sửa xong, các thủy thủ đang kiểm tra lại.');
  else cap('Động cơ số '+es.n+' chạy ổn định, tiếng piston đều đặn. Đèn báo xanh.')}

/* ---------- bắt E: nói chuyện với thủy thủ / đầu bếp, xem động cơ ---------- */
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.repeat||e.key.toLowerCase()!=='e'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(state!=='island'||TK||trans)return;
  const iv=$('inv');if(iv&&!iv.hidden)return;
  const ab=$('abAsk');if(ab&&!ab.hidden)return;
  const P=ins.find(p=>p.pl===sel&&isY(p.fl));if(!P||P.cl)return;
  const c=nearCrew(P);
  if(c){e.stopImmediatePropagation();talk(P,c);return}
  const g=nearEng(P);
  if(g){e.stopImmediatePropagation();engInfo(g)}},true);

/* ---------- gợi ý trên màn hình ---------- */
function lab(x,y,t,col){
  cx.save();cx.textAlign='center';cx.font='bold 6px monospace';
  const w=Math.ceil(cx.measureText(t).width)+6,bx=Math.round(x-w/2),by=Math.round(y);
  cx.fillStyle='rgba(0,0,0,.8)';cx.fillRect(bx,by,w,9);cx.fillStyle=col||'#ffd23f';cx.fillRect(bx,by+9,w,1);
  cx.fillStyle='#fff';cx.fillText(t,Math.round(x),by+7);cx.restore()}
const _di=drawIn;
drawIn=function(){
  _di();
  if(state!=='island'||!inside||!isY(curF))return;
  try{
    const P=ins.find(p=>p.pl===sel&&isY(p.fl));if(!P||P.cl||TK||trans)return;
    const c=nearCrew(P);
    if(c){lab(c.x,c.y-hOf(c)-18,'E: Nói chuyện','#ffd23f');return}
    const g=nearEng(P);
    if(g){const es=g.o.es;lab(g.o.px+24,g.o.py-12,es.broken?'E: Xem động cơ (HỎNG!)':'E: Xem động cơ',es.broken?'#ff6a5a':'#7cfff0')}
  }catch(er){oops('hint',er)}};

/* ---------- icon việc đang làm, khay đồ ăn, tia lửa hàn ---------- */
const _pp=person;
person=function(p){
  _pp(p);
  if(!(p.sail||p.chef)||!isY(p.fl)||p.act==='sleep')return;
  const x=Math.round(p.x),y=Math.round(p.y),ic=ICON[p.act];
  if(ic){cx.font='7px sans-serif';cx.textAlign='center';cx.fillStyle='#fff';cx.fillText(ic,x,y-hOf(p)-(p.role?12:4))}
  if(p.chef&&p.carry){
    R('#c9ced6',x+3,y-9,8,1);R('#8a8f98',x+3,y-8,8,1);
    R('#ffffff',x+4,y-11,6,2);R('#e8a030',x+5,y-12,4,1);R('#fff3a0',x+6,y-13,1,1)}
  if(p.act==='repair'){
    for(let i=0;i<3;i++){const k=hs(i+(frame>>1),p.sid|0);
      R(k%2?'#ffd23f':'#ffffff',x+4+(k%6),y-8-((k>>3)%6),1,1)}}};

/* ---------- đánh thức thủy thủ đang ngủ: đứng dậy cạnh giường ---------- */
const _endAct=endAct;
endAct=function(p){
  if((p.sail||p.chef)&&p.act==='sleep'&&p.sn){
    const s=p.sn;p.x=p.tx=s.wx*T+4;p.y=p.ty=s.wy*T+4;p.sn=null;p.path=[]}
  _endAct(p)};

/* ---------- dọn điểm đi dạo của khách trong phòng máy ---------- */
function purge(f,idx,x0,y0,x1,y1){
  const SP=YT.spots(),bad=s=>{
    if(s.crew||s.fl!==F0+idx)return false;
    const lx=s.wx-DX0,ly=s.wy-DY0;return lx>=x0&&lx<=x1&&ly>=y0&&ly<=y1};
  for(let q=SP.length-1;q>=0;q--)if(bad(SP[q]))SP.splice(q,1);
  f.S=f.S.filter(s=>!bad(s));
  f.O.sort((a,b)=>a.ay-b.ay)}

/* ---------- vòng lặp ---------- */
function tick(dt){
  if(!apply())return;
  const Y=YT.floors();
  if(Y[BI].eng&&!Y[BI].purged){Y[BI].purged=1;purge(Y[BI],BI,62,0,86,12)}
  if(Y[KI].kit&&!Y[KI].purged){Y[KI].purged=1;Y[KI].O.sort((a,b)=>a.ay-b.ay)}
  const on=!!YT.clock().on,has=ins.some(p=>p.sail||p.chef);
  if(on&&!has)spawnCrew();
  else if(!on&&has)clearCrew();
  const inMem=allPl().some(p=>isM(p.fl)),hasM=ins.some(p=>p.mcrew2);
  if(inMem&&!hasM&&ins.some(p=>p.mem&&!p.mcrew2))spawnMemCrew();
  else if(!inMem&&hasM)ins=ins.filter(p=>!p.mcrew2);
  if(!on)return;
  ins.forEach(p=>{
    if(!(p.sail||p.chef))return;
    if(p.sT>0){p.sT-=dt;if(p.sT<=0)p.shout=null}
    if(p.sn&&p.act==='idle'){const s=p.sn;p.x=p.tx=s.wx*T+4;p.y=p.ty=s.wy*T+4;p.sn=null;p.path=[]}
    if(p.seat&&p.act==='idle')p.seat=0;
    if(p.job&&p.act==='chat'){p.act='idle';p.say=''}
    if(p.chef&&p.ordRun&&p.act==='idle'&&!p.goal)advance(p)});
  engTick(dt);jobTick(dt);ordTick(dt)}

/* ---------- móc vào vòng đời game ---------- */
const _step=step;
step=function(){_step();if(state!=='island')return;try{tick(Math.min(.25,DM||.016))}catch(e){oops('tick',e)}};
const _gen=gen;
gen=function(sd){_gen(sd);try{LY=null;JOBS=[];ORD=[];DISH=[];apply()}catch(e){oops('gen',e)}};
const _mk=mkPeople;
mkPeople=function(){
  _mk();
  try{
    clearCrew();ORD=[];DISH=[];JOBS=[];ORDT=15;JT=0;
    const f=YT.floors()[BI];
    if(f&&f.engs)f.engs.forEach(e=>{const es=e.o.es;es.broken=false;es.fix=0;es.next=rf(40,70)})
  }catch(e){oops('mkPeople',e)}};

try{apply()}catch(e){oops('init',e)}
window.crewSys={jobs:()=>JOBS,orders:()=>ORD,
  breakEngine:n=>{const f=YT.floors()[BI];if(f&&f.engs&&f.engs[(n||1)-1])breakEngine(f.engs[(n||1)-1])}};
console.log('[crew] đã nạp OK (phòng máy, khu thủy thủ, bếp lớn, 6 thủy thủ, 3 đầu bếp)');
})();






/* ===== nurse.js: Y TÁ LIM + ĐƠN THUỐC + KÉT SẮT (TỦ ĐÔNG KHO LẠNH) + CHÌA KHÓA Ở GIƯỜNG THỦY THỦ =====
   Nạp SAU story.js và TRƯỚC G1.js (để phím E của file này được xử lý trước phím E của G1):
     <script src="../js/story.js"></script>
     <script src="../js/nurse.js"></script>
     <script src="../js/G1.js"></script>
   Không cần sửa file cũ.
   - Y tá Lim CHỈ xuất hiện trong thế giới kí ức: lúc bạn mở mắt ra (lần đầu vào kí ức) cô đứng ngay trước giường.
     Cô nói đã thấy bạn gục dưới tầng hầm, bảo bạn đi tìm và uống thuốc đau đầu, đưa một ĐƠN THUỐC.
     Mở đơn thuốc (túi đồ -> chọn đơn -> "Đọc đơn") chỉ có đúng 1 dòng: thuốc tên "P".
   - Thuốc P là một lọ nằm trong KÉT SẮT đặt bên trong tủ đông lớn ở kho lạnh (tầng hầm). Phải cạy cửa tủ đông trước.
   - Chìa khóa két sắt nằm ngẫu nhiên ở 1 trong 6 giường của thủy thủ (khu ngủ thủy thủ, tầng hầm), có ánh sáng trắng vàng.
   - Công dụng của thuốc P: chưa có (xem chỗ "TODO" ở cuối file). */
(()=>{
const need=['allPl','step','gen','mkPeople','cap','hs','ins','frame','closeTalk','LOOKS','LOOKHT','LG','bfs','sprite','rnd'];
const miss=need.filter(n=>{try{return new Function('return typeof '+n)()==='undefined'}catch(_){return true}});
if(miss.length||!window.yachtDream||!window.ITEMS||typeof window.giveItem!=='function'||typeof window.takeItem!=='function'){
  console.warn('nurse.js: hãy nạp SAU story.js, TRƯỚC G1.js'+(miss.length?' (thiếu '+miss.join(', ')+')':''));return}

const YT=window.yachtDream,ITEMS=window.ITEMS;
const F0=27,FM=32,BI=4,DX0=14,DY0=12,WALL=62,EMPTY=[10];
const AX=l=>DX0+l,AY=l=>DY0+l;
const SAFE=[41,23];                                   /* ô đặt két sắt (tọa độ cục bộ, bên trong tủ đông lớn) */
const BEDS6=[[76,1],[76,5],[76,9],[82,1],[82,5],[82,9]]; /* 6 giường thủy thủ (khớp crew.js) */
const KEY='deadisland:nurse';
const R=(c,a,b,w,h)=>{cx.fillStyle=c;cx.fillRect(Math.round(a),Math.round(b),w,h)};
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const now=()=>performance.now()/1000;
const warned={};const oops=(n,e)=>{if(!warned[n]){warned[n]=1;console.error('[nurse] lỗi trong '+n+':',e)}};
const flo=()=>{const Y=YT.floors();return Y&&Y[BI]};
const bagOf=n=>{try{const I=JSON.parse(localStorage.getItem('deadisland:inv1'))||{};return Array.isArray(I[n])?I[n]:[]}catch(_){return[]}};
const inMem=f=>f>=FM&&f<FM+5;

/* ---------- Vật phẩm ---------- */
ITEMS.donthuoc={icon:'📋',name:'Đơn thuốc của y tá Lim',d:'Đơn thuốc đau đầu do y tá Lim kê. Chọn ô này rồi bấm "Đọc đơn".'};
ITEMS.safekey={icon:'🗝️',name:'Chìa khóa két sắt',d:'Chìa khóa nhỏ bằng thép, khắc chữ "KÉT". Hình như dùng cho két sắt ở kho lạnh.'};
ITEMS.thuocP={icon:'💊',name:'Thuốc P',d:'Lọ thuốc nhỏ dán nhãn chữ P. Chưa rõ công dụng.'};

/* ---------- Trạng thái ---------- */
const defS=()=>({seed,met:{},rx:{},keyBed:rnd(6),keyTaken:0,open:0,potion:0});
let S=defS(),NSP=null,RD=null;
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.seed===seed){S=Object.assign(defS(),o);if(!S.met)S.met={};if(!S.rx)S.rx={};return}}catch(_){}S=defS()}
function save(){S.seed=seed;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}}
load();save();

/* ================= HÌNH DÁNG Y TÁ LIM ================= */
LOOKS.nurseLim=(R,s)=>{
  const sk='#f7d9c0',wh='#f6f8fc',sd='#cfd8e6',bl='#6fb0e2',hr='#3a2a24',rd='#d8392b';
  LG(R,'#f2f4f8','#c9ced8',s);
  R(wh,-4,-10,8,6);R(sd,2,-10,2,6);R(wh,-5,-4,10,2);R(sd,3,-4,2,2);
  R(wh,-5,-10,1,4);R(wh,4,-10,1,4);R(sk,-5,-6,1,2);R(sk,4,-6,1,2);
  R(bl,-4,-6,8,1);
  R(rd,0,-9,1,3);R(rd,-1,-8,3,1);
  R('#8a5a2e',3,-5,3,3);R(wh,4,-4,1,1);R('#8a5a2e',-3,-10,1,1);R('#8a5a2e',-2,-9,1,1);
  R(sk,-3,-15,6,5);R(hr,-3,-16,6,1);R(hr,-4,-16,1,6);R(hr,3,-16,1,6);
  R('#222',-2,-13,1,1);R('#222',1,-13,1,1);R('#c25a4a',-1,-11,2,1);R('rgba(255,120,150,.45)',-3,-12,1,1);R('rgba(255,120,150,.45)',2,-12,1,1);
  R(wh,-4,-19,8,3);R(wh,-3,-20,6,1);R(sd,2,-19,2,3);R(rd,0,-19,1,2);R(rd,-1,-18,3,1)};
LOOKHT.nurseLim=21;

/* ================= KÉT SẮT + CHÌA KHÓA ================= */
function keyBed(f){
  if(f._kb&&f._kbI===S.keyBed)return f._kb;
  const b=BEDS6[S.keyBed%6],o=f.O.find(q=>q.k==='bed'&&q.x===AX(b[0])&&q.y===AY(b[1]));
  if(o){f._kb=o;f._kbI=S.keyBed}return o||null}
function ensure(){
  const f=flo();
  if(!f||!f.cold||!f.zone)return false;            /* cần tủ đông lớn của coldroom.js */
  if(f.nsafe)return true;
  const x=AX(SAFE[0]),y=AY(SAFE[1]);
  if(f.im[y][x]!==0){console.warn('nurse.js: ô đặt két sắt không trống, bỏ qua.');f.nsafe={off:1};return false}
  const o={k:'safe',x,y,w:1,h:1,px:x*T,py:y*T,ay:(y+1)*T,ax:x*T+4,nsafe:1};
  f.O.push(o);f.im[y][x]=WALL;f.rid[y][x]=0;
  f.O.sort((a,b)=>a.ay-b.ay);
  f.nsafe=o;
  f.FR.push(()=>{try{keyFR(f)}catch(e){oops('keyFR',e)}});
  return true}
function safe2D(o){
  const x=o.px,y=o.py;
  R('rgba(0,0,0,.3)',x+1,y+7,7,1);
  R('#1c2127',x,y,8,8);R('#6b7a88',x+1,y+1,6,6);R('#9fb0be',x+1,y+1,6,1);
  if(S.open){
    R('#0b0e11',x+2,y+2,4,4);
    if(!S.potion){R('#b070e0',x+3,y+3,2,3);R('#ffffff',x+3,y+4,2,1)}
    R('#7d8d9b',x+6,y+1,2,6)}
  else{R('#d8dee4',x+3,y+3,2,2);R('#d02a2a',x+4,y+3,1,1);R('#c9a04c',x+5,y+5,2,1)}}
function safePaint(C,a){
  const c0=Math.abs(a-.5);
  C('#1c2127',0,.6);
  if(a<.05||a>.95)return;
  C('#6b7a88',.02,.58);C('#9fb0be',.54,.58);
  if(a>.1&&a<.9){
    if(S.open){
      C('#0b0e11',.07,.52);C('#1c2127',.3,.32);
      if(!S.potion&&a>.42&&a<.58){C('#b070e0',.07,.24);C('#ffffff',.12,.18);C('#e8f6ff',.22,.26)}
      if(a>.82)C('#7d8d9b',.07,.52)}
    else{
      C('#7d8d9b',.07,.52);
      if(c0<.1)C('#d8dee4',.26,.4);
      if(c0<.06)C('#2a3038',.29,.37);
      if(c0<.014)C('#d02a2a',.37,.4);
      if(a>.66&&a<.74)C('#c9a04c',.14,.24);
      if(a<.16)C('#2a3038',.12,.48)}}
  if(hs(Math.floor(a*30),5)%5===0)C('#ffffff',.5,.58,.55)}
let _hb=false;
function hookBSM(){
  if(!window.BSM||BSM.__ns)return;BSM.__ns=1;
  BSM.draw.safe=safe2D;
  const p0=BSM.paint;
  BSM.paint=function(kind,C,o,a){if(kind==='safe'){safePaint(C,a);return true}return p0(kind,C,o,a)}}

/* ---------- ánh sáng + hình chìa khóa trên giường ---------- */
let GLI=null,KYI=null,NMI=null;
function glowImg(){
  if(GLI)return GLI;
  const c=mkc(32,32),g=c.getContext('2d'),r=g.createRadialGradient(16,16,1,16,16,16);
  r.addColorStop(0,'rgba(255,250,220,.95)');r.addColorStop(.45,'rgba(255,230,150,.3)');r.addColorStop(1,'rgba(255,220,120,0)');
  g.fillStyle=r;g.fillRect(0,0,32,32);return GLI=c}
function keyImg(){
  if(KYI)return KYI;
  const c=mkc(16,8),g=c.getContext('2d');
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const d=Math.hypot(x+.5-4,y+.5-4);if(d<=3.4&&d>=1.5){g.fillStyle=d>2.8?'#b8861a':'#ffd23f';g.fillRect(x,y,1,1)}}
  g.fillStyle='#ffd23f';g.fillRect(7,3,8,2);g.fillStyle='#fff3a0';g.fillRect(7,3,8,1);
  g.fillStyle='#ffd23f';g.fillRect(12,5,2,2);g.fillRect(10,5,1,2);g.fillStyle='#b8861a';g.fillRect(7,4,8,1);
  return KYI=c}
function nameImg(){
  if(NMI)return NMI;
  const t='Y TÁ LIM',m=mkc(10,10).getContext('2d');m.font='bold 8px monospace';
  const w=Math.ceil(m.measureText(t).width)+10,c=mkc(w,14),g=c.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,w,14);g.fillStyle='#fff';g.fillRect(1,1,w-2,12);
  g.font='bold 8px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1a6fb0';g.fillText(t,w/2,7.5);
  return NMI=c}
function keyFR(f){                                  /* nhìn từ trên xuống (giấc mơ) */
  if(S.keyTaken)return;
  const b=keyBed(f);if(!b)return;
  const vw=CW/IS,vh=CH/IS,x=b.px+16,y=b.py+12;
  if(x<camX-20||x>camX+vw+20||y<camY-20||y>camY+vh+20)return;
  cx.save();cx.globalCompositeOperation='lighter';
  const a=.4+.15*Math.sin(frame*.1),g=cx.createRadialGradient(x,y,1,x,y,18);
  g.addColorStop(0,'rgba(255,250,220,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(255,230,150,0)');
  cx.fillStyle=g;cx.fillRect(x-18,y-18,36,36);cx.restore();cx.globalAlpha=1;
  cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(keyImg(),Math.round(x-8),Math.round(y-4));cx.restore();
  if((frame>>4)%3===0)R('#ffffff',x+4,y-3,1,1)}
/* ---------- billboard (góc nhìn thứ nhất của kí ức) ---------- */
function bills(P,B){
  if(P.fl===FM+BI&&!S.keyTaken){
    const f=flo(),b=f&&keyBed(f);
    if(b){
      const x=b.px+16,y=b.py+12;
      if(Math.abs(x-P.x)<260&&Math.abs(y-P.y)<260){
        B.push({x,y,img:glowImg(),wT:1.2,hT:1.2,pad:-.85,a:.45+.2*Math.sin(frame*.1),add:1,nf:1});
        B.push({x,y,img:keyImg(),wT:.6,hT:.3,pad:-3.5,a:1,nf:1})}}}
  const q=nurseOf();
  if(q&&q.fl===P.fl&&Math.hypot(q.x-P.x,q.y-P.y)<300){
    const im=nameImg();
    B.push({x:q.x,y:q.y,img:im,wT:im.width/12,hT:14/12,pad:-2.85/(14/12),a:1,nf:1})}}
function hookBills(){
  if(_hb||!window.GMEM||typeof GMEM.bills!=='function')return;
  _hb=true;const b0=GMEM.bills;
  GMEM.bills=function(P,B){b0(P,B);try{bills(P,B)}catch(e){oops('bills',e)}}}

/* ================= TƯƠNG TÁC ================= */
const modal=()=>{const a=$('abAsk'),iv=$('inv'),rd=$('cdRead');return !!RD||!!TK||!!trans||!!(a&&!a.hidden)||!!(iv&&!iv.hidden)||!!(rd&&!rd.hidden)};
const nurseOf=()=>NSP&&ins.includes(NSP)?NSP:null;
const nearN=P=>{const q=nurseOf();return q&&!q.leave&&q.fl===P.fl&&Math.hypot(P.x-q.x,P.y-q.y)<28?q:null};
function target(P){
  if(P.fl!==F0+BI&&P.fl!==FM+BI)return null;
  const f=flo();if(!f)return null;
  const lx=P.x/T-DX0,ly=P.y/T-DY0,o=f.nsafe;
  if(o&&o.k&&lx>=39&&lx<44&&ly>=23&&ly<27&&Math.hypot(P.x-(o.px+4),P.y-(o.py+4))<26)return{k:'safe'};   /* phải đứng BÊN TRONG tủ đông */
  const b=keyBed(f);
  if(b&&!S.keyTaken&&Math.hypot(P.x-(b.px+16),P.y-(b.py+12))<30)return{k:'key'};
  return null}
function takePotion(P){
  const n=P.pl;
  if(window.giveItem(n,'thuocP')){S.potion=1;save();cap('P'+n+' lấy được một lọ thuốc nhỏ dán nhãn chữ "P" từ két sắt.')}
  else cap('Túi đồ đã đầy, lọ thuốc vẫn nằm trong két. Dọn bớt đồ (B) rồi quay lại.')}
function act(P,t){
  const n=P.pl;
  if(t.k==='key'){
    if(window.giveItem(n,'safekey')){S.keyTaken=1;save();cap('P'+n+' tìm thấy một chiếc chìa khóa nhỏ bị bỏ quên dưới gối của thủy thủ. Trên chìa khắc chữ "KÉT".')}
    return}
  if(S.open){
    if(S.potion)cap('Két sắt đã mở, bên trong trống rỗng.');else takePotion(P);
    return}
  if(!bagOf(n).includes('safekey')){cap('Một chiếc két sắt bằng thép, phủ đầy sương giá, khóa chặt. Cần chìa khóa để mở.');return}
  if(!window.takeItem(n,'safekey'))return;
  S.open=1;save();
  try{shake=Math.max(shake,5)}catch(_){}
  cap('Tách! Chìa khóa vừa khít ổ, cánh két sắt bật mở...');
  takePotion(P)}
addEventListener('keydown',e=>{
  if(RD){
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat){const k=e.key.toLowerCase();if(k==='e'||k==='escape'||k==='enter'||k===' ')closeRead()}
    return}
  if(e.target.tagName==='INPUT'||e.repeat||e.key.toLowerCase()!=='e'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(state!=='island'||modal())return;
  const P=ins.find(p=>p.pl===sel);if(!P||P.cl||P.mcl||P.gk)return;
  if(nearN(P)){e.stopImmediatePropagation();e.preventDefault();nOpen(P);return}
  const t=target(P);if(!t)return;
  e.stopImmediatePropagation();e.preventDefault();act(P,t)},true);

/* ---------- gợi ý ---------- */
const sty=document.createElement('style');
sty.textContent='#nsHint{position:absolute;left:50%;bottom:138px;transform:translateX(-50%);padding:6px 12px;background:rgba(0,0,0,.75);border:2px solid #7ab8e6;color:#fff;font:600 13px monospace;z-index:20;pointer-events:none;white-space:nowrap;line-height:1.4}'+
 '#nsRead{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(0,0,8,.82);line-height:1.4;cursor:pointer}';
document.head.appendChild(sty);
const hi=document.createElement('div');hi.id='nsHint';hi.hidden=true;$('stage').appendChild(hi);
setInterval(()=>{
  try{
    const P=ins.find(p=>p.pl===sel);let txt='';
    if(state==='island'&&P&&!P.cl&&!P.mcl&&!P.gk&&!modal()){
      if(nearN(P))txt='E: Nói chuyện với y tá Lim';
      else{
        const t=target(P);
        if(t)txt=t.k==='key'?'E: Nhặt chìa khóa':S.open?(S.potion?'E: Két sắt (trống)':'E: Lấy lọ thuốc'):bagOf(P.pl).includes('safekey')?'E: Mở két sắt':'E: Két sắt (khóa)'}}
    hi.hidden=!txt;if(txt)hi.textContent=txt
  }catch(e){oops('hint',e)}},100);

/* ================= ĐƠN THUỐC (xem trong túi đồ) ================= */
const rd=document.createElement('div');rd.id='nsRead';rd.hidden=true;$('stage').appendChild(rd);
function closeRead(){RD=null;rd.hidden=true;rd.innerHTML=''}
rd.onclick=closeRead;
function showRx(n){
  rd.innerHTML='';
  const d=document.createElement('div');
  d.style.cssText='background:linear-gradient(#fbfbf6,#eceee6);color:#1f2a3a;font:600 15px/1.5 "Courier New",monospace;padding:20px 22px;width:min(86%,340px);box-shadow:4px 6px 0 rgba(0,0,0,.5);border:2px solid #9fb0c0;transform:rotate(-1deg)';
  d.innerHTML='<div style="text-align:center;font-weight:700;letter-spacing:.12em;color:#c0392b">✚ ĐƠN THUỐC ✚</div>'+
    '<div style="text-align:center;font-size:12px;font-weight:400;margin-bottom:6px">Du thuyền Danova · Phòng y tế</div>'+
    '<hr style="border:0;border-top:1px dashed #8a99a8">'+
    '<div style="font-size:13px;font-weight:400;margin:6px 0">Bệnh nhân: P'+(+n||1)+'<br>Chẩn đoán: đau đầu, choáng váng sau khi ngã</div>'+
    '<hr style="border:0;border-top:1px dashed #8a99a8">'+
    '<div style="font:italic 700 34px/1.2 \'Segoe Print\',\'Bradley Hand\',cursive;margin:12px 0 12px 10px;color:#14325a">℞ &nbsp;P</div>'+
    '<hr style="border:0;border-top:1px dashed #8a99a8">'+
    '<div style="text-align:right;font-size:13px;font-weight:400;margin-top:6px">Y tá Lim</div>';
  rd.appendChild(d);
  const f=document.createElement('div');f.textContent='Bấm E / Esc hoặc bấm vào màn hình để đóng';
  f.style.cssText='font:600 12px monospace;color:#cfd8e0';rd.appendChild(f);
  rd.hidden=false;RD=1;
  try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}
  for(const k in keys)keys[k]=0}
const selId=()=>{const g=$('invGrid');if(!g)return null;const i=[...g.children].findIndex(c=>c.classList.contains('sel'));return i>=0?bagOf(sel)[i]:null};
const rb=document.createElement('button');rb.className='btn';rb.id='invRx';rb.textContent='Đọc đơn';rb.hidden=true;
$('invUse').after(rb);
rb.onclick=()=>{if(selId()==='donthuoc')showRx(sel)};
setInterval(()=>{const iv=$('inv');if(!iv||iv.hidden){rb.hidden=true;return}rb.hidden=selId()!=='donthuoc'},150);

/* ================= HỘI THOẠI Y TÁ LIM ================= */
const NN=[
  {t:'(Một cô y tá mặc đồng phục trắng, đeo túi cứu thương, đang cúi nhìn bạn đầy lo lắng.) Ơ, bạn tỉnh rồi! Cảm ơn trời đất. Tôi là Lim, y tá của du thuyền Danova.',o:[{t:'Tôi... đang ở đâu thế này?',go:1}]},
  {t:'Bạn đang nằm trên giường trong phòng ngủ của mình. Lúc nãy tôi xuống tầng hầm của thuyền lấy ít thuốc thì thấy bạn nằm gục dưới sàn, bất tỉnh. Tôi đã nhờ người đỡ bạn về đây.',o:[{t:'Tầng hầm ư? Tôi xuống đó làm gì chứ?',go:2},{t:'Cảm ơn cô đã cứu tôi.',go:3}]},
  {t:'Chuyện đó thì tôi cũng không rõ. Tầng hầm toàn kho chứa đồ với phòng máy, đâu phải chỗ khách nên lui tới. Bạn có nhớ gì không?',o:[{t:'Đầu tôi đau như búa bổ, chẳng nhớ gì cả...',go:3}]},
  {t:'Chắc bạn bị va đầu khi ngã rồi, đừng lo. Tôi đã kê cho bạn một đơn thuốc đau đầu đây. Hãy đi tìm và uống thuốc đó, bạn sẽ khá hơn nhiều.',o:[{t:'Nhận đơn thuốc',act:'rx'}]},
  {t:'Tôi chỉ nhớ thuốc quý trên tàu được cất trong két sắt ở kho lạnh dưới tầng hầm. Còn chìa khóa thì mấy anh thủy thủ hay để quên trên giường của họ lắm. Tôi phải đi xem các phòng khác đây, bạn nhớ cẩn thận nhé.',o:[{t:'Tôi hiểu rồi, cảm ơn cô Lim',end:1}]},
  {t:'Bạn đỡ hơn chưa? Nhớ tìm loại thuốc ghi trong đơn rồi uống nhé. Kho lạnh, két sắt, còn chìa khóa thì hỏi... giường của các thủy thủ.',o:[{t:'Vâng, tôi sẽ đi tìm',end:1}]},
  {t:'Túi đồ của bạn đã đầy, tôi không đưa đơn thuốc được. Dọn bớt đồ (phím B) rồi nói chuyện lại với tôi nhé.',o:[{t:'Tôi hiểu rồi',end:1}]}];
function nRender(){
  const n=NN[TK.node],o=$('dO');
  $('dlg').hidden=false;$('dN').textContent='Y tá Lim (nói với P'+TK.P.pl+')';$('dT').textContent=n.t;o.innerHTML='';
  n.o.forEach((a,i)=>{const b=document.createElement('button');b.className='btn';b.textContent=(i+1)+'. '+a.t;b.onclick=()=>nPick(a);o.append(b)});
  o.firstChild.focus()}
function nPick(a){
  if(!TK||!TK.nurse)return;
  if(a.end){closeTalk();return}
  if(a.act==='rx'){
    const n=TK.P.pl;
    if(window.giveItem(n,'donthuoc')){S.rx[n]=1;save();TK.node=4}else TK.node=6;
    nRender();return}
  TK.node=a.go;nRender()}
function nOpen(P){
  const n=P.pl,node=S.rx[n]?5:(S.met[n]?3:0);
  S.met[n]=1;save();
  TK={P,nurse:1,node};$('tk').hidden=true;nRender()}
const _closeTalk=closeTalk;
closeTalk=function(){
  if(TK&&TK.nurse){const n=TK.P.pl;TK=null;$('dlg').hidden=true;if(S.rx[n])startLeave();return}
  _closeTalk()};

/* ================= XUẤT HIỆN / RỜI ĐI ================= */
const playerRoom=n=>{const Rm=YT.rooms(),occ=Rm.map((_,k)=>k).filter(k=>!EMPTY.includes(k));return Rm[occ[(n-1)%occ.length]]};
function spawnNurse(P){
  const Y=YT.floors(),f0=Y&&Y[0],rm=playerRoom(P.pl);
  if(!f0||!rm)return false;
  const px=P.x/T,py=P.y/T,yaw=P.yaw||0,bx=Math.floor(px+Math.cos(yaw)*2.3),by=Math.floor(py+Math.sin(yaw)*2.3);
  let best=null;
  for(let r=0;r<=8&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    const x=bx+dx,y=by+dy,row=f0.im[y];
    if(!row||row[x]!==0||f0.kd[y][x]!==2||f0.RID[y][x]!==rm.id)continue;
    if(Math.hypot(x+.5-px,y+.5-py)<1.4)continue;
    best=[x,y];break}
  if(!best)return false;
  const x=best[0]*T+4,y=best[1]*T+4;
  const p={k:'woman',pl:0,cls:'y',mem:1,nurse:1,mroom:rm.id,evt:1,gk:1,role:'Y tá Lim',look:'nurseLim',c:'#f6f8fc',skin:'#f7d9c0',hair:'#3a2a24',
    x,y,tx:x,ty:y,sp:.45,path:[],ph:1,wait:1e9,moving:0,vis:1,delay:0,hide:0,fl:FM,
    n:{hu:20,fa:10,sl:5},act:'idle',t:0,cd:1e9,goal:null,say:'',tool:null,
    g2:{st:'act',t:1e9,sp0:.45,plan:[],rp:0,fail:0,wt:0,tgt:null,rm:null,walk:0,wlim:1e9}};
  ins.push(p);NSP=p;return true}
function startLeave(){
  const q=nurseOf();if(!q||q.leave)return;
  const rm=YT.rooms()[(q.mroom|0)-1];
  if(!rm){ins=ins.filter(p=>p!==q);NSP=null;return}
  const ox=DX0+rm.w+7,oy=rm.n?DY0+rm.wallY+3:DY0+rm.wallY-3;
  const a=bfs(q.fl,Math.floor(q.x/T),Math.floor(q.y/T),ox,oy);
  q.leave={t:0,ox,oy};
  if(a&&a.length){q.path=a;q.tx=q.x;q.ty=q.y}else q.leave.t=99}
let prevMem=false,spawned=false;
function tick(dt){
  ensure();hookBSM();hookBills();
  const P=ins.find(p=>p.pl===sel&&inMem(p.fl))||null;
  if(P&&!prevMem)spawned=false;
  prevMem=!!P;
  if(NSP&&!ins.includes(NSP))NSP=null;
  /* vừa mở mắt trong kí ức: y tá đã đứng sẵn trước giường */
  if(P&&!spawned&&!S.rx[P.pl]&&P.fl===FM&&now()-(P.wakeT||0)<20){spawned=true;if(!NSP)spawnNurse(P)}
  const q=nurseOf();if(!q)return;
  if(q.leave){
    q.leave.t+=dt;
    if(Math.hypot(q.x-(q.leave.ox*T+4),q.y-(q.leave.oy*T+4))<8||q.leave.t>16){ins=ins.filter(p=>p!==q);NSP=null}
    return}
  /* mở mắt xong (~3 giây) thì y tá bắt chuyện lần đầu */
  if(P&&!S.met[P.pl]&&P.fl===q.fl&&P.wakeT&&now()-P.wakeT>=3.2&&!modal())nOpen(P)}
const _step=step;
step=function(){_step();if(state!=='island')return;try{tick(Math.min(.25,DM||.016))}catch(e){oops('tick',e)}};

/* ---------- vòng đời game ---------- */
const _gen=gen;gen=function(sd){_gen(sd);NSP=null;load();save();try{ensure()}catch(e){oops('gen',e)}};
const _mk=mkPeople;mkPeople=function(){_mk();NSP=null;spawned=false;S=defS();save()};
if(typeof YT.rebuild==='function'){const rbd=YT.rebuild;YT.rebuild=function(){rbd();try{ensure()}catch(e){oops('rebuild',e)}}}
try{ensure()}catch(e){oops('init',e)}

/* TODO: công dụng thuốc P. Khi muốn thêm, viết hàm uống thuốc rồi gọi từ nút "Dùng"/"Uống" trong túi đồ
   (kiểm tra window.nurseSys.hasP(n), takeItem(n,'thuocP') rồi áp dụng hiệu ứng). */
window.nurseSys={state:()=>S,hasP:n=>bagOf(n).includes('thuocP'),nurse:()=>nurseOf(),
  forceKeyBed:i=>{S.keyBed=((i|0)%6+6)%6;S.keyTaken=0;save()}};
console.log('[nurse] đã nạp OK (y tá Lim, đơn thuốc, két sắt, chìa khóa ở giường thủy thủ)');
})();