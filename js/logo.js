'use strict';
window.PC && (PC.logo = (() => {
  const size = en => [720, en ? 407 : 524];
  function ink(g,en,lower) {
    const line = (w,d) => { g.lineWidth=w; g.stroke(new Path2D(d)); };
    const oval = (x,y,a,b,w) => {
      g.beginPath(); g.ellipse(x,y,a,b,0,0,Math.PI*2);
      if (w) { g.lineWidth=w; g.stroke(); } else g.fill();
    };
    const tilt = (x,y,a,f) => { g.save(); g.translate(x,y); g.rotate(a); f(); g.restore(); };
    g.fillStyle=g.strokeStyle='#fff'; g.lineJoin=g.lineCap='round';
    if (!en && !lower) {
      tilt(140,135,-.069,()=>{
        for(const x of [-44,44]) tilt(x,0,0,()=>{
          line(27,'M-27 -89V-42Q-27 -33 -19 -33H19Q27 -33 27 -42V-89');
          line(22,'M-26 -69H26M-23 -33H23');
        });
        line(32,'M0 -23V3');
        line(27,'M-85 3H85');
        line(31,'M-68 42V76Q-68 84 -58 84H58Q68 84 68 75V42');
        line(23,'M-65 51H65M-64 84H65');
      });
      g.save(); g.translate(358,131); g.rotate(.023); g.translate(-358,-131);
      line(45,'M315 46V70M438 52Q440 133 437 211');
      line(39,'M270 72Q316 71 366 70M407 110H434M406 173H436');
      oval(316,166,40,45,40); g.restore();
      tilt(580,131,.073,()=>{
        line(46,'M-85 -76Q-53 -77 -18 -76Q-6 -72 -6 -60V-14Q-6 -4 -18 -4H-74Q-84 -4 -84 6V57Q-84 75 -70 75Q-31 76 0 72');
        line(49,'M56 -78Q58 2 55 81M59 -6H88');
      });
    } else if (!en) {
      tilt(326,354,-.066,()=>{
        oval(-53,-44,44,39,48);
        line(48,'M45 -81V-12');
        line(37,'M50 -65H89M51 -20H90');
        line(41,'M-84 42V75Q-84 86 -72 86Q-12 92 47 88Q59 86 59 75V42');
        line(27,'M-83 49H58M-75 90H48');
      });
      tilt(491,351,.159,()=>{
        g.fill(new Path2D('M-24 1L-32 -72C-37 -120 36 -120 32 -72L24 1C21 33 -21 33 -24 1Z'));
        oval(0,73,32,32);
      });
    } else if (!lower) {
      tilt(93,107,-.103,()=>line(41,'M32 -46C14 -65 -38 -55 -38 0S12 61 35 40'));
      oval(201,123,32,36,36);
      g.save();g.translate(324,122);g.rotate(-.034);g.translate(-324,-122);
      line(32,'M273 85V157M273 112C278 74 324 68 324 111V155M324 109C330 72 375 70 375 111V155');
      g.restore();line(29,'M421 125L477 120C479 74 414 69 415 126Q418 182 470 153');
      tilt(577,101,.071,()=>oval(0,0,38,54,41));
      line(35,'M658 87V157M658 119C666 72 710 80 710 114V155');
      oval(759,136,16,17); line(18,'M765 137Q765 156 744 167');
    } else {
      tilt(115,263,-.092,()=>line(56,'M45 -58C16 -85 -53 -67 -53 0C-53 66 12 86 45 53'));
      tilt(227,260,.042,()=>line(46,'M0 -59V62'));
      tilt(330,277,-.038,()=>{oval(0,0,42,48,48);line(48,'M47 -50V46');});
      line(46,'M446 225L479 320L516 234L553 320L590 222');
      tilt(656,263,.135,()=>{line(57,'M0 -56L0 -6');oval(0,60,27,27);});
    }
  }
  function edt(f, w, h) {
    const n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
    const run = (at, step, len) => {
      let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
      for (let q = 0; q < len; q++) g[q] = f[at + q * step];
      for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], e = q - r; f[at + q * step] = e * e + g[r]; }
    };
    for (let x = 0; x < w; x++) run(x, w, h);
    for (let y = 0; y < h; y++) run(y * w, 1, w);
    for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(f[i]);
    return f;
  }
  function blur(a, w, h, r, n) {
    r = Math.max(1, Math.round(r)); const t = new Float32Array(a.length), k = 1 / (2 * r + 1);
    const line = (from, to, at, step, len) => { let s = from[at] * (r + 1); for (let i = 1; i <= r; i++) s += from[at + Math.min(len - 1, i) * step]; for (let i = 0; i < len; i++) { to[at + i * step] = s * k; s += from[at + Math.min(len - 1, i + r + 1) * step] - from[at + Math.max(0, i - r) * step]; } };
    for (let p = 0; p < n; p++) { for (let y = 0; y < h; y++) line(a, t, y * w, 1, w); for (let x = 0; x < w; x++) line(t, a, x, w, h); }
    return a;
  }
  function fill(d, w, h, lim, to) {
    const seen = new Uint8Array(d.length), q = new Int32Array(d.length); let a = 0, b = 0;
    const go = (i) => { if (!seen[i] && d[i] > lim) { seen[i] = 1; q[b++] = i; } };
    for (let x = 0; x < w; x++) { go(x); go((h - 1) * w + x); } for (let y = 0; y < h; y++) { go(y * w); go(y * w + w - 1); }
    while (a < b) { const i = q[a++], x = i % w; if (x) go(i - 1); if (x < w - 1) go(i + 1); if (i >= w) go(i - w); if (i < d.length - w) go(i + w); }
    for (let i = 0; i < d.length; i++) if (!seen[i] && d[i] > lim) d[i] = Math.min(d[i], to);
  }
  const ss = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };

  const cv = (w,h) => { const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
  function bake(en,S) {
    return [0,1].map(lower=>{
      const x=lower&&!en?122:-16, y=lower?(en?140:207):-16;
      const W=720-2*x, H=(lower?size(en)[1]+18:en?213:286)-y;
      const w=Math.round(W*S),h=Math.round(H*S),n=w*h;
      const base=cv(w,h), ctx=base.getContext('2d'), mask=cv(w,h), g=mask.getContext('2d',{willReadFrequently:true});
      g.save();g.scale(S,S);g.translate(-x,-y);
      if(en&&!lower){g.translate(2,2);g.scale(.895,.89);}
      if(lower){
        g.translate(360,en?279:373);g.scale(en?1:1.102,en?1.08:1.127);g.translate(-360,en?-265:-354);
      }
      ink(g,en,lower); g.restore();
      const im=g.getImageData(0,0,w,h), p=im.data, f=new Float32Array(n), Z=new Float32Array(n), d=new Float32Array(n);
      for(let i=0;i<n;i++){
        const t=p[i*4+3]/255; d[i]=t>.02?(1-t)**2:1e9;
        f[i]=t>.97?1e9:t>.45?t*t:0;
      }
      edt(f,w,h);
      edt(d,w,h);
      const r=S*(lower?18:13);
      for(let i=0;i<n;i++){
        const u=Math.min(1,f[i]/r); Z[i]=r*Math.sqrt(u*(2-u))+.1*f[i];
      }
      blur(Z,w,h,3.42*S,2);
      const light=lower?[255,129,165]:[255,228,85], dark=lower?[245,53,115]:[255,176,20];
      for(let i=w;i<n-w;i++) if(p[4*i+3]){
        const dx=(Z[i+1]-Z[i-1])*.5,dy=(Z[i+w]-Z[i-w])*.5, nz=1/Math.sqrt(1+dx*dx+dy*dy);
        const X=-dx*nz,Y=-dy*nz, t=ss(0,1,((i/w)/S+y-(lower?(en?185:250):25))/(en?164:215));
        const k=ss(.04,.92,.74*Y+.36*X+.22*(1-nz)), l=ss(.24,.91,-Y*.85-X*.35);
        const spec=Math.max(0,-X*.205-Y*.61+nz*.765), glint=Math.pow(spec,33)*1.09+Math.pow(spec,11)*.17;
        const shine=Math.min(1,glint+l*.30+ss(.42,.93,-Y)*ss(.4,.05,nz)*.34);
        for(let j=0;j<3;j++){
          const v=(light[j]*(1-t)+dark[j]*t)*(1-k*(j===0?.18:.35));
          p[4*i+j]=v+(255-v)*shine;
        }
      }
      const face=cv(w,h); face.getContext('2d').putImageData(im,0,0);
      fill(d,w,h,24*S,12*S);
      const radius=24*S;
      for(let i=0;i<n;i++)Z[i]=d[i]<radius?1e9:0;
      edt(Z,w,h);
      for(let i=0;i<n;i++)Z[i]=radius-Z[i];
      blur(Z,w,h,1.55*S,2);
      const plate=ctx.createImageData(w,h), px=plate.data;
      for(let i=w;i<n-w;i++){
        const v=Z[i]/S, edge=Math.min(1,.5+19.8*S-Z[i]);if(edge<=0)continue;
        const top=(Z[i+w]-Z[i-w])*.5+(Z[i+1]-Z[i-1])*.19;
        const b=ss(9.2,10.6,v),shade=ss(17,20,v)*22+top*20,ink=ss(0,10,d[i]/S);
        px[4*i]=(68+29*ink)*(1-b)+(255-shade)*b;px[4*i+1]=(13+8*ink)*(1-b)+(241-1.4*shade)*b;
        px[4*i+2]=(53+11*ink)*(1-b)+(214-1.5*shade)*b;px[4*i+3]=255*edge;
      }
      g.putImageData(plate,0,0);
      const drop=(c,y,r,color)=>{ctx.save();ctx.shadowOffsetY=y*S;ctx.shadowBlur=r*S;ctx.shadowColor=color;ctx.drawImage(c,0,0);ctx.restore();};
      drop(mask,10,10,'#240a4f99');drop(mask,5,1,'#ca837c');
      drop(face,8,6,'#280623ce');drop(face,5,1,lower?'#ae1a54':'#be590c');
      return {c:base,x,y,w:W,h:H};
    });
  }
  return {size,bake};
})());
