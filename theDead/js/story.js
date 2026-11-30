/* ===== coldroom.js: TỦ ĐÔNG LỚN Ở KHO LẠNH + TỜ GIẤY + XÀ BENG + TỜ BÁO CŨ (TẦNG HẦM DANOVA) =====
   Nạp SAU dream.js và TRƯỚC G1.js:
     <script src="../js/dream.js"></script>
     <script src="../js/coldroom.js"></script>
     <script src="../js/G1.js"></script>
   (phải nạp trước G1.js để phím E của file này được xử lý trước phím E của G1)
   Không cần sửa file cũ. Hoạt động ở cả giấc mơ (nhìn từ trên) lẫn thế giới kí ức (góc nhìn thứ nhất).

   - Tủ đông lớn (walk-in) trong kho lạnh, cửa quay ra phía đông (về phía lối vào kho lạnh).
     Bên trong có kệ thực phẩm, hoa quả. Cửa đang bị đóng băng.
   - Cạnh cửa có tờ giấy + mũi tên đỏ chỉ vào. Lại gần bấm E để đọc.
   - Xà beng nằm ở góc đông-bắc kho tài liệu, tờ báo cũ nằm ngay cạnh. Bấm E để nhặt.
   - Có xà beng trong túi: bấm E ở cửa tủ đông chọn "Dùng xà beng cạy cửa". Cửa mở, xà beng gãy (mất).
   - Tờ báo: nhặt vào túi, hiện to giữa màn hình, chữ mờ nhòe trừ tiêu đề ở giữa. Trong túi đồ có nút "Đọc". */
(()=>{
const need=['putIn','allPl','step','gen','mkPeople','cap','hs','rnd','ri'];
const miss=need.filter(n=>{try{return new Function('return typeof '+n)()==='undefined'}catch(_){return true}});
if(miss.length||!window.yachtDream||!window.ITEMS||typeof window.giveItem!=='function'||typeof window.takeItem!=='function'){
  console.warn('coldroom.js: hãy nạp SAU dream.js, TRƯỚC G1.js'+(miss.length?' (thiếu '+miss.join(', ')+')':''));return}

const YT=window.yachtDream,ITEMS=window.ITEMS;
const F0=27,FM=32,BI=4,DX0=14,DY0=12,WALL=62;
const AX=l=>DX0+l,AY=l=>DY0+l;
const inB=f=>f===F0+BI||f===FM+BI;

/* ---------- Cấu hình (tọa độ cục bộ trên tầng hầm; chỉnh ở đây) ---------- */
const CAB={x0:38,x1:44,y0:22,y1:27};          /* khối tủ đông: 7 x 6 ô, bên trong 5 x 4 */
const DOOR=[[44,24],[44,25]];                  /* cánh cửa (2 ô) ở tường phía đông */
const NOTE=[44,23];                            /* ô tường có dán tờ giấy */
const CROW=[56,1];                             /* xà beng: góc đông-bắc kho tài liệu */
const NEWS=[55,1];                             /* tờ báo cũ: ngay cạnh xà beng */
const PRY_T=2.2;                               /* thời gian cạy cửa (giây) */
const NEWS_IMG='';                             /* nếu có ảnh tờ báo thật, ví dụ '../img/tinmoi.jpg' thì điền vào đây */
const NOTE_TXT='Cửa tủ đông bị đóng băng rồi. Xà beng mới thì ở văn phòng thuyền trưởng, nhưng ông ta bảo với tôi là chưa phải lúc bổ sung thực phẩm nên chưa thể lấy. Tuy nhiên, ở dưới tầng hầm có chiếc xà beng cũ bị ****** bỏ lại ở đâu đó thì phải...';
const NEWS_HEAD='Du khách nữ mất tích trên du thuyền Danova cách đây 13 năm vẫn chưa được tìm thấy';
const NEWS_SUB='Các du khách trên thuyền cho hay, trước khi mất tích có thấy cô đi cùng một nhóm ***** lên thuyền và xích mích.';

const INV='deadisland:inv1',KEY='deadisland:coldroom';
const R=(c,a,b,w,h)=>{cx.fillStyle=c;cx.fillRect(Math.round(a),Math.round(b),w,h)};
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const warned={};const oops=(n,e)=>{if(!warned[n]){warned[n]=1;console.error('[coldroom] lỗi trong '+n+':',e)}};
const bagOf=n=>{try{const I=JSON.parse(localStorage.getItem(INV))||{};return Array.isArray(I[n])?I[n]:[]}catch(_){return[]}};
const hasCrow=n=>bagOf(n).includes('crowbar');
const curP=()=>state==='island'?(ins.find(p=>p.pl===sel&&inB(p.fl))||null):null;
const ipos=a=>[(AX(a[0])+.5)*T,(AY(a[1])+.5)*T];

/* ---------- Vật phẩm ---------- */
ITEMS.crowbar={icon:'🔧',name:'Xà beng',d:'Thanh sắt đen cong, đầu dẹt. Có lẽ dùng cạy được cửa tủ đông ở kho lạnh. Chỉ dùng được một lần (sẽ gãy).'};
ITEMS.tinmoi={icon:'📰',name:'Tờ báo cũ',d:'Tờ báo Tin Mới đã ố vàng, chữ nhòe gần hết. Chọn ô này rồi bấm "Đọc".'};

/* ---------- Trạng thái ---------- */
let S={seed:0,open:0,crow:0,news:{}},PR=null,RD=null;
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.seed===seed){S=o;if(!S.news)S.news={};return}}catch(_){}S={seed,open:0,crow:0,news:{}}}
function save(){S.seed=seed;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}}
load();

/* ---------- Tiện ích màu cho góc nhìn thứ nhất ---------- */
const HC=new Map();
function rgb(h){let v=HC.get(h);if(!v){v=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];HC.set(h,v)}return v}
function shade(c,s){const v=rgb(c);return 'rgb('+(v[0]*s|0)+','+(v[1]*s|0)+','+(v[2]*s|0)+')'}
const FC=['#c0392b','#e8a030','#58c25e','#4a90e0','#e8c0c0','#9ad0e8','#f2d36b','#b06ad0','#e07a3a','#7bd88f'];
let _pf=-1,_pp=null;
function P4(){if(_pf!==frame){_pf=frame;_pp=ins.find(p=>p.pl===sel&&p.fl===FM+BI)||null}return _pp}
function isIn(P){if(!P)return false;const lx=P.x/T-DX0,ly=P.y/T-DY0;return lx>=CAB.x0&&lx<CAB.x1+1&&ly>=CAB.y0&&ly<CAB.y1+1}

/* ================= DỰNG TỦ ĐÔNG TRÊN TẦNG HẦM ================= */
function ensure(){
  if(!window.BSM)return false;
  const Y=YT.floors(),f=Y&&Y[BI];
  if(!f||!f.zone)return false;
  hookBSM();
  if(f.cold)return true;
  /* dọn các đồ cũ nằm trong khu vực đặt tủ (và phía trước cửa) */
  const rx0=CAB.x0,rx1=CAB.x1+2,ry0=CAB.y0,ry1=CAB.y1+1;
  f.O=f.O.filter(o=>{
    const lx=o.x-DX0,ly=o.y-DY0;
    if(lx<=rx1&&lx+o.w-1>=rx0&&ly<=ry1&&ly+o.h-1>=ry0){
      for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){f.im[o.y+j][o.x+i]=0;f.rid[o.y+j][o.x+i]=1}
      return false}
    return true});
  const CT=new Map();
  const set=(lx,ly,k,wall)=>{const x=AX(lx),y=AY(ly);f.kd[y][x]=k;if(wall){f.im[y][x]=WALL;f.rid[y][x]=0}else{f.im[y][x]=0;f.rid[y][x]=1}};
  for(let ly=CAB.y0;ly<=CAB.y1;ly++)for(let lx=CAB.x0;lx<=CAB.x1;lx++){
    const edge=lx===CAB.x0||lx===CAB.x1||ly===CAB.y0||ly===CAB.y1,key=AY(ly)*IW+AX(lx);
    if(edge){set(lx,ly,12,true);CT.set(key,'w')}else{set(lx,ly,4,false);CT.set(key,'i')}}
  DOOR.forEach(([lx,ly])=>CT.set(AY(ly)*IW+AX(lx),'d'));
  CT.set(AY(NOTE[1])*IW+AX(NOTE[0]),'n');
  f.cold={CT};
  f.DEC.push(()=>{try{draw2D(f)}catch(e){oops('draw2D',e)}});
  if(S.open)openDoor(f);
  return true}
function openDoor(f){
  DOOR.forEach(([lx,ly])=>{const x=AX(lx),y=AY(ly);f.kd[y][x]=4;f.im[y][x]=0;f.rid[y][x]=1;f.cold.CT.set(y*IW+x,'i')})}
function hookBSM(){
  if(BSM.__cold)return;BSM.__cold=1;
  const t0=BSM.tile,w0=BSM.wall;
  BSM.tile=function(f,x,y,k,h,px,py,Q,K){
    if(f&&f.cold){const t=f.cold.CT.get(y*IW+x);if(t&&t!=='i'){tile2D(f,x,y,t,h,px,py,Q,K);return true}}
    return t0(f,x,y,k,h,px,py,Q,K)};
  BSM.wall=function(g,h,x,fy,lh,s,Yf,cs){
    if(Yf&&Yf.cold){const t=Yf.cold.CT.get(h.my*IW+h.mx);if(t&&t!=='i'){wall3D(g,h,x,fy,lh,s,t,cs);return}}
    return w0(g,h,x,fy,lh,s,Yf,cs)}}

/* ================= VẼ NHÌN TỪ TRÊN XUỐNG (giấc mơ) ================= */
function strip(Q,o,x,y){
  const c=i=>FC[hs(x*7+i*3+o.charCodeAt(0),y*5+i)%FC.length];
  if(o==='S'){Q('#6f7e8a',0,5,T,3);for(let i=0;i<4;i++){Q(c(i),i*2,5,2,3);Q('rgba(255,255,255,.45)',i*2,5,2,1)}}
  else if(o==='N'){Q('#6f7e8a',0,0,T,3);for(let i=0;i<4;i++){Q(c(i),i*2,0,2,3);Q('rgba(255,255,255,.45)',i*2,0,2,1)}}
  else if(o==='E'){Q('#6f7e8a',5,0,3,T);for(let i=0;i<4;i++){Q(c(i),5,i*2,3,2);Q('rgba(255,255,255,.45)',5,i*2,1,2)}}
  else{Q('#6f7e8a',0,0,3,T);for(let i=0;i<4;i++){Q(c(i),0,i*2,3,2);Q('rgba(255,255,255,.45)',0,i*2,1,2)}}}
function tile2D(f,x,y,t,h,px,py,Q,K){
  const CT=f.cold.CT;
  if(t==='d'){
    Q('#8e9ca7',0,0,T,T);Q('#cfdbe2',0,0,T-1,T);Q('#eef6fa',0,0,T,1);
    const ih=2+(hs(x,y)%3);Q('#a9e2f4',0,0,T,ih+1);Q('#e8faff',0,0,T,1);
    for(let i=0;i<T;i+=2)Q('#bfeaf8',i,0,1,3+((hs(i+y*9,x)%3)));
    if(y===AY(DOOR[0][1])){Q('#2f4a78',5,5,2,3);Q('#9bb4d4',5,5,1,1)}
    if(PR){const p=Math.min(1,PR.t/PRY_T);Q('#17222c',1+(y&3),0,1,Math.round(T*p));Q('#17222c',5,T-Math.round(T*p),1,Math.round(T*p))}
    return}
  Q('#9aa6ae',0,0,T,T);Q('#e9eff2',0,0,T,T-1);Q('#ffffff',0,0,T,1);Q('#c2ccd3',0,T-1,T,1);
  if(((x+y)&1)===0)Q('rgba(150,170,185,.18)',0,0,T,T);
  if(CT.get((y+1)*IW+x)==='i')strip(Q,'S',x,y);
  if(CT.get((y-1)*IW+x)==='i')strip(Q,'N',x,y);
  if(CT.get(y*IW+x+1)==='i')strip(Q,'E',x,y);
  if(CT.get(y*IW+x-1)==='i')strip(Q,'W',x,y)}
let CRI=null,NWI=null;
function crowImg(){
  if(CRI)return CRI;
  const c=mkc(28,14),g=c.getContext('2d');
  const ln=(x0,y0,x1,y1,w,col)=>{g.fillStyle=col;const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));
    for(let i=0;i<=n;i++){g.fillRect(Math.round(x0+(x1-x0)*i/n-w/2),Math.round(y0+(y1-y0)*i/n-w/2),w,w)}};
  ln(7,11,25,2,2,'#1b1e23');ln(7,10,25,1,1,'#4a4f58');
  ln(7,11,4,10,2,'#1b1e23');ln(4,10,2,7,2,'#1b1e23');ln(2,7,1,5,2,'#1b1e23');
  g.fillStyle='#1b1e23';g.fillRect(0,4,1,2);g.fillRect(2,4,1,2);
  g.fillStyle='#e8a020';g.fillRect(14,5,3,3);g.fillStyle='#ffd070';g.fillRect(14,5,3,1);
  ln(24,2,27,1,2,'#8a909a');
  return CRI=c}
function newsSpr(){
  if(NWI)return NWI;
  const c=mkc(16,12),g=c.getContext('2d');
  g.fillStyle='#8a7c58';g.fillRect(0,0,16,12);g.fillStyle='#d9ceaa';g.fillRect(1,1,14,10);
  g.fillStyle='#3a3328';g.fillRect(2,2,12,3);g.fillStyle='#a89c78';
  for(let y=6;y<=10;y+=2){g.fillRect(2,y,5,1);g.fillRect(9,y,5,1)}
  g.fillStyle='#6a604a';g.fillRect(7,6,1,5);
  return NWI=c}
/* ---------- Ánh sáng trắng quanh đồ có thể nhặt ---------- */
function glow2D(x,y,r){
  const a=.35+.15*Math.sin(frame*.1);
  cx.save();cx.globalCompositeOperation='lighter';
  const g=cx.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,'+a.toFixed(3)+')');
  g.addColorStop(1,'rgba(255,255,255,0)');
  cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2);cx.restore()}
let GLWI=null;
function glowImg(){
  if(GLWI)return GLWI;
  const c=mkc(32,32),g=c.getContext('2d'),r=g.createRadialGradient(16,16,1,16,16,16);
  r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(.45,'rgba(255,255,255,.3)');r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=r;g.fillRect(0,0,32,32);return GLWI=c}
function draw2D(f){
  const vw=CW/IS,vh=CH/IS;
  const X0=AX(CAB.x0)*T,Y0=AY(CAB.y0)*T;
  if(X0+90>camX&&X0<camX+vw+30&&Y0+60>camY&&Y0<camY+vh+30){
    const nx=AX(NOTE[0]+1)*T,ny=AY(NOTE[1])*T,pu=.6+.4*Math.sin(frame*.15);
    R('#f4efd8',nx-1,ny+1,3,6);R('#cfc58a',nx-1,ny+1,3,1);R('#5a5a6a',nx,ny+3,1,1);R('#5a5a6a',nx,ny+5,1,1);
    cx.globalAlpha=.5+.5*pu;
    R('#e03030',nx+4,ny+1,1,6);R('#e03030',nx+5,ny+2,1,4);R('#e03030',nx+6,ny+3,1,2);   /* mũi tên chỉ vào tờ giấy */
    R('#e03030',nx+7,ny+3,5,2);cx.globalAlpha=1;
    const dx=AX(CAB.x1+1)*T,dy=AY(DOOR[0][1])*T;
    if(S.open){R('#a9b3bb',dx,dy,16,2);R('#f2f6f8',dx,dy,16,1);R('#2f4a78',dx+12,dy+1,2,1)}
    if(PR){for(let i=0;i<10;i++){const k=hs(i,frame>>1);R(i%2?'#e8faff':'#a9e2f4',dx+(k%12)-2,dy-4+((k>>4)%22),1+(k&1),1+(k&1))}}}
  cx.save();cx.imageSmoothingEnabled=false;
  if(!S.crow){const[x,y]=ipos(CROW);if(x>camX-20&&x<camX+vw+20&&y>camY-20&&y<camY+vh+20){
    glow2D(x,y,16);
    R('rgba(0,0,0,.3)',x-8,y+3,16,2);cx.drawImage(crowImg(),Math.round(x-14),Math.round(y-8));
    if((frame>>4)%3===0)R('#ffffff',x+6,y-6,1,1)}}
  {const[x,y]=ipos(NEWS);if(x>camX-20&&x<camX+vw+20&&y>camY-20&&y<camY+vh+20){
    glow2D(x,y,14);
    R('rgba(0,0,0,.3)',x-6,y+3,13,2);cx.drawImage(newsSpr(),Math.round(x-8),Math.round(y-6))}}
  cx.restore()}

/* ================= VẼ GÓC NHÌN THỨ NHẤT ================= */
function inner(F,fr,mx,my){
  F('#b9ccd6',0,1);F('#93a6b2',0,.05);F('#cfe3ec',.95,1);
  if(fr<.03||fr>.97){F('#7d8f9b',0,1);return}
  for(let L=0;L<4;L++){
    const y0=.07+L*.235;F('#8a9ca8',y0,y0+.025);
    const u=fr*6,k=Math.floor(u),fu=u-k,q=hs(mx*13+k,my*7+L*5)%10;
    if(q<8&&fu>.1&&fu<.9){
      const c=FC[q%FC.length],top=y0+.025+.12+.04*(q%3);
      F(c,y0+.025,top);F('#ffffff',top-.02,top,.5);
      if(q%2)F('#ffffff',y0+.06,y0+.075,.7);
      if(q%3===0&&fu>.3&&fu<.7)F(FC[(q+3)%FC.length],top,top+.05)}}
  if(hs(Math.floor(fr*30)+mx,my)%9===0)F('#ffffff',.2+(hs(my,Math.floor(fr*30))%60)/100,.22+(hs(my,Math.floor(fr*30))%60)/100,.7)}
const iceH=u=>.08+.3*(.5+.5*Math.sin(u*14))*.6+.18*((hs(Math.floor(u*40),7)%100)/100);
function wall3D(g,h,x,fy,lh,s,t,cs){
  h.occ=true;h.full=true;h.top=fy-lh;
  const F=(c,y0,y1,al)=>{if(y1<=y0)return;g.fillStyle=shade(c,s);if(al!==undefined)g.globalAlpha=al;
    g.fillRect(x,fy-lh*y1,cs,Math.max(1,lh*(y1-y0)));if(al!==undefined)g.globalAlpha=1};
  const P=P4(),fr=h.fr;
  if(isIn(P)){inner(F,fr,h.mx,h.my);return}
  if(t==='d'){
    const idx=h.my===AY(DOOR[0][1])?0:1,u=(idx+fr)/2;
    F('#cfd9df',0,1);F('#e6edf1',.02,.98);
    if(u<.04||u>.96)F('#8f9ca7',0,1);
    F('#9aa7b1',0,.05);F('#9aa7b1',.95,1);
    if(Math.abs(u-.5)<.01)F('#a9b6bf',.05,.95);
    if(u>.84&&u<.9){F('#2f4a78',.42,.6);F('#9bb4d4',.5,.52)}
    const ih=iceH(u);
    F('#bfe9f8',0,ih,.85);F('#ffffff',Math.max(0,ih-.03),ih,.8);
    F('#cfeefa',1-.14*((hs(Math.floor(u*30),3)%100)/100),1,.85);
    if(hs(Math.floor(u*50),9)%7===0)F('#ffffff',.5+(hs(Math.floor(u*50),2)%40)/100,.52+(hs(Math.floor(u*50),2)%40)/100,.8);
    if(PR){const p=Math.min(1,PR.t/PRY_T);
      [[.25,.18],[.5,.45],[.72,.28]].forEach(([cu,cy])=>{if(Math.abs(u-cu)<.012+.012*p)F('#17222c',cy,cy+.38*p)});
      if(((frame>>1)&1)&&Math.abs(u-.5)<.3)F('#ffffff',.1+.7*p,.12+.7*p,.7)}
    return}
  F('#dfe6ea',0,1);F('#eef3f6',.55,.93);F('#8c97a1',0,.06);F('#c3ccd3',.93,1);
  if(fr<.035||fr>.965)F('#a7b2bb',.06,.93);
  if(Math.abs(fr-.5)<.008)F('#b3bec6',.06,.93);
  if(fr<.12||fr>.88)F('#aab4bc',.9,1);
  F('#ffffff',.06,.12+.08*((hs(Math.floor(fr*20)+h.mx*31,h.my*17)%100)/100),.45);
  if(t==='n'&&h.side===0&&P&&P.x/T>h.mx){
    if(fr>.28&&fr<.72){
      F('#f3edd2',.46,.72);
      if(fr<.34||fr>.66)F('#cfc58a',.69,.72);
      for(let k=0;k<4;k++){const yy=.52+k*.045,w=.26+((hs(k,h.mx)%10)/10)*.14;
        if(fr>.32&&fr<.32+w)F('#5a5a6a',yy,yy+.012)}}
    const d=Math.abs(fr-.5),blink=.6+.4*Math.sin(frame*.15);
    if(d<.1)F('#e03030',.73+d*1.7,.9,blink);
    if(d<.035)F('#e03030',.9,.98,blink)}}

let GB=false;
function hookBills(){
  if(GB||!window.GMEM||typeof GMEM.bills!=='function'||GMEM.__cold)return;
  GMEM.__cold=1;GB=true;
  const b0=GMEM.bills;
  GMEM.bills=function(P,B){b0(P,B);try{bills(P,B)}catch(e){oops('bills',e)}}}
function bills(P,B){
  if(P.fl!==FM+BI)return;
  const add=(on,pos,img,w,h)=>{
    if(!on)return;const[x,y]=ipos(pos);
    if(Math.abs(x-P.x)>260||Math.abs(y-P.y)>260)return;
    B.push({x,y,img:glowImg(),wT:1.3,hT:1.3,pad:.3,a:.5+.2*Math.sin(frame*.1),add:1,nf:1});
    B.push({x,y,img,wT:w,hT:h,pad:0,a:1})};
  add(!S.crow,CROW,crowImg(),.9,.45);
  add(true,NEWS,newsSpr(),.6,.45)}

/* ================= TỜ GIẤY + TỜ BÁO (hiện to giữa màn hình) ================= */
const sty=document.createElement('style');
sty.textContent='#cdRead{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(0,0,8,.82);line-height:1.4;cursor:pointer}'+
 '#cdHint{position:absolute;left:50%;bottom:70px;transform:translateX(-50%);padding:6px 12px;background:rgba(0,0,0,.75);border:2px solid #ffd23f;color:#fff;font:600 13px monospace;z-index:20;pointer-events:none;white-space:nowrap;line-height:1.4}';
document.head.appendChild(sty);
const rd=document.createElement('div');rd.id='cdRead';rd.hidden=true;$('stage').appendChild(rd);
const hi=document.createElement('div');hi.id='cdHint';hi.hidden=true;$('stage').appendChild(hi);
function showRead(node){
  rd.innerHTML='';rd.appendChild(node);
  const f=document.createElement('div');f.textContent='Bấm E / Esc hoặc bấm vào màn hình để đóng';
  f.style.cssText='font:600 12px monospace;color:#cfd8e0';rd.appendChild(f);
  rd.hidden=false;RD=1;
  try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}
  for(const k in keys)keys[k]=0}
function closeRead(){RD=null;rd.hidden=true;rd.innerHTML=''}
rd.onclick=closeRead;
function openNote(){
  const d=document.createElement('div');
  d.style.cssText='background:linear-gradient(#f1e9cc,#e6dcb8);color:#2b2b3a;font:italic 700 18px/1.55 "Segoe Print","Bradley Hand","Comic Sans MS",cursive;padding:24px 22px;width:min(86%,380px);transform:rotate(-1.5deg);box-shadow:4px 6px 0 rgba(0,0,0,.5);border:1px solid #b9ad85';
  const p=document.createElement('p');p.style.margin='0';p.textContent=NOTE_TXT;d.appendChild(p);
  showRead(d)}
let NEWSC=null,NI=null;
if(NEWS_IMG){NI=new Image();NI.src=NEWS_IMG}
function wrapT(g,text,maxW){
  const words=text.split(' '),lines=[];let l='';
  words.forEach(w=>{const t=l?l+' '+w:w;if(g.measureText(t).width>maxW&&l){lines.push(l);l=w}else l=t});
  if(l)lines.push(l);return lines}
function newsCanvas(){
  const W=420,H=600,c=mkc(W,H),g=c.getContext('2d'),t=mkc(W,H),a=t.getContext('2d');
  g.fillStyle='#d6c9a4';g.fillRect(0,0,W,H);
  const real=NI&&NI.complete&&NI.naturalWidth;
  if(real)a.drawImage(NI,0,0,W,H);
  else{
    a.fillStyle='#1b1812';a.textAlign='center';a.font='bold 58px "Times New Roman",serif';a.fillText('TIN·MỚI',W/2,70);
    a.fillRect(14,82,W-28,3);a.font='bold 9px serif';a.fillText('JOURNAL QUOTIDIEN D’INFORMATION',W/2,98);a.fillRect(14,104,W-28,1);
    const colW=(W-28-16)/3;a.textAlign='left';
    for(let col=0;col<3;col++){
      const x=14+col*(colW+8);let y=118;
      while(y<H-20){
        const k=hs(col*50+((y/7)|0),9)%100;
        if(k<9){a.fillStyle='#14110c';a.font='bold 14px "Times New Roman",serif';
          a.fillText(['VIỆC TRAO ĐỔI','TIN NÓNG','CUỘC SỐNG','HIỆN NAY'][k%4],x,y+10);y+=22}
        else if(k<16){const hh=56+k*2;a.fillStyle='#5a5446';a.fillRect(x,y,colW,hh);
          for(let b=0;b<14;b++){a.fillStyle='rgba(20,16,10,.55)';a.beginPath();a.arc(x+(hs(b,col+y)%colW),y+(hs(b+3,col)%hh),3+(b%4),0,6.3);a.fill()}
          y+=hh+8}
        else{a.fillStyle='rgba(25,22,16,.85)';a.fillRect(x,y,colW*(.7+(k%4)*.08),2);y+=6}}}}
  if('filter' in g){g.filter='blur(2px)';g.drawImage(t,0,0);g.filter='none'}
  else{g.globalAlpha=.35;[[-1,0],[1,0],[0,-1],[0,1],[0,0]].forEach(([dx,dy])=>g.drawImage(t,dx,dy));g.globalAlpha=1}
  /* ố vàng, vết bẩn, nếp gấp */
  g.globalCompositeOperation='multiply';g.fillStyle='rgba(205,180,120,.55)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
  for(let i=0;i<7;i++){const x=hs(i,3)%W,y=hs(i,5)%H,r=30+hs(i,7)%60,gr=g.createRadialGradient(x,y,2,x,y,r);
    gr.addColorStop(0,'rgba(110,80,40,.22)');gr.addColorStop(1,'rgba(110,80,40,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  g.fillStyle='rgba(255,255,255,.14)';g.fillRect(W/2-1,0,2,H);g.fillStyle='rgba(60,40,20,.12)';g.fillRect(W/2+1,0,2,H);
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,H/2,W,2);
  const vg=g.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,25,10,.45)');
  g.fillStyle=vg;g.fillRect(0,0,W,H);
  /* tiêu đề rõ ở giữa */
  g.textAlign='center';g.fillStyle='#15110c';
  g.font='bold 27px "Times New Roman",serif';const hl=wrapT(g,NEWS_HEAD.toUpperCase(),W-76);
  g.font='bold 14px "Times New Roman",serif';const sl=wrapT(g,NEWS_SUB,W-76);
  const ph=hl.length*30+sl.length*18+40,py=Math.round(H/2-ph/2);
  g.fillStyle='rgba(222,210,170,.97)';g.fillRect(24,py,W-48,ph);
  g.strokeStyle='#15110c';g.lineWidth=3;g.strokeRect(28,py+4,W-56,ph-8);g.lineWidth=1;g.strokeRect(33,py+9,W-66,ph-18);
  g.fillStyle='#15110c';g.font='bold 27px "Times New Roman",serif';
  hl.forEach((l,i)=>g.fillText(l,W/2,py+36+i*30));
  g.font='bold 14px "Times New Roman",serif';
  sl.forEach((l,i)=>g.fillText(l,W/2,py+36+hl.length*30+10+i*18));
  return c}
function openNews(){
  if(!NEWSC||(NEWS_IMG&&!(NI&&NI.complete&&NI.naturalWidth)))NEWSC=newsCanvas();
  const nc=mkc(NEWSC.width,NEWSC.height);nc.getContext('2d').drawImage(NEWSC,0,0);
  nc.style.cssText='max-width:92%;max-height:86%;box-shadow:4px 6px 0 rgba(0,0,0,.6)';
  showRead(nc)}
addEventListener('keydown',e=>{
  if(!RD)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  const k=e.key.toLowerCase();
  if(k==='e'||k==='escape'||k==='enter'||k===' ')closeRead()},true);

/* ================= TƯƠNG TÁC ================= */
function doorPt(){return[AX(CAB.x1+1)*T+4,(AY(DOOR[0][1])+1)*T]}
function target(P){
  const dp=doorPt();
  if(P.x>=AX(CAB.x1+1)*T&&Math.abs(P.x-dp[0])<22&&Math.abs(P.y-dp[1])<22)return{k:'door'};
  if(!S.crow){const c=ipos(CROW);if(Math.hypot(P.x-c[0],P.y-c[1])<22)return{k:'crow'}}
  const n=ipos(NEWS);if(Math.hypot(P.x-n[0],P.y-n[1])<22)return{k:'news'};
  return null}
function pry(P){
  if(S.open||PR)return;
  if(!window.takeItem(P.pl,'crowbar')){cap('Bạn không còn xà beng trong túi.');return}
  PR={t:0,n:P.pl};
  cap('P'+P.pl+' đặt đầu xà beng vào khe cửa và dồn sức cạy lớp băng...')}
function finishPry(){
  const f=YT.floors()[BI];PR=null;
  if(f&&f.cold)openDoor(f);
  S.open=1;save();
  cap('RẮC! Lớp băng nứt toác, cánh cửa tủ đông bật mở... nhưng chiếc xà beng đã gãy làm đôi.')}
function act(P,t){
  const n=P.pl;
  if(t.k==='crow'){if(window.giveItem(n,'crowbar')){S.crow=1;save()}return}
  if(t.k==='news'){
    if(!S.news[n]){if(window.giveItem(n,'tinmoi')){S.news[n]=1;save()}}
    openNews();return}
  if(S.open||!hasCrow(n)){openNote();return}
  const go=()=>pry(P);
  if(typeof window.abyssAsk==='function')
    window.abyssAsk('Cửa tủ đông phủ đầy băng, bên cạnh dán một tờ giấy. Bạn muốn làm gì?',[['Đọc tờ giấy',openNote],['Dùng xà beng cạy cửa',go],['Thôi',()=>{}]]);
  else go()}
const modal=()=>{const a=$('abAsk'),iv=$('inv');return !!RD||!!PR||!!TK||!!trans||!!(a&&!a.hidden)||!!(iv&&!iv.hidden)};
addEventListener('keydown',e=>{
  if(RD||e.target.tagName==='INPUT'||e.repeat||e.key.toLowerCase()!=='e'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(modal())return;
  const P=curP();if(!P||P.cl||P.mcl||P.gk)return;
  const t=target(P);if(!t)return;
  e.stopImmediatePropagation();e.preventDefault();
  act(P,t)},true);
function hintTxt(P){
  const t=target(P);if(!t)return'';
  if(t.k==='door')return S.open?'E: Đọc tờ giấy':hasCrow(P.pl)?'E: Cửa tủ đông (tờ giấy / xà beng)':'E: Đọc tờ giấy trên cửa tủ đông';
  if(t.k==='crow')return'E: Nhặt xà beng';
  return S.news[P.pl]?'E: Đọc tờ báo cũ':'E: Nhặt tờ báo cũ'}
setInterval(()=>{
  try{
    const P=curP();let txt='';
    if(P&&!P.cl&&!P.mcl&&!modal())txt=hintTxt(P);
    hi.hidden=!txt;if(txt)hi.textContent=txt
  }catch(e){oops('hint',e)}},100);

/* ---------- Nút "Đọc" trong túi đồ ---------- */
const selId=()=>{const g=$('invGrid');if(!g)return null;const i=[...g.children].findIndex(c=>c.classList.contains('sel'));return i>=0?bagOf(sel)[i]:null};
const rb=document.createElement('button');rb.className='btn';rb.id='invRead';rb.textContent='Đọc';rb.hidden=true;
$('invUse').after(rb);
rb.onclick=()=>{if(selId()==='tinmoi')openNews()};
setInterval(()=>{const iv=$('inv');if(!iv||iv.hidden){rb.hidden=true;return}rb.hidden=selId()!=='tinmoi'},150);

/* ================= VÒNG LẶP + VÒNG ĐỜI GAME ================= */
function tick(dt){
  const f=YT.floors()[BI];
  if(f&&!f.cold&&window.BSM)ensure();
  hookBills();
  if(PR){PR.t+=dt;if(PR.t>=PRY_T)finishPry()}
  if(f&&f.cold&&!S.open&&frame%20===0){          /* NPC lỡ kẹt trong tủ đông còn đóng thì đưa ra ngoài */
    ins.forEach(p=>{
      if(p.pl||!inB(p.fl))return;
      const lx=Math.floor(p.x/T)-DX0,ly=Math.floor(p.y/T)-DY0;
      if(lx>CAB.x0&&lx<CAB.x1&&ly>CAB.y0&&ly<CAB.y1){
        p.x=p.tx=(AX(CAB.x1+2)+.5)*T;p.y=p.ty=(AY(DOOR[0][1])+.5)*T;p.path=[]}})}}
const _step=step;
step=function(){_step();if(state!=='island')return;try{tick(Math.min(.25,DM||.016))}catch(e){oops('tick',e)}};
const _gen=gen;
gen=function(sd){_gen(sd);PR=null;closeRead();load();try{ensure()}catch(e){oops('gen',e)}};
const _mk=mkPeople;
mkPeople=function(){_mk();PR=null;closeRead();S={seed,open:0,crow:0,news:{}};save()};
if(typeof YT.rebuild==='function'){const rbd=YT.rebuild;YT.rebuild=function(){rbd();try{ensure()}catch(e){oops('rebuild',e)}}}
try{ensure()}catch(e){oops('init',e)}
window.coldRoom={state:()=>S,open:()=>{const f=YT.floors()[BI];if(f&&f.cold){openDoor(f);S.open=1;save()}},news:openNews,note:openNote};
console.log('[coldroom] đã nạp OK (tủ đông, tờ giấy, xà beng, tờ báo cũ)');
})();


/* ===== hiddenfreezer: TỦ ĐÔNG ẨN SAU 2 KỆ TRỐNG (kho lạnh, tầng hầm Danova) =====
   Dán CUỐI story.js. Không cần sửa file khác.
   - Góc đông-nam kho lạnh có một khối tủ đông lớn (tường trắng như tường kho).
   - Cửa vào (2 ô) bị 2 kệ rỗng chắn. E gần kệ: kệ trượt sang 2 bên, lộ lối vào.
   - Bên trong: bàn thép phủ băng + xác cô gái (oan hồn du thuyền). E gần xác để xem. */
(()=>{
const need=['allPl','step','gen','mkPeople','cap','hs','ins','frame'];
const miss=need.filter(n=>{try{return new Function('return typeof '+n)()==='undefined'}catch(_){return true}});
if(miss.length||!window.yachtDream){console.warn('hiddenfreezer: thiếu '+miss.join(', '));return}

const YT=window.yachtDream,F0=27,FM=32,BI=4,DX0=14,DY0=12,WALL=62,DUR=.8;
const AX=l=>DX0+l,AY=l=>DY0+l,inB=f=>f===F0+BI||f===FM+BI;
const KEY='deadisland:coldroom2';
const R=(c,a,b,w,h)=>{cx.fillStyle=c;cx.fillRect(Math.round(a),Math.round(b),w,h)};
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const warned={};const oops=(n,e)=>{if(!warned[n]){warned[n]=1;console.error('[hidfreezer] lỗi trong '+n+':',e)}};
const flo=()=>{const Y=YT.floors();return Y&&Y[BI]};
const curP=()=>state==='island'?(ins.find(p=>p.pl===sel&&inB(p.fl))||null):null;
const P4=()=>ins.find(p=>p.pl===sel&&p.fl===FM+BI)||null;
const inCh=P=>{const lx=Math.floor(P.x/T)-DX0,ly=Math.floor(P.y/T)-DY0;return lx>=36&&lx<=38&&ly>=23&&ly<=28};const HC=new Map();
const hrgb=h=>{let v=HC.get(h);if(!v){v=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];HC.set(h,v)}return v};
const shd=(c,s)=>{const v=hrgb(c);return 'rgb('+(v[0]*s|0)+','+(v[1]*s|0)+','+(v[2]*s|0)+')'};
const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};

/* ---------- trạng thái ---------- */
let S2={seed:0,open:0,n:0,read:0},SA=null;
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.seed===seed){S2=o;return}}catch(_){}S2={seed,open:0,n:0,read:0}}
function save(){S2.seed=seed;try{localStorage.setItem(KEY,JSON.stringify(S2))}catch(_){}}
load();

/* ---------- xây tủ đông ẩn ---------- */
function setT(f,lx,ly,k,wall){const x=AX(lx),y=AY(ly);f.kd[y][x]=k;if(wall){f.im[y][x]=WALL;f.rid[y][x]=0}else{f.im[y][x]=0;f.rid[y][x]=1}}
const key=(lx,ly)=>AY(ly)*IW+AX(lx);
function mkO(k,lx,ly,w,h){return{k,x:AX(lx),y:AY(ly),w,h,px:AX(lx)*T,py:AY(ly)*T,ay:(AY(ly)+h)*T,ax:(AX(lx)+w/2)*T}}
function ensure(){
  if(!window.BSM)return false;
  const f=flo();
  if(!f||!f.zone)return false;
  hookBSM();
  if(f.hid)return true;
  const hit=(o,x0,y0,x1,y1)=>{const lx=o.x-DX0,ly=o.y-DY0;return lx<=x1&&lx+o.w-1>=x0&&ly<=y1&&ly+o.h-1>=y0};
  /* dọn 3 tủ lạnh cột trái + tủ lạnh đáy (38,29) để làm khe */
  f.O=f.O.filter(o=>{
    if(hit(o,36,23,37,28)||hit(o,38,29,39,30)){
      for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){f.im[o.y+j][o.x+i]=0;f.rid[o.y+j][o.x+i]=1}
      return false}
    return true});
  const CT=new Map();
  for(let ly=23;ly<=28;ly++)for(let lx=36;lx<=37;lx++){
    if(lx===36&&ly>=24&&ly<=27){setT(f,lx,ly,12,true);CT.set(key(lx,ly),'b')}   /* bàn thép sát tường */
    else{setT(f,lx,ly,4,false);CT.set(key(lx,ly),'i')}}
  setT(f,38,28,12,true);CT.set(key(38,28),'s');   /* kệ đẩy được chắn lối vào */
  setT(f,38,29,12,true);CT.set(key(38,29),'w');   /* chỗ kệ sẽ trượt xuống */
  [[39,29],[39,30],[38,30]].forEach(([lx,ly])=>{const o=mkO('fcab',lx,ly,1,1);f.O.push(o);f.im[o.y][o.x]=WALL;f.rid[o.y][o.x]=0});
  f.O.sort((a,b)=>a.ay-b.ay);
  f.hid={CT,isOpen:0};
  f.DEC.push(()=>{try{dec2D(f)}catch(e){oops('dec2D',e)}});
  if(S2.open)openC(f,false);
  return true}
function openC(f,anim){
  const CT=f.hid.CT;f.hid.isOpen=1;
  setT(f,38,28,4,false);CT.set(key(38,28),'o');   /* lối vào mở */
  CT.set(key(38,29),'s');                          /* kệ nằm ở ô bên dưới */
  if(anim)SA={t:0}}

/* ---------- hook BSM (2D tile + 3D wall) ---------- */
let _vf=-1,_vv=false;
function visIn(){if(_vf!==frame){_vf=frame;const P=curP();_vv=!!(P&&S2.open&&inCh(P))}return _vv}
const flr=(Q,x,y)=>{Q((x+y)&1?'#d8e8f0':'#bcd4e0',0,0,T,T);Q('rgba(80,120,150,.35)',0,T-1,T,1);Q('rgba(80,120,150,.35)',T-1,0,1,T)};
const roof=(Q,x,y,h)=>{Q('#8ea3b1',0,0,T,T);Q('#a9bdca',0,0,T,1);Q('#6f8493',0,T-1,T,1);Q('#6f8493',T-1,0,1,T);if(h%5===0)Q('#c9d8e2',2,2,2,1);if((x+y)%4===0)Q('#5f7482',3,3,2,2)};
function shelfR(Rf){
  Rf('rgba(0,0,0,.28)',1,7,7,1);Rf('#454d57',0,0,8,8);Rf('#8d99a5',1,1,6,6);Rf('#bcc7d1',1,1,6,1);
  Rf('#6d7a86',1,3,6,1);Rf('#6d7a86',1,5,6,1);Rf('#e8f4fa',2,1,3,1);Rf('#ffffff',6,2,1,1)}
function hookBSM(){
  if(BSM.__hid)return;BSM.__hid=1;
  const t0=BSM.tile,w0=BSM.wall;
  BSM.tile=function(f,x,y,k,h,px,py,Q,K){
    if(f&&f.hid){
      const t=f.hid.CT.get(y*IW+x);
      if(t==='s'){
        flr(Q,x,y);
        if(!(SA&&x===AX(38)&&y===AY(29)))shelfR(Q);
        return true}
      if(t==='b'||t==='i'||t==='o'){
        if(t==='o'&&S2.open){/* lối vào đã mở: sàn thường */}
        else if(!visIn()){roof(Q,x,y,h);return true}
        else if(t==='b'){flr(Q,x,y);return true}}}
    return t0(f,x,y,k,h,px,py,Q,K)};
  BSM.wall=function(g,h,x,fy,lh,s,Yf,cs){
    if(Yf&&Yf.hid){const t=Yf.hid.CT.get(h.my*IW+h.mx);if(t==='s'||t==='b'){wall3D(g,h,x,fy,lh,s,t,cs,Yf);return}}
    return w0(g,h,x,fy,lh,s,Yf,cs)}}

/* ---------- 3D: kệ + bàn thép ---------- */
function backdrop(g,h,x,fy,lh,cs,Yf){
  const P=P4();if(!P)return;
  const NCc=250,c=Math.round(x/cs),cam=2*c/NCc-1,yaw=P.yaw||0,dX=Math.cos(yaw),dY=Math.sin(yaw),
    rx=dX-dY*.8*cam,ry=dY+dX*.8*cam,px=P.x/T,py=P.y/T,im=FL[P.fl].im;
  let t=h.d+.03,hit=0;
  for(let i=0;i<160;i++,t+=.05){
    const X=Math.floor(px+rx*t),Y=Math.floor(py+ry*t),row=im[Y];
    if(!row||(row[X]!==0&&Yf.hid.CT.get(Y*IW+X)!=='b')){hit=1;break}}
  if(!hit)return;
  const lh2=CH*1.1/t,EY=.55,hor=fy-lh*EY,fy2=hor+lh2*EY,s2=Math.max(.3,Math.min(1,1.3-t*.05))*.9;
  g.fillStyle=shd('#cfdde6',s2);g.fillRect(x,fy2-lh2,cs,lh2);
  g.fillStyle=shd('#a9bdca',s2);g.fillRect(x,fy2-lh2*.08,cs,lh2*.08);g.fillRect(x,fy2-lh2*.78,cs,lh2*.1)}
function wall3D(g,h,x,fy,lh,s,t,cs,Yf){
  const F=(c,y0,y1,al)=>{if(y1<=y0)return;g.fillStyle=shd(c,s);if(al!==undefined)g.globalAlpha=al;
    g.fillRect(x,fy-lh*y1,cs,Math.max(1,lh*(y1-y0)));if(al!==undefined)g.globalAlpha=1};
  const fr=h.fr;h.occ=true;
  if(t==='s'){                                   /* kệ kim loại rỗng, phủ sương giá */
    h.full=true;h.top=fy-lh;
    F('#93a5b1',0,1);F('#7b8e9c',0,.06);F('#b4c4ce',.94,1);
    if(hs(Math.floor(fr*14),h.my)%4===0)F('#ffffff',.1,.26,.12);
    [.04,.28,.52,.76].forEach(y=>{
      F('#2c333b',y-.012,y);F('#56616c',y,y+.035);F('#dcebf3',y+.035,y+.05);
      const k=Math.floor(fr*22);if(hs(k*7+Math.round(y*100),h.mx)%5===0)F('#e8f8ff',y-.07,y-.012,.9)});
    if(fr<.07||fr>.93){F('#3f4852',0,1);if(fr<.03||fr>.97)F('#6a7683',0,1)}
    return}
  /* bàn thép: thấp, ray không dừng ở đây nên vẽ thêm phông tường phía sau */
  h.full=false;h.top=fy-lh*.3;
  backdrop(g,h,x,fy,lh,cs,Yf);
  const Pv=P4(),ve=!!(Pv&&Pv.x/T>h.mx+1);          /* nhìn từ phía đông thì lật đầu/chân */
  let u=h.side===0?((h.my-AY(24))+fr)/4:.5;if(ve)u=1-u;
  F('#2f373f',0,.07);F('#6b7884',.07,.27);F('#e3eef4',.265,.3);
  if(h.side===0){
    if(u<.26){                                   /* tóc rủ khỏi mép bàn */
      const k=Math.floor(u*70),L=.07+.17*((hs(k,5)%100)/100)*(1-u/.34);
      F('#0a0810',.3-L,.3);
      if(hs(k,9)%4===0)F('#2b2741',.3-L*.8,.3-L*.2,.8)}
    else if(u>.27&&u<.94){                       /* vạt váy trắng */
      const k=Math.floor(u*90),fold=Math.sin(u*85)*.5+.5,hem=.07+.08*fold+.03*((hs(k,3)%100)/100);
      F(fold>.55?'#dfe7f3':'#f4f7fc',hem,.3);F('#b7c6dc',hem,hem+.012);
      if(fold>.8)F('#c9d5e8',hem+.02,.3,.7)}
    F('#ffffff',.285,.3,.35)}}

/* ---------- sprite cô gái (nhìn nghiêng, 128x48, bàn ở y=48) ---------- */
const WS=[];
function womanSprite(flip){
  const kk=flip?1:0;if(WS[kk])return WS[kk];
  const c=mkc(128,48),g=c.getContext('2d');
  if(flip){g.translate(128,0);g.scale(-1,1)}
  const poly=(fill,fn)=>{g.beginPath();fn();g.closePath();g.fillStyle=fill;g.fill()};
  let gr;
  /* tóc phía sau */
  gr=g.createLinearGradient(0,10,0,48);gr.addColorStop(0,'#241f33');gr.addColorStop(.5,'#0d0a14');gr.addColorStop(1,'#07050b');
  poly(gr,()=>{g.moveTo(0,48);g.bezierCurveTo(0,28,3,16,13,12);g.bezierCurveTo(24,8,36,16,40,28);g.lineTo(42,48)});
  g.strokeStyle='rgba(120,130,190,.35)';g.lineWidth=1;
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(2+i*2,46);g.bezierCurveTo(2+i,34,6+i*2,22,14+i*3,16);g.stroke()}
  /* váy trắng */
  gr=g.createLinearGradient(0,12,0,48);gr.addColorStop(0,'#fdfdff');gr.addColorStop(.6,'#e6edf8');gr.addColorStop(1,'#b8c8e0');
  poly(gr,()=>{g.moveTo(32,48);g.bezierCurveTo(32,36,38,28,46,24);g.bezierCurveTo(52,16,64,14,72,18);g.bezierCurveTo(80,23,88,23,96,20);g.bezierCurveTo(104,16,112,16,118,19);g.bezierCurveTo(121,21,121,28,119,34);g.lineTo(119,48)});
  g.strokeStyle='rgba(140,165,205,.55)';g.lineWidth=1;
  [[56,17,60,48],[70,19,74,48],[82,23,86,48],[100,19,104,48],[110,17,112,48]].forEach(([x0,y0,x1,y1])=>{g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+3,(y0+y1)/2,x1,y1);g.stroke()});
  g.strokeStyle='rgba(255,255,255,.8)';
  [[50,19],[66,16],[90,20],[106,17]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4,y+8,x+2,y+20);g.stroke()});
  g.fillStyle='#f3eaf2';for(let i=0;i<5;i++){g.beginPath();g.arc(43+i*2.6,25.5-Math.abs(i-2)*.2,1.1,0,6.283);g.fill()}
  /* bàn chân */
  g.save();g.translate(122,29);g.rotate(-.15);
  gr=g.createLinearGradient(-4,0,4,0);gr.addColorStop(0,'#f6ecea');gr.addColorStop(1,'#d9c6ca');g.fillStyle=gr;
  g.beginPath();g.ellipse(0,0,3.6,8,0,0,6.283);g.fill();
  g.fillStyle='#e4d2d4';for(let i=0;i<4;i++){g.beginPath();g.arc(-2.2+i*1.5,-7.6+(i%2)*.4,.9,0,6.283);g.fill()}
  g.restore();
  /* cổ */
  g.fillStyle='#e6d4d4';g.beginPath();g.ellipse(37,32,8,5.5,-.5,0,6.283);g.fill();
  g.fillStyle='rgba(190,160,165,.5)';g.beginPath();g.ellipse(38,34,6,2.5,-.5,0,6.283);g.fill();
  /* đầu (mặt nghiêng, hướng lên trần) */
  gr=g.createRadialGradient(18,26,2,20,30,16);gr.addColorStop(0,'#fff6f4');gr.addColorStop(.7,'#f0dedd');gr.addColorStop(1,'#d6bfc3');
  poly(gr,()=>{g.moveTo(8,44);g.lineTo(7,30);g.bezierCurveTo(7,24,10,22,13,20);g.bezierCurveTo(14,17,15,14,18,13);g.bezierCurveTo(20,14,20,17,21,19);g.bezierCurveTo(22,19,24,19,25,20);g.bezierCurveTo(26,21,27,20,29,22);g.bezierCurveTo(32,24,34,28,35,34);g.lineTo(33,44)});
  g.fillStyle='rgba(235,150,165,.28)';g.beginPath();g.ellipse(22,25,3.5,2.2,0,0,6.283);g.fill();
  g.fillStyle='#e0cccf';g.beginPath();g.ellipse(29,32,2.2,3.4,.3,0,6.283);g.fill();
  /* tóc phủ sau đầu */
  gr=g.createLinearGradient(6,20,30,44);gr.addColorStop(0,'#2a2540');gr.addColorStop(.4,'#0e0b16');gr.addColorStop(1,'#07050b');
  poly(gr,()=>{g.moveTo(5,46);g.lineTo(5,26);g.bezierCurveTo(6,20,10,19,12,22);g.bezierCurveTo(14,26,22,30,28,34);g.bezierCurveTo(32,38,34,42,34,46)});
  /* mắt nhắm, mi đóng băng, lông mày */
  g.strokeStyle='#2f2938';g.lineWidth=1;g.beginPath();g.moveTo(15,22.5);g.quadraticCurveTo(17.5,25,20.5,22.8);g.stroke();
  g.lineWidth=.6;[[15.5,23.5,14.5,25],[17,24.3,16.6,26],[18.6,24.3,18.8,26],[20,23.6,21,25]].forEach(([a,b,cc,d])=>{g.beginPath();g.moveTo(a,b);g.lineTo(cc,d);g.stroke()});
  g.fillStyle='#ffffff';[[14.6,25],[16.6,26],[18.8,26],[21,25]].forEach(([a,b])=>{g.beginPath();g.arc(a,b,.55,0,6.283);g.fill()});
  g.strokeStyle='#3a2f3c';g.lineWidth=.8;g.beginPath();g.moveTo(14,20.2);g.quadraticCurveTo(17.5,18,21.5,19.5);g.stroke();
  /* môi tím nhạt */
  g.fillStyle='#9aa6d8';g.beginPath();g.ellipse(24.5,21.3,2.2,1.1,.3,0,6.283);g.fill();
  g.fillStyle='#c4cdf0';g.fillRect(23.5,20.5,1.6,.6);
  /* lọn tóc vắt qua vai */
  g.lineCap='round';g.strokeStyle='#0b0911';g.lineWidth=3.2;g.beginPath();g.moveTo(30,36);g.bezierCurveTo(40,30,48,34,60,28);g.stroke();
  g.lineWidth=2.4;g.beginPath();g.moveTo(32,41);g.bezierCurveTo(42,38,50,40,58,35);g.stroke();
  g.strokeStyle='rgba(130,140,210,.45)';g.lineWidth=.8;g.beginPath();g.moveTo(31,35);g.bezierCurveTo(40,29,48,33,59,27);g.stroke();
  /* dây chuyền + hai tay đan trên bụng */
  g.strokeStyle='#dbe6f2';g.lineWidth=.7;g.beginPath();g.moveTo(40,26);g.bezierCurveTo(48,32,66,30,84,21);g.stroke();
  g.fillStyle='#f2e2e0';g.beginPath();g.ellipse(88,19,9,3.6,-.05,0,6.283);g.fill();
  g.fillStyle='#e0cbcc';g.beginPath();g.ellipse(88,20.5,8,2,0,0,6.283);g.fill();
  g.strokeStyle='#cdb5b8';g.lineWidth=.6;for(let i=0;i<6;i++){g.beginPath();g.moveTo(81+i*2.2,18);g.lineTo(82+i*2.2,21);g.stroke()}
  g.fillStyle='#aab8dc';[[96,18.6],[94,18.2],[92,18]].forEach(([a,b])=>g.fillRect(a,b,1,.8));
  g.fillStyle='#8fc4f0';g.beginPath();g.moveTo(84,20.5);g.lineTo(85.6,22.5);g.lineTo(84,25);g.lineTo(82.4,22.5);g.closePath();g.fill();
  g.strokeStyle='#e6f2ff';g.lineWidth=.5;g.stroke();
  /* sương giá */
  g.globalCompositeOperation='source-atop';
  const fg=g.createLinearGradient(0,0,0,48);fg.addColorStop(0,'rgba(200,232,255,.30)');fg.addColorStop(1,'rgba(170,205,240,.12)');g.fillStyle=fg;g.fillRect(0,0,128,48);
  for(let i=0;i<150;i++){g.fillStyle='rgba(255,255,255,'+(.25+(hs(i,41)%50)/100)+')';g.fillRect(hs(i,31)%128,8+hs(i,37)%40,1,1)}
  g.globalCompositeOperation='source-over';
  [[16,24],[36,28],[62,16],[88,18],[110,17],[122,22],[46,22]].forEach(([x,y])=>{g.fillStyle='#fff';g.fillRect(x,y,1,1);g.globalAlpha=.7;g.fillRect(x-2,y,5,1);g.fillRect(x,y-2,1,5);g.globalAlpha=1});
  return WS[kk]=c}
let GLI=null,MSI=null;
function glowImg(){if(GLI)return GLI;const c=mkc(64,64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);
  r.addColorStop(0,'rgba(150,205,255,.9)');r.addColorStop(.5,'rgba(110,170,240,.3)');r.addColorStop(1,'rgba(90,150,230,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return GLI=c}
function mistImg(){if(MSI)return MSI;const c=mkc(64,24),g=c.getContext('2d');g.save();g.scale(1,.375);
  const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(235,248,255,.9)');r.addColorStop(1,'rgba(235,248,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);g.restore();return MSI=c}

/* ---------- 3D: billboard xác + ánh lạnh + sương ---------- */
let GB=false;
function hookBills(){
  if(GB||!window.GMEM||typeof GMEM.bills!=='function'||GMEM.__hid)return;
  GMEM.__hid=1;GB=true;
  const b0=GMEM.bills;
  GMEM.bills=function(P,B){b0(P,B);try{bills(P,B)}catch(e){oops('bills',e)}}}
function bills(P,B){
  if(P.fl!==FM+BI||!S2.open)return;
  const x=(AX(36)+.5)*T,y=AY(26)*T;
  if(Math.abs(x-P.x)>260||Math.abs(y-P.y)>260)return;
  const t=frame;
  B.push({x,y,img:glowImg(),wT:5,hT:3,pad:-.2,a:.32+.1*Math.sin(t*.07),add:1,nf:1});
  B.push({x,y,img:womanSprite(Math.cos(P.yaw||0)<0),wT:128/48,hT:1,pad:-.9,a:1,nf:1});
  for(let i=0;i<4;i++)B.push({x:x+Math.sin(t*.013+i*1.7)*16,y:y+Math.cos(t*.011+i*2.3)*10,img:mistImg(),wT:2.2,hT:.7,pad:-.05,a:.16+.06*Math.sin(t*.05+i),add:1,nf:1})}

/* ---------- 2D: trang trí (nhìn từ trên xuống) ---------- */
function woman2D(){
  const X=AX(36)*T,Y=AY(24)*T,f=frame,vw=CW/IS,vh=CH/IS;
  if(X<camX-40||X>camX+vw+40||Y<camY-40||Y>camY+vh+40)return;
  cx.save();cx.globalCompositeOperation='lighter';
  const g=cx.createRadialGradient(X+4,Y+16,2,X+4,Y+16,34);
  g.addColorStop(0,'rgba(140,200,255,'+(.28+.06*Math.sin(f*.07)).toFixed(3)+')');g.addColorStop(1,'rgba(140,200,255,0)');
  cx.fillStyle=g;cx.fillRect(X-30,Y-18,68,68);cx.restore();
  R('rgba(0,0,0,.3)',X-1,Y+3,12,32);
  R('#39424c',X-2,Y,12,32);R('#b9c5ce',X-1,Y+1,10,30);R('#e8f4f9',X-1,Y+1,10,1);R('#d3dfe6',X-1,Y+1,1,30);R('#9aa9b4',X+8,Y+1,1,30);
  R('#0d0a12',X,Y+2,8,10);R('#1d1829',X+1,Y+3,2,9);R('#2c2744',X+5,Y+4,1,7);R('#0d0a12',X-1,Y+9,2,9);R('#0d0a12',X+8,Y+9,2,8);
  R('#f3e6e4',X+2,Y+4,4,5);R('#e6d2d3',X+2,Y+8,4,1);R('#3a3445',X+2,Y+6,1,1);R('#3a3445',X+5,Y+6,1,1);R('#8e9ed4',X+3,Y+8,2,1);R('#ffffff',X+3,Y+5,1,1);
  R('#f7f9fd',X,Y+10,8,17);R('#dde5f1',X+1,Y+12,1,14);R('#dde5f1',X+4,Y+11,1,15);R('#c3cfe2',X+6,Y+12,1,13);R('#ffffff',X+2,Y+11,2,1);
  R('#f1e0de',X+2,Y+16,4,2);R('#d9c3c4',X+2,Y+18,4,1);R('#9fd0ff',X+3,Y+14,2,2);R('#ffffff',X+3,Y+14,1,1);
  R('#e5ecf6',X,Y+26,8,2);R('#f1e0de',X+2,Y+28,2,3);R('#f1e0de',X+5,Y+28,2,3);
  for(let i=0;i<6;i++){const k=hs(i,17);R(((f>>3)+i)%5?'rgba(255,255,255,.7)':'#bfe6ff',X-1+(k%10),Y+1+((k>>4)%30),1,1)}}
function dec2D(f){
  const vw=CW/IS,vh=CH/IS,X=AX(36)*T,Y0=AY(22)*T,SX=AX(38)*T,SY=AY(28)*T;
  if(X>camX+vw+40||X+60<camX-40||Y0>camY+vh+40||Y0+90<camY-40)return;
  if(!S2.open)[1,3,5].forEach(o=>R('rgba(90,115,135,.5)',SX+o,SY+6,1,2));   /* vệt kéo kệ trên sàn: manh mối nhỏ */
  if(SA){const e=ease(SA.t/DUR);shelfR((c,a,b,w,h)=>R(c,SX+a,SY+e*T+b,w,h))}
  if(visIn())woman2D()}

/* ---------- tương tác ---------- */
const TXT=[
  'Trên chiếc bàn thép phủ băng là một cô gái trẻ nằm bất động. Mái tóc đen dài xõa xuống mép bàn, làn da trắng như sứ, hàng mi đóng băng lấp lánh. Cô đẹp đến mức bạn quên mất mình đang đứng cạnh một xác chết.',
  'Chiếc váy trắng nhăn nhúm, hai tay đặt trên bụng nắm một sợi dây chuyền bạc. Dù nằm đây rất lâu, cơ thể cô không hề thối rữa, như thể thời gian chưa từng chạm tới. Bạn thấy rùng mình: chiếc váy này giống hệt chiếc váy rách của oan hồn.',
  'Một mảnh giấy buộc ở ngón chân: "Chưa xác định danh tính, 13 năm". Bạn nhớ tới tờ báo cũ về nữ du khách mất tích trên Danova. Vậy ra thứ đang rình rập trên du thuyền... chính là cô ấy.'];
const SHC=()=>[(AX(38)+.5)*T,(AY(28)+.5)*T],SLC=()=>[(AX(36)+.5)*T,AY(26)*T];
function target(P){
  if(!S2.open){const c=SHC();if(P.x>c[0]&&Math.hypot(P.x-c[0],P.y-c[1])<24)return'push'}
  else{const c=SLC();if(Math.hypot(P.x-c[0],P.y-c[1])<30)return'look'}
  return null}
function act(P,t){
  if(t==='push'){
    const f=flo();if(!f||!f.hid||S2.open)return;
    S2.open=1;save();openC(f,true);
    try{shake=Math.max(shake,6)}catch(_){}
    cap('P'+P.pl+' dồn sức đẩy hai chiếc kệ rỗng... phía sau là một khe hẹp, hơi lạnh buốt phả ra.');return}
  const i=S2.n%3;cap(TXT[i]);S2.n++;if(i===2)S2.read=1;save()}
const modal=()=>{const a=$('abAsk'),iv=$('inv'),rd=$('cdRead');return !!TK||!!trans||!!(a&&!a.hidden)||!!(iv&&!iv.hidden)||!!(rd&&!rd.hidden)};
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.repeat||e.key.toLowerCase()!=='e'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(state!=='island'||modal())return;
  const P=curP();if(!P||P.cl||P.mcl||P.gk)return;
  const t=target(P);if(!t)return;
  e.stopImmediatePropagation();e.preventDefault();act(P,t)},true);

const sty=document.createElement('style');
sty.textContent='#hdHint{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);padding:6px 12px;background:rgba(0,0,0,.75);border:2px solid #9ad0ff;color:#fff;font:600 13px monospace;z-index:20;pointer-events:none;white-space:nowrap;line-height:1.4}';
document.head.appendChild(sty);
const hi=document.createElement('div');hi.id='hdHint';hi.hidden=true;$('stage').appendChild(hi);
setInterval(()=>{
  try{
    const P=curP();let txt='';
    if(P&&!P.cl&&!P.mcl&&!modal()){const t=target(P);txt=t==='push'?'E: Đẩy kệ':t==='look'?'E: Xem xét':''}
    hi.hidden=!txt;if(txt)hi.textContent=txt
  }catch(e){oops('hint',e)}},100);

/* ---------- vòng lặp + vòng đời ---------- */
function tick(dt){
  const f=flo();
  if(f&&!f.hid&&window.BSM)ensure();
  hookBills();
  if(SA){SA.t+=dt;if(SA.t>=DUR)SA=null}
  if(f&&f.hid&&!S2.open&&frame%20===0){            /* NPC lỡ kẹt trong khối tủ khi còn đóng thì đưa ra */
    ins.forEach(p=>{
      if(p.pl||!inB(p.fl))return;
      const lx=Math.floor(p.x/T)-DX0,ly=Math.floor(p.y/T)-DY0;
            if(lx>=36&&lx<=37&&ly>=23&&ly<=28){p.x=p.tx=(AX(40)+.5)*T;p.y=p.ty=(AY(28)+.5)*T;p.path=[]}})}}
const _step=step;
step=function(){_step();if(state!=='island')return;try{tick(Math.min(.25,DM||.016))}catch(e){oops('tick',e)}};
const _gen=gen;
gen=function(sd){_gen(sd);SA=null;load();try{ensure()}catch(e){oops('gen',e)}};
const _mk=mkPeople;
mkPeople=function(){
  _mk();const f=flo(),was=!!(f&&f.hid&&f.hid.isOpen);
  S2={seed,open:0,n:0,read:0};save();SA=null;
  if(was&&typeof YT.rebuild==='function')YT.rebuild()};
if(typeof YT.rebuild==='function'){const rb=YT.rebuild;YT.rebuild=function(){rb();try{ensure()}catch(e){oops('rebuild',e)}}}
try{ensure()}catch(e){oops('init',e)}
window.hiddenFreezer={state:()=>S2,open:()=>{const f=flo();if(f&&f.hid&&!S2.open){S2.open=1;save();openC(f,true)}}};
console.log('[hidfreezer] đã nạp OK (tủ đông ẩn sau 2 kệ trống)');
})();






/* ===== captainrack: TỦ DỤNG CỤ (XÀ BENG MỚI) TRONG PHÒNG LÁI + THUYỀN TRƯỞNG CẤM ĐỘNG VÀO =====
   Dán CUỐI story.js. Không cần sửa file khác.
   - Tường tây phòng lái (lx 53, ly 13..14) có tủ dụng cụ treo xà beng mới.
   - E gần tủ: thuyền trưởng ngăn lại ("cấm du khách mang đồ sắc nhọn ra ngoài").
   - Thuyền trưởng tạm thời KHÔNG đi tuần ngoài boong (luôn ở phòng lái) cho tới khi có cách dụ ra.
   - Sau này: window.captainRack.free(1) + thuyền trưởng đã rời phòng lái thì E sẽ nhặt được xà beng. */
(()=>{
const need=['allPl','step','gen','mkPeople','cap','hs','ins','frame','think'];
const miss=need.filter(n=>{try{return new Function('return typeof '+n)()==='undefined'}catch(_){return true}});
if(miss.length||!window.yachtDream||!window.ITEMS||typeof window.giveItem!=='function'){console.warn('captainrack: thiếu '+miss.join(', '));return}

const YT=window.yachtDream,F0=27,FM=32,BF=3,DX0=14,DY0=12;
const AX=l=>DX0+l,AY=l=>DY0+l;
const KEY='deadisland:capcrow';
const RK={x:53,y:13};                           /* ô tường tây đặt tủ (cao 2 ô: ly 13..14) */
const NOGO=[['Đừng động vào!','Cấm du khách mang','đồ sắc nhọn ra ngoài.'],['Đó là đồ nghề của tàu,','quý khách không','được mang đi.'],['Tôi đã nói rồi,','đừng động vào','tủ dụng cụ!']];
const NOGO_CAP=['Đừng động vào! Du thuyền cấm du khách mang đồ sắc nhọn ra ngoài.','Đó là đồ nghề của tàu, quý khách không được mang đi.','Tôi đã nói rồi, đừng động vào tủ dụng cụ của tôi!'];
const R=(c,a,b,w,h)=>{cx.fillStyle=c;cx.fillRect(Math.round(a),Math.round(b),w,h)};
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const warned={};const oops=(n,e)=>{if(!warned[n]){warned[n]=1;console.error('[capcrow] lỗi trong '+n+':',e)}};
const isB=f=>f===F0+BF||f===FM+BF;
const curP=()=>state==='island'?(ins.find(p=>p.pl===sel&&isB(p.fl))||null):null;
const rkPos=()=>[(AX(54)+.5)*T,(AY(RK.y)+1)*T];

/* ---------- trạng thái ---------- */
let S={seed:0,free:0,taken:0,n:0};
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.seed===seed){S=o;return}}catch(_){}S={seed,free:0,taken:0,n:0}}
function save(){S.seed=seed;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}}
load();

/* ---------- thuyền trưởng ---------- */
const capOf=P=>ins.find(p=>(p.crew||p.mcrew)&&p.look==='captain'&&p.fl===P.fl)||null;
function capInside(P){
  const c=capOf(P);if(!c)return false;
  const lx=c.x/T-DX0,ly=c.y/T-DY0;return lx>=53&&lx<=65&&ly>=7&&ly<=21}
const _think=think;
think=function(p){
  const r=_think(p);
  try{
    if(p&&p.crew&&p.task==='cap'&&!S.free&&p.goal&&p.goal.kind==='patrol'){
      const f=YT.floors()[BF],B=f&&f.bridge;
      if(B&&B.helm){p.goal={fl:p.fl,x:B.helm[0],y:B.helm[1],kind:'helm'};p.path=[]}}
  }catch(e){oops('think',e)}
  return r};

/* ---------- vẽ 2D (nhìn từ trên xuống) ---------- */
function draw2D(){
  const vw=CW/IS,vh=CH/IS,X=AX(RK.x)*T,Y=AY(RK.y)*T;
  if(X+14<camX||X-6>camX+vw||Y+20<camY||Y-6>camY+vh)return;
  if(!S.taken){
    cx.save();cx.globalCompositeOperation='lighter';
    const g=cx.createRadialGradient(X+6,Y+8,2,X+6,Y+8,20);
    g.addColorStop(0,'rgba(255,210,90,'+(.2+.06*Math.sin(frame*.1)).toFixed(3)+')');g.addColorStop(1,'rgba(255,210,90,0)');
    cx.fillStyle=g;cx.fillRect(X-14,Y-12,40,40);cx.restore();cx.globalAlpha=1}
  R('rgba(0,0,0,.3)',X+10,Y+2,2,16);
  R('#0b0f18',X-1,Y-1,12,18);R('#3b4252',X,Y,10,16);R('#5a6579',X,Y,10,1);R('#2a303c',X,Y+15,10,1);
  R('#8892a4',X+1,Y+3,8,1);R('#8892a4',X+1,Y+11,8,1);          /* thanh móc */
  R('#ffd23f',X+1,Y+1,2,1);R('#14161c',X+2,Y+1,1,1);          /* biển cảnh báo */
  R('#c9a04c',X+7,Y+4,1,5);R('#c9a04c',X+6,Y+4,3,1);           /* búa nhỏ */
  if(!S.taken){
    R('#14161c',X+4,Y+3,2,11);R('#14161c',X+3,Y+3,2,1);R('#14161c',X+3,Y+4,1,1);
    R('#9aa2b0',X+4,Y+4,1,8);R('#c0392b',X+4,Y+13,2,1)}
  if(!S.free)R('#e04040',X+7,Y+11,2,2);                         /* ổ khóa */
  else R('#4ae04a',X+7,Y+11,2,2)}

/* ---------- 3D (góc nhìn thứ nhất): billboard tủ ---------- */
const IMG=[];
function rackImg(taken){
  const k=taken?1:0;if(IMG[k])return IMG[k];
  const c=mkc(32,64),g=c.getContext('2d'),f=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  f('#0b0f18',0,0,32,64);f('#3b4252',2,2,28,60);f('#5a6579',2,2,28,2);f('#2a303c',2,60,28,2);
  f('#8892a4',4,14,24,2);f('#8892a4',4,44,24,2);
  f('#ffd23f',5,5,6,5);f('#14161c',7,6,2,3);f('#14161c',7,9,2,1);
  f('#c9a04c',22,16,3,18);f('#c9a04c',19,16,9,3);
  if(!taken){f('#14161c',12,12,6,44);f('#14161c',8,12,6,4);f('#14161c',8,16,3,4);f('#9aa2b0',13,16,2,34);f('#c0392b',12,54,6,3)}
  f(taken?'#4ae04a':'#e04040',22,48,6,6);
  return IMG[k]=c}
let GB=false;
function hookBills(){
  if(GB||!window.GMEM||typeof GMEM.bills!=='function'||GMEM.__cr)return;
  GMEM.__cr=1;GB=true;
  const b0=GMEM.bills;
  GMEM.bills=function(P,B){b0(P,B);try{bills(P,B)}catch(e){oops('bills',e)}}}
function bills(P,B){
  if(P.fl!==FM+BF)return;
  const[x,y]=rkPos();if(Math.abs(x-P.x)>260||Math.abs(y-P.y)>260)return;
  B.push({x:x-3,y,img:rackImg(!!S.taken),wT:.5,hT:1,pad:-.25,a:1})}

/* ---------- tương tác ---------- */
const near=P=>{const c=rkPos();return Math.hypot(P.x-c[0],P.y-c[1])<24};
const modal=()=>{const a=$('abAsk'),iv=$('inv'),rd=$('cdRead');return !!TK||!!trans||!!(a&&!a.hidden)||!!(iv&&!iv.hidden)||!!(rd&&!rd.hidden)};
function act(P){
  if(S.taken){cap('Tủ dụng cụ giờ chỉ còn những móc trống.');return}
  if(!S.free||capInside(P)){                           /* thuyền trưởng còn ở trong phòng -> ngăn lại */
    const i=S.n%NOGO.length;S.n++;
    const c=capOf(P);if(c){c.shout=NOGO[i];c.sT=4;c.wait=Math.max(c.wait||0,120)}
    cap('Thuyền trưởng: "'+NOGO_CAP[i]+'"');return}
  if(window.giveItem(P.pl,'crowbar')){S.taken=1;save();cap('Không có ai canh chừng, bạn nhanh tay lấy chiếc xà beng mới khỏi tủ dụng cụ.')}}
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.repeat||e.key.toLowerCase()!=='e'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(state!=='island'||modal())return;
  const P=curP();if(!P||P.cl||P.mcl||P.gk||!near(P))return;
  e.stopImmediatePropagation();e.preventDefault();act(P)},true);
const sty=document.createElement('style');
sty.textContent='#cbHint{position:absolute;left:50%;bottom:70px;transform:translateX(-50%);padding:6px 12px;background:rgba(0,0,0,.75);border:2px solid #ffd23f;color:#fff;font:600 13px monospace;z-index:20;pointer-events:none;white-space:nowrap;line-height:1.4}';
document.head.appendChild(sty);
const hi=document.createElement('div');hi.id='cbHint';hi.hidden=true;$('stage').appendChild(hi);
setInterval(()=>{
  try{
    const P=curP();let txt='';
    if(P&&!P.cl&&!P.mcl&&!modal()&&near(P))txt=S.taken?'E: Tủ dụng cụ (trống)':'E: Lấy xà beng';
    hi.hidden=!txt;if(txt)hi.textContent=txt
  }catch(e){oops('hint',e)}},100);

/* ---------- vòng lặp + vòng đời ---------- */
function tick(dt){
  hookBills();
  const f=YT.floors()[BF];
  if(f&&f.bridge&&!f.bridge.off&&!f.capRack){f.capRack=1;f.DEC.push(()=>{try{draw2D()}catch(e){oops('draw2D',e)}})}
  ins.forEach(p=>{if(p.mcrew&&p.sT>0){p.sT-=dt;if(p.sT<=0)p.shout=null}})}
const _step=step;
step=function(){_step();if(state!=='island')return;try{tick(Math.min(.25,DM||.016))}catch(e){oops('tick',e)}};
const _gen=gen;
gen=function(sd){_gen(sd);load()};
const _mk=mkPeople;
mkPeople=function(){_mk();S={seed,free:0,taken:0,n:0};save()};
window.captainRack={state:()=>S,free:v=>{S.free=v?1:0;save()},inside:()=>{const P=curP();return P?capInside(P):null}};
console.log('[capcrow] đã nạp OK (tủ dụng cụ phòng lái, thuyền trưởng cấm động vào)');
})();