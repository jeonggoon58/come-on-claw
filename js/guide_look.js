'use strict';
(function () {
  const P = window.PC; if (!P) return;
  P.guideLook = function (G) {
    const T = G.THREE;
    const u = {
      foot: { value: new T.Vector3() }, match: { value: 0 }, floorMix: { value: 0 },
      fade: { value: 0 }, radius: { value: 0 },
      bounds: { value: new T.Vector4(G.XW, G.ZW, G.CH_X + G.FENCE_T, G.CH_Z - G.FENCE_T) }
    };
    function cushion(heart) {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const ctx = c.getContext('2d');
      const path = new Path2D(heart ?
        'M128 226 C109 226 18 157 18 87 C18 24 87 11 128 59 C168 11 238 24 238 87 C238 157 147 226 128 226Z' :
        'M80 95 Q76 18 98 16 Q128 10 158 16 Q180 18 176 95 Q227 86 233 111 C241 140 166 210 144 224 Q128 236 112 224 C90 210 15 140 23 111 Q29 86 80 95Z');
      ctx.lineJoin = ctx.lineCap = 'round';
      function layer(y, width, line, fill) {
        ctx.save(); ctx.translate(0,y);
        ctx.lineWidth = width; ctx.strokeStyle = line; ctx.stroke(path);
        ctx.fillStyle = fill; ctx.fill(path); ctx.restore();
      }
      const rim = heart ? '#a51a52' : '#9a2444';
      layer(7,29,'#fff5d8','#fff5d8');
      layer(8,19,rim,rim);
      layer(7,9,heart ? '#df2b69' : '#da4446',rim);
      const puff = ctx.createRadialGradient(98,59,8,125,100,134);
      puff.addColorStop(0,heart ? '#ffb7ce' : '#ffc485');
      puff.addColorStop(.55,heart ? '#ff6498' : '#ff7654');
      puff.addColorStop(1,heart ? '#d71c60' : '#dc333a');
      layer(-2,9,heart ? '#ffb9c7' : '#ffc591',puff);
      ctx.save(); ctx.clip(path);
      const edge = ctx.createLinearGradient(85,20,154,212);
      edge.addColorStop(0,'rgba(255,238,181,.10)');
      edge.addColorStop(.55,'rgba(184,35,52,.02)');
      edge.addColorStop(1,'rgba(104,9,54,.071)');
      for (let i=60; i>=4; i-=4) {
        ctx.lineWidth = i; ctx.strokeStyle = edge; ctx.stroke(path);
      }
      ctx.translate(128,120); ctx.scale(.836,.831); ctx.translate(-128,-120);
      ctx.setLineDash([10,12]); ctx.lineWidth = 5.4;
      ctx.strokeStyle = '#b12f5166'; ctx.stroke(path); ctx.translate(0,-3);
      ctx.strokeStyle = '#fff3d6'; ctx.stroke(path); ctx.restore();
      function disk(x,y,r,color) {
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle = color; ctx.fill();
      }
      const y = heart ? 114 : 106;
      disk(128,y+5,26,'#931f49aa'); disk(128,y+2,25,'#efa045'); disk(128,y,24,'#fff7d7');
      disk(128,y,18,'#ffd471'); disk(120,y,4.5,rim); disk(136,y,4.5,rim);
      disk(120,y-13,3.5,'#fff8d4');
      const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
      return map;
    }
    u.arrow = { value: cushion(false) }; u.heart = { value: cushion(true) };
    u.bounce = { value: 0 }; u.lift = { value: 0 }; u.press = { value: 0 };
    u.size = { value: 0 }; u.seamFade = { value: 0 };
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute([
      -1,-1,0, 1,-1,0, -1,1,0, 1,1,0, -1,-1,1, 1,-1,1, -1,1,1, 1,1,1
    ],3));
    geom.setIndex([0,1,2, 1,3,2, 4,5,6, 5,7,6]);
    const mat = new T.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false,
      extensions: { derivatives: true },
      vertexShader: `
        uniform vec3 foot;
        uniform float radius, bounce, lift, press, size;
        varying vec2 q, deck;
        varying float pin;
        void main() {
          q = position.xy; pin = position.z;
          deck = foot.xz;
          if (pin < .5) {
            deck += vec2(q.x,-q.y)*radius*(1.+.038*press);
            gl_Position = projectionMatrix*viewMatrix*vec4(deck.x,foot.y,deck.y,1.);
          } else {
            vec4 p = viewMatrix*vec4(foot,1.);
            float y = .06+lift+bounce+size*(1.-.145*press)*(q.y+1.);
            float depth = 1.+y*viewMatrix[1].z/(viewMatrix[1].y*p.z);
            p.xy += vec2(size*(1.+.105*press)*q.x,y);
            p.xyz *= depth;
            gl_Position = projectionMatrix*p;
          }
        }`,
      fragmentShader: `
        uniform sampler2D arrow, heart;
        uniform float fade, match, floorMix, bounce, press, seamFade;
        uniform vec4 bounds;
        varying vec2 q, deck;
        varying float pin;
        void main() {
          if (pin > .5) {
            vec2 uv0 = .5+.5*q;
            gl_FragColor = mix(texture2D(arrow,uv0),texture2D(heart,uv0),smoothstep(.26,.74,match));
          } else {
            if (floorMix > .5 && (abs(deck.x)>bounds.x || abs(deck.y)>bounds.y ||
                (deck.x<bounds.z && deck.y>bounds.w))) discard;
            float r = length(q), aa = max(.003,.55*fwidth(r));
            float theta = atan(q.y,q.x+.00001);
            float tuft = .5+.5*cos(12.*theta);
            float d = r+.019*pow(tuft,3.)*smoothstep(.5,.9,r);
            #ifdef HIDDEN_SEAM
              float seam = abs(d-.85);
              float stitch = smoothstep(-.15,.4,cos(theta*26.));
              gl_FragColor = vec4(mix(vec3(1.,.94,.78),vec3(.38,.035,.071),smoothstep(.001,.024,seam)),
                                  seamFade*stitch*(1.-smoothstep(.009,.021+aa,seam)));
            #else
              vec3 fabric = mix(vec3(1.,.26,.18),vec3(1.,.075,.29),match);
              vec3 trim = mix(vec3(.46,.048,.078),vec3(.47,.019,.101),match);
              vec3 cream = vec3(1.,.89,.64);
              vec3 col = mix(trim, fabric, smoothstep(.07,.57+.085*press,r));
              col = mix(col, cream, .34*smoothstep(.35,.69,r));
              col *= 1.-.24*pow(tuft,5.)*smoothstep(.5,.93,r);
              col = mix(col, trim, smoothstep(.74,.9,d));
              col = mix(col, cream, .96*(1.-smoothstep(.018,.05,abs(d-.85))));
              float dash = smoothstep(-.2,.3,cos(theta*22.));
              col = mix(col, cream, dash*(1.-smoothstep(.021,.029+aa,abs(r-.67))));
              float a = mix(.49-.10*bounce+.10*press,.97,smoothstep(.23,.75,d));
              gl_FragColor = vec4(col,a*(1.-smoothstep(.931-aa,.931+aa,d)));
            #endif
          }
          gl_FragColor.a *= fade;
          #include <colorspace_fragment>
        }`
    });
    const outline = new T.BufferGeometry();
    outline.setAttribute('position', geom.attributes.position);
    outline.setIndex([0,1,2, 1,3,2]);
    const seam = new T.Mesh(outline, new T.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, depthFunc: T.GreaterDepth,
      defines: { HIDDEN_SEAM: 1 }, extensions: { derivatives: true },
      vertexShader: mat.vertexShader, fragmentShader: mat.fragmentShader
    }));
    seam.visible = seam.frustumCulled = false; seam.renderOrder = 5; G.scene.add(seam);
    const mesh = new T.Mesh(geom, mat);
    mesh.visible = mesh.frustumCulled = false; mesh.renderOrder = 21; G.scene.add(mesh);
    const eye = new T.Quaternion(), cam = new T.Vector3(), base = new T.Vector3(), point = new T.Vector3(), up = new T.Vector3();
    const foot = u.foot.value;
    let active = false, drop = false, fade = 1, alpha = 0, phase = 0, motion = 0, dt = 0, now = 0;
    function project(v) {
      return v.sub(cam).applyQuaternion(eye);
    }
    function clearance(r, padding) {
      const front = (point.z-base.z)*up.y-(point.y-base.y)*up.z;
      if (front <= -.4) return 0;
      const scale = base.z/point.z, radius = r*scale;
      const side = Math.max(0,Math.abs(point.x*scale-base.x)-padding);
      if (side >= radius+.82) return 0;
      const high = point.y*scale-base.y+Math.sqrt(Math.max(0,radius*radius-side*side));
      return (high+.51)*Math.min(1,(front+.4)/1.55)*Math.min(1,(radius+.82-side)/.88);
    }
    function obstruction() {
      let lift = 0;
      for (let i=0; i<G.dolls.length; ++i) {
        const d = G.dolls[i];
        if (d.held || d.y < 0) continue;
        project(point.set(d.x,d.y,d.z));
        lift = Math.max(lift,clearance(d.r*1.04,.83));
        const parts = G.gripParts && G.gripParts[d.type.id];
        if (!parts) continue;
        for (let j=0; j<parts.length; ++j) {
          const p = parts[j];
          point.fromArray(p.b).multiplyScalar(d.r).applyQuaternion(d.q);
          point.x += d.x; point.y += d.y; point.z += d.z;
          project(point);
          lift = Math.max(lift,clearance(d.r*(p.rad+.07),1.28));
        }
      }
      return lift;
    }
    G.guideLift = function (mark,x,y,z,halfWidth,below) {
      if (!active) return 0;
      project(point.set(x,y,z));
      const scale = base.z/point.z, size = u.size.value;
      const overlap = size+halfWidth*scale-Math.abs(point.x*scale-base.x);
      const front = (point.z-base.z)*up.y-(point.y-base.y)*up.z;
      const rel = point.y*scale-base.y, top = u.lift.value+size*2+1.39;
      let target = 0;
      if (overlap > 0 && rel > -1.5 && scale > 0 && front > -2) {
        const gain = up.y+up.z*(base.y+top)/(-base.z);
        const height = (top-rel+below*scale)/Math.max(.4,scale*gain);
        target = Math.min(10,Math.max(0,height))*Math.min(1,overlap/1.05)*Math.min(1,(rel+1.5)/1.5)*Math.min(1,front+2);
      }
      const state = mark.userData;
      if (state.guideTime === now) return state.guideRise*alpha;
      const last = now-state.guideTime < .2 ? state.guideRise : 0;
      state.guideTime = now;
      state.guideRise = last+(target-last)*(1-Math.exp(-dt*(target>last ? 22 : 12)));
      return state.guideRise*alpha;
    };
    return {
      draw(g) {
        mesh.visible = g.a > 0;
        if (!mesh.visible) { seam.visible = active = drop = false; motion = 0; return; }
        dt = Math.max(0,g.dt); now = g.t;
        const k = active ? 1-Math.exp(-dt*19) : 1;
        eye.copy(G.camera.quaternion).invert(); cam.copy(G.camera.position);
        up.set(0,1,0).applyQuaternion(eye);
        if (!active || ((!drop || !g.drop) && g.a >= alpha)) {
          const speed = active && dt > 0 ? Math.hypot(g.x-foot.x,g.z-foot.z)/dt : 0;
          motion += (Math.min(1,speed/10)-motion)*(1-Math.exp(-dt*9));
          foot.set(g.x, foot.y+(g.y+.18-foot.y)*k, g.z);
          u.floorMix.value += ((g.doll ? 0 : 1)-u.floorMix.value)*k;
          u.match.value += (+g.good-u.match.value)*k;
        }
        project(base.copy(foot));
        if (!g.drop || !drop) {
          const lift = Math.min(obstruction(),2.9+6.4*u.floorMix.value);
          u.lift.value += (lift-u.lift.value)*(active ? 1-Math.exp(-dt*(lift>u.lift.value ? 24 : 13)) : 1);
          u.size.value = 2.46-.38*u.match.value;
          phase = (phase+dt*.96)%1;
          const t = Math.max(0,(phase-.18)/.82);
          u.bounce.value = 4*t*(1-t)*(1.1-.57*motion);
          u.press.value = phase < .18 ? Math.sin(Math.PI*phase/.18)**2*(1-.48*motion) : 0;
        }
        active = true; alpha = g.a; drop = g.drop;
        const left = (g.hy-foot.y)/Math.max(1,G.REST_Y-G.HUB_B-foot.y);
        fade = drop ? Math.min(fade,Math.max(.1,left)) : 1;
        u.fade.value = alpha*fade;
        u.seamFade.value = .8*Math.max(0,Math.min(1,(u.floorMix.value-.85)*7,(u.lift.value-.6)*.85));
        seam.visible = u.seamFade.value > .01;
        u.radius.value = 2.46+(g.r*1.085-2.46)*u.floorMix.value;
      }
    };
  };
})();
