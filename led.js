// Draws amber dot-matrix text into a display window in a photo.
(function(){
const F={A:"0E11111F111111",B:"1E11111E11111E",C:"0E11101010110E",D:"1E11111111111E",E:"1F10101E10101F",F:"1F10101E101010",G:"0E11101711110F",H:"1111111F111111",I:"0E04040404040E",J:"0702020202120C",K:"11121418141211",L:"1010101010101F",M:"111B1515111111",N:"11111915131111",O:"0E11111111110E",P:"1E11111E101010",Q:"0E11111115120D",R:"1E11111E141211",S:"0F10100E01011E",T:"1F040404040404",U:"1111111111110E",V:"11111111110A04",W:"11111115151B11",X:"11110A040A1111",Y:"11110A04040404",Z:"1F01020408101F","0":"0E11131519110E","1":"040C040404040E","2":"0E11010204081F","3":"1F02040201110E","4":"02060A121F0202","5":"1F101E0101110E","6":"0608101E11110E","7":"1F010204080808","8":"0E11110E11110E","9":"0E11110F01020C","!":"04040404040004","?":"0E110102040004",".":"00000000000C0C",",":"000000000C0408","'":"0C040800000000","-":"0000001F000000","+":"0004041F040400",":":"000C0C000C0C00","/":"00010204081000","$":"040F140E051E04","%":"18190204081303","&":"0C12140815120D","#":"0A0A1F0A1F0A0A","*":"0004150E150400","(":"02040808080402",")":"08040202020408"," ":"00000000000000"};
function columns(s){const c=[];for(const ch of s.toUpperCase()){const h=F[ch]||F["?"];const nar=(ch==="'"||ch===".")?[1,4]:ch===" "?[0,3]:[0,5];for(let x=nar[0];x<nar[1];x++){let b=0;for(let r=0;r<7;r++)if(parseInt(h.substr(r*2,2),16)>>(4-x)&1)b|=1<<r;c.push(b)}c.push(0)}c.pop();return c}
// Safari has no canvas blur filter, so it gets a soft sprite instead
const BLUR='filter' in CanvasRenderingContext2D.prototype;let sprite;
function glow(){if(sprite)return sprite;sprite=document.createElement('canvas');sprite.width=sprite.height=64;const g=sprite.getContext('2d'),G=g.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,'rgba(255,130,25,1)');G.addColorStop(.4,'rgba(255,120,20,.4)');G.addColorStop(1,'rgba(255,110,10,0)');g.fillStyle=G;g.fillRect(0,0,64,64);return sprite}
// q: [TL,TR,BR,BL] -> maps unit square to quad (projective)
function homog(q){const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,d=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/d,h=(dx1*dy3-dx3*dy1)/d,a=x1-x0+g*x1,b=x3-x0+h*x3,e=y1-y0+g*y1,f=y3-y0+h*y3;return(u,v)=>{const w=g*u+h*v+1;return[(a*u+b*v+x0)/w,(e*u+f*v+y0)/w]}}
// opts: text, cols, k (canvas px per image px), scroll (columns, or null = centred), shown (0..1 wipe), bright (0..1)
function drawLED(ctx,q,o){const H=homog(q),cols=o.cols||60,rows=11,k=o.k||1,br=o.bright==null?1:o.bright;
 ctx.save();ctx.beginPath();q.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();
 const g=ctx.createLinearGradient(q[0][0],q[0][1],q[3][0],q[3][1]);g.addColorStop(0,'#1d0f08');g.addColorStop(.25,'#2e1a10');g.addColorStop(1,'#3a2216');
 ctx.filter=`blur(${1.2*k}px)`;ctx.fillStyle=g;ctx.fill();ctx.filter='none';ctx.clip();
 const p0=H(.5,.5),p1=H(.5+1/cols,.5),r=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*.43;
 const c=columns(o.text||''),off=o.scroll==null?Math.round((cols-c.length)/2):Math.round(cols-o.scroll);
 const lit=[],un=[];const wipe=o.shown==null?1:o.shown;
 for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){const b=c[x-off],on=b!=null&&y>=2&&y<9&&(b>>(y-2)&1)&&(x-off)<c.length*wipe;(on?lit:un).push(H((x+.5)/cols,(y+.5)/rows))}
 const dots=(a,rad)=>{ctx.beginPath();for(const[x,y]of a){ctx.moveTo(x+rad,y);ctx.arc(x,y,rad,0,7)}ctx.fill()};
 if(r*(o.fs||1)>1.6){ctx.fillStyle='rgba(255,170,80,.028)';dots(un,r*.8)}
 if(lit.length&&br>0){ctx.globalAlpha=br;ctx.globalCompositeOperation='lighter';
  if(BLUR){
  ctx.filter=`blur(${r*4*(o.fs||1)}px)`;ctx.fillStyle='rgba(255,120,20,.75)';dots(lit,r*2.2);
  ctx.filter=`blur(${r*1.1*(o.fs||1)}px)`;ctx.fillStyle='rgba(255,140,30,.9)';dots(lit,r*1.45);ctx.filter='none';
  }else{const S=glow(),a=r*7,b=r*3.2;ctx.globalAlpha=br*.16;for(const[x,y]of lit)ctx.drawImage(S,x-a,y-a,2*a,2*a);ctx.globalAlpha=br*.6;for(const[x,y]of lit)ctx.drawImage(S,x-b,y-b,2*b,2*b);ctx.globalAlpha=br}
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#ffbf5e';dots(lit,r*1.2);ctx.fillStyle='#ffe7b0';dots(lit,r*.8)}
 ctx.restore()}
window.ChattyLED={draw:drawLED,width:s=>columns(s).length};
})();
