'use strict';
PC.diorama = function (G, scene, look, paint) {
  const { THREE:T, XW:X, ZW:Z, TOP_Y:H } = G;
  const stage = PC.stageNow || 1, half = Math.PI/2, tau = Math.PI*2;
  const css = n => '#' + new T.Color(n).getHexString();
  const led = css(look.led), hue = css(look.lip), frame = css(look.post[0]);
  const upper = [], sides = [];
  function panel(w,h,x,y,z,ry,mat) {
    const m = new T.Mesh(new T.PlaneGeometry(w,h),mat);
    m.position.set(x,y,z); m.rotation.y = ry; scene.add(m);
    return m;
  }
  function gradient(g,x,y,u,v,colors) {
    const q = g.createLinearGradient(x,y,u,v);
    colors.forEach((c,i) => q.addColorStop(i/(colors.length-1),c));
    return q;
  }
  function glow(g,x,y,rx,ry,c) {
    g.save(); g.translate(x,y); g.scale(rx,ry);
    const q = g.createRadialGradient(0,0,0,0,0,1);
    q.addColorStop(0,c); q.addColorStop(1,c.slice(0,7)+'00');
    g.fillStyle=q; g.fillRect(-1,-1,2,2); g.restore();
  }
  function dot(g,x,y,r,c) {
    g.beginPath(); g.arc(x,y,r,0,tau); g.fillStyle=c; g.fill();
  }
  function box(g,x,y,w,h,r) {
    if (g.roundRect) { g.roundRect(x,y,w,h,r); return; }
    g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath();
  }
  function trim(g,w,h,inset,r,size,c) {
    g.beginPath(); box(g,inset,inset,w-2*inset,h-2*inset,r);
    g.strokeStyle=c; g.lineWidth=size; g.stroke();
  }
  function shade(g,w,h,d) {
    for (const [x,y] of [[0,0],[w,h]]) {
      for (const v of [0,1]) {
        g.fillStyle = gradient(g,x,y,x+(x?-1:1)*d*v,y+(y?-1:1)*d*(1-v),
          ['#1c114b99','#26155538','#3624650f','#37276600']);
        g.fillRect(0,0,w,h);
      }
    }
  }
  function padded(g,shape,fill,r,shadow) {
    g.save();
    g.lineJoin='round';
    g.fillStyle=fill;
    g.shadowColor=shadow; g.shadowBlur=r*1.35; g.shadowOffsetY=-r*.46;
    g.fill(shape);
    g.shadowBlur=r*.4; g.shadowOffsetY=-r*.12; g.fill(shape);
    g.shadowColor='transparent';
    g.clip(shape);
    for(let j=12;j>=1;j--) {
      const alpha=.018+.17*(1-j/13)**2;
      g.lineWidth=r*j*.2;
      g.strokeStyle='rgba(255,251,244,'+alpha+')';
      g.stroke(shape);
    }
    g.restore();
  }
  function clouds(g,w,h) {
    const colors=[
      ['#e6dcff','#bea7f6','#8e6ad5'],['#ffebfe','#e4b4f2','#bb86db'],['#f2eaff','#c3b7fa','#967ed9']
    ];
    for (let j=0;j<3;j++) {
      const y=h*.69+j*65, path=new Path2D();
      path.moveTo(-50,h+20); path.lineTo(-50,y);
      for (let i=-1;i<8;i++) {
        const x=i*w/7+j*23, v=y+17*Math.sin(1.8*i+j*4);
        path.bezierCurveTo(x+2,v-48,x+58,v-53,x+w/7,y+8*Math.cos(j+i*1.6));
      }
      path.lineTo(w+60,h+20); path.closePath();
      padded(g,path,gradient(g,0,y-61,0,y+39,colors[j]),16,'#53229967');
      g.save(); g.clip(path);
      for(let i=0;i<7;i++) {
        const x=(i+.46)*w/7+j*23;
        glow(g,x,y-17+12*Math.sin(1.8*i+j*4),44,34,'#fffaff66');
      }
      g.restore();
    }
  }

  function hill(g,c,y,amp,cycles,phase,w,h) {
    const dark = look.hillDark || ['','','#7fa9dc','#de9c56','#e49ca6','#564d9d'][stage];
    const shadow = look.hillShade || ['','','#315cab66','#87502c55','#a934716b','#29124c96'][stage];
    const shape=new Path2D();
    shape.moveTo(-30,h+20);
    for(let x=-30;x<=w+30;x+=3) {
      const rise=amp*Math.sin(x/w*tau*cycles+phase);
      const icing=stage===4 ? -6*Math.abs(Math.sin(x/21+phase)) : 0;
      shape.lineTo(x,y+rise+icing);
    }
    shape.lineTo(w+30,h+20); shape.closePath();
    const tone=new T.Color(c);
    const shade=stage===4 ? tone.clone().multiplyScalar(.65) : new T.Color(dark);
    const body='#'+tone.clone().lerp(shade,.4).getHexString();
    const low='#'+tone.clone().lerp(shade,.72).getHexString();
    const fill=gradient(g,0,y-amp-3,0,y+50,[c,body,low]);
    padded(g,shape,fill,stage===3?7:13,shadow);
    g.save(); g.clip(shape);
    for(let i=0;i<6;i++) {
      const x=(i+.5)*w/6;
      const top=y+amp*Math.sin(x/w*tau*cycles+phase);
      glow(g,x,top+8,62,29,stage===5?'#ffe7ff26':'#fff9e840');
    }
    g.restore();
  }
  function surf(g,y,c,amp,cycles) {
    const shape=new Path2D();
    shape.moveTo(-30,700);
    for(let x=-30;x<=542;x+=2) shape.lineTo(x,y-amp*Math.abs(Math.sin(x/512*Math.PI*cycles)));
    shape.lineTo(542,700); shape.closePath();
    const end=y<570?'#54c4ce':'#f6b76e';
    padded(g,shape,gradient(g,0,y-amp,0,y+43,[c,end]),7,'#176a9359');
  }

  function night(g,w,h,back) {
    if (back) {
      glow(g,388,190,134,134,'#ffc56c8a');
      glow(g,373,197,94,92,'#ffd06777');
    }
    for (let j=0;j<2;j++) {
      const y = j ? 63 : 46, sag = j ? 50 : 32;
      g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(w/2,y+sag*2,w,y);
      g.strokeStyle='#e7bcab88'; g.lineWidth=1.5; g.stroke();
      for(let i=0;i<12;i++) {
        const a = (i+.5)/12, x = w*a, v = y+4*sag*a*(1-a);
        const c = ['#ffe397','#ffbedb','#a4fcff'][i%3];
        glow(g,x,v,19,19,c+'8a'); dot(g,x,v,3.4,c); dot(g,x-1,v-1,1.6,'white');
      }
    }
  }
  function raised(g,f,w,h,k) {
    if(stage===1 && k===2) {
      f.save(); f.beginPath(); box(f,23,23,w-46,h-46,24); f.clip();
      clouds(f,w,h); f.restore();
    }
    if(stage===1 && k===-1) {
      for(const y of [235,356,482,606]) {
        f.fillStyle=gradient(f,0,y,0,y+13,['#fff3d7','#edb1b7','#a4618d','#623677']);
        f.beginPath(); box(f,62,y,306,14,6); f.fill();
        for(const x of [74,353]) dot(f,x,y+6,3,'#fff7c1');
      }
      for(const [x,y] of [[99,524],[138,517],[177,511],[215,528],[253,531]]) {
        f.fillStyle=gradient(f,x,y,x+34,y,['#36265d77','#fff8ec77','#fffaec11','#3d1e5866']);
        f.fillRect(x,y,34,604-y);
        f.fillStyle='#ffe5ad'; f.fillRect(x+5,y+9,24,3); f.fillRect(x+5,590,24,3);
      }
      dot(f,189,450,29,'#ffcf85'); dot(f,189,450,23,'#592852');
      f.fillStyle='#ffabb5'; f.beginPath(); box(f,164,474,50,6,3); f.fill();
    }
    if(stage===1 && k===1) {
      const mx=163, my=449;
      f.save();
      f.fillStyle=gradient(f,0,494,0,504,['#fff2da','#e6a5bc','#86598b']);
      f.beginPath(); box(f,121,494,84,9,4); f.fill();
      dot(f,mx,my,54,gradient(f,112,396,202,502,['#ad6861','#fff7cf','#ebb070','#fff4bc','#985864']));
      dot(f,mx,my,48,'#714270');
      dot(f,mx,my,45,gradient(f,135,403,186,496,['#effcff','#90dbf5','#9f84d5','#f0ccff']));
      f.beginPath(); f.arc(mx,my,44,0,tau); f.clip();
      f.fillStyle='#ffffff55'; f.transform(1,0,-.62,1,0,0);
      f.fillRect(417,398,12,102); f.fillRect(434,398,4,102); f.restore();
      PC.nook.moon(f,mx-1,my,31,'#fff3ac',-.5);
      for(const y of [548,607]) {
        dot(f,205,y+4,13,'#366784');
        dot(f,205,y,12,gradient(f,198,y-8,210,y+11,['#fff9d8','#ffd06a','#a45c44']));
        dot(f,202,y-5,3,'white');
      }
      for(const y of [121,386,499]) {
        const left=y===121?41:60;
        f.fillStyle=gradient(f,0,y,0,y+10,['#fff6d7','#eaa6ae','#894773']);
        f.beginPath(); box(f,left,y,416-2*left,10,5); f.fill();
      }
    }
    if(stage===5) {
      const orbs=k===2 ? [[382,160,58],[96,214,30],[236,84,15],[452,410,22]] :
        k<0 ? [[210,215,74]] : [[250,188,60]];
      for(const [x,y,r] of orbs) {
        f.save();
        f.beginPath(); f.arc(x,y,r,0,tau); f.clip();
        glow(f,x-.4*r,y-.55*r,r,r,'#fffaf5a8');
        const q=f.createRadialGradient(x-.23*r,y-.31*r,r*.54,x,y,r);
        q.addColorStop(0,'#32114e00'); q.addColorStop(.84,'#32114e60'); q.addColorStop(1,'#ffffff30');
        f.fillStyle=q; f.fillRect(x-r,y-r,2*r,2*r);
        f.restore();
      }
    }
    if(stage===3) {
      const palms=k===2 ? [[40,606,222,1],[498,610,190,-1]] : [[k<0?90:320,618,300,-k]];
      for(const [x,y,r,d] of palms) {
        for(const [a,b,t] of [[.30,1.08,.075],[.44,1.06,.07]]) {
          const cx=x+d*r*a, cy=y-b*r, radius=t*r;
          const q=f.createRadialGradient(cx-radius*.4,cy-radius*.4,0,cx,cy,radius);
          q.addColorStop(0,'#f5bc67');q.addColorStop(.45,'#ac6736');q.addColorStop(1,'#673a34');
          dot(f,cx,cy,radius,q);
        }
      }
    }
    if(look.raised) look.raised(f,w,h,k,{ T, glow, dot, box, gradient });      // 새 스테이지는 앞소품의 두께를 여기서 더한다
    const c=f.canvas, mask=document.createElement('canvas');
    mask.width=c.width; mask.height=c.height;
    const a=mask.getContext('2d');
    const contact=k===2 ? [[20,17,'#3013533b']] : [[21,14,'#30135355'],[7,5,'#26133563']];
    for(const [blur,offset,tone] of contact) {
      g.save(); g.shadowColor=tone; g.shadowBlur=blur;
      g.shadowOffsetX=g.canvas.width+3; g.shadowOffsetY=offset;
      g.drawImage(c,-w,0,w,h); g.restore();
    }
    f.save(); f.setTransform(1,0,0,1,0,0);
    f.globalCompositeOperation='source-atop';
    for(const [dy,color] of [[4,'#fffbe6a8'],[-7,'#3d174e48']]) {
      a.globalCompositeOperation='source-over'; a.fillStyle=color;
      a.clearRect(0,0,c.width,c.height); a.fillRect(0,0,c.width,c.height);
      a.globalCompositeOperation='destination-out'; a.drawImage(c,0,dy);
      f.drawImage(mask,0,0);
    }
    f.restore();
  }
  function wall(g,w,h,k,f) {
    const back = k===2;
    g.save();
    f.save();
    f.beginPath(); box(f,23,23,w-46,h-46,24); f.clip();
    if (back) look.back(g,w,h,f,hill,surf); else look.wall(g,w,h,k,k ? f : g,hill);
    f.restore();
    if(k) raised(g,f,w,h,k);
    g.restore();
    if (stage===1) night(g,w,h,back);
    if (stage===2 && back) {
      for(const [x,y,r] of [[95,290,.8],[290,238,1],[470,318,.75]]) {
        g.beginPath(); g.moveTo(x,y); g.lineTo(x+144*r, y+250*r);
        g.lineTo(x+17*r,y+230*r); g.lineTo(x-6*r,y+147*r); g.closePath();
        g.fillStyle=gradient(g,x,y,x,y+250*r,['#7884d72a','#4e51a500']); g.fill();
      }
    }
    if(stage===3 && back) {
      const q=gradient(g,0,90,0,166,['#fffbbc','#ffe252','#ffb23f']);
      dot(g,392,128,35,q); glow(g,381,110,15,10,'#ffffffe0');
    }
    const light = look.light || (stage===1 || stage===5 ? '#fff2d837' : '#fffcf098');
    for (const a of [.22,.78]) glow(g,w*a,70,105,340,light);
    shade(g,w,h,77);
    trim(g,w,h,1,28,26,css(look.lipGlow));
    trim(g,w,h,5,28,12,frame);
    trim(g,w,h,10,29,3,'#fff2c9');
    trim(g,w,h,15,28,7,'#2019478c');
    g.save(); g.shadowColor=led; g.shadowBlur=13;
    trim(g,w,h,16,28,3.2,led);
    g.restore();
    trim(g,w,h,22,23,1.25,'#fffaec80');
    for(const x of [5,w-5]) for(let y=54;y<h-36;y+=48) {
      dot(g,x,y,3.7,'#613f77'); dot(g,x,y-1,2.8,'#fff7d4');
    }
    for (const x of [w*.22,w*.78]) {
      g.save(); g.shadowColor=led; g.shadowBlur=15;
      g.beginPath(); box(g,x-33,19,66,7,4); g.fillStyle='#fff8df'; g.fill(); g.restore();
    }
  }
  const edging = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  function relief(layer,canvas,d,face) {
    const w=canvas.width, h=canvas.height;
    const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data;
    const pos=[], colors=[], idx=[], cut=122;
    const rgb=new T.Color(), shadow=new T.Color(0x261747);
    const stride=w*4;
    function shadeEdge(pt) {
      const x=Math.floor(pt[0]), y=Math.floor(pt[1]);
      let sum=0, red=0, green=0, blue=0, dy=0;
      for(let j=-4;j<=4;j++) for(let i=-4;i<=4;i++) {
        const p=((y+j)*w+x+i)*4;
        const weight=pixels[p+3]*(5-Math.abs(i))*(5-Math.abs(j));
        sum+=weight; dy+=j*weight;
        red+=pixels[p]*weight; green+=pixels[p+1]*weight; blue+=pixels[p+2]*weight;
      }
      const scale=1/(255*sum);
      rgb.setRGB(red*scale,green*scale,blue*scale,T.SRGBColorSpace);
      rgb.multiply(layer.material.color).multiplyScalar(.61+.18*dy/sum);
      const {r,g,b}=rgb;
      rgb.lerp(shadow,.52);
      colors.push(r,g,b,rgb.r,rgb.g,rgb.b);
    }
    function quad(a,b) {
      const i=pos.length/3, dz=face-d;
      const x=a[0]/16-w/32, u=b[0]/16-w/32;
      const y=h/32-a[1]/16, v=h/32-b[1]/16;
      pos.push(x,y,0,x,y,dz,u,v,0,u,v,dz);
      idx.push(i,i+2,i+1,i+1,i+2,i+3);
      shadeEdge(a); shadeEdge(b);
    }
    for(let y=4;y<h-5;y++) for(let x=4;x<w-5;x++) {
      const p=(y*w+x)*4;
      const a=pixels[p+3], b=pixels[p+7], c=pixels[p+stride+7], e=pixels[p+stride+3];
      const mask=(a>=cut?1:0)|(b>=cut?2:0)|(c>=cut?4:0)|(e>=cut?8:0);
      if(!mask || mask===15) continue;
      const u=x+.5,v=y+.5, ends=[];
      if((a>=cut)!==(b>=cut)) ends.push([u+(cut-a)/(b-a),v]);
      if((b>=cut)!==(c>=cut)) ends.push([u+1,v+(cut-b)/(c-b)]);
      if((c>=cut)!==(e>=cut)) ends.push([u+(cut-e)/(c-e),v+1]);
      if((e>=cut)!==(a>=cut)) ends.push([u,v+(cut-a)/(e-a)]);
      if(mask===5) ends.unshift(ends.pop());
      quad(ends[0],ends[1]);
      if(ends.length===4) quad(ends[2],ends[3]);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);
    layer.add(new T.Mesh(geo,edging));
  }

  const sky = new T.MeshBasicMaterial({color:look.up});
  for(const k of [2,-1,1,0]) {
    const back = k===2, side = Math.abs(k)===1, w = side ? 416 : 512;
    const props = paint(w,672,()=>{});
    const tex = paint(w*1.5,1008,g=>{
      g.scale(1.5,1.5);
      wall(g,w,672,k,props.image.getContext('2d'));
    });
    tex.anisotropy=4;
    const mat = new T.MeshBasicMaterial({ map:tex,color:back ? look.tint : look.side });
    const x = side ? k*X : 0, z = back ? -Z : side ? 0 : Z;
    const ry = side ? -k*half : back ? 0 : Math.PI, width = (side ? Z : X)*2;
    const field = panel(width,H,x,H/2,z,ry,mat);
    if (k) {
      const d = back ? 1.4 : stage===3 ? .84 : 1.02;
      const geo=new T.PlaneGeometry(width,H,5,5), pos=geo.attributes.position, uv=geo.attributes.uv;
      const stops = n => [0,.82,1.46,n-1.46,n-.82,n];
      const xx=stops(width), yy=stops(H);
      for(let i=0;i<36;i++) {
        const u=xx[i%6], v=yy[Math.floor(i/6)];
        const inset=Math.min(u,v,width-u,H-v);
        pos.setXYZ(i,u-width/2,H/2-v,inset>1 ? -d : 0);
        uv.setXY(i,u/width,1-v/H);
      }
      field.geometry.dispose(); field.geometry=geo;
      props.anisotropy=4;
      const cut = new T.MeshBasicMaterial({map:props,alphaTest:.48,alphaToCoverage:true,color:back ? look.tint : look.side});
      const layer=panel(width,H,x-Math.sin(ry)*.12,H/2,z-Math.cos(ry)*.12,ry,cut);
      if(side) {
        relief(layer,props.image,d,.12);
        sides.push({field,layer,k});
      }
    } else props.dispose();
    const up = panel(width,44,x,H+22,z,ry,sky);
    up.visible=false; upper.push(up);
  }
  const wrap = paint(256,512,(g,w,h)=>{
    g.fillStyle=gradient(g,0,0,0,h,[css(look.up),frame,hue,css(look.lipGlow)]);
    g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=64) {
      g.fillStyle=gradient(g,x,0,x+64,0,['#2a174a80','#ffffff42','#ffffff00','#321a5c36']);
      g.fillRect(x,0,64,h);
    }
  });
  wrap.wrapS=T.RepeatWrapping; wrap.repeat.x=16;
  const skirt = new T.Mesh(new T.CylinderGeometry(36,36,160,48,1,true),new T.MeshBasicMaterial({map:wrap,side:T.BackSide}));
  scene.add(skirt);

  const floor = paint(768,768,(g,w)=>{
    g.scale(1.5,1.5);
    look.floor(g,512);
    if (stage===1 || stage===4) {
      g.save();
      g.translate(256,256);
      if (stage===1) g.rotate(Math.PI/4);
      for (let i=-384;i<=384;i+=64) for(const [offset,c,size] of [[0,'#80478432',4],[2,'#fff8ffa8',2]]) {
        g.fillStyle=c;
        g.fillRect(i+offset,-380,size,760); g.fillRect(-380,i+offset,760,size);
      }
      for(let i=-320;i<=320;i+=64) for(let j=-320;j<=320;j+=64) {
        glow(g,i,j,13,13,'#812a7855');
        dot(g,i,j,2.8,'#9c70ae85');dot(g,i,j+2,1.7,'#fff8ffe0');
      }
      g.restore();
    }
    let seed = 141;
    const random = () => (seed = seed*16807%2147483647)/2147483647;
    for(let i=0;i<26000;i++) {
      g.fillStyle=i%2?'#3f1c6d12':'#fff9e42b';
      g.fillRect(random()*512,random()*512,1.4,.82);
    }
    g.translate(0,48);
    const h=416;
    const pool=g.createRadialGradient(256,h/2,30,256,h/2,202);
    pool.addColorStop(0,'#fffbe94a'); pool.addColorStop(.62,'#fff6d636');
    pool.addColorStop(.88,'#fcdaab12'); pool.addColorStop(1,'#ffdcab00');
    g.fillStyle=pool; g.fillRect(0,0,512,h);
    shade(g,512,h,62);
    for(const x of [114,400]) glow(g,x,94,142,126,'#fffdeb77');
    trim(g,512,h,5,14,8,frame);
    trim(g,512,h,8,12,2.5,'#ffffffce');
    g.setLineDash([6,5]); trim(g,512,h,14,10,1.8,'#fff9ecdc');
  });
  floor.repeat.set(1/32,1/32);floor.offset.set(.5,.5);floor.anisotropy=4;
  function syncPanels(camera) {
    for (const {field,layer,k} of sides) field.visible=layer.visible=k*camera.position.x<X;
  }
  return {floor,upper,syncPanels};
};
