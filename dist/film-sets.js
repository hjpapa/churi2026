// Painted backdrops for the widescreen stage. Render once for each place and
// time of day. The same grain, distant trees and worn timbers recur on replay.
export function drawSet(c, place, light = 'day') {
  const W = 1280, H = 640;
  const rain = light === 'rain', dark = light === 'night', dusk = light === 'dusk';
  const ink = '#432727', oak = '#78412b', amber = '#f3b86b';
  const outdoor = place === 'alley' || place === 'street';
  const street = place === 'street';
  const green = street || light === 'summer';
  let seed = 3451;
  function rnd(n = 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed * (n / 4294967296);
  }
  function at(x,y,sx,sy,draw) {
    c.save(); c.translate(x,y); c.scale(sx,sy); draw(); c.restore();
  }
  function gradient(g, colors) {
    colors.forEach((color,i) => g.addColorStop(i / (colors.length-1), color));
    return g;
  }
  const sky = (y,end,...colors) => gradient(c.createLinearGradient(0,y,0,end),colors);
  const side = (x,end,...colors) => gradient(c.createLinearGradient(x,0,end,0),colors);
  function box(x,y,w,h,color) {
    c.fillStyle=color; c.fillRect(x,y,w,h);
  }
  function stroke(color,width) {
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function path(points) {
    c.beginPath(); c.moveTo(points[0],points[1]);
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  }
  function line(color,width,...points) {
    path(points); stroke(color,width);
  }
  function fill(color,border,width=1.5) {
    c.closePath(); c.fillStyle=color; c.fill();
    if (border) stroke(border,width);
  }
  function poly(color,...points) { path(points); fill(color); }
  function ellipse(x,y,rx,ry,color,angle=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,Math.PI*2); fill(color);
  }
  function bloom(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,g);
  }
  function timber(x,y,w,h) {
    const upright = h>w;
    box(x,y,w,h,ink);
    box(x+2,y+2,w-4,h-4,upright ? side(x,x+w,oak,'#9e5937','#5b3329') : sky(y,y+h,'#9b5734',oak,'#542e21'));
    if(upright) box(x+2,y+1,2,h-2,'#e19356a0');
    else box(x+2,y+1,w-3,2,'#e193569e');
    for(let i=0;i<(w+h)/13;i++){
      const b=rnd(.74),a=.15+rnd(.7),d=.02+rnd(.22);
      const p = upright ? [x+a*w,y+b*h,x+a*w+rnd(3)-1,y+(b+d)*h] :
        [x+b*w,y+a*h,x+(b+d)*w,y+a*h+1];
      line(rnd()>.33?'#32101b5e':'#ffc47f50',rnd(1.4)+.3,...p);
    }
  }

  // Layered deciduous branches. The little broken clusters let the sky show through.
  function branch(x,y,u,v,width) {
    if(width < 5) {
      const autumn = ['#883e25','#bb5120','#dc6620','#ee8526','#efa52a','#f8c74d','#ffe895'];
      const summer = ['#30483b','#537045','#758439','#8c9939','#a9a840','#c8cb4f','#ddd77d'];
      const palette=green?summer:autumn;
      const size=width*10;
      const color = Math.floor(rnd(3));
      for(let i=0;i<21;i++){
        const a = rnd(6.28), r = rnd(size);
        const xx=u+Math.cos(a)*r*1.6, yy=v+Math.sin(a)*r;
        const k=color+Math.round((1-(yy-v)/size)*1.8);
        const leaf=palette[k];
        ellipse(xx,yy,3+rnd(size*.4),3+rnd(size*.18),leaf,rnd(2)-1);
        if(i%2===0) ellipse(xx-5,yy-5,4+rnd(4),2,palette[Math.min(6,k+1)],rnd(3)-1.5);
      }
      return;
    }
    line('#603328',width,x,y,u,v);
    line('#ce7841',width*.11,x-1,y-width*.26,u,v-width*.3);
    const d=Math.atan2(v-y,u-x), len=Math.hypot(v-y,u-x);
    for (let i=-1;i<=1;i++) {
      const a=d+i*(.28+rnd(.68)), l=len*(.53+rnd(.27));
      branch(u,v,u+Math.cos(a)*l,v+Math.sin(a)*l,width*(.5+rnd(.18)));
    }
  }
  function hills(vx) {
    const color=dark ? ['#142040','#304365','#696071'] : rain ? ['#738a98','#bec6b8','#f6ecc9'] :
      dusk ? ['#86506b','#ff9b59','#ffec9f'] : ['#65a4ae','#c6dbc1','#ffdf96'];
    box(0,0,W,H,sky(0,316,...color));
    if(!rain) {
      bloom(vx,158,310,dark ? '#a5eff646':'#fff5b2ee');
      ellipse(vx,153,dark?24:41,dark?24:41,dark?'#faedc0':'#fffacf');
    }
    for(let n=0;n<12;n++) {
      const x=130+rnd(820), y=64+rnd(149);
      for(let i=0;i<9;i++)ellipse(x+rnd(160),y-rnd(7),12+rnd(84),rnd(7)+2,dark?'#2443693a':'#ffedd452');
    }
    for(let row=0;row<3;row++) {
      const coords=[0,383];
      for(let x=0;x<=W+4;x+=4){
        const y=198+row*34+21*Math.sin((x+168*row)/63)+8*Math.sin(x/21+row)+3*Math.sin(x/6)+rnd(5);
        coords.push(x,y);
      }
      poly((dark?['#39465b','#2d3d56','#23303c']:['#91a198','#708c81','#596f65'])[row],...coords,W,384);
    }
    for(let i=0;i<30;i++){
      const x=vx-245+rnd(550),y=255+rnd(69),w=45+rnd(52);
      box(x,y,w,78,'#e5b978');
      poly('#50454a',x-8,y,x+8,y-10,x+w-12,y-10,x+w+10,y);
      box(x+6,y+2,w-12,10,'#74524b');
    }
    if (!dark) bloom(vx+22,271,237,'#fff6c2d0');
  }
  // A foreshortened row of Korean tiled eaves above plaster and timber bays.
  // Orient local x outwards from the vanishing point on either side of the lane.
  function facade(start,end,shop,high) {
    const foot=x=>300+.31*x, lintel=x=>300-(high ? .395 : .237)*x;
    const sy=x=>x*.0015;
    const body=shop?'#deab6d':'#e5b97d';
    const n=Math.max(1,Math.round((end-start)/88));
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=a+(end-start)/n;
      path([a,foot(a),a,lintel(a),b,lintel(b),b,foot(b)]);
      fill(sky(lintel(b),foot(b),'#5e3740',body,'#cf935f'),ink,1.8);
      const panel=shop || (j%3===1 && !high);
      if(panel) {
        const top=x=>lintel(x)+sy(x)*83, bot=x=>foot(x)-sy(x)*44;
        poly(ink,a,top(a),b,top(b),b,bot(b),a,bot(a));
        const glow=dark?'#ffbf63':shop?'#dea766':'#936253';
        poly(glow,a+2,top(a)+7*sy(a),b-2,top(b)+7*sy(b),b-2,bot(b)-58*sy(b),a+2,bot(a)-58*sy(a));
        for(let i=1;i<6;i++){
          const x=a+(b-a)*i/6;
          line('#61372b',1.6*sy(x),x,top(x),x,bot(x)-56*sy(x));
        }
        for(let i=1;i<11;i++){
          const l=x=>top(x)+(bot(x)-top(x)-58*sy(x))*i/11;
          line('#78412c',1.6*sy(a),a,l(a),b,l(b));
        }
        for(let i=0;i<3;i++){
          const x=a+(b-a)*i/3;
          box(x+1,bot(x)-49*sy(x),(b-a)/3-2,40*sy(x),'#79402e');
        }
      }else {
        for(let i=0;i<40;i++) {
          const x=a+rnd(b-a), y=lintel(x)+rnd(foot(x)-lintel(x));
          ellipse(x,y,rnd(4)+1,rnd(2)+.4,'#9c502526');
        }
      }
      timber(a,lintel(a),Math.max(5,13*sy(a)),foot(a)-lintel(a));
      for(const dy of [39,61]) {
        line(ink,8*sy(a),a,lintel(a)+dy*sy(a),b,lintel(b)+dy*sy(b));
        line(amber,1.6*sy(a),a,lintel(a)+(dy-3)*sy(a),b,lintel(b)+(dy-3)*sy(b));
      }
      if (shop && j%4===1 && sy(a)>.23) {
        const y=lintel(a)+sy(a)*65;
        line(ink,2,a,y,a-42*sy(a),y-6);
        ellipse(a-36*sy(a),y+18*sy(a),13*sy(a),22*sy(a),'#b64023');
        ellipse(a-39*sy(a),y+14*sy(a),7*sy(a),17*sy(a),'#ffbf52');
        box(a-41*sy(a),y+38*sy(a),9*sy(a),7*sy(a),ink);
      }
    }
    const base=x=>foot(x)-33*sy(x);
    poly('#72635a',start,base(start),end,base(end),end,foot(end),start,foot(start));
    line('#ae9270',3,start,base(start),end,base(end));
    for(let x=start;x<end;x+=30+rnd(10)) line('#32282b',1.5,x,base(x),x+4,foot(x));
    const out=x=>lintel(x)-5*sy(x);
    const ridge=x=>lintel(x)-68*sy(x);
    const a=start, b=end, e=a-32*sy(a);
    poly('#52302b',e,out(a),b,out(b),b,lintel(b)+42*sy(b),a,lintel(a)+41*sy(a));
    for(let x=a;x<b;x+=9) {
      line('#b15d35',4*sy(x),x-18*sy(x),out(x),x+5,lintel(x)+35*sy(x));
      ellipse(x-10*sy(x),out(x)+6*sy(x),3*sy(x),4*sy(x),amber);
    }
    c.beginPath(); c.moveTo(e-14*sy(a),out(a)-21*sy(a));
    c.quadraticCurveTo(e+17*sy(a),out(a)+9*sy(a),b+12,out(b));
    c.lineTo(b+5,ridge(b));
    c.lineTo(a+30*sy(a),ridge(a)); c.lineTo(a+6*sy(a),ridge(a)-13*sy(a));
    fill(sky(ridge(b),out(a),'#292939','#434553','#444353','#736a68'),ink,2);
    for(let x=a;x<b;x+=8) {
      const y=out(x)-18*sy(a)*Math.exp(-(x-a)/18);
      line('#202433',4*sy(x),x-19*sy(a),y,x+27*sy(a),ridge(x));
      line('#b8aba0',1.5*sy(x),x-16*sy(a),y,x+29*sy(a),ridge(x));
      ellipse(x-17*sy(a),y,4.5*sy(x),5.6*sy(x),'#28212a');
      ellipse(x-18*sy(a),y-1,2.3*sy(x),2.5*sy(x),'#9d8272');
    }
    line('#352830',8*sy(b),a+5*sy(a),ridge(a)-9*sy(a),a+32*sy(a),ridge(a),b,ridge(b));
    line('#d7976b',1.8*sy(b),a+5*sy(a),ridge(a)-12*sy(a),a+32*sy(a),ridge(a)-3,b,ridge(b)-4);
    if (street && a>160 && shop) {
      // A sloping cloth awning cuts a diagonal across the modern shopfront.
      const u=a+25, v=a+(b-a)*.82;
      const shade=high?'#3e6262':'#914035';
      const edge=x=>lintel(x)+sy(x)*110;
      const cloth=x=>lintel(x)+sy(x)*61;
      poly(shade,u,cloth(u),v,cloth(v),v-23,edge(v),u-23,edge(u));
      line('#f7d189',2,u-22,edge(u),v-22,edge(v));
      for(let i=0;i<9;i++){
        const p=u+(v-u)*i/9,q=u+(v-u)*(i+1)/9;
        const lip=19*sy(q);
        poly(i%2?'#eacfa1':shade,p-23,edge(p),q-23,edge(q),q-23,edge(q)+lip,p-23,edge(p)+lip);
        line('#251e2d49',1.6,p,cloth(p),p-23,edge(p));
      }
    }
    if(!dark) poly('#f6e1b961',0,280,0,370,a+4,foot(a),a+4,ridge(a));
  }
  function pole(x,y,h,d) {
    const w=h*.027;
    line('#4f3935',w,x,y,x+d,y-h);
    line('#996749',w*.35,x-w*.34,y,x+d-w*.34,y-h);
    for(let j=0;j<2;j++) {
      const xx=x+d, top=y-h+h*(.08+j*.068);
      line(ink,w*.56,xx-h*.12,top,xx+h*.12,top-4);
      for(let i=0;i<5;i++){
        const xc=xx+h*(i-2)*.048;
        line('#392628',w*.4,xc,top-4,xc,top-w*1.2);
        ellipse(xc,top-w*1.25,w*.4,w*.47,'#46555c');
      }
    }
  }
  function lane(){
    const vx=street?748:460;
    hills(vx);
    box(0,309,W,331,sky(309,H,...(rain?['#cbc9b5','#9caaab','#727e86']:['#fff0bb','#e9ad69','#b97847'])));
    for(let i=0;i<400;i++) {
      const x=rnd(W), y=312+rnd(328);
      ellipse(x,y,1+rnd(38),.6+rnd(2.4),rnd()>.44?'#63322820':'#fff3b732');
    }
    if(!street) {
      at(205,208,1,1,()=>branch(2,0,67,-92,25));
      branch(1085,287,961,151,29);
    }
    for(let sign of [-1,1]) {
      const end=sign<0?vx:W-vx;
      at(vx,0,sign,1,()=>{
        poly('#41243573',50,316,end+12,300+end*.31,end+12,H,end*.35,509);
        facade(58,166,false,false);
        facade(166,end*.53,street,true);
        facade(end*.53,end+18,sign>0||street,street && sign>0);
        for(let i=0;i<26;i++){
          const x=61+i*(end-61)/26;
          poly('#a4927a',x,302+.31*x,x+24,309+.31*x,x+11,319+.33*x,x-12,309+.33*x);
        }
      });
    }
    if(street) {
      for(let row=0;row<5;row++){
        c.beginPath(); c.moveTo(-14,5+row*8);
        c.quadraticCurveTo(235,88+row*12,404,65+row*7);
        c.quadraticCurveTo(561,191+row*7,590,173+row*5);
        c.quadraticCurveTo(712,291,765,243+row*2);
        stroke('#352735',1.6);
      }
      pole(770,331,96,-5);pole(596,359,208,-6);pole(414,414,386,-10);
      branch(1254,476,1160,200,21);
      branch(-20,92,106,33,19);
    } else {
      branch(-100,244,56,86,30); branch(-4,20,150,-3,29);
      branch(1280,24,1167,22,24);
    }
    for(let i=0;i<130;i++) {
      const x=rnd(W), base=334+Math.abs(x-vx)*.32;
      const y=base+rnd(636-base), w=2+rnd(7);
      ellipse(x,y+1,w,2.3,'#5b302867');
      if (!green || i%3===0) ellipse(x,y,w,2.4,green?'#94903d':rnd()>.5?'#ffbf4c':'#bd5828',rnd(.7)-.35);
    }
    if (!dark && !rain) {
      for(let i=0;i<215;i++) {
        const b=i%2, a=rnd(6.28), r=rnd(172);
        const x=(b?1174:129)+1.65*r*Math.cos(a);
        const y=(b?582:522)+.54*r*Math.sin(a);
        ellipse(x,y,rnd(17)+5,rnd(5)+2,'#ffed983c',-.19);
      }
      bloom(vx,220,298,'#ffe7a774');
      poly('#fff9bf22',vx,146,0,476,23,634,vx+128,146);
      poly('#fff5bc35',vx,112,vx-270,576,vx+65,526,vx+48,112);
    } else if (rain) {
      for(let i=0;i<19;i++) {
        const x=rnd(W), base=334+Math.abs(x-vx)*.32, y=base+rnd(636-base);
        ellipse(x,y,22+rnd(65),3+rnd(4),'#f3fffa58');
        ellipse(x-21,y-1,19,1.6,'#d3faffbb');
      }
    }
  }
  // Hanji screens, type drawers, bound paper and the wheel of the treadle.
  function screen(x,y,w,h,count) {
    const paper=dark?['#33475f','#405b77','#93665d']:rain?['#9ca7a4','#d2d1b8','#bcb7a4']:
      dusk?['#dd8249','#ffd483','#efa44f']:['#f0b05d','#fff5c9','#ffcc7f'];
    box(x,y,w,h,sky(y,y+h,...paper));
    for(let i=0;i<20;i++) {
      const px=x+18+rnd(w-35), l=rnd(h*.5);
      line('#6e483322',2.5,px,y+h,px-10,y+h-l,px-20,y+h-l-17);
      for(let j=0;j<5;j++)ellipse(px-17+rnd(12),y+h-l+rnd(l),4,12,'#71493019',rnd(2)-1);
    }
    const cell=w/count;
    for(let n=0;n<count;n++){
      const a=x+n*cell;
      for(let i=1;i<=6;i++){
        const xx=a+i*cell/7;
        box(xx,y,3,h,'#713719b0');box(xx-1,y,1,h,'#fff8cba8');
      }
      for(let i=10;i<h;i+=19) {
        box(a,y+i,cell,3,'#7b4427b0');
        box(a,y+i+3,cell,1,'#ffeedaa6');
      }
      for(const j of [48,h-79]) {
        box(a,y+j,cell,3,oak);box(a,y+j+11,cell,3,oak);
        for(let i=1;i<7;i++)box(a+i*cell/7+5,y+j,2,11,oak);
      }
      timber(a-6,y,12,h);
      const handle=a+cell-18;
      ellipse(handle,y+h*.63,7,12,'#79452a');
      ellipse(handle,y+h*.63+5,4,6,'#35212a');
      line('#e9a84b',1.4,handle-3,y+h*.63+3,handle-1,y+h*.63+8,handle+3,y+h*.63+6);
    }
    timber(x-12,y-9,w+22,14);
    timber(x-10,y+h-5,w+24,15);
    timber(x+w-10,y-10,20,h+22);
  }
  function drawers(x,y,cols,rows,w,h) {
    box(x-11,y-8,cols*w+24,rows*h+23,'#402822');
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
      const u=x+w*i,v=y+h*j;
      const pull=rnd()<.08 ? 6:0;
      box(u,v+pull,w-3,h-3,sky(v,v+h,'#562b24',rnd()>.4?'#a6542e':'#7c4029','#6a3327'));
      box(u+3,v+pull+3,w-8,1.6,'#eda4588f');
      const a=u+w/2-1,b=v+h/2+pull;
      if(rnd()>.12)box(a-11,b-7,22,7,'#d19d60');
      box(a-9,b-6,18,4,'#f6d69490');
      ellipse(a,b+5,7,5,'#3c2322');
      ellipse(a,b+3,5,3,'#c38c53');
      ellipse(a-1,b+2,3,1,'#fac982');
    }
    timber(x-12,y-12,cols*w+24,12);
    timber(x-10,y+rows*h,cols*w+20,12);
  }
  const cloth=['#6c3640','#27575c','#b35635','#4f5362','#b48e58','#722530','#885245'];
  function pile(x,y,w,count,fabric=false) {
    for(let i=0;i<count;i++){
      const u=x+rnd(14),v=y-12*i, width=w-rnd(12);
      const color=cloth[Math.floor(rnd(cloth.length))];
      box(u,v-12,width,13,ink);
      box(u+1,v-10,width-2,9,fabric?color:'#c8965b');
      box(u+2,v-4,width-4,2,fabric?'#fff6ce36':'#f3d490');
      box(u,v-11,width,2,color);
      if(fabric) {
        for(let k=10;k<width-1;k+=10)ellipse(u+k,v-6,2.6,2.4,'#fae0986b',.5);
      } else {
        box(u+7,v-10,3,9,'#996642');box(u+width-12,v-10,3,9,'#8e573d');
      }
    }
  }
  function cabinet(x,y,w,h,fabric) {
    timber(x,y,w,h);
    box(x+8,y+6,w-16,h-16,'#412421');
    const tiers=3, sh=(h-14)/tiers;
    for(let j=1;j<=tiers;j++) {
      const yy=y+j*sh;
      const n = j===2 ? 2:3;
      for(let i=0;i<n;i++) {
        const u=x+12+i*(w-20)/n;
        pile(u,yy,(w-42)/n,Math.floor(1+rnd((sh-12)/12)),fabric);
      }
      timber(x+4,yy,w-10,10);
    }
    timber(x-5,y-5,w+10,12);
  }
  function jar(x,y,s,tall=false) {
    at(x,y,s,s,()=>{
      ellipse(0,-3,40,6,'#2f1c2080');
      c.beginPath(); c.moveTo(-20,-63);
      c.bezierCurveTo(-18,-51,-53,-45,-26,-4);c.quadraticCurveTo(2,1,26,-4);
      c.bezierCurveTo(52,-45,19,-51,20,-63);
      fill(side(-38,32,'#58463f','#d1bea1','#fff5c5','#b3a082','#685b54'),ink);
      box(-24,-67,48,9,'#685449');box(-20,-66,31,3,'#dcc892');
      for(let i=0;i<4;i++) {
        const a=-20+i*13;
        ellipse(a,-41,4,8,'#35485997',.8);
        ellipse(a+5,-31,3,8,'#35485997',-.5);
      }
      if (tall) for(let i=-4;i<=4;i++) {
        const xx=i*7, yy=-105-rnd(53);
        line(ink,4,i*2,-66,xx,yy);
        line(amber,1,i*2-1,-72,xx-1,yy);
        line('#201a1a',6,xx,yy,xx+i*.6,yy-13);
      }
    });
  }
  function machine(x,y) {
    at(x,y,-1,1,()=>{
      timber(-160,-6,295,26); timber(-139,18,17,153);timber(89,18,17,153);
      box(-49,-17,184,10,ink);
      const black='#28232a';
      c.beginPath(); c.moveTo(2,-18);c.lineTo(18,-33);c.lineTo(18,-76);
      c.quadraticCurveTo(16,-90,2,-88);c.lineTo(-96,-88);c.lineTo(-99,-56);
      c.lineTo(-121,-56); c.lineTo(-121,-114);
      c.quadraticCurveTo(-88,-109,3,-116);
      c.quadraticCurveTo(69,-122,66,-70);c.lineTo(62,-34);c.lineTo(76,-18);
      fill(side(-104,68,'#34252b','#46403d',black,'#473d38',black),ink);
      line('#c1834c',1.5,-91,-109,31,-110,46,-105,57,-91,57,-44);
      line('#a5a49a',3,-112,-56,-112,-20,-121,-20);
      box(-72,-139,5,29,black);box(-80,-135,21,18,'#933b27');
      box(-94,-87,9,21,ink);
      for(let i=0;i<8;i++) ellipse(-84+i*12,-100,2.5,4,'#e7af58',i*.25);
      for(let i=0;i<6;i++){
        const a=Math.PI*i/6;
        line('#463636',3,80-25*Math.cos(a),-93-46*Math.sin(a),80+25*Math.cos(a),-93+46*Math.sin(a));
      }
      c.beginPath();c.ellipse(80,-93,25,46,0,0,Math.PI*2);stroke(black,8);stroke('#815b47',2);
      line(black,4,49,-92,83,-92);
      poly('#a54d46',-154,-11,-62,-15,-73,6,-73,131,-103,137,-134,130,-141,15,-161,11);
      for(let i=0;i<4;i++)line('#612a31',4,-144+i*20,0,-129+i*17,124);
      line('#efb868',3,-133,119,-103,125,-73,119);
    });
  }
  function chamber() {
    const shop=place==='shop', sew=place==='sewing';
    const x=shop?411:sew?301:229, w=shop?553:sew?536:820;
    const tone=dark?['#342c38','#674138','#996147']:['#602c25','#e6a75e','#cb7948'];
    box(0,0,W,450,sky(38,438,...tone));
    for(let i=0;i<30;i++) {
      const xx=rnd(W);
      ellipse(xx,194+rnd(120),25,60,'#69402809',rnd(2));
    }
    // Boards have separate streaks and seams, with a common vanishing point.
    const floor=shop?['#663721','#995230','#c57943','#9a522f']:['#9d5734','#e5a965','#ffdda3','#c38b55'];
    box(0,440,W,200,sky(440,H,...floor));
    for(let i=-8;i<=8;i++) {
      const a=624+88*i;
      line('#682a2352',2,a,440,a+113*i,640);
    }
    for(let y of [453,479,516,562,624]) {
      line('#622a2160',2,0,y,W,y);
      line('#ffc5796e',1.8,0,y+2,W,y+2);
    }
    for(let i=0;i<350;i++) {
      const u=rnd(W),v=443+rnd(197);
      line(rnd()>.5?'#3e21321c':'#fff0bc26',.5+rnd(2),u,v,u+10+rnd(135),v);
    }
    timber(0,389,W,54);
    screen(x,47,w,360,shop||sew?4:6);
    timber(x-39,23,35,419);
    timber(x+w+4,21,35,423);
    timber(0,0,W,50);
    box(0,0,W,110,sky(0,110,'#1b1321b8','#43202000'));
    for(const u of [45,x-48,x+w-8,1202]){
      poly('#4d2922',u,4,u+59,4,u+52,59,u+42,82,u+17,82,u+14,57);
      timber(u,40,61,12);timber(u+9,56,42,9);
    }
    if (shop) {
      cabinet(-17,38,379,175,false);
      drawers(-4,230,7,7,50,29);
      drawers(1015,258,6,6,50,29);
      if (!dark) pile(1040,246,124,6);
      jar(1202,246,1,true);
      for(let i=0;i<5;i++) {
        const u=1040+i*32,v=79+rnd(29);
        box(u,v,22,85,'#ffdfa46d'); box(u,v+60,22,4,'#be6d4499');
      }
    } else if (sew) {
      cabinet(-48,145,309,294,true);
      pile(26,139,157,4,true);
      if (!dark) jar(208,141,.69,true);
      for(let i=0;i<6;i++){
        const u=948+52*i;
        box(u,42,44,315,side(u,u+52,ink,cloth[i],cloth[i],'#e1b974'));
        for(let j=0;j<16;j++)ellipse(u+14,74+j*15,5,4,'#deb76653',.67);
      }
      machine(1064,278);
    } else {
      cabinet(-70,248,232,187,true);
      jar(66,243,1.36);
      drawers(1109,263,3,4,68,41);
      if (!dark) pile(1121,251,88,3);
      jar(1226,249,.79,true);
      for(let i=0;i<3;i++) {
        const a=10+i*27;
        line('#492f21',2,69,153,a+49,102,a+25,58+i*7);
        for (let j=0;j<5;j++) {
          const dx=a+25+rnd(27)-13,dy=53+i*9+rnd(32);
          ellipse(dx,dy,8,5,'#ce7952',rnd(2)-1);
          ellipse(dx,dy-2,5,4,'#f8c094');
        }
      }
    }
    if(!dark) {
      const tint=rain?'#f0fffc37':'#ffe89967';
      const glow=sky(61,609,tint,'#fff5c232','#ffc16506');
      poly(glow,x+24,68,x+w*.51,68,x+w*.08,H,x-277,H);
      poly(glow,x+w*.63,72,x+w*.83,72,x+w*.39,H,x+w*.21,H);
      if (!rain) {
        poly('#ffca6148',x,448,x+w,448,x+w-172,H,x-267,H);
        for(let i=0;i<=7;i++) {
          const u=x+i*w/7;
          line('#6a302426',7,u,448,u-240,640);
        }
        bloom(x+w*.26,213,281,dusk?'#ff982a86':'#ffefab9f');
      }
    } else {
      const u=sew?220:1119,v=shop?202:sew?97:206;
      bloom(u,v,238,'#ffb138b0');
      ellipse(u,v,10,15,'#ffe28a');
      ellipse(u,v+4,6,11,'#fff6b7');
      box(u-2,v+11,4,5,ink);
      ellipse(u,v+17,23,7,'#46272b');
      box(u-4,v+22,8,21,ink);ellipse(u,v+43,17,4,ink);
    }
  }

  c.save();
  c.beginPath();c.rect(0,0,W,H);c.clip();
  c.lineJoin=c.lineCap='round';
  if (outdoor) lane(); else chamber();
  if (dark) {
    box(0,0,W,H,sky(0,H,'#0c173a84','#0f194957','#1414338e'));
    if (!outdoor) {
      const a=place==='sewing'?220:1119,b=place==='sewing'?95:203;
      bloom(a,b,141,'#ff903965');
      bloom(a,b,68,'#ffbd4499');
      ellipse(a,b,5,11,'#fffba2');
    }
  }
  if (dusk) box(0,0,W,H,sky(0,H,'#85234626','#ff95211d','#7a172d5e'));
  if (rain) box(0,0,W,H,sky(0,H,'#1d416e4f','#4a646648','#1c245d57'));
  const vignette = c.createRadialGradient(640,263,210,640,301,753);
  vignette.addColorStop(0,'#220e1c00');
  vignette.addColorStop(.72,'#29112020');
  vignette.addColorStop(1,'#180e248f');
  box(0,0,W,H,vignette);
  for(let i=0;i<6100;i++){
    const x=rnd(W),y=rnd(H);
    box(x,y,1+rnd(3),rnd(2)+.5,rnd()>.5?'#2a171012':'#ffe4b718');
  }
  c.restore();
}
