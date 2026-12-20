// Grafik für das Drachen-Abenteuer: alles wird in niedriger Auflösung gezeichnet
// und dann pixelig hochskaliert (moderner Pixel-Stil mit weichem Licht).
(function(){
var G = window.GFX = {};
var W = G.W = 480, H = G.H = 270;
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g];}
G.mk = mk;
// ---------- Grundformen ----------
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function ell(g,cx,cy,rx,ry,c){g.fillStyle=c;for(var y=-ry;y<=ry;y++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+0.01))));if(w>0)g.fillRect(Math.round(cx-w),Math.round(cy+y),w*2,1);}}
function circ(g,cx,cy,r,c){ell(g,cx,cy,r,r,c);}
function shadow(g,cx,cy,rx,a){g.globalAlpha=a||0.25;ell(g,cx,cy,rx,Math.max(1,Math.round(rx/3)),'#1a1030');g.globalAlpha=1;}
function tri(g,x1,y1,x2,y2,x3,y3,c){g.fillStyle=c;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x3,y3);g.closePath();g.fill();}
G.px=px;G.ell=ell;G.circ=circ;G.shadow=shadow;G.tri=tri;
function grad(g,x,y,w,h,c1,c2){var gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(x,y,w,h);}
G.grad=grad;
function shade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,gg=(n>>8)&255,b=n&255;function c(v){return Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f))));}return '#'+((1<<24)+(c(r)<<16)+(c(gg)<<8)+c(b)).toString(16).slice(1);}
G.shade=shade;
// ---------- Bilder (Twemoji -> Pixel) ----------
var IMG={};G.IMG=IMG;
G.loadPics=function(cb){var keys=Object.keys(window.AT_PICS),n=keys.length;if(!n)return cb();keys.forEach(function(k){var im=new Image();im.onload=im.onerror=function(){if(--n===0)cb();};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.AT_PICS[k]);IMG[k]=im;});};
var cache={};
function picCanvas(k,size,mode){var key=k+'|'+size+'|'+(mode||'');if(cache[key])return cache[key];var r=mk(size,size),c=r[0],g=r[1];g.imageSmoothingEnabled=true;
  try{g.drawImage(IMG[k],0,0,size,size);}catch(e){}
  if(mode==='sil'){g.globalCompositeOperation='source-in';g.fillStyle='#120a24';g.fillRect(0,0,size,size);}
  cache[key]=c;return c;}
G.pic=function(g,k,x,y,size,mode){if(!IMG[k])return;var c=picCanvas(k,Math.max(4,Math.round(size)),mode);g.drawImage(c,Math.round(x),Math.round(y));};
G.picCanvas=picCanvas;
// ---------- Figuren ----------
function colOf(id){var L=window.AT.COLS;for(var i=0;i<L.length;i++)if(L[i][0]===id)return {m:L[i][2],d:L[i][3],l:L[i][4],id:id};return {m:'#F5C542',d:'#C8961E',l:'#FFE58A',id:'gold'};}
G.colOf=colOf;
var RB=['#FF5E5E','#FFA94D','#FFE066','#69DB7C','#4DABF7','#9775FA'];
// Figur in 32x40-Raster, Füße bei (16,38)
G.charSprite=function(cfg,t,walk){
  var r=mk(40,44),c=r[0],g=r[1],ox=4,oy=2;
  var A=window.AT,C=colOf(cfg.col),hair=A.HAIR[cfg.hair||0][1],skin=A.SKIN[cfg.skin||0],k=cfg.char;
  function P(x,y,w,h,cl){px(g,x+ox,y+oy,w,h,cl);} function E(x,y,rx,ry,cl){ell(g,x+ox,y+oy,rx,ry,cl);}
  var step=walk?Math.floor(t*8)%2:0, bob=walk?(step?1:0):Math.round(Math.sin(t*2)*0.4);
  // hinter dem Körper
  var ex=cfg.extra;
  if(ex==='umhang'||ex==='sternumhang'){var cc=ex==='sternumhang'?'#1d2466':C.d;P(10,17+bob,12,17,cc);P(9,20+bob,14,13,cc);if(ex==='sternumhang'){['#FFE066','#fff'].forEach(function(s,i){P(11+i*7,22+bob,1,1,s);P(14+i*5,28+bob,1,1,s);P(19-i*6,31+bob,1,1,s);});}}
  if(ex==='fluegel'){g.globalAlpha=0.75;E(8,20+bob,5,7,'#BFF3FF');E(24,20+bob,5,7,'#BFF3FF');E(9,27+bob,3,4,'#E3D2FF');E(23,27+bob,3,4,'#E3D2FF');g.globalAlpha=1;}
  if(ex==='drachenfluegel'){var f=Math.round(Math.sin(t*6)*2);tri(g,ox+12,oy+19+bob,ox+1,oy+11+f+bob,ox+4,oy+27+bob,'#7A3CC0');tri(g,ox+20,oy+19+bob,ox+31,oy+11+f+bob,ox+28,oy+27+bob,'#7A3CC0');P(3,12+f+bob,1,12,'#4E1F8A');P(28,12+f+bob,1,12,'#4E1F8A');}
  // Beine
  var boot=(k==='astronaut')?'#E9EEF5':(k==='ritter'?'#8B97A8':'#5A3A2A');
  var lp=(k==='ritter'||k==='astronaut')?C.d:'#3B2A4A';
  P(13,31,2,6-(step?1:0),lp);P(17,31,2,6-(step?0:1),lp);P(12,37-(step?1:0),4,2,boot);P(17,37-(step?0:1),4,2,boot);
  // Körper
  var M=C.m,D=C.d,Lc=C.l,y0=18+bob;
  function main(i){return C.id==='regenbogen'?RB[i%RB.length]:M;}
  if(k==='prinzessin'||k==='fee'){for(var i=0;i<16;i++){var w=6+Math.round(i*0.6);P(16-w,y0+i,w*2,1,main(Math.floor(i/3)));P(16+w-2,y0+i,2,1,D);P(16-w,y0+i,1,1,Lc);}P(12,y0+4,8,1,D);P(14,y0,4,1,Lc);}
  else if(k==='koenig'){for(var j=0;j<18;j++){var w2=6+Math.round(j*0.35);P(16-w2,y0+j,w2*2,1,main(Math.floor(j/3)));P(16+w2-2,y0+j,2,1,D);}P(15,y0,2,18,'#fff');for(var q=0;q<18;q+=3)P(15,y0+q+1,1,1,'#222');P(10,y0+16,12,2,'#fff');P(12,y0+16,1,1,'#222');P(18,y0+17,1,1,'#222');}
  else if(k==='ritter'){P(10,y0,12,13,main(0));P(12,y0+2,8,8,Lc);P(15,y0+3,2,6,'#E04848');P(13,y0+5,6,2,'#E04848');P(20,y0,2,13,D);P(10,y0+11,12,2,'#6B5A3A');}
  else if(k==='pirat'){P(10,y0,12,13,main(0));P(14,y0,4,6,'#fff');P(15,y0+4,2,3,main(0));P(10,y0+9,12,2,'#2B2B2B');P(15,y0+9,2,2,'#F5C542');P(20,y0,2,13,D);P(12,y0+11,8,2,'#3B2A4A');}
  else {P(10,y0,12,13,main(0)==='#C9D2DE'?'#F2F5F9':main(0));P(13,y0+2,6,5,'#4A5C7A');P(14,y0+3,1,1,'#FF5E5E');P(16,y0+3,1,1,'#69DB7C');P(18,y0+3,1,1,'#FFE066');P(20,y0,2,13,D);P(10,y0+10,12,1,D);}
  // Arme
  var sl=(k==='prinzessin'||k==='fee'||k==='koenig')?main(0):main(0);
  P(8,y0+1,2,8,sl);P(22,y0+1,2,8,sl);P(8,y0+9,2,2,k==='astronaut'?'#E9EEF5':skin);P(22,y0+9,2,2,k==='astronaut'?'#E9EEF5':skin);
  // Kopf
  var hy=11+bob;
  var long=(k==='prinzessin'||k==='fee');
  if(long){P(10,hy-2,12,11,hair);}
  E(16,hy,6,6,skin);
  var head=cfg.head;
  if(head!=='helm'&&head!=='drachenhelm'){
    if(long){P(10,hy-6,12,4,hair);P(10,hy-3,2,9,hair);P(20,hy-3,2,9,hair);E(16,hy-4,6,3,hair);}
    else if(head!=='raumhelm'||true){E(16,hy-4,6,3,hair);P(10,hy-4,2,3,hair);P(20,hy-4,2,3,hair);}
    if(k==='koenig'){P(12,hy+3,8,4,hair);P(13,hy+7,6,1,hair);P(14,hy+3,4,1,skin);}
    // Gesicht
    P(13,hy,2,2,'#2B1B3A');P(18,hy,2,2,'#2B1B3A');P(13,hy,1,1,'#fff');P(18,hy,1,1,'#fff');
    P(11,hy+2,2,1,'#FF9EB5');P(20,hy+2,2,1,'#FF9EB5');if(k!=='koenig')P(15,hy+3,3,1,'#C2566E');
    if(k==='pirat'){P(17,hy-1,4,3,'#111');P(10,hy-2,12,1,'#111');}
  }
  // Kopfschmuck
  if(head==='krone'||head==='regenbogenkrone'){var cr=head==='krone'?['#F5C542','#C8961E']:null;for(var x=0;x<10;x++){var hh=(x%3===1)?4:2;P(11+x,hy-8-hh+2,1,hh+1,cr?cr[0]:RB[x%6]);}P(11,hy-7,10,2,cr?cr[1]:'#fff');P(15,hy-9,2,2,'#FF5E8A');}
  else if(head==='diadem'){P(11,hy-6,10,1,'#EEF2F7');P(15,hy-8,2,2,'#5DD6FF');P(13,hy-7,1,1,'#EEF2F7');P(18,hy-7,1,1,'#EEF2F7');}
  else if(head==='blumen'){var fc=['#FF6B9E','#FFE066','#9775FA','#69DB7C','#FF8A5B'];for(var b=0;b<6;b++)P(10+b*2,hy-6+(b%2),2,2,fc[b%5]);}
  else if(head==='helm'){E(16,hy-1,7,7,'#C9D2DE');P(9,hy-1,14,1,'#8B97A8');P(11,hy+1,10,2,'#2B2B3A');P(12,hy+1,1,1,'#88A');P(15,hy-9,2,3,'#E04848');P(17,hy-10,3,2,'#E04848');P(20,hy-3,2,6,'#8B97A8');}
  else if(head==='drachenhelm'){E(16,hy-1,7,7,'#7A3CC0');P(11,hy+1,10,2,'#2B1B3A');P(12,hy+1,1,1,'#FFD23F');P(19,hy+1,1,1,'#FFD23F');tri(g,ox+11,oy+hy-5,ox+8,oy+hy-12,ox+13,oy+hy-6,'#E9DFFF');tri(g,ox+21,oy+hy-5,ox+24,oy+hy-12,ox+19,oy+hy-6,'#E9DFFF');}
  else if(head==='piratenhut'){P(7,hy-6,18,3,'#1E1E24');P(10,hy-10,12,5,'#1E1E24');P(15,hy-9,2,2,'#fff');P(7,hy-5,18,1,'#F5C542');}
  else if(head==='raumhelm'){g.globalAlpha=0.35;E(16,hy,9,9,'#BDEBFF');g.globalAlpha=1;P(11,hy-6,2,3,'#fff');P(13,hy-7,2,1,'#fff');P(9,hy+7,14,2,'#C9D2DE');}
  // vorne
  if(ex==='schild'){E(8,y0+7,4,5,C.d);E(8,y0+7,3,4,'#F5C542');P(7,y0+5,2,5,'#E04848');P(6,y0+6,4,2,'#E04848');}
  if(ex==='stab'){P(23,y0+2,1,9,'#C98A3A');P(22,y0,3,3,'#FFE066');P(21,y0+1,5,1,'#FFE066');P(23,y0-1,1,5,'#FFE066');}
  if(ex==='zepter'){P(23,y0-1,1,12,'#F5C542');circ(g,ox+23,oy+y0-2,2,'#FF5E8A');}
  if(ex==='fernrohr'){P(22,y0+6,8,2,'#8A5A2A');P(28,y0+5,3,4,'#C98A3A');}
  return c;
};
G.drawChar=function(g,cfg,cx,by,scale,t,walk,flip){var s=G.charSprite(cfg,t,walk);var w=40*scale,h=44*scale;
  shadow(g,cx,by,8*scale,0.3);g.save();if(flip){g.translate(cx,0);g.scale(-1,1);g.translate(-cx,0);}
  g.drawImage(s,Math.round(cx-20*scale),Math.round(by-40*scale),w,h);g.restore();};
// ---------- Drache ----------
var DCOL={1:{b:'#C9A3F5',d:'#A57AE0',bl:'#F3E4FF',w:'#E2CCFF',e:'cute'},2:{b:'#9B5FE0',d:'#7440B8',bl:'#E2C8FF',w:'#B98CF0',e:'cheeky'},3:{b:'#5B1E9E',d:'#3C0F70',bl:'#B07CF0',w:'#7A3CC0',e:'evil'}};
G.dragonSprite=function(lvl,t,mood){
  var r=mk(110,90),c=r[0],g=r[1],C=DCOL[lvl],f=Math.sin(t*5);
  // Schwanz
  for(var i=0;i<14;i++){var tx=30-i*2,ty=62+Math.sin(i*0.5+t*2)*3-i*0.6;circ(g,tx,ty,Math.max(1,5-i*0.3),C.d);}
  if(lvl===3)tri(g,4,52,0,46,8,50,'#E9DFFF');
  // Flügel
  var wy=Math.round(f*7);
  tri(g,48,38,20,12+wy,38,52,C.w);tri(g,48,38,30,8+wy,58,44,C.w);
  g.globalAlpha=0.5;px(g,30,14+wy,1,28,C.d);px(g,38,12+wy,1,28,C.d);g.globalAlpha=1;
  // Körper
  ell(g,52,58,20,16,C.b);ell(g,55,62,12,11,C.bl);ell(g,62,52,6,8,C.b);
  // Rückenstacheln
  var sp=lvl===1?2:lvl===2?4:7;for(var s=0;s<sp;s++){var sx=38+s*4,sy=43-Math.sin(s/sp*3)*2;tri(g,sx,sy+3,sx+2,sy-(lvl===3?6:3),sx+4,sy+3,lvl===3?'#2A0A50':'#F7B2E0');}
  // Beine
  px(g,40,70,6,8,C.d);px(g,58,70,6,8,C.d);px(g,39,77,8,2,'#2A1A40');px(g,57,77,8,2,'#2A1A40');
  // Hals & Kopf
  ell(g,66,42,6,10,C.b);var hx=72,hy=28+(mood==='sad'?4:0);
  ell(g,hx,hy,lvl===1?14:12,lvl===1?12:10,C.b);ell(g,hx+10,hy+4,8,6,C.b);ell(g,hx+11,hy+6,6,3,C.bl);
  px(g,hx+15,hy+2,2,1,'#2A1A40');
  // Hörner
  if(lvl>=2){var hl=lvl===3?9:5;tri(g,hx-6,hy-8,hx-10,hy-8-hl,hx-2,hy-9,'#F3E9FF');tri(g,hx+2,hy-9,hx+2,hy-10-hl,hx+6,hy-9,'#F3E9FF');}
  else{circ(g,hx-5,hy-11,2,'#FFC7EC');circ(g,hx+3,hy-12,2,'#FFC7EC');}
  // Augen
  if(C.e==='cute'||mood==='happy'||mood==='sad'){var ey=hy-2;circ(g,hx-4,ey,4,'#fff');circ(g,hx+4,ey,4,'#fff');circ(g,hx-3,ey+1,2,'#2A1A40');circ(g,hx+5,ey+1,2,'#2A1A40');px(g,hx-3,ey,1,1,'#fff');px(g,hx+5,ey,1,1,'#fff');
    if(lvl===3){px(g,hx-8,ey-5,6,1,'#2A0A50');px(g,hx+2,ey-5,6,1,'#2A0A50');}}
  else if(C.e==='cheeky'){var ey2=hy-2;ell(g,hx-4,ey2,4,3,'#fff');ell(g,hx+4,ey2,4,3,'#fff');px(g,hx-5,ey2,3,2,'#2A1A40');px(g,hx+3,ey2,3,2,'#2A1A40');px(g,hx-8,ey2-3,8,1,C.d);px(g,hx,ey2-4,8,1,C.d);}
  else{var ey3=hy-2;tri(g,hx-8,ey3-2,hx,ey3,hx-8,ey3+2,'#FFD23F');tri(g,hx+8,ey3-2,hx,ey3,hx+8,ey3+2,'#FFD23F');px(g,hx-5,ey3-1,2,2,'#E0301E');px(g,hx+3,ey3-1,2,2,'#E0301E');
    g.globalAlpha=0.35+0.2*Math.sin(t*6);circ(g,hx-4,ey3,6,'#FFD23F');circ(g,hx+4,ey3,6,'#FFD23F');g.globalAlpha=1;}
  // Mund
  if(mood==='happy'){px(g,hx+6,hy+8,8,1,'#2A1A40');px(g,hx+5,hy+7,1,1,'#2A1A40');px(g,hx+14,hy+7,1,1,'#2A1A40');circ(g,hx-8,hy+4,2,'#FF9EB5');}
  else if(mood==='sad'){px(g,hx+7,hy+9,6,1,'#2A1A40');px(g,hx+6,hy+10,1,1,'#2A1A40');px(g,hx+13,hy+10,1,1,'#2A1A40');circ(g,hx-6,hy+4+((t*20)%8),1,'#7FD8FF');}
  else if(lvl===3){for(var z=0;z<4;z++)tri(g,hx+6+z*3,hy+8,hx+7+z*3,hy+11,hx+8+z*3,hy+8,'#fff');g.globalAlpha=0.4;circ(g,hx+22+((t*30)%10),hy+2-((t*30)%10)*0.5,3,'#9a9a9a');g.globalAlpha=1;}
  else if(lvl===2){px(g,hx+7,hy+8,7,1,'#2A1A40');px(g,hx+13,hy+7,1,1,'#2A1A40');px(g,hx+10,hy+9,2,2,'#FF7FA0');}
  else {px(g,hx+8,hy+8,5,1,'#2A1A40');circ(g,hx-8,hy+4,2,'#FF9EB5');circ(g,hx+16,hy+6,1,'#FF9EB5');}
  return c;
};
G.drawDragon=function(g,lvl,cx,by,scale,t,mood,flip){var s=G.dragonSprite(lvl,t,mood);var sc=scale*(lvl===1?0.85:lvl===2?1:1.15);
  shadow(g,cx,by,26*sc,0.25);g.save();if(flip){g.translate(cx,0);g.scale(-1,1);g.translate(-cx,0);}g.drawImage(s,Math.round(cx-55*sc),Math.round(by-80*sc),Math.round(110*sc),Math.round(90*sc));g.restore();};
// ---------- Landschaft ----------
function tree(g,x,y,s,c1,c2){shadow(g,x,y,6*s,0.25);px(g,x-1*s,y-6*s,2*s,6*s,'#6B4A2A');circ(g,x,y-10*s,6*s,c1||'#3E9E5A');circ(g,x-3*s,y-12*s,4*s,c2||'#5BC274');circ(g,x+2*s,y-14*s,3*s,c2||'#5BC274');}
function pine(g,x,y,s,c){shadow(g,x,y,5*s,0.25);px(g,x-1,y-4*s,2,4*s,'#5A3A22');tri(g,x-6*s,y-4*s,x,y-16*s,x+6*s,y-4*s,c||'#2F7A4A');tri(g,x-5*s,y-9*s,x,y-20*s,x+5*s,y-9*s,G.shade(c||'#2F7A4A',0.15));}
G.tree=tree;G.pine=pine;
function cloud(g,x,y,s){g.globalAlpha=0.9;circ(g,x,y,5*s,'#fff');circ(g,x+6*s,y-2*s,6*s,'#fff');circ(g,x+12*s,y,5*s,'#fff');px(g,x,y,12*s,5*s,'#fff');g.globalAlpha=1;}
G.cloud=cloud;
G.castle=function(g,x,y,s,stones){s=s||1;shadow(g,x,y,30*s,0.3);
  var wall='#E7DDF5',dk='#BBA9D8',rf='#7B5CD6';
  px(g,x-24*s,y-26*s,48*s,26*s,wall);px(g,x+14*s,y-26*s,10*s,26*s,dk);
  for(var i=0;i<6;i++)px(g,x-24*s+i*8*s,y-30*s,5*s,4*s,wall);
  [-28,20].forEach(function(o){px(g,x+o*s,y-40*s,10*s,40*s,wall);px(g,x+(o+7)*s,y-40*s,3*s,40*s,dk);tri(g,x+(o-2)*s,y-40*s,x+(o+5)*s,y-54*s,x+(o+12)*s,y-40*s,rf);});
  px(g,x-6*s,y-50*s,12*s,50*s,wall);px(g,x+3*s,y-50*s,3*s,50*s,dk);tri(g,x-9*s,y-50*s,x,y-68*s,x+9*s,y-50*s,rf);px(g,x,y-76*s,1,8*s,'#5A3A22');px(g,x+1,y-76*s,6*s,4*s,'#FF6B9E');
  px(g,x-5*s,y-14*s,10*s,14*s,'#6B4A8A');circ(g,x,y-14*s,5*s,'#6B4A8A');
  [[-22,-32],[24,-32],[-2,-40]].forEach(function(p){px(g,x+p[0]*s,y+p[1]*s,3*s,4*s,'#FFE7A0');});
  if(stones){var cols=['#FF5E8A','#4DABF7','#69DB7C','#FFD43B','#B07CF0'];for(var k=0;k<5;k++){if(stones[k]){g.globalAlpha=0.35;circ(g,x+(k-2)*5*s,y-58*s,4*s,cols[k]);g.globalAlpha=1;G.gem(g,x+(k-2)*5*s,y-58*s,2*s,cols[k]);}}}
};
G.gem=function(g,x,y,r,c){tri(g,x-r,y,x,y-r*1.4,x+r,y,G.shade(c,0.35));tri(g,x-r,y,x,y+r*1.6,x+r,y,c);px(g,x-1,y-r*0.6,1,1,'#fff');};
G.vignette=function(g,a){var gr=g.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.85);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(10,0,30,'+(a||0.45)+')');g.fillStyle=gr;g.fillRect(0,0,W,H);};
G.light=function(g,x,y,r,c,a){var gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a||0.5;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;};
// Szenen für die Stationen
G.scene=function(g,name,t){
  var day=['#8FD3FF','#DDF3FF'],grass='#7BCB6E',grass2='#5FAE5A';
  if(name==='sterne'){grad(g,0,0,W,H,'#0E0B3A','#3B2A7A');for(var i=0;i<70;i++){var sx=(i*97)%W,sy=(i*53)%150,b=0.5+0.5*Math.sin(t*2+i);g.globalAlpha=b;px(g,sx,sy,1,1,'#fff');}g.globalAlpha=1;
    ell(g,240,300,320,110,'#2A4A3A');ell(g,90,280,140,70,'#24402F');ell(g,400,285,140,70,'#24402F');for(var p=0;p<8;p++)pine(g,30+p*60,200+(p%2)*6,1.2,'#1E4A35');G.vignette(g,0.5);return;}
  if(name==='muster'){grad(g,0,0,W,H,'#241A4A','#4A3A7A');for(var k=0;k<14;k++){var cx=(k*61)%W,cy=40+(k*37)%120,cc=['#B07CF0','#4DABF7','#FF6B9E','#69DB7C'][k%4];g.globalAlpha=0.5;G.gem(g,cx,cy,6,cc);g.globalAlpha=1;}
    ell(g,240,290,300,100,'#3A2E5E');G.light(g,240,120,180,'#B07CF0',0.35);G.vignette(g,0.55);return;}
  grad(g,0,0,W,170,day[0],day[1]);cloud(g,60+((t*4)%520)-40,40,1.2);cloud(g,300+((t*3)%520)-260,25,1);
  // Hügel
  ell(g,80,190,180,60,'#9EDB8C');ell(g,400,195,200,60,'#9EDB8C');px(g,0,170,W,100,grass);grad(g,0,170,W,100,grass,grass2);
  if(name==='wald'){for(var w=0;w<9;w++)pine(g,20+w*55,175+(w%2)*8,1.6,w%2?'#2F7A4A':'#3C8A55');for(var w2=0;w2<5;w2++)tree(g,40+w2*100,250,1.3);G.light(g,240,40,200,'#FFF2B0',0.25);}
  else if(name==='markt'){var sc=['#FF6B6B','#4DABF7','#FFD43B','#69DB7C'];for(var m=0;m<4;m++){var mx=40+m*115;px(g,mx,150,90,40,'#C98A5A');px(g,mx,150,90,4,'#8A5A2A');for(var st=0;st<6;st++)px(g,mx-4+st*16,128,16,22,st%2?sc[m]:'#fff');px(g,mx-4,128,96,3,G.shade(sc[m],-0.2));}}
  else if(name==='bruecke'){px(g,0,190,W,50,'#4DA8E8');for(var wv=0;wv<20;wv++)px(g,(wv*29+t*20)%W,200+(wv%4)*9,8,1,'#BDE9FF');}
  else if(name==='muehle'){var mx2=70,my=170;px(g,mx2-14,my-60,28,60,'#E9D8B8');tri(g,mx2-18,my-60,mx2,my-80,mx2+18,my-60,'#B5533C');g.save();g.translate(mx2,my-58);g.rotate(t*1.2);for(var a=0;a<4;a++){g.rotate(Math.PI/2);px(g,-2,-40,4,40,'#7A5A3A');px(g,2,-38,8,30,'#F2EEE2');}g.restore();circ(g,mx2,my-58,3,'#5A3A22');
    px(g,300,140,170,6,'#8A5A2A');for(var fz=0;fz<9;fz++)px(g,300+fz*20,140,3,30,'#8A5A2A');}
  else if(name==='hexe'){var hx=80;px(g,hx-28,120,56,50,'#8A6A4A');tri(g,hx-36,122,hx,70,hx+36,122,'#6B3FA0');px(g,hx-8,145,16,25,'#3A2A1A');px(g,hx+12,132,10,10,'#FFE066');ell(g,380,200,30,10,'#2A2A2A');ell(g,380,192,26,12,'#3A3A3A');g.globalAlpha=0.7;for(var bb=0;bb<5;bb++)circ(g,370+bb*5,180-((t*15+bb*7)%30),2,'#69DB7C');g.globalAlpha=1;G.light(g,380,185,60,'#69DB7C',0.4);}
  else if(name==='turm'){px(g,40,30,50,145,'#D8CDEA');px(g,78,30,12,145,'#B3A2D0');for(var tw=0;tw<4;tw++)px(g,40+tw*14,22,8,8,'#D8CDEA');px(g,58,60,10,14,'#5A4A7A');px(g,58,110,10,14,'#5A4A7A');}
  else if(name==='see'){ell(g,240,215,230,45,'#3F9BE0');ell(g,240,212,215,38,'#5DB6F5');for(var wv2=0;wv2<24;wv2++)px(g,40+(wv2*37+t*12)%400,190+(wv2%5)*9,7,1,'#CFEFFF');for(var sh=0;sh<6;sh++)px(g,20+sh*80,172,3,14,'#4A8A3A');}
  else if(name==='tor'){G.castle(g,240,175,1.6);}
  else if(name==='hoehle'){grad(g,0,0,W,H,'#3A2A5A','#7A5A8A');ell(g,240,240,300,140,'#5A4A6A');ell(g,240,200,90,70,'#1A1028');for(var rk=0;rk<8;rk++)circ(g,30+rk*60,250-(rk%3)*8,12,'#4A3A5A');}
  G.vignette(g,0.35);
};
// Weltkarte: Wegpunkte
G.mapBg=function(g,t){grad(g,0,0,W,H,'#9BDB82','#6FBF6A');
  for(var i=0;i<40;i++){var x=(i*71)%W,y=(i*43)%H;g.globalAlpha=0.25;px(g,x,y,3,1,'#4E9E4A');}g.globalAlpha=1;
  // Fluss
  g.strokeStyle='#5DB6F5';g.lineWidth=10;g.beginPath();g.moveTo(150,0);g.bezierCurveTo(180,80,120,150,200,270);g.stroke();g.strokeStyle='#8FD3FF';g.lineWidth=3;g.stroke();
  for(var k=0;k<6;k++)pine(g,20+k*16,250-(k%2)*6,1,'#2F7A4A');for(var k2=0;k2<5;k2++)pine(g,420+k2*14,30+(k2%2)*8,1,'#2F7A4A');
  cloud(g,(t*6)%560-60,20,1);
};
G.icon=function(g,name,x,y,t,done){shadow(g,x,y+2,14,0.3);
  if(name==='wald'){pine(g,x-6,y,1,'#2F7A4A');pine(g,x+5,y+1,1.2,'#3C8A55');circ(g,x,y-2,2,'#E85A5A');}
  else if(name==='markt'){px(g,x-10,y-8,20,8,'#C98A5A');for(var s=0;s<5;s++)px(g,x-11+s*5,y-14,5,6,s%2?'#FF6B6B':'#fff');}
  else if(name==='bruecke'){px(g,x-14,y-4,28,4,'#8A5A2A');for(var b=0;b<5;b++)px(g,x-12+b*6,y-8,2,8,'#6B4A2A');}
  else if(name==='muehle'){px(g,x-4,y-14,8,14,'#E9D8B8');g.save();g.translate(x,y-13);g.rotate(t);for(var a=0;a<4;a++){g.rotate(Math.PI/2);px(g,-1,-10,2,10,'#7A5A3A');}g.restore();}
  else if(name==='hexe'){px(g,x-7,y-10,14,10,'#8A6A4A');tri(g,x-10,y-10,x,y-20,x+10,y-10,'#6B3FA0');}
  else if(name==='turm'){px(g,x-4,y-22,8,22,'#D8CDEA');tri(g,x-6,y-22,x,y-30,x+6,y-22,'#7B5CD6');}
  else if(name==='see'){ell(g,x,y-3,13,5,'#5DB6F5');px(g,x-4,y-4,3,1,'#CFEFFF');}
  else if(name==='sterne'){ell(g,x,y-5,13,8,'#2A2266');for(var st=0;st<5;st++)px(g,x-9+st*4,y-8+(st%2)*3,1,1,'#FFE066');}
  else if(name==='tor'){px(g,x-10,y-14,20,14,'#E7DDF5');px(g,x-4,y-8,8,8,'#6B4A8A');px(g,x-12,y-18,5,18,'#E7DDF5');px(g,x+7,y-18,5,18,'#E7DDF5');}
  else if(name==='muster'){G.gem(g,x-5,y-6,4,'#B07CF0');G.gem(g,x+4,y-8,5,'#4DABF7');G.gem(g,x+1,y-2,3,'#FF6B9E');}
  else if(name==='schloss'){G.castle(g,x,y,0.45);}
  else if(name==='hoehle'){ell(g,x,y-6,16,12,'#6A5A7A');ell(g,x,y-3,7,6,'#1A1028');}
  if(done){G.gem(g,x+12,y-20,4,'#FFD43B');}
};
})();
