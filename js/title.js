'use strict';
window.PC && (PC.makeTitle = function (R) {
  const P = PC, { THREE, renderer, canvas } = R, N = P.nook, TAU = Math.PI * 2;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 20, 500), D = 200, own = [];
  let still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* 움직인다 */ }
  const std = (c, r, m, e) => !e ? new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m || 0 }) : new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: m || 0, clearcoat: e || 0, clearcoatRoughness: 0.2 });
  const add = (geo, mat, x, y, z, to) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (to || scene).add(m); own.push(geo); return m; };

  scene.add(new THREE.HemisphereLight(0xfffaf6, 0xb79bea, 2.15));
  const key = new THREE.DirectionalLight(0xfffaf2, 1.75);
  key.position.set(-14, 72, 60); key.castShadow = true; key.target.position.set(0, 30, 0);
  Object.assign(key.shadow.camera, { left: -27, right: 27, top: 38, bottom: -34, near: 5, far: 170 });
  key.shadow.camera.updateProjectionMatrix(); key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = 0.08; key.shadow.bias = -0.0006;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xff9fd0, 1.1); rim.position.set(30, 20, -30); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xa79bff, 0.9); rim2.position.set(-30, 26, -24); scene.add(rim2);

  const env = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#fff'); q.addColorStop(0.36, '#f3ecff'); q.addColorStop(0.5, '#7d6aa8'); q.addColorStop(0.62, '#463568'); q.addColorStop(1, '#c79bb8');
    g.fillStyle = q; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(52,38,92,.85)' : 'rgba(255,255,255,.95)'; g.fillRect(i * 32 + (i % 2 ? 4 : 0), 26, i % 2 ? 20 : 26, 92); }
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer), e = pm.fromEquirectangular(t); pm.dispose(); t.dispose(); own.push(e); return e.texture;
  })();
  const PINK = std(0xf2307e, 0.22, 0, 0.8), CHROME = std(0xe6e8f4, 0.16, 1), MINT = std(0x7fdcc6, 0.3, 0, 0.6), GOLD = std(0xffc21f, 0.32, 0.1, 0.6), DARK = std(0x2a2140, 0.4, 0.2, 0.6);
  for (const m of [PINK, MINT, GOLD, DARK]) { m.envMap = env; m.envMapIntensity = 0.45; }
  CHROME.envMap = env; CHROME.envMapIntensity = 1.25;
  PINK.emissive = new THREE.Color(0x3c0620); GOLD.emissive = new THREE.Color(0x3a2200);

  const kit = P.toyKit({ THREE, env }), dolls = [];
  function doll(id, r, rx, ry, rz, to, opt) {
    const g = new THREE.Group(), t = kit.make(id, opt); g.add(t.g); g.scale.setScalar(r); g.rotation.set(rx, ry, rz); (to || scene).add(g);
    const arms = [t.limbs.armL, t.limbs.armR].filter(Boolean).map((m, i) => ({ m, k: i ? 1 : -1, at: m.position.clone() }));
    const d = { id, g, m: t.g, blink:t.blink, pose:t.pose, tail:t.limbs.tail, act:0, index:dolls.length, due:[2.24,3.62,1.64,4.07,2.86][dolls.length], blinks:0, cheer:0, r, hold: t.hold, arms, lift: t.D.up || [1.25, 0.1, 0.12, 0.2], rz, hop: 0, up: 0, wait: 0, ph: dolls.length * 1.7 };
    dolls.push(d); return d;
  }

  const HR = 8.15, K = 2.2, swing = new THREE.Group(), claw = new THREE.Group(); scene.add(swing); swing.add(claw);
  const star = doll('bunny', HR, -0.062, 0.055, 0, claw, { cell: 0.064, shells: 7, paint: 640 }), GRIP = star.hold;      // 잡는 자리 [x, y, 반쪽 두께]. 그 자리가 위로 오게 몸이 기운다
  star.g.rotation.z = star.rz = Math.atan2(GRIP[0], GRIP[1]);
  const REACH = 7.7, hold = Math.hypot(GRIP[0], GRIP[1]) * HR, SOLE = 1.36;                        // 집게 몸통에서 잡은 자리까지, 잡은 자리에서 인형 가운데까지, 가운데에서 발끝까지(배수)
  star.y = -REACH - hold; star.g.position.y = star.y;
  const SIDE = [{ x: 1, z: 0 }, { x: -1, z: 0 }], LOOK = P.clawLook(''), KIT = P.clawKit(THREE, SIDE, LOOK);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), UPV = V(0, 1, 0);
  const LEDS = new THREE.MeshBasicMaterial({ color: 0x9ff2df }), STEEL = std(0x9aa1b5, 0.3, 1), CREAM = std(0xfff3dc, 0.4), BLADE = std(0xe6e8f4, 0.18, 1);
  STEEL.envMap = BLADE.envMap = env; STEEL.envMapIntensity = 1; BLADE.envMapIntensity = 1.25; BLADE.vertexColors = true;
  const CM = { coat: PINK, chrome: CHROME, gold: GOLD, steel: STEEL, dark: DARK, coil: DARK, led: LEDS, lens: MINT, trim: MINT, badge: std(LOOK.badge, 0.35), mark: PINK, icing: CREAM };
  for (const [kit, y] of [[KIT.hub, 0], [KIT.cap, 1.5 * K]]) for (const k in kit) add(kit[k], CM[k], 0, y, 0, claw).scale.setScalar(K);
  const seg = (geo, a, b, r, mat) => { const d = b.clone().sub(a), l = d.length(), m = add(geo, mat, 0, 0, 0, claw); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(UPV, d.normalize()); return m; };
  for (const k of [-1, 1]) {
    const a = V(k * 2.5, -1, 0), b = V(k * 6.74, -3.6, 0.4), c = V(k * (GRIP[2] * HR + .12), -REACH - .34, 1.54), q = a.clone().lerp(b, 0.62); q.y += 0.6;
    seg(KIT.rod, a, b, 0.6, CHROME); seg(KIT.sleeve, a, a.clone().lerp(b, 0.36), 0.88, PINK);
    const g = V(k * 3.2, 0.94, 0); seg(KIT.strut.a, g, q, 0.23, CHROME); seg(KIT.strut.b, g, q, 0.23, DARK);
    for (const [geo, r, l, mat] of [[KIT.knuckle, 0.88, 1.9, STEEL], [KIT.bolt, 0.44, 2.4, GOLD]]) { const m = add(geo, mat, b.x, b.y, b.z, claw); m.rotation.x = Math.PI / 2; m.scale.set(r, l, r); }
    const d = c.clone().sub(b), len = d.length(), m = add(P.clawBlade(THREE, len, 2, LOOK.tint), BLADE, 0, 0, 0, claw);      // 끝이 뾰족한 쇠 발톱
    const y = d.normalize(), z = V(k, 0, 0).addScaledVector(y, -y.x * k).normalize(), x = new THREE.Vector3().crossVectors(y, z);
    m.position.copy(b).addScaledVector(y, len / 2); m.scale.y = len; m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }
  const cable = add(new THREE.CylinderGeometry(0.34, 0.34, 1, 16), DARK, 0, 0, 0, swing), CAP = 1.5 * K;
  const beam = new THREE.Group(); scene.add(beam);
  const bar = add(new THREE.CylinderGeometry(0.55, 0.55, 80, 20), CHROME, 0, 0, -0.4, beam); bar.rotation.z = Math.PI / 2;
  const cart = new THREE.Group(); beam.add(cart);
  { const s = new THREE.Shape(), a = 3.2, b = 1.15, q = 0.8; s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelSize: 0.22, bevelThickness: 0.22, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -0.8); add(g, PINK, 0, 0, 0, cart);
    for (const k of [-1, 1]) { const m = add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20), MINT, k * 2, 0.1, 1.1, cart); m.rotation.x = Math.PI / 2; } }

  const PALS = [
    { id: 'bear', r: 4.09, turn: [-0.09, 0.25, 0.132], x: -13.03, at: 'top', y: -0.2, z: 1 },
    { id: 'frog', r: 3.82, turn: [-0.10, -0.21, -0.15], x: 13.17, at: 'top', y: -0.3, z: 1 },
    { id: 'cat', r: 3.4, en: 3.25, turn: [-0.08, 0.31, 0.18], x: -14.2, at: 'deck', y: 1.98, z: 2 },
    { id: 'chick', r: 3.5, en: 3.45, turn: [-0.1, -0.24, -0.145], x: 14.2, at: 'deck', y: 1.88, z: 2 },
  ], pals = [], en = P.lang !== 'ko';
  function hire() {
    const i = pals.length, q = PALS[i], d = Object.assign(doll(q.id, (en && q.en) || q.r, ...q.turn, null, { cell: 0.082, shells: 5, paint: 384 }), { q, late: 0.05 + i * 0.07, born: still ? 1 : 0, sole: q.id === 'chick' ? 1.27 : q.id === 'frog' ? 1.4 : 1.34 });
    pals.push(d);
    if(sig)seat(d,sig);
  }

  const rows = R.logo.rows.map((b,i) => {
    const map = new THREE.CanvasTexture(b.c); map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter;
    const geo = new THREE.PlaneGeometry(1, 1), g = new THREE.Group(); scene.add(g);
    const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false })); face.renderOrder = 3+i;
    g.add(face); own.push(geo, map, face.material); return { b, g, face };
  });
  let yap = 9;
  const ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const pulse=(t,start,duration)=>ss((t-start)/(.29*duration))*ss((start+duration-t)/(.32*duration));
  function sway(){
    const a=rows[0],b=rows[1], t=yap;
    const bounce=ss(t/.075)*-.061+ss((t-.075)/.145)*.231-ss((t-.22)/.175)*.215
                 +ss((t-.395)/.13)*.063-ss((t-.525)/.17)*.018;
    const float=still?0:Math.sin(T*1.93)*.095;
    a.g.position.y=a.y+float+.11*bounce;
    b.g.position.y=b.y+float-(en?5.2:6.1)*bounce;
    b.g.scale.set(1+bounce*(en ? .55:.8),1+bounce,1);
    b.g.rotation.z=(en?-.072:-.21)*bounce;
  }
  function wave(d,up,t,solo,flap){
    const lift=d.lift;
    for(let i=0;i<d.arms.length;i++){
      const a=d.arms[i], side=a.k;
      const hello=side<0?solo:0, flit=flap*(.58+.42*Math.sin(17*t+.21*side));
      const reach=Math.max(up,hello,flit);
      a.m.rotation.z=side*(lift[0]*reach+Math.sin(t*13+side)*.14*up+hello*(.24+.61*Math.sin(t*13.1))+.43*flit);
      a.m.position.set(a.at.x+side*(lift[1]*reach+.115*hello),a.at.y+lift[2]*reach+.29*hello,a.at.z+lift[3]*reach+.435*hello);
    }
  }
  function blink(d){
    const t=T-d.due;
    if(t<0)return;
    const twice=(d.blinks+d.index)%3===1;
    const q=t-(twice && t>.25 ? .26:0);
    d.blink(ss(q/.072)*ss((.211-q)/.092));
    if(t>(twice ? .48:.215)){
      d.blinks++;
      d.due=T+2.02+.137*((d.blinks*11+d.index*7)%15);
    }
  }
  const atlas=document.createElement('canvas');atlas.width=512;atlas.height=256;
  const art=atlas.getContext('2d');
  function stamp(i,draw){
    art.save();art.translate((i%4)*128+64,Math.floor(i/4)*128+64);draw(art);art.restore();
  }
  const disc=(g,x,y,a,b,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill();};
  stamp(0,g=>{
    N.glow(g,0,0,63,'255,210,111',.72);N.glow(g,0,0,42,'255,238,162',.93);
    disc(g,0,0,8,18,'#fffef1');
  });
  stamp(1,g=>{
    const q=g.createRadialGradient(0,0,0,0,0,63);
    q.addColorStop(0,'#fffbcc15');q.addColorStop(.66,'#ffde8c45');
    q.addColorStop(.70,'#ffe39898');q.addColorStop(1,'#ffb88500');
    disc(g,0,0,63,63,q);
  });
  stamp(2,g=>{N.glow(g,0,0,62,'255,209,113',.75);disc(g,0,0,11,11,'#fffce0');});
  stamp(3,g=>{
    g.scale(2.2,2.2);g.lineCap='round';
    for(const [x,y,a,b] of [[-3,5,-17,-3],[6,-7,0,-20],[-6,17,-17,19]]) {
      for(const [off,col] of [[1.8,'#d77749'],[0,'#ffe886'],[-.8,'#fffcc3']]){
        g.strokeStyle=col;g.lineWidth=off<0?1.6:5.8;g.beginPath();g.moveTo(x,y+off);g.lineTo(a,b+off);g.stroke();
      }
    }
  });
  const candy=[['#fff3df','#ffd2ae','#c2758a'],['#ffdfef','#f59dc3','#ac5c96'],['#efdbff','#b191d5','#79508f']];
  for(let j=0;j<3;j++) stamp(4+j,g=>{
    const q=g.createRadialGradient(-20,-32,1,0,0,57), colors=candy[j];
    q.addColorStop(0,colors[0]);q.addColorStop(.45,colors[1]);q.addColorStop(.9,colors[2]);q.addColorStop(1,colors[1]);
    g.shadowColor='#3f165989';g.shadowBlur=8;g.shadowOffsetY=5;disc(g,0,0,50,50,q);
  });
  const sheet=new THREE.CanvasTexture(atlas);sheet.colorSpace=THREE.SRGBColorSpace;
  sheet.generateMipmaps=false;sheet.minFilter=THREE.LinearFilter;
  const fxGeo=new THREE.BufferGeometry(), fxUniform={
    pages:{value:sheet},time:{value:0},pop:{value:10},unit:{value:new THREE.Vector2()},rayAt:{value:new THREE.Vector2()}
  };
  const fxMat=new THREE.ShaderMaterial({
    uniforms:fxUniform,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float time,pop;
      uniform vec2 unit,rayAt;
      attribute vec4 action;
      varying float vAlpha; varying vec2 vTex;
      void main(){
        vec2 p=position.xy, d=action.xy;
        float a=1., kind=position.z, phase=action.z, amp=action.w;
        if(kind<.5){
          float chase=.5+.5*cos(3.92699*time-.785398*phase);
          float burst=1.-smoothstep(.035,.255,abs(pop-.067*amp-.105));
          a=.09+.86*pow(chase,4.)+burst;
          d*=.87+.13*chase+.48*burst;
        }else if(kind<1.5){
          a=.38+.28*sin(1.32*time)+.21*(1.-smoothstep(.0,.65,pop));
          d*=1.+.019*sin(1.32*time);
        }else if(kind<2.5){
          a=.47+.4*sin(time*amp+phase);d*=.8+.42*a;
        }else if(kind<3.5){
          float rise=smoothstep(.005,.135,pop);
          a=rise*(1.-smoothstep(.24,.55,pop));p+=rayAt;
          d*=.56+.56*rise-.14*smoothstep(.15,.45,pop);
        }else{
          float t=clamp((pop-phase)/.45,0.,1.);
          float u=clamp((pop-phase-.45)/.22,0.,1.);
          float h=4.*t*(1.-t)+.8*u*(1.-u);
          p.y-=amp*h;p.x+=amp*.12*h*sin(phase*61.);
          float squash=.11*(1.-smoothstep(0.,.064,abs(pop-phase-.45)));
          d*=vec2(1.+squash,1.-squash);
        }
        gl_Position=vec4((p+d)*unit+vec2(-1.,1.),.9999,1.);
        vAlpha=clamp(a,0.,1.);vTex=uv;
      }`,
    fragmentShader:`
      uniform sampler2D pages;
      varying float vAlpha; varying vec2 vTex;
      void main(){
        gl_FragColor=texture2D(pages,vTex);
        gl_FragColor.a*=vAlpha;
        #include <colorspace_fragment>
      }`
  });
  const fxLayer=add(fxGeo,fxMat,0,0,0);fxLayer.frustumCulled=false;fxLayer.renderOrder=-3;
  own.push(sheet,fxMat);
  const lane=new THREE.Float32BufferAttribute(new Float32Array(96*4*3),3);
  const action=new THREE.Float32BufferAttribute(new Float32Array(96*4*4),4);
  const texcoord=new THREE.Float32BufferAttribute(new Float32Array(96*4*2),2);
  const tris=[];
  for(let i=0;i<96*4;i+=4) tris.push(i,i+2,i+1,i+2,i+3,i+1);
  fxGeo.setAttribute('position',lane);fxGeo.setAttribute('uv',texcoord);fxGeo.setAttribute('action',action);fxGeo.setIndex(tris);
  let count=0;
  function sprite(kind,x,y,r,phase=0,amp=0){
    for(let i=0;i<4;i++){
      const u=i&1,v=i>>1;
      lane.setXYZ(count,x,y,kind);
      action.setXYZW(count,(u*2-1)*r,(v*2-1)*r,phase,amp);
      texcoord.setXY(count,((kind%4)*128+1+126*u)/512,1-(Math.floor(kind/4)*128+1+126*v)/256);
      count++;
    }
  }
  const marquee=[],flashes=[];
  if(!still && R.lamps) for(let i=0;i<R.lamps.length;i++){
    const lamp=R.lamps[i];
    if(!lamp.animate) continue;
    const chase=lamp.animate([{opacity:1},{opacity:.37,offset:.32},{opacity:.37,offset:.68},{opacity:1}],
      {duration:1600,iterations:Infinity,easing:'linear',delay:(i-2)*200-1600});
    const flash=lamp.nextElementSibling.animate([{opacity:0},{opacity:1,offset:.26},{opacity:0}],
      {duration:445,delay:Math.abs(i-1.5)*67,fill:'both'});
    flash.pause();flash.currentTime=0;marquee.push(chase);flashes.push(flash);
  }
  let bg = null, sig = null, top = 80, hub = -20, room = 2;
  function backdrop(w, h, L) {
    if (bg) bg.dispose();
    const z = Math.min(2, 960 / w), c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z);
    const g = c.getContext('2d'), u = L.u, wp = w / u, hp = h / u, m = wp / 2, grad = (q, list) => { for (const [o, k] of list) q.addColorStop(o, k); return q; };
    g.scale(c.width / wp, c.height / hp);                                    // 아래부터 시안 px
    const vertical=(a,b,...colors)=>grad(g.createLinearGradient(0,a,0,b),colors.map((k,i)=>[i/(colors.length-1),k]));
    const horizontal=(a,b,...colors)=>grad(g.createLinearGradient(a,0,b,0),colors.map((k,i)=>[i/(colors.length-1),k]));
    const ellipse=(x,y,a,b,color,angle=0)=>{
      g.fillStyle=color; g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);g.fill();
    };
    const base=L.deck, roof=L.awn, k=L.k;
    g.fillStyle=vertical(0,base,'#241549','#392367','#593a86','#9366a6','#f4abc2');g.fillRect(0,0,wp,hp);
    const my=L.top-126*k, mr=134*k;
    count=0; fxUniform.unit.value.set(2/wp,-2/hp);
    sprite(1,m,my,mr*1.47);
    const halo=g.createRadialGradient(m,my,mr*.78,m,my,mr*1.48);
    grad(halo,[[0,'#ffcd96bd'],[.56,'#ffa2a73d'],[1,'#dda2f000']]);
    g.fillStyle=halo;g.fillRect(0,0,wp,base);
    for(let i=0;i<72;i++){
      const x=(i*.7549+.07)%1*wp, y=roof+12+(i*.61803+.13+.05*Math.sin(3.51*i))%1*(base-roof-30), b=i%11;      // 화면 길이가 달라도 고르게 흩어진다
      if (Math.hypot(x-m,y-my)>mr+5 && y<my+18 && x>19 && x<wp-19)
        sprite(2,x,y,b<2?13:6.3,i*1.61,1.1+.16*(i%6));
    }
    g.save();g.translate(m,my);g.scale(mr/137,mr/137);
    ellipse(0,0,138.5,138.5,'#ffeabe');
    ellipse(0,0,137,137,grad(g.createRadialGradient(-25,-33,2,0,0,140),[[0,'#fffdea'],[.68,'#fff1c8'],[.94,'#ffde9b'],[1,'#ffcf8a']]));
    for(const [x,y,a,b,t] of [[-96,-57,14,10,-.58],[-78,-84,6,5,-.38],[-108,-35,4,4,0],[94,-60,9,7,.75],[84,-81,4,4,0],[114,9,9,16,0],[-119,19,6,9,0]]){
      ellipse(x,y+1.5,a,b,'#fffae258',t);ellipse(x,y,a,b,vertical(y-b,y+b,'#efbb8055','#f7c89d45'),t);
    }
    g.restore();
    const horizon=my+6;
    g.save();g.globalAlpha=.245;
    for(const dir of [-1,1]){
      g.save();g.translate(dir<0?0:wp,horizon);g.scale(-dir,1);
      g.transform(1,.19,0,1,0,0);
      g.fillStyle=vertical(0,260,'#512861','#cf82b4');g.fillRect(0,0,69,base-horizon);
      g.fillStyle=horizontal(0,74,'#efabc8','#99517e','#cd79a0','#67386f','#ef94ac');g.fillRect(0,0,73,9);
      g.fillStyle=horizontal(57,72,'#804172','#ffc9ce','#db80a2');g.fillRect(57,8,15,base-horizon);
      for(let i=0;i<4;i++){
        const y=i*76+76;
        g.fillStyle=vertical(y-5,y+8,'#ffe1cf','#d68da8','#8c467c');g.fillRect(0,y-5,68,13);
        for(let j=0;j<4;j++){
          const yy=y-5-32-((i*17+j*7)%23), x=8+12*j;
          g.fillStyle=['#eb7b9f','#9fc6d6','#ffbe82','#df9fcf'][(j+i)%4];g.fillRect(x,yy,10,y-5-yy);
          g.fillStyle='#fff0d990';g.fillRect(x,yy+6,10,2);
        }
      }
      g.restore();
    }
    g.restore();
    for(const side of [-1,1]){
      g.save();g.translate(side===1?wp:0,horizon+(side>0?5:0));g.scale(-side,1);
      g.fillStyle=vertical(-39,50,'#ffd5debf','#d88fc577','#ac6ead00');
      g.beginPath();g.moveTo(0,-23);
      g.bezierCurveTo(29,-49,62,-39,67,-11);
      g.bezierCurveTo(83,-16,99,-8,100,9);
      g.bezierCurveTo(122,10,126,27,129,50);
      g.lineTo(0,50);g.closePath();g.fill();g.restore();
    }
    const colors=[['#fff1e0','#ffd2ae','#c2758a'],['#ffdfef','#f59dc3','#ac5c96'],['#efdbff','#b191d5','#79508f'],['#ffe4f4','#dba6c6','#8e537e'],['#ffede7','#ffb4ca','#c7728e']];
    const ball=(x,y,r,num)=>{
      const [hi,mid,lo]=colors[num], q=g.createRadialGradient(x-r*.39,y-r*.65,r*.03,x,y,r*1.13);
      grad(q,[[0,hi],[.42,mid],[.88,lo],[1,mid]]);
      g.shadowColor='#51205b85';g.shadowBlur=12;g.shadowOffsetY=4;
      ellipse(x,y,r,r,q);g.shadowBlur=0;g.shadowOffsetY=0;g.shadowColor='transparent';
    };
    for(let layer=0;layer<3;layer++){
      for(let j=-1;j<9;j++){
        const x=(j+.5*(layer%2))*wp/7.4, dy=Math.abs(x-m)/m;
        if(layer===2 && j>=2 && j<=5){
          sprite(4+(j+2)%3,x,base-(5+8*Math.sin(j*2))*k,(39+3*(j%3))*k,.09+.083*(j-2),(j===3?43:29)*k);
          continue;
        }
        ball(x,base-(76-layer*41+dy*19+10*Math.sin(4*j+layer))*k,(32+(j+layer*3+7)%4*3)*k,(j*3+layer+5)%5);
      }
    }
    for(const side of [-1,1]){
      g.save(); g.translate(m+side*133*(.65+.35*k),base-14);g.scale(1,.23);
      N.glow(g,0,0,64*k,'68,22,66',.79);g.restore();
    }
    for(const dir of [-1,1]){
      g.save();g.translate(dir<0?0:wp,0);g.scale(-dir,1);
      g.transform(1,0,-.013,1,0,0);
      g.fillStyle=horizontal(0,19,'#bf5779','#ffbdba','#dc8094','#a35379','#ffc5a8','#fff4d1');
      g.fillRect(0,0,19,base+20);
      g.fillStyle='#fff3e18c';g.fillRect(4,0,1.5,base);
      for(let i=0;i<6;i++){
        const y=roof+39+(base-roof-62)*i/5;
        const cx=11+.006*y;
        ellipse(cx,y,3.5,8,'#fcd398');ellipse(cx,y,2.55,6.9,'#ffefbf');
        sprite(0,dir<0?cx-.013*y:wp-cx+.013*y,y,30,dir<0?5-i:10+i,i+2.5);
      }
      g.restore();
    }
    sprite(3,m-81*k,0,30*k);
    lane.needsUpdate=action.needsUpdate=texcoord.needsUpdate=true;
    fxGeo.setDrawRange(0,count*1.5);
    bg = new THREE.CanvasTexture(c); bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
  }
  let halfWidth=0;
  function seat(d,L) {
    const q=d.q, a=Math.sign(q.x); d.R=d.r*L.k;
    const x=a*Math.min(Math.abs(q.x)*(.65+.35*L.k),halfWidth-1.5*d.R);
    d.y=(q.at==='deck' ? q.y : (L.deck-L.top)/10+q.y*L.k)+d.sole*d.R;
    d.g.position.set(x,d.y,q.z);d.g.scale.setScalar(d.R);
  }
  function fit() {
    const L=R.lay();
    if(L===sig)return;
    sig=L;
    const w=Math.max(1, canvas.clientWidth), h=Math.max(1, canvas.clientHeight);
    const u = L.u, tall = h / (10 * u), Y = (p) => (L.deck - p) / 10, yc = Y(h / u / 2);
    halfWidth=w/(20*u);
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = 2 * Math.atan(tall / 2 / D) * 180 / Math.PI;
    camera.position.set(0, yc, D); camera.lookAt(0, yc, 0); camera.updateProjectionMatrix();
    top = Y(L.awn + 9); beam.position.y = top + 1.26; swing.position.y = top;
    const foot = Y(L.top) + 1.5 * L.k, S = Math.min(L.k * 1.06, (top - 2.2 - foot) / (CAP + REACH + hold + SOLE * HR));
    claw.scale.setScalar(S); hub = foot + (SOLE * HR + hold + REACH) * S - top; room = Math.max(0.6, -hub - CAP * S - 1.2);      // room = 당겨 올릴 수 있는 만큼(집게가 수레에 박히지 않게)
    for (const d of pals) seat(d,L);
    const [W] = R.logo.size, q = L.lw / W / 10;                            // 로고 단위 → 장면 단위
    rows.forEach((o) => {
      const b = o.b, cx = b.x + b.w / 2, cy = b.y + b.h / 2;      // 아랫줄은 아래쪽을 축으로 튄다
      o.g.position.set((cx - W / 2) * q, o.y = Y(L.top) - cy * q, 0);
      o.face.scale.set(b.w*q,b.h*q,1);
    });
    backdrop(w,h,L);
  }

  let n60=0,slow=0,T=0,pull=9,next=4.4,shown=still,cycle=0,disposed=false;
  const gripPoint=new THREE.Vector3();
  const back=t=>{const q=t-1;return 1+2.4*q*q*q+1.4*q*q;};
  function tug(){
    pull=yap=0;
    next=T+4.8+.3*Math.sin(++cycle*2.36);
    for(let i=0;i<pals.length;i++)pals[i].wait=pals[i].late;
    for(let i=0;i<flashes.length;i++){flashes[i].currentTime=0;flashes[i].play();}
  }
  function frame(dt) {
    if(disposed)return;
    if(pals.length<PALS.length && T>0) hire();
    if(slow>=0 && T>2.5){
      n60++;if(dt>.024)slow++;
      if(n60===90){if(slow>45)kit.thin();slow=-1;}
    }
    fit();dt=Math.min(dt,.05);T+=dt;yap+=dt;pull+=dt;
    let lift=0,stretch=0,deep=2;
    if(!shown){
      const t=ss((T-.09)/.89);
      lift=Math.min(room,-15*(1-back(t)));stretch=(1-t)*.089;
      deep=-9+11*ss((t-.55)/.35);
      if(t>=1){shown=true;tug();}
    }else if(!still && T>next)tug();
    const kick=ss(pull/.176)*ss((.61-pull)/.44);
    const spring=Math.sin(pull*15.2)*Math.exp(-4.2*pull);
    const run=still?0:ss((T-.35)/.95), phase=T*2.27;
    lift+=Math.min(room,kick*1.48)+.27*spring+.34*run*Math.sin(phase*2-.33);
    stretch+=.047*kick+.031*spring;
    swing.rotation.z=.029*Math.sin(phase)*run;
    swing.rotation.y=.054*Math.sin(phase-.77)*run;
    cart.position.x=swing.position.x=run*.32*Math.sin(phase-.38);
    claw.position.y=hub+lift;claw.position.z=deep;sway();
    const y=claw.position.y+CAP*claw.scale.y;
    cable.scale.y=Math.max(.1,1.3-y);cable.position.set(0,(y+1.3)/2,deep);
    fxUniform.time.value=still?0:T;fxUniform.pop.value=yap;
    fxUniform.rayAt.value.set(10*(swing.position.x-claw.position.y*swing.rotation.z),sig.deck-10*(top+claw.position.y)+12*sig.k);
    for(let i=0;i<dolls.length;i++){
      const d=dolls[i],t=T+d.ph;
      if(!still)blink(d);
      if(d.hop>0)d.hop=Math.max(0,d.hop-dt*1.7);
      if(d.wait>0 && (d.wait-=dt)<=0){if(d.hop<.3)d.hop=1;d.cheer=1;}
      d.cheer=Math.max(0,d.cheer-dt*1.05);
      const j=d.hop>0?Math.sin((1-d.hop)*TAU)*d.hop:0;
      const up=d===star ? .12+.48*ss(1-pull/.72):ss(d.cheer*2.1);
      d.up+=(up-d.up)*Math.min(1,dt*12);
      let b=run*.017*Math.sin(T*(2.68+.13*i)+d.ph)-j*.058, hello=0,flap=0;
      if(d===star){
        b+=stretch;
        const theta=run*(.068*Math.sin(phase-.85)+.013*Math.sin(phase*2-.79))+.082*spring+.072*j;
        d.g.rotation.z=d.rz+theta;
        d.pose.set(-theta,run*(.115*Math.sin(phase-1.72)+.072*spring),
          run*(.078*Math.sin(phase*1.53-1.96)+.145*spring),1);
        gripPoint.set(GRIP[0]*HR*(1-b),GRIP[1]*HR*(1+b),0).applyQuaternion(d.g.quaternion);
        d.g.position.set(-gripPoint.x,-REACH-gripPoint.y,-gripPoint.z);
        d.arms[0].m.rotation.x=.13*run*Math.sin(phase-.83);
        d.arms[1].m.rotation.x=-.13*run*Math.sin(phase-1.33);
      }else{
        const act=d.act+=(run*pulse(pull,.72+(i-1)*.82,1.16)-d.act)*Math.min(1,dt*12);      // 토끼를 눌러 pull 이 0 이 되어도 뚝 끊기지 않게 따라간다
        let lean=.044*run*Math.sin(phase*.83+d.ph)+j*.05, bob=0;
        if(i===1){
          hello=act;lean-=act*.138;bob=act*.28;
        }else if(i===2){
          lean+=act*.36;d.g.rotation.y=d.q.turn[1]+act*.23;
          bob=act*.38;
        }else if(i===3){
          lean-=act*.235;bob=act*.32;
          d.tail.rotation.z=run*(.32*Math.sin(T*3.43)+.185*act*Math.sin(T*8.9));
          d.tail.rotation.x=run*.2*Math.cos(T*3.43);
        }else{
          flap=act;bob=flap*(.33+.26*Math.sin(17*t-.94));lean+=.115*flap;
        }
        d.g.rotation.z=d.rz+lean;
        d.g.position.y=d.y+bob+Math.max(j,0)*(en&&d.q.at==='deck' ? .92:2.2);
        if(d.born<1){d.born=Math.min(1,d.born+dt/.45);d.g.scale.setScalar(d.R*Math.max(.01,ss(d.born)));}
      }
      d.m.scale.set(1-b,1+b,1-b);wave(d,d.up,t,hello,flap);
    }
    renderer.render(scene, camera);
    if (R.logoOn) { R.logoOn(); R.logoOn = null; }
  }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), ctr = new THREE.Vector3();
  function tap(x, y) {
    if(disposed)return false;
    const b = canvas.getBoundingClientRect(); v2.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(v2, camera);
    let hit = null, best = 1e9;
    for (const d of dolls) { d.g.getWorldPosition(ctr); if (ray.ray.distanceToPoint(ctr) < (d === star ? HR * claw.scale.x : d.R) * 1.25) { const q = ctr.distanceTo(camera.position); if (q < best) { best = q; hit = d; } } }
    if (!hit || hit.hop >= 0.3) return false;
    hit.hop = 1; if (hit !== star) hit.cheer = 1; else if (shown && (pull < 0 || pull > 1.05)) tug();      // 튀던 공이 다 내려온 뒤
    return true;
  }
  function dispose() {
    if(disposed)return;disposed=true;
    for(const anim of marquee) anim.cancel();
    for(const anim of flashes) anim.cancel();
    marquee.length=flashes.length=0;
    if (bg) bg.dispose();
    scene.background = bg = null;
    kit.dispose(); key.shadow.dispose();
    for (const res of new Set([...own,...Object.values(CM),BLADE])) res.dispose();
    scene.clear();
    own.length = dolls.length = pals.length = rows.length = 0;
  }
  return { frame, tap, dispose };
});
