'use strict';
PC.cabinet = function (G, scene, look, gloss, rrect, sill) {
  const { THREE: T, XW: X, ZW: Z, TOP_Y: H, RAIL_Y: Y, CH_X, CH_Z, FENCE_T, FENCE_H } = G;
  const pi = Math.PI, half = pi / 2, sides = [-1, 1];
  const lip = look.lip, led = look.led, pearl = 0xffedce, gold = 0xffcd78;
  const steel = 0xe3ebff, ink = 0x272040, aqua = 0x92ffec;
  const tint = (c, d, a) => new T.Color(c).lerp(new T.Color(d), a);
  const app = document.getElementById('app') || document.body;      // look.html 에는 #app 이 없다
  for (const [key, c] of Object.entries({ coat: lip, seam: look.lipGlow, light: led, enamel: look.post[1] }))
    app.style.setProperty('--' + key, '#' + new T.Color(c).getHexString());

  const metal = gloss(0xffffff, .23, .75, 1.32), enamel = gloss(0xffffff, .24, .12, .62);
  const lit = new T.MeshBasicMaterial({ vertexColors: true });
  metal.vertexColors = enamel.vertexColors = true;
  const pane = new T.MeshBasicMaterial({ color: 0x98fcff, transparent: true, opacity: .18, depthWrite: false });
  const bins = new Map();
  let parent = scene;
  function add(g, mat, color, x, y, z, shadow = false) {
    let map = bins.get(parent);
    if (!map) bins.set(parent, map = new Map());
    const key = mat.id + ':' + shadow;
    if (!map.has(key)) map.set(key, { mat, shadow, p: [], n: [], c: [], idx: [] });
    const b = map.get(key), base = b.p.length / 3;
    const { position: p, normal: n, color: colors } = g.attributes, c = new T.Color(color);
    for (let i = 0; i < p.count; i++) {
      b.p.push(x + p.getX(i), y + p.getY(i), z + p.getZ(i));
      if (n) b.n.push(n.getX(i), n.getY(i), n.getZ(i));
      if (colors) c.fromBufferAttribute(colors, i);
      b.c.push(c.r, c.g, c.b);
    }
    if (g.index) for (const i of g.index.array) b.idx.push(i + base);
    else for (let i = 0; i < p.count; i++) b.idx.push(i + base);
    g.dispose();
  }
  function batch() {
    for (const [owner, map] of bins) for (const b of map.values()) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      if (b.mat.vertexColors) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
      if (!b.mat.isMeshBasicMaterial) g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setIndex(b.idx);
      const mesh = new T.Mesh(g, b.mat);
      mesh.castShadow = b.shadow;
      owner.add(mesh);
    }
    bins.clear();
  }
  function box(mat, c, x, y, z, w, h, d, b = 0, shadow = false) {
    const g = b ? new T.ExtrudeGeometry(rrect(-w/2, w/2, -d/2, d/2, b), {
      depth: h - 2*b, bevelThickness: b, bevelSize: b, bevelOffset: -b, curveSegments: 3, bevelSegments: 2,
    }).rotateX(-half).translate(0, b - h/2, 0) : new T.BoxGeometry(w, h, d);
    add(g, mat, c, x, y, z, shadow);
  }
  function rod(mat, c, x, y, z, r, h, axis = 'y', shadow = false, top = r) {
    const g = new T.CylinderGeometry(top, r, h, r > .27 ? 18 : 10);
    if (axis === 'x') g.rotateZ(-half);
    if (axis === 'z') g.rotateX(half);
    add(g, mat, c, x, y, z, shadow);
  }
  function bead(mat, c, x, y, z, r, d = r) {
    add(new T.SphereGeometry(r, 12, 8).scale(1, 1, d/r), mat, c, x, y, z);
  }

  const dark = look.lipGlow, shine = tint(lip, 0xffffff, .35);
  const profile = [
    [.02,-.04,dark],[.12,.22,ink],[.23,.31,steel],[.36,.33,0xffffff],[.52,.25,ink],
    [.64,.32,lip],[.93,.39,shine],[1.28,.41,tint(lip,dark,.17)],[2.5,.41,lip],[2.93,.38,shine],
    [3.22,.30,tint(lip,0xfffdee,.65)],[3.34,.20,lip],[3.57,-.08,lip],[3.65,-.39,lip],
    [3.68,-.7,tint(lip,dark,.18)],[3.66,-.93,dark],[3.69,-1,gold],[3.7,-1.1,pearl],
    [3.67,-1.18,ink],[3.54,-1.29,ink],[3.59,-1.35,led],[3.68,-1.44,pearl],
    [3.71,-1.55,0xffffff],[3.71,-1.74,0xfffef5],[3.65,-1.89,led],[3.55,-1.98,ink],[3.69,-2.10,gold],
    [3.7,-2.19,pearl],[3.64,-2.29,dark],[3.62,-2.8,tint(lip,dark,.25)],
    [3.49,-3.12,tint(lip,dark,.6)],[3.2,-3.31,dark],[3.18,-3.43,steel],
    [3.35,-3.57,0xffffff],[3.38,-3.76,gold],[3.34,-3.92,0x9c5165],
    [3.4,-4.06,ink],[3.85,-4.28,shine],[4.12,-4.6,lip],[4.24,-5.12,lip],[4.24,-12,dark],
  ];
  const pos = [], col = [], idx = [];
  for (const [r, y, color] of profile) {
    for (let k = 0; k < 4; k++) for (let j = 0; j <= 10; j++) {
      const a = (k + j/10)*half, nx = Math.cos(a), nz = Math.sin(a);
      pos.push((k === 0 || k === 3 ? X : -X) + r*nx, y, (k < 2 ? Z : -Z) + r*nz);
      const c = new T.Color(color).multiplyScalar(y < -1.3 && y > -1.95 ? 1 : .68 + .32*Math.abs(nz));
      c.lerp(new T.Color(0xfff5e4), .31*Math.pow(Math.abs(nx*.63 + nz*.776), 40));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let k = 0; k < profile.length - 1; k++) for (let i = 0; i < 44; i++) {
    const a = k*44+i, b = k*44+(i+1)%44;
    idx.push(a,b,a+44, b,b+44,a+44);
  }
  const rim = new T.BufferGeometry();
  rim.setAttribute('position', new T.Float32BufferAttribute(pos,3));
  rim.setAttribute('color', new T.Float32BufferAttribute(col,3));
  rim.setIndex(idx);
  add(rim, lit, lip, 0,0,0);
  if (PC.stageNow === 1) {
    const r=60/16, a=.72, dx=.46*r;
    const ex=r*Math.cos(a)-dx, ey=r*Math.sin(a), b=Math.atan2(ey,ex);
    const moon=new T.Shape();
    moon.absarc(0,0,r,a,2*pi-a,false);
    moon.absarc(dx,0,Math.hypot(ex,ey),-b,b-2*pi,true);
    const shape=new T.ExtrudeGeometry(moon,{depth:.56,curveSegments:22,bevelThickness:.14,bevelSize:.13,bevelSegments:3});
    const p=shape.attributes.position, n=shape.attributes.normal, colors=[];
    for(let i=0;i<p.count;i++) {
      const c=tint(0xffac38,0xfff7bd,.55+.12*p.getY(i));
      c.lerp(new T.Color(0xb46238),.62*(1-Math.max(0,n.getZ(i))));
      c.lerp(new T.Color(0xffffff),.78*Math.max(0,n.getY(i)));
      colors.push(c.r,c.g,c.b);
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    add(shape.rotateZ(.5),lit,pearl,388/16-X,H-190/16,-Z-.93);
  }

  const posts = [];
  const lampTint = tint(0xffdfa4,look.post[1],.28);
  const diffuser = document.createElement('canvas');
  diffuser.width=128; diffuser.height=768;
  const dg=diffuser.getContext('2d');
  const stripe=dg.createLinearGradient(0,0,128,0);
  for (const [u,a] of [[0,0],[.24,.075],[.4,.26],[.5,.6],[.6,.26],[.76,.075],[1,0]])
    stripe.addColorStop(u,'rgba(255,229,178,'+a+')');
  dg.fillStyle=stripe; dg.fillRect(0,0,128,768);
  const bulbs = Array.from({length:8},(_,i)=>3.65+4.9*i);
  for(const y of bulbs) {
    const py=768*(1-(y-2)/(H-4));
    const q=dg.createRadialGradient(64,py,0,64,py,62);
    q.addColorStop(0,'#fffdef'); q.addColorStop(.2,'#fff1c2ad'); q.addColorStop(.5,'#ffb76542'); q.addColorStop(1,'#ffb76500');
    dg.fillStyle=q; dg.fillRect(0,py-62,128,124);
  }
  const lightMap=new T.CanvasTexture(diffuser);
  lightMap.colorSpace=T.SRGBColorSpace;
  const halo = new T.MeshBasicMaterial({ map:lightMap, color:lampTint, transparent:true,
    opacity:.64, blending:T.AdditiveBlending, depthWrite:false });

  for (const k of sides) {
    const x = k*(X+.72), z = Z+.72;
    const body = gloss(look.post[1],.21,.23,.86);
    const post = new T.Mesh(new T.CylinderGeometry(1,1,H,24),body);
    post.position.set(x,H/2,z); scene.add(post);
    parent = new T.Group(); scene.add(parent);
    const tx=k*(X+.04), tz=Z+1.61;
    rod(metal,steel,tx,H/2,tz-.18,.51,H-3.2);
    rod(lit,lampTint,tx,H/2,tz+.05,.37,H-3.4);
    rod(lit,0xfffae9,tx,H/2,tz+.27,.22,H-3.4);
    for(const y of bulbs) bead(lit,0xfffef9,tx,y,tz+.41,.365,.26);
    const strip = new T.Mesh(new T.PlaneGeometry(5.8,H-4),halo);
    strip.position.set(tx,H/2,tz+.72); strip.renderOrder=3;
    parent.add(strip);
    for(const y of [1.94,H-1.94]) rod(metal,gold,tx,y,tz,.49,.27);
    for (const [y,h,r,c] of [[.77,.74,1.47,steel],[1.24,.23,1.39,gold],[1.61,.52,1.26,steel],[1.96,.16,1.2,gold],[H-1,2,1.35,steel]]) {
      rod(metal,c,x,y,z,r,h);
      if (y < 2) rod(lit,y===1.24 ? pearl : led,x,y+h*.44,z,r+.012,.065);
    }
    posts.push({material:body,led:[parent]});
    parent = scene;
    rod(metal,steel,k*(X+.64),H/2,-Z-.64,.93,H);
  }

  const m = FENCE_T/2, u = CH_X + m, v = CH_Z - m, top = FENCE_H - m;
  const wx = u+X, wz = Z-v, cx = (u-X)/2, cz = (Z+v)/2;
  box(metal,steel,cx,sill/2,v,wx,sill,FENCE_T,0,true);
  box(metal,steel,u,sill/2,cz,m*2,sill,wz,0,true);
  for(const y of [.18,2.38]) {
    rod(metal,steel,cx,y,v-m,.085,wx,'x');
    rod(metal,steel,u+m,y,cz,.085,wz,'z');
    for(const t of [-1,1]) {
      rod(metal,gold,cx+t*(wx/2-.55),y,v-m,.145,.15,'z');
      rod(metal,gold,u+m,y,cz+t*(wz/2-.55),.145,.15,'x');
    }
  }
  box(pane,aqua,cx,(top+sill)/2,v,wx,top-sill,.14);
  box(pane,aqua,u,(top+sill)/2,cz,.14,top-sill,wz);
  for (const [y,r,c,mat] of [[top,m-.035,steel,metal],[sill,.18,steel,metal],[sill+.19,.065,aqua,lit],[top-.37,.065,aqua,lit]]) {
    rod(mat,c,cx,y,v,r,wx,'x',y===top);
    rod(mat,c,u,y,cz,r,wz,'z',y===top);
  }
  for (const [x,z] of [[u,v],[-X+m,v],[u,Z-m]]) {
    rod(metal,steel,x,top/2,z,.28,top,'y',true);
    for (const y of [sill,top-.41]) {
      rod(metal,gold,x,y,z,.39,.32);
      rod(enamel,ink,x,y-.19,z,.355,.09);
    }
    bead(metal,steel,x,top,z,m);
    rod(metal,gold,x,top+.32,z,.23,.11);
    rod(enamel,ink,x,top+.38,z,.1,.03);
  }
  rod(metal,steel,-X+.23,-.06,cz,.24,wz,'z');
  rod(metal,steel,cx,-.06,Z-.23,.24,wx,'x');

  const spot=document.createElement('canvas');
  spot.width=spot.height=64;
  const sg=spot.getContext('2d'), light=sg.createRadialGradient(32,32,0,32,32,32);
  light.addColorStop(0,'#fff2d4ce'); light.addColorStop(.35,'#ffdf9270'); light.addColorStop(1,'#ffd08300');
  sg.fillStyle=light; sg.fillRect(0,0,64,64);
  const glowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(spot),transparent:true,opacity:.46,depthWrite:false,blending:T.AdditiveBlending});
  for (const k of sides) {
    const x=k*(X-4.75), z=-Z+.86, y=H-8.15;
    rod(metal,steel,x,H-3.48,z,.15,6.85);
    rod(metal,gold,x,y+1.22,z,.42,.42);
    rod(enamel,lip,x,y+.63,z,1.32,.94,'y',false,.62);
    rod(metal,gold,x,y+.12,z,1.39,.17);
    rod(lit,lampTint,x,y-.05,z,1.22,.22);
    add(new T.SphereGeometry(1.2,18,8).scale(1,.31,1),lit,0xfffef3,x,y-.14,z);
    const pool=new T.Mesh(new T.PlaneGeometry(5.2,3.8),glowMat);
    pool.position.set(x,y-.13,z+.73); scene.add(pool);
  }

  for (const k of sides) {
    const z = k*(Z-.5);
    rod(metal,steel,0,Y+.5,z,.47,2*X,'x');
    rod(metal,steel,0,Y+1.65,z,.24,2*X,'x');
    for (const s of sides) {
      box(enamel,ink,s*(X-.42),Y+.76,z,1,2.5,1.65,.22);
      rod(metal,gold,s*(X-1),Y+.5,z,.62,.37,'x');
    }
  }
  const bridge = new T.Group(), trolley = new T.Group();
  scene.add(bridge,trolley);
  bridge.position.y = Y+1.4;
  parent = bridge;
  for (const k of sides) {
    rod(metal,steel,k*.97,0,0,.29,2*Z,'z');
    const z = k*(Z-.5);
    box(enamel,lip,0,-.9,z,4.02,2.22,1.95,.4);
    box(metal,steel,0,-1.67,z,4.1,.22,2,.1);
    box(enamel,ink,0,-.82,z+k*.95,1.48,.72,.22,.1);
    for (const i of [-1,0,1]) box(lit,i===0 ? 0xffffff : aqua,i*.39,-.82,z+k*1.07,.21,.39,.08);
    box(lit,pearl,0,-1.39,z+k*.98,3.2,.09,.05);
    box(metal,gold,0,-.22,z+k*.98,2.85,.105,.09);
    for(const x of [-.54,-.27,0,.27,.54]) box(enamel,ink,x,-.04,z+k*.94,.16,.10,.09);
    for (const s of sides) {
      rod(metal,steel,s*1.32,-.85,z,.5,2.1,'z');
      rod(enamel,ink,s*1.32,-.85,z,.32,2.21,'z');
      rod(metal,gold,s*1.32,-.85,z,.21,2.32,'z');
      add(new T.TorusGeometry(.4,.078,6,20),metal,pearl,s*1.32,-.85,z+k*1.056);
      box(enamel,ink,s*1.32,-.85,z+k*1.17,.22,.06,.04);
      bead(lit,pearl,s*1.35,-.76,z+k*1.18,.056);
    }
  }
  parent = trolley;
  const coat = PC.clawLook().coat;      // 수레는 낀 집게의 색, 가로 다리(bridge)는 기계의 색
  box(enamel,coat,0,0,0,3.92,2.15,3.56,.53,true);
  box(metal,steel,0,-.65,0,3.99,.22,3.64,.09);
  box(enamel,ink,0,-1.02,0,3.35,.65,2.92,.27);
  box(metal,gold,0,-1.29,0,2.95,.14,2.46,.06);
  for (const k of sides) {
    for (const s of sides) {
      rod(metal,steel,k*1.29,.25,s*1.7,.52,.32,'z');
      rod(enamel,ink,k*1.29,.25,s*1.7,.34,.39,'z');
      rod(metal,gold,k*1.29,.25,s*1.7,.21,.47,'z');
      rod(metal,steel,k*1.93,.22,s*.97,.36,.24,'x');
    }
    box(enamel,ink,0,.17,k*1.78,1.42,.58,.16,.07);
    for (let i=-1;i<=1;i++) bead(lit,i===1?gold:aqua,i*.39,.18,k*1.88,.13);
    box(enamel,ink,k*1.96,.18,0,.09,.61,1.04);
    box(lit,aqua,k*2.02,.18,0,.06,.17,.78);
  }
  for (const [y,r,h,c,mat] of [[-1.46,.85,.25,steel,metal],[-1.65,.68,.18,aqua,lit],[-1.83,.54,.2,steel,metal],[-2,.35,.22,ink,enamel]])
    rod(mat,c,0,y,0,r,h);
  batch();

  const glass = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader: `
      varying vec2 st;
      varying float grazing;
      void main() {
        vec4 p = modelViewMatrix * vec4(position,1.);
        st = uv;
        grazing = 1. - abs(dot(normalMatrix * normal, normalize(p.xyz)));
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 st;
      varying float grazing;
      void main(){
        float x = st.x + .46*st.y;
        float a = min(st.x,1.-st.x);
        float edge = 1.-smoothstep(.0,.013,a);
        float band = 1.-smoothstep(.045,.06,abs(x-.40));
        band += .7*(1.-smoothstep(.005,.011,abs(x-.49)));
        band += .6*(1.-smoothstep(.045,.12,abs(x-1.29)));
        float fade = smoothstep(.08,.63,st.y);
        float alpha = .007 + (.08 + .07*grazing)*band*fade
                    + edge*.12 + .055*grazing*grazing;
        gl_FragColor = vec4(mix(vec3(.94,.98,1.),vec3(.45,1.,.89),edge),alpha);
      }`,
  });
  for (const k of [-1,0,1]) {
    const g = new T.Mesh(new T.PlaneGeometry(2*(k ? Z : X),H),glass);
    g.position.set(k*X,H/2,k?0:Z);
    g.rotation.y = k*half;
    g.renderOrder = 2;
    scene.add(g);
  }
  return { posts, bridge, trolley };
};
