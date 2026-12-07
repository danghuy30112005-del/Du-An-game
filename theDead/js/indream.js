/* ===== ghost2.js: NGOẠI HÌNH MỚI CHO OAN HỒN DU THUYỀN (kinh dị hơn) =====
   Nạp SAU G1.js. Không sửa logic G2: chỉ thay ảnh vẽ của oan hồn trong GMEM.bills. */
(()=>{
if(!window.GMEM||typeof GMEM.bills!=='function'||typeof GMEM.ghost!=='function'||typeof hs!=='function'){console.warn('ghost2.js: hãy nạp SAU G1.js');return}
const W=64,H=76,OX=32,OY=68;
const cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;
const g=cv2.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(OX+x),Math.round(OY+y),w,h)};
const L=(c,x0,y0,x1,y1,w)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));g.fillStyle=c;
  for(let i=0;i<=n;i++){const u=i/n;g.fillRect(Math.round(OX+x0+(x1-x0)*u-w/2),Math.round(OY+y0+(y1-y0)*u-w/2),w,w)}};
const SK={hi:'#c3c9c2',md:'#9aa29d',lo:'#646c6a',dk:'#3c4244',bru:'#5b4a66',vein:'#4a3a58'};
const INK='#08070b',INK2='#181622',SHEEN='#3a3750';
const DP=[{l:'#ddd8cb',m:'#c6c1b3',d:'#8a857a',f:'#a9a498'},{l:'#c9c4b6',m:'#b0ab9d',d:'#767166',f:'#948f83'},
  {l:'#a8a496',m:'#8f8b7e',d:'#605c53',f:'#79756a'},{l:'#7e7b70',m:'#6a665c',d:'#48453d',f:'#58554c'}];

function backHair(t,sw){
  for(let y=-58;y<=-8;y++){
    const u=(y+58)/50,wv=Math.round(Math.sin(t*.06+y*.15)*1.6*u+sw*u*2.4),w=Math.round(8+u*3);
    R(INK,-w+wv,y,w*2,1);
    if(hs(y,5)%3===0)R(INK,-w-1-(hs(y,7)%2)+wv,y,1,1);
    if((y+((t*.2)|0))%11===0)R(INK2,-w+2+wv,y,3,1)}}
function dress(sw){
  for(let y=-48;y<=-1;y++){
    const hw=y<-30?Math.round(5+(-30-y)/18*1.2):Math.round(4+(y+30)/30*10),
      o=Math.round(sw*((y+48)/48)*2.4),P=DP[y<-34?0:y<-22?1:y<-10?2:3];
    for(let x=-hw;x<hw;x++){
      const k=hs(x+50,y+90)%100;
      let c=x<-hw+3?P.l:x>=hw-4?P.d:P.m;
      if(((x+hw+((y>>3)&1)*2)%5)===0)c=P.f;
      if(k<4)c='#4f493f';else if(k<7)c='#5c0a10';else if(k<9)c='#2e2b26';
      R(c,x+o,y,1,1)}
    if(hs(y,13)%4===0)R(P.d,-hw-1+o,y,1,1);
    if(hs(y,17)%4===0)R(P.d,hw+o,y,1,1)}
  /* lỗ rách */
  [[-3,-24,3,5],[4,-14,2,6],[-8,-9,3,4]].forEach(([a,b,w,h])=>{R('#07050a',a,b,w,h);R('#6a665c',a,b-1,w,1)})}
function chest(sw){                                  /* ngực hở: xương sườn */
  for(let y=-47;y<=-36;y++){
    const o=Math.round(sw*((y+48)/48)*2.4),w=y<-44?3:4;
    for(let x=-w;x<w;x++)R(x<0?'#8f9793':'#737b78',x+o,y,1,1);
    const r=(y+47)%3;
    if(r===1)R('#25212a',-w+o,y,w*2,1);else if(r===2)R('#b0b7b2',-w+1+o,y,w*2-2,1);
    R('#c6c1b3',-w-1+o,y,1,1);R('#c6c1b3',w+o,y,1,1)}
  L('#3a3540',0,-47,0,-37,1);R('#b4bab4',-5,-47,10,1)}
function hem(t,sw){
  const o0=Math.round(sw*2.4);
  for(let i=-14;i<=14;i+=2){
    const ln=2+((hs(i+20,5)+(t>>3))%7);
    R(i%4?'#8f8b7e':'#605c53',i+o0,0,2,ln);
    if(ln>5)R('#3d3a34',i+o0,ln-1,2,1)}
  for(let k=0;k<3;k++)R(k===1?'#7a0810':'#5a6a78',(k-1)*8+o0,4+((t*.5+k*7)%5|0),1,2)}
function head(hx,hy,st,t,ag){
  const gp=st==='laugh'||st==='grab'||st==='chase';
  L('#7c8480',0,-47,hx,hy+8,4);L('#5f6664',2,-47,hx+2,hy+8,1);L('#a8afa9',-1,-46,hx-1,hy+8,1);L(SK.vein,0,-45,hx*.6,hy+10,1);
  for(let j=-8;j<=9;j++){                              /* sọ thuôn, má hóp, cằm nhọn */
    const w=j<=-2?Math.round(4.8*Math.sqrt(Math.max(0,1-Math.pow((j+2)/6.5,2)))):Math.max(1,Math.round(5-(j+2)*.38));
    for(let x=-w;x<w;x++){
      const q=hs(x+70,j+80)%100;
      let c=x<-w+1?SK.hi:x>=w-2?SK.lo:SK.md;
      if(q<8)c=SK.bru;else if(q<13)c=SK.hi;else if(q<16)c=SK.dk;
      if(j>=1&&j<=5&&Math.abs(x)>=2&&Math.abs(x)<=3)c=SK.lo;
      R(c,hx+x,hy+j,1,1)}}
  L(SK.dk,hx+2,hy-8,hx+4,hy-4,1);L(SK.dk,hx-3,hy+5,hx-1,hy+8,1);
  /* hốc mắt + con ngươi đỏ */
  R('#07050a',hx-4,hy-3,4,5);R('#07050a',hx+1,hy-3,3,4);R('#1d1018',hx-5,hy-2,1,3);
  const ec=ag?'#ff2a1a':'#c8341e';
  R(ec,hx-3,hy-2,2,2);R(ec,hx+1,hy-2,2,2);R('#fff2d0',hx-3,hy-2,1,1);R('#fff2d0',hx+1,hy-2,1,1);
  g.globalAlpha=ag?.45:.25;R('#ff3a2a',hx-5,hy-4,6,6);R('#ff3a2a',hx,hy-4,5,6);g.globalAlpha=1;
  R('#1a1418',hx-1,hy+1,2,2);
  /* miệng há toác, hàm dưới kéo dài */
  let mh=st==='laugh'?11:st==='grab'?9:st==='chase'?7:3;
  mh+=Math.round(Math.sin(t*(gp?.8:.09))*(gp?1.6:.5));
  const my=hy+4;
  R('#10050a',hx-3,my,6,mh);R('#10050a',hx-4,my+1,1,2);R('#10050a',hx+3,my+1,1,2);
  R(SK.lo,hx-2,my+mh,4,2);R(SK.md,hx-1,my+mh+1,2,2);R(SK.lo,hx,my+mh+3,1,1);
  for(let x=-3;x<3;x++){R('#e6dfc8',hx+x,my,1,x&1?2:3);R('#d0c7ac',hx+x,my+mh-2-((x+1)&1),1,2+((x+1)&1))}
  if(mh>5){R('#5e1018',hx-1,my+mh-4,3,3);R('#8a1a24',hx,my+mh-4,1,1)}
  R('#7a0810',hx-1,my+mh+3,1,2+((t>>3)%3));R('#5c0a10',hx-3,my+mh,1,3);
  /* huyết lệ */
  for(const s of[-1,1]){const x=s<0?hx-3:hx+2,len=5+((t>>2)+(s<0?0:2))%4;
    R('#8a0a12',x,hy+2,1,len);R('#c4121c',x,hy+1+len,1,1);
    R('#c4121c',x,hy+2+len+(((t*.6+(s<0?0:7))|0)%9),1,2)}
  /* tóc ướt dính mặt */
  const wv=j=>Math.round(Math.sin(t*.07+j*.2)*1.4);
  R(INK,hx-6,hy-9,12,3);R(INK,hx-7,hy-7,14,4);R(INK2,hx-5,hy-9,3,1);
  for(let j=-4;j<=17;j++){const w=Math.round(3+(j>6?1:0)-(j>13?1:0));R(INK,hx-8+wv(j),hy+j,w,1);if(j%4===0)R(SHEEN,hx-8+wv(j),hy+j,1,1)}
  for(let j=-4;j<=13;j++)R(INK,hx+5+wv(j),hy+j,2,1);
  L(INK,hx-6,hy-6,hx-2,hy,1);L(INK,hx+5,hy-5,hx+1,hy+6,1);L(INK,hx-1,hy-8,hx-4,hy+3,1)}
function hand(x,y,ba,open){
  R(SK.md,x-1,y-1,3,3);
  for(let k=-2;k<=2;k++){const a=ba+k*.4*open,len=6+(k===0?2:0)-(Math.abs(k)===2?1:0),ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;
    L(k%2?SK.hi:SK.md,x,y,ex,ey,1);R('#15101a',Math.round(ex),Math.round(ey),1,1)}}
function arm(sx,sy,ex,ey,hx,hy,open){
  L(SK.md,sx,sy,ex,ey,2);L(SK.lo,sx+1,sy,ex+1,ey,1);L(SK.md,ex,ey,hx,hy,2);L(SK.lo,ex+1,ey,hx+1,hy,1);
  L(SK.vein,sx,sy+1,ex,ey+1,1);R(SK.hi,ex-1,ey-1,3,3);R(SK.dk,ex,ey,1,1);R('#8a0a12',ex,ey+1,1,2);
  hand(hx,hy,Math.atan2(hy-ey,hx-ex),open||1)}
function scythe(hx,hy,a,len,bl){
  const dx=Math.cos(a),dy=Math.sin(a),px=-dy,py=dx;
  L('#3b2d20',hx-dx*26,hy-dy*26,hx+dx*len,hy+dy*len,2);
  L('#5a4630',hx-dx*26+1,hy-dy*26,hx+dx*len+1,hy+dy*len,1);
  for(let i=0;i<4;i++){const q=i*.28-.2,cx0=hx+dx*len*q,cy0=hy+dy*len*q;L('#1d1712',cx0-px,cy0-py,cx0+px,cy0+py,1)}
  const tx=hx+dx*len,ty=hy+dy*len;
  for(let i=0;i<=24;i++){
    const u=i/24,x=tx+px*u*bl-dx*u*u*13,y=ty+py*u*bl-dy*u*u*13,w=u<.65?3:2;
    let c=u<.25?'#58626e':u<.9?'#9aa6b4':'#c4ced9';
    if(hs(i,11)%7===0)c='#7a4a2a';
    if(i>13&&hs(i,5)%3===0)c='#7a0810';
    R(c,x-w/2,y-w/2,w,w)}}

function paint(o){
  const st=o.st,t=frame,ag=st==='chase'||st==='slash'||st==='grab',sw=Math.sin(t*.06);
  g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.globalAlpha=1;
  g.globalAlpha=(.10+.05*Math.sin(t*.1))*(ag?1.9:1);R(ag?'#ff6a60':'#9fc0e0',-18,-66,36,70);g.globalAlpha=1;
  backHair(t,sw);
  if(st!=='slash'&&st!=='grab')scythe(ag?12:14,ag?-34:-22,ag?-1.15:-1.5,44,16);
  dress(sw);chest(sw);hem(t,sw);
  let hx=0,hy=-60;
  const jerk=hs(t>>1,7)%31===0?hs(t,3)%5-2:0;          /* giật cục */
  if(st==='idle'){hx=-4+Math.round(sw*1.5);hy=-59}
  else if(st==='laugh'){hx=3+Math.round(Math.sin(t*.9)*1.5);hy=-62}
  else if(st==='chase'){hx=Math.round(Math.sin(t*.45)*1.2);hy=-57}
  else if(st==='slash'){hx=-2;hy=-58}
  head(hx+jerk,hy,st,t,ag);
  for(let y=-50;y<=-22;y++){const wv=Math.round(Math.sin(t*.06+y*.18)*1.3+sw*((y+50)/28)*1.4);R(INK,-9+wv,y,3,1);R(INK,6+wv,y,2,1)}
  const lh=Math.round(Math.sin(t*.07)*1.5);
  if(st==='grab'){arm(-6,-47,-18,-44,-27,-60,1.3);arm(6,-47,18,-44,27,-60,1.3)}
  else if(st==='slash'){arm(-6,-46,-14,-40,-18,-52,1.2);arm(6,-46,16,-40,10,-30,1)}
  else if(st==='chase'){arm(-6,-46,-17,-42,-22,-56+lh,1.3);arm(6,-46,13,-38,12,-34,1)}
  else if(st==='laugh'){arm(-6,-46,-16,-44,-20,-58+Math.round(Math.sin(t*.8)*2),1.3);arm(6,-46,12,-36,14,-22,1)}
  else{arm(-6,-46,-10,-28,-10,-9+lh,1.1);arm(6,-46,12,-36,14,-22,1)}
  if(st==='slash')scythe(10,-30,-2.4+3.2*(o.p||0),26,11);
  if(hs(t>>1,9)%23===0){const yy=6+hs(t,4)%52;g.drawImage(cv2,0,yy,W,3,(hs(t,5)%7)-3,yy,W,3)}   /* nhiễu hình */
}

let warned=false;
const b0=GMEM.bills;
GMEM.bills=function(P,B){
  b0(P,B);
  try{
    const G=GMEM.ghost();if(!G)return;
    const e=B.find(b=>b&&b.nf&&b.img&&b.img.width===64&&b.img.height===76&&b.img!==cv2);
    if(!e)return;
    let st='idle',p=0;
    if(G.st==='laugh')st='laugh';else if(G.st==='chase')st='chase';
    else if(G.st==='kill'){if(G.kt==='slash'){st='slash';p=clamp((G.t-.15)/.6,0,1)}else st='grab'}
    paint({st,p});e.img=cv2;
  }catch(err){if(!warned){warned=true;console.error('[ghost2]',err)}}};
console.log('[ghost2] đã nạp OK');
})();



/* ===== basement.js: TẦNG 5 – TẦNG HẦM DU THUYỀN DANOVA =====
   Nạp TRƯỚC dream.js. Cần các sửa nhỏ trong dream.js (yacht) và G1.js (xem hướng dẫn).
   kd: 11 = sàn thép, 12 = vách thép có ống (tường), 4 = gạch trắng (kho lạnh). */
(()=>{
const R=(c,x,y,w,h)=>{cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),w,h)};
const hexv=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
const MX=new Map();
const mix=(a,b,t)=>{t=Math.round(t*12)/12;const k=a+b+t;let v=MX.get(k);if(v)return v;
  const A=hexv(a),B=hexv(b);v='#'+[0,1,2].map(i=>Math.round(A[i]+(B[i]-A[i])*t).toString(16).padStart(2,'0')).join('');MX.set(k,v);return v};
const PM=new Map();
const pip=c=>{let v=PM.get(c);if(!v){v={b:c,l:mix(c,'#ffffff',.4),d:mix(c,'#000000',.45)};PM.set(c,v)}return v};
const SHM=new Map();
const shd=(c,s)=>{s=Math.round(s*20)/20;const k=c+s;let v=SHM.get(k);if(!v){const a=hexv(c);v='rgb('+(a[0]*s|0)+','+(a[1]*s|0)+','+(a[2]*s|0)+')';SHM.set(k,v)}return v};
const disc=(c,x,y,r)=>{cx.fillStyle=c;r=Math.round(r);for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));cx.fillRect(Math.round(x-w),Math.round(y+j),w*2,1)}};
const HALL=['#c9742a','#3f9a8a','#8a98a6','#b8423a','#d4b04a','#4a7ac0'],
      DOCS=['#6f7f8f','#8a6a4a','#5a6a7a','#7a8a6a'],
      COLD=['#e4edf2','#cddae2','#f0f6f9','#b8cbd6'];
const SIGNS=new Map();
const zoneAt=(Yf,P)=>((Yf&&Yf.zone&&Yf.zone[Math.floor(P.y/T)]||[])[Math.floor(P.x/T)])|0;
const getY4=()=>window.yachtDream&&window.yachtDream.floors()[4];

function signImg(txt,col){
  const c=document.createElement('canvas');c.width=48;c.height=12;const g=c.getContext('2d');
  g.fillStyle='#1a1410';g.fillRect(0,0,48,12);g.fillStyle=col;g.fillRect(1,1,46,10);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(1,6,46,5);
  g.fillStyle='#1a1410';g.font='bold 7px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,24,6.5);return c}

/* ================= DỰNG TẦNG ================= */
function build(A){
  const {AX,AY,CL,onDeck,setK,obj,kd,DEC,FR}=A,Z=A.g(0);
  SIGNS.clear();
  for(let ly=0;ly<32;ly++)for(let lx=0;lx<CL;lx++){
    if(!onDeck(lx,ly))continue;
    const edge=!onDeck(lx-1,ly)||!onDeck(lx+1,ly)||!onDeck(lx,ly-1)||!onDeck(lx,ly+1);
    setK(lx,ly,edge?12:11,edge)}
  for(let y=0;y<kd.length;y++)for(let x=0;x<kd[y].length;x++)if(kd[y][x]===9)kd[y][x]=0;   /* bỏ lan can: trong lòng tàu */
  const wall=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)setK(x,y,12,1)};
  const gap=(x0,x1,y)=>{for(let x=x0;x<=x1;x++)setK(x,y,11,0)};
  const zone=(z,x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)Z[AY(y)][AX(x)]=z};
  /* 3 phòng kho */
  wall(11,1,11,12);wall(34,1,34,12);wall(57,1,57,12);wall(11,12,57,12);gap(20,22,12);gap(44,46,12);   /* A: đồ cũ, B: tài liệu */
  wall(35,19,35,30);wall(60,19,60,30);wall(35,19,60,19);gap(46,48,19);                                 /* C: kho lạnh */
  for(let y=20;y<=30;y++)for(let x=36;x<=59;x++)setK(x,y,4,0);
  zone(1,11,0,34,12);zone(2,34,0,57,12);zone(3,35,19,60,31);
  const sgn=(x0,y,txt,col)=>{const im=signImg(txt,col);
    for(let i=0;i<3;i++)SIGNS.set(AY(y)*IW+AX(x0+i),{im,i});
    DEC.push(()=>cx.drawImage(im,0,0,48,12,AX(x0)*T,AY(y)*T+1,24,6))};
  sgn(16,12,'KHO ĐỒ CŨ','#d8b04a');sgn(40,12,'TÀI LIỆU','#9ab0c8');sgn(42,19,'KHO LẠNH','#bfe8f4');
  const O=(k,x,y,w,h,o)=>obj(k,x,y,w,h,o);

  /* ---- KHO A: đồ đạc linh tinh ---- */
  O('crate',12,1,3,2);O('crate',15,1,2,2);O('barrel',17,1,1,1);O('barrel',18,1,1,1);O('crate',12,3,2,2);
  O('wardrobe',30,1,2,2);O('wardrobe',32,1,2,2);O('stand',22,2,1,1);
  O('tbl',26,4,2,2);O('chair',25,5,1,1,{nb:1});O('chair',28,5,1,1,{nb:1});
  [[31,5],[32,5],[31,6],[32,6]].forEach(([x,y])=>O('barrel',x,y,1,1));
  O('plant',33,8,1,1);O('bed',13,7,4,3,{col:1,d:'n'});O('crate',23,7,3,2);
  O('sofa',24,10,6,2,{d:'s'});O('stand',31,9,1,1);

  /* ---- KHO B: tài liệu, giấy báo ---- */
  O('bookcase',43,1,5,1);  
  [[35,6],[35,7],[35,8],[35,9],[56,6],[56,7],[56,8]].forEach(([x,y])=>O('fcab',x,y,1,1));
  [[43,5],[47,5],[43,8],[47,8],[37,8],[38,8],[41,8],[42,8],[49,8],[50,8],[53,8],[54,8]]
    .forEach(([x,y],k)=>O('newsbox',x,y,1,1,{v:k})); 
  [1,4,7].forEach(y=>[36,40,48,52].forEach(x=>O('shelf',x,y,3,1)));
  [2,3,4,5].forEach(y=>{O('fcab',35,y,1,1);O('fcab',56,y,1,1)});
  O('paper',36,10,3,2);O('paper',40,10,2,2);O('paper',48,10,3,2);O('paper',52,10,3,2);
  O('tbl',55,9,2,2);O('chair',54,9,1,1,{nb:1});

  /* ---- KHO C: kho lạnh ---- */
  [[39,22],[54,22],[39,27],[54,27]].forEach(([x,y])=>O('freezer',x,y,3,2));   // tủ đông chứa thực phẩm
  [[45,23],[50,23],[45,28],[49,28]].forEach(([x,y],k)=>O('foodbox',x,y,1,1,{v:k}));  // thùng thực phẩm đông lạnh
  [21,23,25,27].forEach(y=>{O('fridge',36,y,2,2);O('fridge',58,y,2,2)});
  [38,40,42,44,50,52,54,56].forEach(x=>O('fridge',x,20,2,2));
  for(let x=36;x<=58;x+=2)O('fridge',x,29,2,2);
  O('fridge',42,24,2,2);O('fridge',52,24,2,2);O('crate',47,25,2,2);

  /* ---- Sảnh ngoài: bồn áp lực, phuy, thùng hàng ---- */
  [66,71,76].forEach(x=>O('tank',x,2,3,3));
  [[64,8],[65,8],[64,9]].forEach(([x,y])=>O('barrel',x,y,1,1));
  O('crate',64,23,3,2);O('crate',68,23,2,2);O('crate',64,26,2,2);O('crate',67,26,3,2);O('crate',74,24,2,2);
  /* ---- THÙNG THÊM: kho A ---- */
  O('crate',17,3,2,2);O('crate',20,8,2,2);O('crate',28,8,2,2);O('crate',13,10,2,2);
  /* ---- THÙNG THÊM: sảnh trái trên + dưới ---- */
  O('crate',8,2,2,2);O('crate',8,7,2,2);
  O('crate',10,22,3,2);O('crate',14,24,2,2);O('crate',18,22,3,2);O('crate',22,26,3,2);
  O('crate',26,22,2,2);O('crate',30,28,3,2);O('crate',14,28,2,2);
  /* ---- THÙNG THÊM: sảnh phải ---- */
  O('crate',59,2,2,2);O('crate',59,5,2,2);O('crate',59,9,2,2);
  O('crate',82,2,3,2);O('crate',86,2,2,2);O('crate',82,5,2,2);
  O('crate',62,21,2,2);O('crate',80,22,3,2);O('crate',84,22,2,2);O('crate',80,27,3,2);O('crate',84,28,2,2);
  [[61,29],[62,29],[80,25],[81,25],[88,26]].forEach(([x,y])=>O('barrel',x,y,1,1));
  [[72,27],[73,27],[72,28]].forEach(([x,y])=>O('barrel',x,y,1,1));
  O('crate',3,26,3,3);O('crate',7,28,2,2);O('crate',5,4,2,2);[[2,21],[3,21],[2,22]].forEach(([x,y])=>O('barrel',x,y,1,1));

  /* ---- Đèn treo + vạch kẻ sàn ---- */
  const bulbs=[];for(let lx=8;lx<=88;lx+=10)bulbs.push([lx,15]);
  [[16,6],[28,6],[40,6],[52,6],[44,25],[52,25],[44,22]].forEach(b=>bulbs.push(b));
  DEC.push(()=>{
    for(let lx=6;lx<=90;lx+=4)R('#b8982a',AX(lx)*T,AY(15)*T+3,8,2);
    bulbs.forEach(([lx,ly])=>{const x=AX(lx)*T+4,y=AY(ly)*T+4;R('#14171d',x-2,y-2,5,3);R('#ffe9a0',x-1,y+1,3,2)})});
  FR.push(()=>{
    cx.save();cx.globalCompositeOperation='lighter';
    bulbs.forEach(([lx,ly],k)=>{
      const x=AX(lx)*T+4,y=AY(ly)*T+4,fl=(hs(frame>>3,k)%11===0?.4:1)*(.8+.2*Math.sin(frame*.09+k*1.7));
      const gr=cx.createRadialGradient(x,y,2,x,y,54);gr.addColorStop(0,'rgba(255,200,110,'+(.26*fl).toFixed(3)+')');gr.addColorStop(1,'rgba(255,200,110,0)');
      cx.fillStyle=gr;cx.fillRect(x-54,y-54,108,108)});
    cx.restore();cx.globalAlpha=1});
  return Z}

/* ================= VẼ 2D (nhìn từ trên xuống) ================= */
const pH=(Q,c,y0,th)=>{Q(c.d,0,y0,T,th);Q(c.b,0,y0,T,Math.max(1,th-1));Q(c.l,0,y0,T,1)};
const pV=(Q,c,x0,th)=>{Q(c.d,x0,0,th,T);Q(c.b,x0,0,Math.max(1,th-1),T);Q(c.l,x0,0,1,T)};
function tile(f,x,y,k,h,px,py,Q,K){
  if(k===11){
    Q((x+y)&1?'#474d57':'#40464f',0,0,T,T);Q('#2a2e36',0,T-1,T,1);Q('#2a2e36',T-1,0,1,T);Q('#59606b',0,0,T,1);
    Q('#707884',1,1,1,1);Q('#707884',T-2,T-2,1,1);
    if((x+y)%3===0){Q('#4f5662',2,3,4,1);Q('#4f5662',3,5,2,1)}
    if(h%13===0)Q('rgba(8,8,10,.5)',(h>>3)&3,(h>>5)&3,4,3);
    if(h%29===0)Q('#6a3f26',(h>>4)&5,(h>>7)&5,2,1);
    if(h%41===0){Q('rgba(60,120,160,.4)',1,2,5,3);Q('rgba(190,230,255,.4)',2,3,2,1)}
    return true}
  if(k===12){
    const z=f.zone?f.zone[y][x]:0,P=z===3?COLD:z===2?DOCS:HALL;
    Q(z===3?'#7f95a3':'#1e232b',0,0,T,T);Q(z===3?'#a8bcc8':'#2b313b',0,0,T,1);Q('#12151a',0,T-1,T,1);
    const hz=K(-1,0)===12||K(1,0)===12,vt=K(0,-1)===12||K(0,1)===12;
    if(hz||!vt){
      pH(Q,pip(P[(y*3)%P.length]),1,3);pH(Q,pip(P[(y*3+2)%P.length]),5,2);
      if(x%4===0){Q('#14171c',3,0,2,5);Q('#14171c',3,4,2,4);Q('#8a929c',3,2,1,1)}
      if(h%19===0&&z!==3){Q('#b8423a',2,2,4,1);Q('#b8423a',3,1,2,3);Q('#e8c84a',3,2,2,1)}}
    if(vt){
      pV(Q,pip(P[(x*3+1)%P.length]),1,3);if(!hz)pV(Q,pip(P[(x*3+3)%P.length]),5,2);
      if(y%4===0){Q('#14171c',0,3,5,2);Q('#14171c',4,3,4,2)}}
    if(h%41===0)Q('#5ab4d4',(h>>3)&5,2+((frame>>2)%5),1,2);
    if(z===3&&h%5===0)Q('#ffffff',(h>>3)&6,(h>>6)&6,1,1);
    return true}
  return false}

const draw={
freezer(o){const x=o.px,y=o.py,w=o.w*8,h=o.h*8,v=hs(o.x,o.y);
  R('rgba(0,0,0,.3)',x+1,y+h-1,w,3);R('#7d8a94',x,y,w,h);R('#e8eef2',x+1,y+1,w-2,h-2);
  R('#4f6f82',x+2,y+2,w-4,h-4);R('#cfeaf6',x+2,y+2,w-4,1);R('#cfeaf6',x+2,y+2,1,h-4);
  for(let i=0;i<w-8;i+=5)for(let j=0;j<h-8;j+=5){
    R(['#c0392b','#4a90e0','#58c25e','#e8a030','#e8c0c0','#9ad0e8'][hs(o.x+i,o.y+j+v)%6],x+3+i,y+3+j,4,4);R('#fff',x+3+i,y+3+j,4,1)}
  R(((frame>>5)+v)%7?'#4aff7a':'#ff4a4a',x+1,y+h-3,1,1);
  cx.globalAlpha=.4+.3*Math.sin(frame*.08+v);R('#fff',x+3+(v%(w-6)),y+3,1,1);cx.globalAlpha=1},
foodbox(o){const x=o.px,y=o.py,k=o.v|0;
  R('rgba(0,0,0,.3)',x+1,y+7,8,2);R('#2a4a62',x,y,8,8);R(k%2?'#c0dcee':'#9ac4e0',x+1,y+1,6,6);R('#e8f6ff',x+1,y+1,6,1);
  R(['#c0392b','#e8a030','#58c25e','#4a90e0'][k%4],x+2,y+3,4,2);R('#fff',x+3,y+3,1,1)},
newsbox(o){const x=o.px,y=o.py;
  R('rgba(0,0,0,.3)',x+1,y+7,8,2);R('#5a3a1e',x,y,8,8);R('#b8864f',x+1,y+1,6,6);R('#e6e0cc',x+1,y+1,6,3);
  R('#cfc8b0',x+1,y+3,6,1);R('#555',x+2,y+2,4,1);R('#9a8a6a',x+1,y+5,6,1);R('#d8d0b8',x+2+((o.v|0)%2),y,3,2)},
bookcase(o){const x=o.px,y=o.py,w=o.w*8;
  R('rgba(0,0,0,.3)',x+1,y+7,w,2);R('#3a2410',x,y,w,8);R('#6b4423',x+1,y+1,w-2,6);
  for(let i=0;i<w-2;i+=2){
    R(['#8e1f2a','#2a5a8a','#c9a04c','#3f7a4a','#6a3a7a','#d8d0b8'][hs(o.x+i,o.y)%6],x+1+i,y+1,2,3);
    R(['#6a3a7a','#c9a04c','#2a5a8a','#8e1f2a'][hs(o.x+i,3)%4],x+1+i,y+4,2,3)}
  R('#8a5a2e',x,y,w,1)},
crate(o){const x=o.px,y=o.py,w=o.w*8,h=o.h*8;R('rgba(0,0,0,.3)',x+1,y+h-1,w,2);
  for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){
    const bx=x+i*8,by=y+j*8,v=hs(o.x+i,o.y+j)%3;
    R('#3e2812',bx,by,8,8);R(['#a8743f','#9a6a38','#b4824a'][v],bx+1,by+1,6,6);R('#c89a62',bx+1,by+1,6,1);R('#6b4423',bx+1,by+4,6,1);
    R('#5a3a1e',bx+1,by+1,1,6);R('#5a3a1e',bx+6,by+1,1,6);
    if(v===1){R('#d8d2c0',bx+2,by+2,3,2);R('#7a2a20',bx+3,by+3,1,1)}}},
barrel(o){const x=o.px+4,y=o.py+4,c=['#2f5f8a','#8a2a22','#6a4a2a'][hs(o.x,o.y)%3];
  disc('rgba(0,0,0,.3)',x+1,y+1,4);disc('#1c2026',x,y,4);disc(c,x,y,3);disc(mix(c,'#ffffff',.3),x-1,y-1,1);
  R(mix(c,'#000000',.45),x-3,y,6,1)},
shelf(o){const x=o.px,y=o.py,w=o.w*8;R('rgba(0,0,0,.3)',x+1,y+7,w,2);R('#3a3f48',x,y,w,8);R('#59616c',x,y,w,1);
  for(let i=0;i<w;i+=3){const v=hs(o.x*7+i,o.y)%5;if(v===4)continue;R(['#c9b88c','#9a8a6a','#a85a4a','#4a6a8a'][v%4],x+i,y+2,2,4);R('#e8e0c8',x+i,y+2,2,1)}
  R('#2a2f36',x,y+7,w,1)},
paper(o){const x=o.px,y=o.py;R('rgba(0,0,0,.3)',x+1,y+o.h*8-1,o.w*8,2);
  for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){
    const bx=x+i*8,by=y+j*8;R('#a8a290',bx,by,8,8);R('#e6e0cc',bx+1,by+1,6,6);
    R('#cfc8b0',bx+1,by+3,6,1);R('#555',bx+2,by+2,3,1);R('#a8743f',bx+3,by+1,1,6);R('#a8743f',bx+1,by+4,6,1)}},
fcab(o){const x=o.px,y=o.py;R('rgba(0,0,0,.3)',x+1,y+7,8,2);R('#5e6772',x,y,8,8);R('#98a2ac',x+1,y+1,6,2);
  R('#4a525c',x+1,y+4,6,1);R('#c8ced6',x+3,y+5,2,1);R('#c8ced6',x+3,y+2,2,1)},
fridge(o){const x=o.px,y=o.py,w=o.w*8,h=o.h*8,lab=['#58c25e','#d8392b','#4a90e0'][hs(o.x,o.y)%3];
  R('rgba(0,0,0,.35)',x+1,y+h-1,w,3);R('#7d8a94',x,y,w,h);R('#e8eef2',x+1,y+1,w-2,h-7);R('#aeb9c2',x+w-3,y+1,2,h-7);
  R('#dfe6ea',x+1,y+h-6,w-2,5);R('#2a3038',x+(w>>1),y+h-6,1,5);R('#7a8690',x+(w>>1)-2,y+h-5,1,3);R('#7a8690',x+(w>>1)+2,y+h-5,1,3);
  R(lab,x+2,y+h-5,3,1);
  for(let i=0;i<4;i++)if(hs(o.x+i,o.y)%3===0)R('#ffffff',x+2+i*3,y+2+(i&1)*2,2,1);
  R(((frame>>5)+o.x)%7?'#4aff7a':'#ff4a4a',x+2,y+h-7,1,1)},
tank(o){const r=o.w*4,x=o.px+r,y=o.py+r;
  disc('rgba(0,0,0,.3)',x+2,y+2,r);disc('#2a2f38',x,y,r);disc('#5d6773',x,y,r-1);disc('#7a8794',x-1,y-1,r-3);disc('#4a535e',x,y,r-5);
  disc('#2a2f38',x,y,3);disc('#8a95a0',x,y,2);R('#2a2f38',x-1,y-4,2,8);
  for(let a=0;a<6.28;a+=.8)R('#9aa6b2',x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),1,1);
  R('#e8e0c8',x+4,y-7,3,3);R('#d83a2a',x+5,y-6,1,1);R('#c9742a',x+r-1,y-1,5,3)}
};

/* ================= GÓC NHÌN THỨ NHẤT ================= */
function paint(kind,C,o,a){
    
  const hh=o?hs(o.x|0,o.y|0)%100:0,c0=Math.abs(a-.5),cyl=c=>mix(c,'#000000',Math.pow(c0*2,2)*.5);
  switch(kind){
  case 'freezer':{const W=o?o.w:3,u=Math.floor(a*W*2),f=(a*W*2)%1;
    C('#6f7c86',0,.4);C('#e8f1f6',.03,.38);C('#2f4a5a',.38,.5);C('#cfeaf6',.38,.4);
    if(f>.12&&f<.88)C(['#c0392b','#4a90e0','#58c25e','#e8a030','#e8c0c0','#9ad0e8'][(hh+u)%6],.4,.47);
    if(f>.3&&f<.7)C('#ffffff',.47,.5);
    if(c0<.03)C('#4aff7a',.2,.24);return true}
  case 'foodbox':
    C('#2a4a62',0,.42);C(['#9ac4e0','#c0dcee'][hh%2],.03,.4);C('#e8f6ff',.36,.4);
    if(c0<.3)C(['#c0392b','#e8a030','#58c25e','#4a90e0'][hh%4],.15,.3);return true;
  case 'newsbox':
    C('#5a3a1e',0,.42);C('#b8864f',.03,.4);C('#e6e0cc',.34,.45);
    if(((a*10)|0)%3===0)C('#555',.38,.40);return true;
  case 'bookcase':{
    C('#3a2410',0,1);if(a<.03||a>.97){C('#6b4423',0,1);return true}
    const pal=['#8e1f2a','#2a5a8a','#c9a04c','#3f7a4a','#6a3a7a','#d8d0b8'],u=a*(o?o.w:5)*7,fu=u%1;
    for(let L=0;L<4;L++){const y0=.04+L*.24;C('#6b4423',y0,y0+.02);
      const q=hs(Math.floor(u)+hh,L*11+5)%7;
      if(q<6){C(pal[q],y0+.02,y0+.02+.13+((q+L)%3)*.03);if(fu>.15&&fu<.85)C('#e8e0c8',y0+.07,y0+.09)}}
    C('#8a5a2e',.97,1);return true}
  case 'crate':{const f=(a*3)%1;
    C('#3e2812',0,.5);C(['#a8743f','#9a6a38','#b4824a'][hh%3],.02,.48);C('#6b4423',.15,.17);C('#6b4423',.31,.33);
    if(f<.07||f>.93)C('#4a2e14',0,.5);
    if(Math.abs(f-.5)<.3&&hh%2===0){C('#d8d2c0',.2,.29);if(f>.4&&f<.6)C('#7a2a20',.22,.26)}
    C('#c89a62',.47,.5);return true}
  case 'barrel':{const col=['#2f5f8a','#8a2a22','#6a4a2a'][hh%3],dk=mix(col,'#000000',.45);
    C(cyl('#1c2026'),0,.55);C(cyl(col),.01,.54);C(cyl(dk),.12,.15);C(cyl(dk),.38,.41);
    if(c0<.12)C(mix(col,'#ffffff',.35),.02,.52);C(cyl(mix(col,'#ffffff',.2)),.52,.55);return true}
  case 'shelf':{
    C('#2e333b',0,1);if(a<.04||a>.96){C('#59616c',0,1);return true}
    const pal=['#c9b88c','#9a8a6a','#7a6a52','#a85a4a','#4a6a8a','#d8d0b8'],u=a*14,fu=u%1;
    for(let L=0;L<4;L++){
      const y0=.03+L*.245;C('#4a525c',y0,y0+.018);
      const q=hs(Math.floor(u)+(hh>>1),L*17+3)%7;
      if(q<5){const col=pal[q%6],hg=.12+((q+L)%3)*.03;
        C(col,y0+.02,y0+.02+hg);if(fu>.1&&fu<.9)C(mix(col,'#ffffff',.35),y0+.02,y0+.03);if(q%2===0)C('#e8e0c8',y0+.06,y0+.09)}}
    C('#59616c',.98,1);return true}
  case 'paper':{
    C('#bfb7a0',0,.45);C('#e6e0cc',.01,.44);for(let k=1;k<7;k++)C('#c9c2a8',k*.06,k*.06+.008);
    C('#a8743f',.17,.19);C('#a8743f',.30,.32);if(Math.abs((a*3)%1-.5)<.03)C('#a8743f',0,.45);
    if(((a*26)|0)%3===0)C('#4a4a4a',.36,.40);return true}
  case 'fcab':{
    C('#5e6772',0,.8);C('#7a8590',.02,.78);C('#4a525c',.26,.275);C('#4a525c',.52,.535);
    if(c0<.22){C('#c8ced6',.12,.14);C('#c8ced6',.37,.39);C('#c8ced6',.63,.65);C('#e8e0c8',.17,.22);C('#e8e0c8',.42,.47);C('#e8e0c8',.68,.73)}
    if(a<.04||a>.96)C('#4a525c',0,.8);C('#98a2ac',.78,.8);return true}
  case 'fridge':{
    const v=hh%3,lab=['#58c25e','#d8392b','#4a90e0'][v],body=['#d8e0e6','#c9d2d9','#e2e8ec'][v],f=(a*2)%1;
    C('#323a42',0,.06);C(body,.06,.97);C('#aeb8c0',.97,1);
    if(f<.03||f>.97)C('#2a3038',.06,.97);
    if(Math.abs(f-.1)<.015||Math.abs(f-.9)<.015)C('#8a96a0',.35,.72);
    C(lab,.84,.9);if(((a*36)|0)%5===0)C('#ffffff',.08,.3,.6);
    if(c0<.02)C(((frame>>5)+hh)%7?'#4aff7a':'#ff4a4a',.76,.78);return true}
  case 'tank':{
    C(cyl('#2a2f38'),0,1);C(cyl('#6a7480'),.01,.99);for(let b=1;b<5;b++)C(cyl('#3a424c'),b*.2,b*.2+.015);
    if(((a*14)|0)%2===0)C(cyl('#9aa6b2'),.22,.235);
    if(c0<.05){C('#e8e0c8',.5,.62);C('#d83a2a',.55,.57)}
    if(((a*12)|0)%2)C('#d4b04a',0,.06);C(cyl('#8a95a0'),.97,1);return true}}
  return false}

/* vách tầng hầm: thép + ống dẫn nguyên liệu chạy dọc tường */
function wall(g,h,x,fy,lh,s,Yf,cs){
  const top=fy-lh;h.occ=true;h.full=true;h.top=top;
  const z=((Yf.zone&&Yf.zone[h.my]||[])[h.mx])|0,cold=z===3,fr=h.fr,P=cold?COLD:z===2?DOCS:HALL;
  const F=(c,y0,y1)=>{g.fillStyle=shd(c,s);g.fillRect(x,fy-lh*y1,cs,Math.max(1,lh*(y1-y0)))};
  F(cold?'#cfdde6':'#363d48',0,1);F(cold?'#b8cad6':'#2a3038',0,.22);F('#20252d',.97,1);
  if(fr<.03||fr>.97)F('#1c2027',0,1);
  if(Math.abs((fr*4)%1-.5)<.04){F('#6a727e',.3,.34);F('#6a727e',.62,.66)}
  const id=h.side?h.my:h.mx;
  const pipe=(y0,y1,k)=>{const c=pip(P[((id*3+k)%P.length+P.length)%P.length]),d=y1-y0;
    F(c.d,y0,y1);F(c.b,y0+d*.15,y1-d*.2);F(c.l,y0+d*.6,y0+d*.78)};
  pipe(.76,.88,0);pipe(.60,.67,1);pipe(.18,.27,2);
  if(fr<.05||fr>.95){F('#14171c',.74,.9);F('#14171c',.58,.69);F('#14171c',.16,.29)}
  const hh=hs(h.mx,h.my);
  if(hh%9===0&&Math.abs(fr-.5)<.1&&!cold){F('#b8423a',.9,.96);F('#e8c84a',.78,.9)}
  if(hh%5===0&&fr>.4&&fr<.48)F(pip(P[(id*3+1)%P.length]).b,0,1);
  if(hh%13===0&&Math.abs(fr-.3)<.012)F('#4a90a8',.1,.58);
  if(cold){F('#eaf5fb',0,.08);if(hs((fr*40)|0,h.mx+h.my)%6===0)F('#ffffff',.3,.55)}
  F('#14171c',0,.05);
  const sg=SIGNS.get(h.my*IW+h.mx);
  if(sg&&h.side===1&&fr>.04&&fr<.96){
    const iw=sg.im.width,sx=Math.min(iw-1,Math.floor((sg.i+fr)/3*iw)),y0=fy-lh*.88,hgt=lh*.26;
    g.drawImage(sg.im,sx,0,1,12,x,y0,cs,hgt);g.fillStyle='rgba(0,0,0,'+((1-s)*.5).toFixed(3)+')';g.fillRect(x,y0,cs,hgt)}}
function ceil(g,hor){
  const gr=g.createLinearGradient(0,0,0,hor);gr.addColorStop(0,'rgba(4,6,12,.86)');gr.addColorStop(1,'rgba(10,14,22,.55)');
  g.fillStyle=gr;g.fillRect(0,0,CW,hor)}
function post(g,P,Yf){
  g.save();g.setTransform(1,0,0,1,0,0);
  g.fillStyle='rgba(6,12,24,.32)';g.fillRect(0,0,CW,CH);
  if(hs(frame>>2,5)%29===0){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,CW,CH)}          /* đèn chập chờn */
  const gr=g.createLinearGradient(0,CH*.6,0,CH);gr.addColorStop(0,'rgba(120,160,190,0)');gr.addColorStop(1,'rgba(120,160,190,.12)');
  g.fillStyle=gr;g.fillRect(0,CH*.6,CW,CH*.4);
  if(zoneAt(Yf,P)===3){
    g.fillStyle='rgba(150,215,255,.14)';g.fillRect(0,0,CW,CH);
    for(let i=0;i<6;i++){const q=((frame*.8+i*17)%60)/60;g.globalAlpha=(1-q)*.35;g.fillStyle='#e8f6ff';
      g.fillRect(CW/2-6+Math.sin(i*2+frame*.05)*10+q*6,CH-60-q*40,4+q*8,3+q*5)}
    g.globalAlpha=.8;g.font='bold 9px monospace';g.textAlign='center';g.fillStyle='#bfe8f4';g.fillText('KHO LẠNH  -4°C',CW/2,16);g.globalAlpha=1}
  g.restore()}
function post2D(g,BN){
  g.save();g.setTransform(1,0,0,1,0,0);
  g.fillStyle='rgba(5,10,24,.40)';g.fillRect(0,0,CW,CH);
  const v=g.createRadialGradient(CW/2,CH/2,CH*.3,CW/2,CH/2,CW*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,6,.6)');
  g.fillStyle=v;g.fillRect(0,0,CW,CH);
  const P=ins.find(p=>p.pl===sel),Y=getY4();
  if(P&&zoneAt(Y,P)===3){g.fillStyle='rgba(150,215,255,.16)';g.fillRect(0,0,CW,CH)}
  BN.t++;
  if(BN.t<240){const a=Math.min(1,BN.t/30,(240-BN.t)/50);g.globalAlpha=a;g.textAlign='center';g.font='bold 9px monospace';g.lineWidth=3;g.strokeStyle='#05080f';
    g.strokeText('✦ TẦNG HẦM ✦',CW/2,22);g.fillStyle='#9ad0e8';g.fillText('✦ TẦNG HẦM ✦',CW/2,22);
    g.font='bold 13px monospace';g.strokeText(BN.txt,CW/2,40);g.fillStyle='#ffe9a0';g.fillText(BN.txt,CW/2,40)}
  g.restore()}

window.BSM={build,draw,tile,paint,wall,ceil,post,post2D};
if(window.yachtDream&&window.yachtDream.rebuild)window.yachtDream.rebuild();  /* dựng lại tầng hầm 1 lần, giờ BSM đã có */
console.log('[basement] đã nạp OK');
})();

/* ===== ghost3d.js (BẢN 2): OAN HỒN DU THUYỀN 3D, KINH DỊ HƠN =====
   Nạp SAU indream.js:  <script src="../js/ghost3d.js"></script>
   Chỉ thay HÌNH VẼ của oan hồn, không đụng logic đuổi / giết.
   Bản 2:
   - Sửa capsule (tay / chân / cổ không còn méo), thống nhất tên JUMPSCARE.
   - Mái tóc rũ che mặt, rẽ ra khi nổi giận.
   - Mặt: mảng xương lộ ở má, chỉ khâu trên trán, hốc mắt đen (đỏ rực khi giận), nhớt đen giữa hai hàm.
   - Đầu giật gập đột ngột, cổ dài, ngón tay run, bóng mờ kéo lê khi đuổi / chém.
   - Jumpscare: đỏ chớp, rung, vệt nhiễu, mặt phóng to. */
(()=>{
if(!window.GMEM||typeof GMEM.bills!=='function'||typeof GMEM.ghost!=='function'||typeof hs!=='function'){
  console.warn('ghost3d.js: hãy nạp SAU G1.js và indream.js');return}

const JUMPSCARE=true;                 /* false: tắt khuôn mặt áp sát khi bị bắt */
const S=3,W=64,H=76,OX=32,OY=68;
const cv3=document.createElement('canvas');cv3.width=W*S;cv3.height=H*S;
const g=cv3.getContext('2d');
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const rn=(a,b)=>(hs(a|0,b|0)%1000)/1000;

/* ---------- Phép chiếu ---------- */
let CA=1,SA=0,AG=false,PR=[];
const proj=p=>{
  const X=p[0]*CA+p[2]*SA,Z=-p[0]*SA+p[2]*CA,k=1/(1-clamp(Z,-40,40)/130);
  return{x:OX+X*k,y:OY-30+(p[1]+30)*k,z:Z,k}};
const rot=n=>[n[0]*CA+n[2]*SA,n[1],-n[0]*SA+n[2]*CA];

/* ---------- Ánh sáng ---------- */
function lit(base,n,ao){
  const[x,y,z]=n;
  const key=Math.max(0,x*-.55+y*-.62+z*.56),
        under=Math.max(0,y*.8+z*.45),
        rim=Math.pow(1-Math.min(1,Math.abs(z)),2.5),
        U=AG?[130,8,6]:[20,52,60],E=AG?[210,30,26]:[90,130,170],a=ao===undefined?1:ao;
  const c=i=>clamp((base[i]*(.2+.92*key)+U[i]*under*.55)*a+E[i]*rim*.45,0,255)|0;
  return'rgb('+c(0)+','+c(1)+','+c(2)+')'}
function poly(pts,fill,stroke,lw){
  g.beginPath();g.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);
  g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||.4;g.stroke()}}
const add=(z,fn)=>PR.push({z,fn});

/* ---------- Khối trụ thuôn (đã sửa) ---------- */
function capsule(a,b,r0,r1,base,bias){
  const A=proj(a),B=proj(b),R0=r0*A.k,R1=r1*B.k;
  add((A.z+B.z)/2+(bias||0),()=>{
    let dx=B.x-A.x,dy=B.y-A.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    let nx=-dy,ny=dx;if(nx*-.6+ny*-.8<0){nx=-nx;ny=-ny}
    const m=Math.max(R0,R1),mx=(A.x+B.x)/2,my=(A.y+B.y)/2;
    const gr=g.createLinearGradient(mx+nx*m,my+ny*m,mx-nx*m,my-ny*m);
    gr.addColorStop(0,lit(base,[nx*.9,ny*.9,.4]));
    gr.addColorStop(.35,lit(base,[nx*.4,ny*.4,.85]));
    gr.addColorStop(.75,lit(base,[-nx*.5,-ny*.5,.6],.7));
    gr.addColorStop(1,lit(base,[-nx,-ny,.05]));
    g.fillStyle=gr;
    g.beginPath();
    g.moveTo(A.x+nx*R0,A.y+ny*R0);g.lineTo(B.x+nx*R1,B.y+ny*R1);
    g.lineTo(B.x-nx*R1,B.y-ny*R1);g.lineTo(A.x-nx*R0,A.y-ny*R0);g.closePath();g.fill();
    g.beginPath();g.arc(A.x,A.y,R0,0,TAU);g.fill();
    g.beginPath();g.arc(B.x,B.y,R1,0,TAU);g.fill()})}
/* nét mảnh (tóc, gân, dây nhớt) */
function strand(a,b,w,col,bias){
  const A=proj(a),B=proj(b);
  add((A.z+B.z)/2+(bias||0),()=>{
    g.lineCap='round';g.strokeStyle=col;g.lineWidth=Math.max(.2,w*B.k);
    g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.stroke()})}

/* ---------- Váy ---------- */
const RINGS=[[-48,4.2,2.6,0],[-45.5,8,4,0],[-41,6.6,4.4,.4],[-36,4.4,3.4,0],[-31,3.4,2.8,-.4],[-26,5.4,4,-.3],
  [-20,6.4,5,0],[-13,8.2,6.4,-.6],[-6,10.4,8,-1.4],[1,12.6,9.6,-2.6]];
const NS=30;
function dress(t,sw){
  const V=RINGS.map((r,j)=>{
    const u=j/(RINGS.length-1),out=[];
    for(let i=0;i<NS;i++){
      const a=i/NS*TAU,fold=1+u*u*(.24*Math.sin(a*9+t*.07+u*3)+.1*Math.sin(a*17-t*.11));
      let y=r[0];if(j===RINGS.length-1)y+=rn(i,3)*8-3+Math.sin(t*.13+i*1.7)*1.4;
      const off=sw*u*u*3;
      out.push({p:[Math.sin(a)*r[1]*fold+off,y,Math.cos(a)*r[2]*fold+r[3]-u*u*(AG?5:1)],n:[Math.sin(a)/r[1],0,Math.cos(a)/r[2]],fold})}
    return out});
  for(let j=0;j<V.length-1;j++)for(let i=0;i<NS;i++){
    const k=(i+1)%NS,Q=[V[j][i],V[j][k],V[j+1][k],V[j+1][i]];
    if(j>=6&&rn(i*7+1,j*13)<.06)continue;
    const P=Q.map(q=>proj(q.p));
    let n=rot(Q[0].n);const l=Math.hypot(n[0],n[2])||1;
    n=[n[0]/l,(Q[3].fold-Q[0].fold)*.6,n[2]/l];
    const dirt=j/(V.length-1),h=rn(i*5,j*9);
    let base=[200-dirt*105,194-dirt*112,180-dirt*116];
    if(h<.11)base=[92,10,14];else if(h<.18)base=[base[0]*.5,base[1]*.46,base[2]*.42];
    if(j<4&&(i<2||i>NS-3))base=[104,6,12];
    if(j>=4&&j<8&&(i===1||i===NS-2))base=[86,6,10];
    if(j>=5&&rn(i*3,j)<.08)base=[14,12,16];                      /* vết ố đen */
    const z=(P[0].z+P[1].z+P[2].z+P[3].z)/4;
    const col=lit(base,n,.7+.3*Math.min(1,Q[0].fold));
    add(z,()=>poly(P,col,col,.5))}
  for(let i=0;i<16;i++){
    const q=V[V.length-1][(i*2+1)%NS].p,len=3+rn(i,17)*8,wv=Math.sin(t*.1+i)*2.4;
    const A=proj(q),B=proj([q[0]+wv,q[1]+len,q[2]-2]),C=proj([q[0]+1.4,q[1],q[2]]);
    add(A.z-.2,()=>poly([A,C,B],i%3?'rgba(96,90,80,.85)':'rgba(70,12,14,.85)'))}
  for(let r=0;r<4;r++)for(const s of[-1,1]){
    const y=-43+r*2.6,w=5.2-r*.6,pts=[[s*.7,y,4.9-r*.25],[s*w*.55,y+.4,4.7-r*.25],[s*w,y+1.8,3-r*.2]].map(proj);
    if(rot([0,0,1])[2]<.05)continue;
    add(pts[1].z+.8,()=>{
      g.lineCap='round';
      const ln=(c,w2,dy)=>{g.strokeStyle=c;g.lineWidth=w2;g.beginPath();g.moveTo(pts[0].x,pts[0].y+dy);g.quadraticCurveTo(pts[1].x,pts[1].y+dy,pts[2].x,pts[2].y+dy);g.stroke()};
      ln('#120a10',1.7,.5);ln(AG?'#b79a8e':'#a9ada2',.8,0)})}
  for(const s of[-1,1])capsule([s*.8,-46.4,4],[s*7,-47.2,2.2],.8,1,[170,165,155],.6)}

/* ---------- Đầu ---------- */
const HR=[5.2,7.2,5.4];
function head(C,tilt,st,t){
  const NU=28,NV=18,ct=Math.cos(tilt),st2=Math.sin(tilt);
  const loc=(x,y,z)=>[C[0]+x*ct-y*st2,C[1]+x*st2+y*ct,C[2]+z];
  const surf=(th,ph)=>{
    const sy=-Math.cos(ph),sr=Math.sin(ph),sx=Math.sin(th)*sr,sz=Math.cos(th)*sr;
    let m=1;
    if(sy>.1)m*=1-(sy-.1)*.38;
    const cheek=Math.exp(-(Math.pow(Math.abs(th)-.75,2)*7+Math.pow(sy-.32,2)*16));
    m*=1-.24*cheek;
    return{p:loc(sx*HR[0]*m,sy*HR[1],sz*HR[2]*m),n:[sx/HR[0]*5,sy/HR[1]*5,sz/HR[2]*5],ao:1-.6*cheek,sy}};
  const zc=proj(C).z;
  const front=CA;
  const gp=st==='laugh'||st==='grab',ag=gp||st==='chase'||st==='slash';
  add(zc,()=>{
    const Q=[];
    for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){
      const th0=-Math.PI+i/NU*TAU,th1=th0+TAU/NU,ph0=j/NV*Math.PI,ph1=(j+1)/NV*Math.PI;
      const v=[surf(th0,ph0),surf(th1,ph0),surf(th1,ph1),surf(th0,ph1)],m=surf((th0+th1)/2,(ph0+ph1)/2);
      let n=rot(m.n);const l=Math.hypot(n[0],n[1],n[2])||1;n=[n[0]/l,n[1]/l,n[2]/l];
      if(n[2]<-.2)continue;
      const P=v.map(q=>proj(q.p)),am=Math.abs((th0+th1)/2),
        hair=am>1.2+.18*Math.sin(j*2.1+i)||m.sy<-.74+.1*rn(i,9);
      const h=rn(i*11,j*7);
      let base=hair?[22,19,30]:h<.1?[112,92,128]:h<.16?[120,134,118]:[178,184,174];
      Q.push({P,z:P[0].z+P[2].z,col:lit(base,n,hair?1:m.ao)})}
    Q.sort((a,b)=>a.z-b.z).forEach(q=>poly(q.P,q.col,q.col,.45));
    if(front<-.1)return;
    const F=(x,y)=>{const q=1-Math.pow(x/HR[0],2)-Math.pow(y/HR[1],2);return proj(loc(x,y,HR[2]*Math.sqrt(Math.max(.08,q))+.1))};
    const loop=(cx0,cy0,rx,ry,jag,seed)=>{const o=[];for(let i=0;i<18;i++){const a=i/18*TAU,m=1+(rn(i,seed)-.5)*jag;o.push(F(cx0+Math.cos(a)*rx*m,cy0+Math.sin(a)*ry*m))}return o};
    g.save();g.globalAlpha=clamp((front+.1)*1.6,0,1);
    g.lineCap='round';
    /* gân đen + vết nứt */
    [[[-1,-6.4],[-1.6,-4.6],[-.6,-3.4]],[[3.4,-4.6],[2.6,-5.6],[3,-6.6]],[[-4.4,-.4],[-3.2,1],[-3.8,2.6]],[[4.4,0],[3,1.4],[3.4,3.4]],[[-1.4,-5],[-2.6,-4.4],[-3.8,-4.6]]].forEach(L=>{
      const p=L.map(a=>F(a[0],a[1]));g.strokeStyle='rgba(42,14,40,.85)';g.lineWidth=.35;
      g.beginPath();g.moveTo(p[0].x,p[0].y);g.lineTo(p[1].x,p[1].y);g.lineTo(p[2].x,p[2].y);g.stroke()});
    /* mảng xương lộ ở má trái + vết nứt */
    poly(loop(-3.7,2.7,1.8,2.1,.4,55),'#cdc4a6','#4a2a2a',.35);
    poly(loop(-3.7,2.9,1.1,1.3,.4,57),'#a89c80');
    [[-4.6,1.4,-3.6,2.6],[-3.2,1.6,-3.4,3.4],[-4.2,3.4,-2.8,3.9]].forEach(([a,b,c,d])=>{
      const p=F(a,b),q=F(c,d);g.strokeStyle='#2a1218';g.lineWidth=.3;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()});
    /* đường chỉ khâu trên trán */
    {const a=F(-3.8,-4.6),b=F(3.6,-5.2);
     g.strokeStyle='#1a0a10';g.lineWidth=.5;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
     for(let i=0;i<8;i++){const u=i/7,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;g.beginPath();g.moveTo(x,y-1);g.lineTo(x+.3,y+1);g.stroke()}}
    /* hốc mắt */
    const EY=[[-2.3,-1.7,1.8,2.3],[2.3,-1.2,1.5,1.7]];
    EY.forEach(([x,y,rx,ry],i)=>{
      poly(loop(x,y,rx*1.4,ry*1.4,.25,i+3),'rgba(50,16,44,.6)');
      poly(loop(x,y,rx,ry,.22,i+9),'#030105');
      const c=F(x+(ag?0:Math.sin(t*.03)*.5),y+.1);
      g.globalCompositeOperation='lighter';
      const r=ag?4:2.4,gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,r);
      gr.addColorStop(0,ag?'rgba(255,50,24,1)':'rgba(190,225,255,.6)');gr.addColorStop(1,'rgba(255,0,0,0)');
      g.fillStyle=gr;g.fillRect(c.x-r,c.y-r,r*2,r*2);
      g.globalCompositeOperation='source-over';
      if(ag){g.fillStyle='#fff0c0';g.beginPath();g.arc(c.x,c.y,i?.3:.42,0,TAU);g.fill()}
      else{g.fillStyle='#d8ecff';g.beginPath();g.arc(c.x,c.y,.22,0,TAU);g.fill()}
      const len=4+i*1.6+Math.sin(t*.05+i)*.7,a=F(x-.2,y+ry*.8),b=F(x+(i?.5:-.4),y+ry+len*.5),d=F(x,y+ry+len);
      g.strokeStyle='#5c0208';g.lineWidth=.9;g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(b.x,b.y,d.x,d.y);g.stroke();
      g.fillStyle='#a80c14';g.beginPath();g.arc(d.x,d.y,.65,0,TAU);g.fill()});
    [-.55,.55].forEach(x=>poly(loop(x,1,.3,.7,.3,21),'#1a0a10'));
    /* miệng rách tới mang tai */
    const mh=(st==='laugh'?10.5:st==='grab'?11.5:st==='chase'?8:st==='slash'?6.5:3)+Math.sin(t*(gp?.9:.1))*(gp?1:.35),
      my=2.6,mw=ag?3.8:3;
    const up=[],dn=[];
    for(let i=0;i<=8;i++){
      const u=i/4-1,x=u*mw;
      up.push(F(x,my+(1-u*u)*.5-Math.abs(u)*1.1));
      dn.push(F(x*.9,my-Math.abs(u)*1.1+(1-u*u)*mh))}
    const M=up.concat(dn.slice().reverse());
    poly(M,'#12010a','#4a0a16',1);
    const th=F(0,my+mh*.68);g.fillStyle='#4e0b14';g.beginPath();g.ellipse(th.x,th.y,1.5,Math.max(.6,mh*.2),0,0,TAU);g.fill();
    for(let i=0;i<8;i++){
      const A=up[i],B=up[i+1],C2=dn[i],D=dn[i+1],gap=dn[4].y-up[4].y;
      const L1=Math.min(gap*.38,1.2+rn(i,31)*2.4),L2=Math.min(gap*.32,.9+rn(i,37)*2);
      poly([A,B,{x:(A.x+B.x)/2,y:(A.y+B.y)/2+L1}],i%3?'#d9cfae':'#b8a878');
      poly([C2,D,{x:(C2.x+D.x)/2,y:(C2.y+D.y)/2-L2}],i%2?'#cfc29a':'#a8946a')}
    /* dây nhớt đen căng giữa hai hàm */
    if(mh>5)for(let i=0;i<5;i++){
      const a=up[2+(i%4)],b=dn[2+((i*3)%4)],sag=Math.sin(t*.12+i)*.8;
      g.strokeStyle='rgba(8,2,6,.9)';g.lineWidth=.45;
      g.beginPath();g.moveTo(a.x,a.y+.5);g.quadraticCurveTo((a.x+b.x)/2+sag,(a.y+b.y)/2+1.6,b.x,b.y-.4);g.stroke()}
    for(const s of[-1,1])for(let i=0;i<3;i++){
      const a=F(s*(mw+i*.45),my-1.2-i*.45),b=F(s*(mw+.5+i*.45),my-.1-i*.45);
      g.strokeStyle='#14060a';g.lineWidth=.35;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}
    for(let i=0;i<4;i++){
      const s=F((i-1.5)*1.2,my+mh-.6),len=2+((t*.12+i*3)%6);
      g.strokeStyle=i%2?'#7a050c':'#0a0206';g.lineWidth=i===1?1:.6;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x,s.y+len);g.stroke()}
    g.restore()})}

/* ---------- Tóc dài ướt (phía sau / hai bên) ---------- */
function hair(C,t,sw){
  for(let i=0;i<70;i++){
    const side=rn(i,41),th=(i%2?1:-1)*(.82+Math.pow(side,.8)*2.32),
      r0=rn(i,43),len=22+r0*30*(Math.abs(th)>1.8?1:.65);
    const rx=Math.sin(th),rz=Math.cos(th);
    let prev=[C[0]+rx*3,C[1]-6.4+rn(i,47)*1.5,C[2]+rz*3];
    const N=7;
    for(let j=1;j<=N;j++){
      const u=j/N,spread=Math.min(1,u*3),
        wav=Math.sin(t*.07+i*1.3+u*5)*u*1.6+(AG?Math.sin(t*.23+i)*u*u*3:0),
        p=[C[0]+rx*(3+spread*2.9+u*u*2.4*rn(i,53))+wav+sw*u*2,
           C[1]-6.4+u*len,
           C[2]+rz*(3+spread*2.7)-(AG?u*u*9:u*1.2)];
      const A=proj(prev),B=proj(p),w=(1.7-u*1.25)*B.k,shine=j===2&&i%3===0;
      add((A.z+B.z)/2+.15,()=>{
        g.lineCap='round';g.strokeStyle=shine?'#4a4668':i%4?'#07060b':'#15121f';g.lineWidth=w;
        g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.stroke()});
      prev=p}}}
/* ---------- Mái tóc rũ che mặt: rẽ ra khi nổi giận ---------- */
function bangs(C,tilt,t,reveal){
  const ct=Math.cos(tilt),st2=Math.sin(tilt);
  for(let i=0;i<22;i++){
    const x0=-4.8+i*.44,side=x0<0?-1:1,
      part=reveal*side*(1.8+Math.abs(x0)*1.1),
      len=12+rn(i,81)*11;
    let prev=null;
    for(let j=0;j<=5;j++){
      const u=j/5,
        lx=x0+part*u+Math.sin(t*.06+i+u*4)*.7*u,
        ly=-6.4+u*len,
        lz=5.2+Math.cos(x0*.3)*0.4+u*1.1-reveal*u*2.4;
      const p=[C[0]+lx*ct-ly*st2*0+ (0),C[1]+ly,C[2]+lz];
      p[0]=C[0]+lx*ct;
      if(prev){
        const w=1.35-u*.8;
        strand(prev,p,w,rn(i,83)<.12?'#2a2640':'#08060c',3)}
      prev=p}}}

/* ---------- Tay xương dài ---------- */
const SKIN=[166,170,158];
function arm(s,el,wr,curl,t){
  const sh=[s*7,-45.6,0];
  capsule(sh,el,1.6,.95,SKIN);capsule(el,wr,1,.65,SKIN,.1);
  capsule(el,[el[0]+s*.3,el[1]+.2,el[2]-.3],1.4,1.15,[148,138,140],.2);
  capsule([s*6.4,-46.2,0],[sh[0]*.35+el[0]*.65,sh[1]*.35+el[1]*.65,(sh[2]+el[2])*.5],2.2,1.8,[128,122,112],-.4);
  let d=[wr[0]-el[0],wr[1]-el[1],wr[2]-el[2]];const l=Math.hypot(d[0],d[1],d[2])||1;d=d.map(v=>v/l);
  const palm=[wr[0]+d[0]*2,wr[1]+d[1]*2,wr[2]+d[2]*2];
  capsule(wr,palm,.75,1.3,SKIN,.2);
  for(let k=-2;k<=2;k++){
    const tw=Math.sin(t*.35+k*2.3+s)*.7,len=(k===-2?3.4:5.2-Math.abs(k)*.4);
    const kn=[palm[0]+d[0]*len+k*1.15,palm[1]+d[1]*len+Math.abs(k)*.25,palm[2]+d[2]*len+tw];
    const tip=[kn[0]+d[0]*len*.8+k*.4,kn[1]+d[1]*len*.55+curl,kn[2]+d[2]*len*.8+curl*.6+tw*.5];
    capsule(palm,kn,.55,.42,SKIN,.3);capsule(kn,tip,.42,.28,[128,110,110],.35);
    capsule(tip,[tip[0]+d[0]*2.6,tip[1]+d[1]*1.4+curl,tip[2]+d[2]*2.6],.32,.04,[22,10,18],.4)}}

/* ---------- Lưỡi liềm ---------- */
function scythe(grip,dir,len,bl){
  const l=Math.hypot(dir[0],dir[1],dir[2])||1,d=dir.map(v=>v/l);
  const at=u=>[grip[0]+d[0]*u,grip[1]+d[1]*u,grip[2]+d[2]*u];
  const pieces=5;
  for(let i=0;i<pieces;i++){
    const a=-18+i*(len+18)/pieces,b=-18+(i+1)*(len+18)/pieces;
    capsule(at(a),at(b),.85,.85,i===2?[44,30,22]:[92,68,46])}
  const tip=at(len);
  let px=-d[1],py=d[0];if(px<0){px=-px;py=-py}
  const outer=[],inner=[];
  for(let i=0;i<=12;i++){
    const u=i/12,x=tip[0]+px*u*bl-d[0]*u*u*bl*.7,y=tip[1]+py*u*bl-d[1]*u*u*bl*.7,z=tip[2]+u*3,
      w=(1-u)*4.6+.15,nick=i%3===2?.7:0;
    outer.push(proj([x+d[0]*1.2,y+d[1]*1.2,z]));
    inner.push(proj([x-d[0]*(w-nick),y-d[1]*(w-nick),z]))}
  add(outer[6].z+.5,()=>{
    const gr=g.createLinearGradient(outer[6].x,outer[6].y,inner[6].x,inner[6].y);
    gr.addColorStop(0,'#232a34');gr.addColorStop(.55,'#7d8896');gr.addColorStop(1,'#eef4fa');
    poly(outer.concat(inner.slice().reverse()),gr,'#0a0c10',.5);
    for(let i=4;i<=11;i++){
      const A=inner[i],B=outer[i];
      if(rn(i,61)<.65){g.fillStyle='rgba(110,4,10,.9)';g.beginPath();g.arc(A.x*.7+B.x*.3,A.y*.7+B.y*.3,.7+rn(i,67),0,TAU);g.fill()}
      if(i%3===0){g.strokeStyle='#7a050c';g.lineWidth=.6;g.beginPath();g.moveTo(A.x,A.y);g.lineTo(A.x,A.y+2+rn(i,71)*4);g.stroke()}}})}

/* ---------- Dựng cả con ---------- */
function paint(st,p,view,t){
  CA=Math.cos(view);SA=Math.sin(view);AG=st!=='idle';PR=[];
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv3.width,cv3.height);g.setTransform(S,0,0,S,0,0);
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const sw=Math.sin(t*.05);
  g.save();g.translate(OX,OY-36);g.scale(.62,1);
  const au=g.createRadialGradient(0,0,6,0,0,38);
  au.addColorStop(0,AG?'rgba(130,0,6,.55)':'rgba(60,90,130,.3)');au.addColorStop(.6,AG?'rgba(44,0,4,.38)':'rgba(10,14,30,.28)');au.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=au;g.fillRect(-40,-40,80,80);g.restore();

  /* đầu giật gập đột ngột */
  const cyc=t%190,snap=cyc<7?1:0,sdir=rn(Math.floor(t/190),2)>.5?1:-1;
  const jerk=hs(t>>2,7)%23===0?(rn(t,3)-.5)*5:0;
  let C=[0,-56,1.5],tilt=0,reveal=.12;
  if(st==='idle'){tilt=.5+sw*.07;C=[2.5+sw*.6,-55,2];reveal=.1}
  else if(st==='laugh'){tilt=-.3+Math.sin(t*.7)*.12;C=[Math.sin(t*.9),-57,1];reveal=.85}
  else if(st==='chase'){tilt=Math.sin(t*.35)*.22;C=[Math.sin(t*.4),-55,5.5];reveal=1}
  else if(st==='grab'){tilt=-.12;C=[0,-55,6];reveal=1}
  else{tilt=-.2;reveal=1}
  tilt+=jerk*.1+snap*.75*sdir;C[0]+=jerk*.5+snap*sdir*1.2;

  dress(t,sw);
  /* cổ dài, gầy, có gân */
  const nk=[C[0]*.6,C[1]+5.6,C[2]*.7];
  capsule([0,-47,0],nk,1.9,1.45,SKIN,.2);
  strand([-.8,-47,1.4],[nk[0]-.7,nk[1],nk[2]+1.2],.5,'#4a3a5a',.5);
  strand([.8,-47,1.4],[nk[0]+.7,nk[1],nk[2]+1.2],.5,'#4a3a5a',.5);
  head(C,tilt,st,t);
  hair(C,t,sw);
  bangs(C,tilt,t,reveal);

  const bob=Math.sin(t*.09)*1.3;
  if(st==='grab'){
    arm(-1,[-17,-46,7],[-20,-56+bob,15],1.6,t);arm(1,[17,-46,7],[20,-56-bob,15],1.6,t)}
  else if(st==='chase'){
    arm(-1,[-13,-41,9],[-13,-47+bob,21],1.4,t);arm(1,[14,-38,5],[16,-38,13],.8,t);
    scythe([17,-38,14],[.25,-1,-.1],23,14)}
  else if(st==='slash'){
    const a=-2.5+3.3*p;
    arm(-1,[-14,-40,5],[-17,-50,12],1.4,t);arm(1,[13,-40,7],[10,-34,15],.8,t);
    scythe([9,-34,16],[Math.cos(a),Math.sin(a),.2],24,13)}
  else if(st==='laugh'){
    arm(-1,[-15,-45,4],[-18,-56+Math.sin(t*.8)*2,9],1.5,t);arm(1,[12,-34,2],[15,-24,6],.8,t);
    scythe([16,-23,7],[.12,-1,0],38,13)}
  else{
    arm(-1,[-10,-31,1],[-11,-14+bob,4],1,t);arm(1,[12,-34,1],[15,-24,6],.8,t);
    scythe([16,-23,7],[.1,-1,0],38,13)}

  PR.sort((a,b)=>a.z-b.z).forEach(q=>q.fn());

  /* sương lạnh quanh gấu váy */
  for(let i=0;i<7;i++){
    const x=OX+Math.sin(t*.02+i*1.9)*15,y=OY+1+Math.cos(t*.03+i)*2.5;
    const f=g.createRadialGradient(x,y,0,x,y,9);
    f.addColorStop(0,AG?'rgba(120,20,24,.32)':'rgba(150,175,200,.24)');f.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=f;g.fillRect(x-9,y-9,18,18)}
  g.setTransform(1,0,0,1,0,0);

  /* bóng mờ kéo lê khi đuổi / chém */
  if(st==='chase'||st==='slash'){
    g.save();g.globalCompositeOperation='destination-over';
    g.globalAlpha=.3;g.drawImage(cv3,-6*S,0);
    g.globalAlpha=.2;g.drawImage(cv3,-6*S,0);
    g.restore()}

  /* nhiễu hình */
  if(hs(t>>1,9)%17===0){
    const yy=(8+rn(t,4)*50)*S,dx=(rn(t,5)-.5)*9*S;
    g.drawImage(cv3,0,yy,cv3.width,3*S,dx,yy,cv3.width,3*S)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}

/* ---------- Gắn vào góc nhìn thứ nhất ---------- */
let head0=0,lx=0,ly=0,last=-9,lastSt='',view=0,warned=false;
function stateOf(G){
  if(G.st==='laugh')return['laugh',0];
  if(G.st==='chase')return['chase',0];
  if(G.st==='kill')return G.kt==='slash'?['slash',clamp((G.t-.15)/.6,0,1)]:['grab',0];
  return['idle',0]}
const b0=GMEM.bills;
GMEM.bills=function(P,B){
  b0(P,B);
  try{
    const G=GMEM.ghost();if(!G)return;
    const e=B.find(b=>b&&b.nf&&b.img&&b.img.width===64&&b.img.height===76);
    if(!e)return;
    const[st,p]=stateOf(G);
    if(frame-last>=2||frame<last||st!==lastSt){
      const tgt=G.st==='kill'?G.v:(G.st==='chase'||G.st==='laugh')?G.tgt:null,
        dx=G.x-lx,dy=G.y-ly,toView=Math.atan2(P.y-G.y,P.x-G.x);
      if(tgt)head0=Math.atan2(tgt.y-G.y,tgt.x-G.x);
      else if(Math.hypot(dx,dy)>.15&&Math.hypot(dx,dy)<20)head0+=wrapA(Math.atan2(dy,dx)-head0)*.25;
      lx=G.x;ly=G.y;
      view=wrapA(toView-head0);
      paint(st,p,view,frame);last=frame;lastSt=st}
    e.img=cv3;
  }catch(err){if(!warned){warned=true;console.error('[ghost3d]',err)}}};

/* ---------- Khuôn mặt áp sát khi bị bắt ---------- */
if(JUMPSCARE){
  const _draw=draw;
  draw=function(){
    _draw();
    if(state!=='island')return;
    const G=GMEM.ghost();
    if(!G||G.st!=='kill'||!G.vp||!G.v||G.v.pl!==sel||G.hit||last<0)return;
    const u=clamp(G.t/(G.kt==='slash'?.75:1.3),0,1),
      w=24*S,h=28*S,sx=(OX-12)*S,sy=(OY-68)*S,
      dh=CH*(.6+.85*u*u),dw=dh*w/h,
      jx=(Math.random()-.5)*(10+22*u),jy=(Math.random()-.5)*(8+16*u);
    cx.save();cx.setTransform(1,0,0,1,0,0);
    cx.fillStyle='rgba(0,0,0,'+(.4+.45*u).toFixed(3)+')';cx.fillRect(0,0,CW,CH);
    cx.imageSmoothingEnabled=false;
    cx.drawImage(cv3,sx,sy,w,h,(CW-dw)/2+jx,(CH-dh)/2+jy+dh*.04,dw,dh);
    /* đỏ chớp + viền máu */
    if(hs(frame>>1,13)%100<18+50*u){cx.fillStyle='rgba(200,0,10,'+(.1+.3*u).toFixed(3)+')';cx.fillRect(0,0,CW,CH)}
    const vg=cx.createRadialGradient(CW/2,CH/2,CH*.25,CW/2,CH/2,CW*.65);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(120,0,6,'+(.35+.5*u).toFixed(3)+')');
    cx.fillStyle=vg;cx.fillRect(0,0,CW,CH);
    /* vệt nhiễu ngang */
    for(let i=0;i<4+Math.floor(u*8);i++){
      const yy=hs(frame+i*7,3)%CH,hh=2+hs(frame,i)%5,dx2=(hs(frame+i,5)%40)-20;
      cx.drawImage(cv,0,yy,CW,hh,dx2,yy,CW,hh)}
    cx.restore()}}

window.GHOST3D={canvas:cv3,paint};
console.log('[ghost3d] đã nạp OK (bản 2)');
})();