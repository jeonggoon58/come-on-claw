'use strict';
window.PC && PC.TOYS && ((T) => {
  const ink = '#421e31', milk = '#fff0e2';
  const oval = (g,c,x,y,a,b,t=0) => {
    g.fillStyle=c; g.beginPath(); g.ellipse(x,y,a,b,t,0,Math.PI*2); g.fill();
  };
  function cheeks(K,g,x,y,r,color='255,98,125'){
    g.save(); g.translate(0,y); g.scale(1,.72);
    for(const k of [-1,1]){
      K.blush(g,x*k,0,r,color,.82);
    }
    g.restore();
  }
  function seam(K,g,x,y,h) {
    K.stitch(g,'#78324438',.012,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+.014,y+h*.6,x,y+h);},[.037,.028]);
  }
  const pads = (g,x,y,c) => {
    oval(g,c,x,y-.062,.103,.087);
    for(const k of [-1,1]) {
      oval(g,c,x+k*.12,y+.049,.035,.045,-k*.44);
      oval(g,c,x+k*.045,y+.11,.034,.045,-k*.23);
    }
  };
  function smile(K,y,s,color){
    K.patch(0,y,.46*s,.4*s,g=>{
      g.scale(s,s);
      const d=new Path2D('M-.123 .05Q-.05 .035 0 .087Q.05 .035 .123 .05C.105 -.224 -.105 -.224 -.123 .05Z');
      g.fillStyle='#81233d';g.fill(d);
      g.save();g.clip(d);oval(g,'#ff7e91',.018,-.139,.082,.074);g.restore();
      g.strokeStyle='#69223a';g.lineWidth=.014;g.stroke(d);
      g.lineWidth=.026;g.strokeStyle=color;
      g.stroke(new Path2D('M-.164 .089Q-.123 -.002 0 .093Q.116 .003 .171 .089'));
    },{lift:.03,flat:6});
    const yy=y+.116*s;
    K.ball(K.gloss('#e25a78',.47),0,yy,K.front(0,yy)[0]+.017,.06*s,.039*s,.041*s);
  }
  function seated(K,c,sole,spread=.5) {
    return [
      K.e(0,-.625,-.045,.765,.681,.619,{c}),
      ...K.pair(k=>[
        K.e(k*spread,-1,.28,.338,.337,.405,{c,k:.07,rot:[-.2,k*.21,0]}),
        K.e(k*spread,-1.006,.6,.277,.293,.153,{c:sole,k:.038,f:.67,rot:[-.11,k*.11,-k*.14]}),
      ])
    ];
  }
  const arms=(K,c,loc,paws)=>[-1,1].map(k=>{
    const [x,y,z,dx,dy,dz,r]=loc(k);
    return {name:k<0?'armL':'armR',at:[k*x,y,z],prims:[
      K.cone(0,0,0,r*.87,k*dx,dy,dz,r,{c}),
      ...(paws?[K.e(k*dx,dy-.017,dz+.06,r*.98,r*.91,r*.96,{c:paws,k:.047})]:[])
    ]};
  });
  const bare=(x,y,s,my)=>[[-x,y,s,1.1],[x,y,s,1.1],[0,my,.191,.95]];
  T.bunny=K=>{
    const {e,cone,pair}=K, c='#ffa3bb',inner='#ffdad9',mint='#79e3c9';
    return {hold:[-.415,1.69,.51],up:[1.16,.065,.14,.10],parts:[{
      prims:[
        ...seated(K,c,inner,.487),
        e(0,.395,0,1.133,.809,.895,{c,k:.055}),
        e(0,.59,-.01,1.023,.711,.82,{c,k:.142}),
        ...pair(k=>[
          cone(k*.403-.156,1.064,-.04,.22,k*.286-.427,1.79,0,.266,{c,k:.042}),
          e(k*.287-.374,1.63,.263,.159,.36,.079,{c:inner,k:.048,sub:true,rot:[0,0,.349+k*.147]}),
        ]),
        ...pair(k=>[e(k*.592-.419,1.69+k*.135,.02,.105,.109,.319,{c,k:.047,sub:true})]),
        e(0,-.725,-.611,.266,.262,.255,{c:milk,k:.045}),
      ],
      bare:bare(.428,.406,.15,.302),
      paint(g){
        for(const k of [-1,1]){
          oval(g,inner,k*.287-.374,1.645,.145,.332,.349+k*.147);
          pads(g,k*.488,-1.015,'#ef7493');
        }
        cheeks(K,g,.666,.206,.212,'255,85,118');
        seam(K,g,0,-.46,-.815);
      },
      extra(){
        K.eyes(.428,.406,.135);
        smile(K,.257,1.05,'#ab3753');
      }
    },...arms(K,c,k=>[.61,-.411,.202,.243,k<0?-.032:-.302,.225,.252]),{
      name:'bow',at:[0,-.384,.73],fur:.012,shells:3,cell:.04,
      prims:[
        ...pair(k=>[
          e(k*.25,.025,0,.199,.167,.118,{c:mint,rot:[0,k*.22,k*.139],k:.025}),
          e(k*.346,.035,-.025,.109,.192,.113,{c:mint,k:.07,rot:[0,0,k*.14]}),
          e(k*.19,.012,.14,.116,.029,.068,{c:'#56c5ac',sub:true,k:.031,rot:[0,0,k*.1]})
        ]),
        e(0,0,.05,.117,.125,.119,{c:'#64d7b9',k:.014})
      ]
    }]};
  };
  T.bear=K=>{
    const {e,cone,pair}=K,c='#ae6949',sole='#edaf7f',cream='#ffcea1',sc='#ee4473';
    return {up:[1.32,.033,.16,.15],parts:[{
      prims:[
        ...seated(K,c,sole),
        ...pair(k=>[
          e(k*.796,1.035,-.076,.396,.392,.262,{c,k:.055}),
          e(k*.803,1.045,.197,.249,.238,.162,{c:sole,k:.05,sub:true})
        ]),
        e(0,.342,.015,1.106,.955,.87,{c,k:.046}),
        e(0,.237,.817,.367,.294,.193,{c:cream,k:.027,f:.65}),
      ],
      bare:bare(.46,.409,.15,.25),
      paint(g){
        oval(g,cream,0,-.962,.208,.252);
        cheeks(K,g,.706,.171,.201,'255,103,126');
        seam(K,g,0,1.316,-.761);seam(K,g,0,-.677,-.61);
      },
      extra(){
        K.eyes(.46,.409,.133);
        K.ball(K.gloss('#47212a',.47),0,.36,1.005,.108,.073,.058);
        K.line(0,.224,.457,.27,ink,.033,g=>{
          g.moveTo(0,.1);g.lineTo(0,.013);
          g.moveTo(-.175,.013);g.bezierCurveTo(-.162,-.086,-.023,-.095,0,.013);
          g.bezierCurveTo(.023,-.095,.162,-.086,.175,.013);
        });
      }
    },...arms(K,c,k=>[.618,-.554,.123,.175,k>0?-.19:-.12,.224,.229]),{
      name:'scarf',fur:.024,cell:.062,shells:4,
      prims:[
        ...Array.from({length:10},(_,i)=>{
          const point=j=>{const a=j*K.TAU/10;return [.82*Math.sin(a),-.285-.175*Math.cos(a)-.065*Math.sin(a),.764*Math.cos(a)];};
          return cone(...point(i),.177,...point(i+1),.177,{c:sc,k:.072});
        }),
        e(.428,-.512,.706,.191,.186,.192,{c:'#fa517e',k:.045}),
        cone(.414,-.58,.715,.134,.436,-.994,.826,.129,{c:sc,k:.034}),
        cone(.565,-.586,.682,.115,.615,-1.001,.791,.13,{c:sc,k:.06}),
        ...Array.from({length:5},(_,i)=>cone(.342+i*.086,-1.06,.824,.047,.34+i*.09,-1.173+.008*i,.816,.045,{c:'#ff829d',k:.008}))
      ]
    }]};
  };
  T.cat=K=>{
    const {e,cone,pair}=K,c='#b7a2c2',s='#755e8a',p='#ff989f',l='#ffe6e1';
    return {up:[1.3,.12,.16,.2],parts:[{
      prims:[
        ...seated(K,c,l),
        ...pair(k=>[
          cone(k*.671,.923,-.094,.409,k*.876,1.319,-.091,.176,{c,k:.09}),
          cone(k*.736,1.007,.302,.236,k*.871,1.293,.096,.085,{c:p,k:.054,sub:true})
        ]),
        e(0,.359,.044,1.144,.894,.921,{c,k:.064}),
        e(0,.156,.892,.378,.306,.152,{c:l,k:.031,f:.635})
      ],
      bare:[...bare(.461,.385,.15,.21),[-.794,.136,.155,.87],[.794,.136,.155,.87]],
      paint(g){
        const stripe=(x,y,a,b,t)=>oval(g,s,x,y,a,b,t);
        stripe(0,1.148,.068,.252,0);
        for(const k of [-1,1]){
          stripe(.24*k,1.162,.065,.222,k*.185);
          stripe(1.072*k,.018,.217,.07,k*.194);stripe(.991*k,-.166,.18,.057,k*.298);
          pads(g,k*.5,-1.019,'#f493ac');
        }
        cheeks(K,g,.635,.172,.18);
        oval(g,l,0,-.759,.422,.455);seam(K,g,0,-.498,-.73);
      },
      extra(){
        K.eyes(.461,.385,.134);
        smile(K,.186,1.093,ink);
        for(const k of [-1,1]) K.line(k*.791,.141,.361,.29,'#4c3757',.036,g=>{
          g.moveTo(-k*.094,.046);g.quadraticCurveTo(0,.078,k*.103,.068);
          g.moveTo(-k*.09,-.034);g.lineTo(k*.081,-.114);
        });
      }
    },...arms(K,c,k=>[.623,-.426,.254,k<0?-.023:-.228,k<0?-.236:-.16,.32,.236],l),{
      name:'tail',at:[.83,-.88,-.39],prims:[
        cone(-.453,-.119,0,.163,.194,.062,.021,.156,{c}),
        cone(.194,.062,.021,.156,.416,.369,.079,.151,{c,k:.092}),
        cone(.416,.369,.079,.151,.372,.689,.17,.156,{c:s,k:.074})
      ]
    }]};
  };
  T.chick=K=>{
    const {e,cone}=K,c='#ffda52',orange='#ff8b29';
    return {up:[.81,-.066,.204,.186],parts:[{
      prims:[
        e(0,-.124,0,1.156,1.144,1.007,{c}),
        e(0,-.385,.025,1.137,.903,.986,{c,k:.114}),
        ...[-1,0,1].map(k=>e(k*.181,1.056+(k===0?.088:0)-k*.021,0,.114,k===0?.256:.206,.09,{c:'#ffbe35',rot:[0,0,-k*.555-.145],k:.021})),
      ],
      bare:bare(.437,.211,.15,.066),
      paint(g){
        oval(g,'#ffe3a4',0,-.865,.559,.473);
        cheeks(K,g,.654,.018,.185,'255,115,95');
        seam(K,g,0,-.197,-1.115);
      },
      extra(){K.eyes(.437,.211,.13);},
    },{
      name:'beak',at:[0,.048,1.039],fur:.003,shells:1,cell:.019,
      prims:[
        e(0,-.048,.007,.139,.113,.094,{c:'#f98925'}),
        e(0,-.042,.087,.131,.084,.081,{c:'#7c2629',k:.006,sub:true}),
        e(0,.044,.038,.177,.059,.12,{c:'#ffa12b',k:.009}),
        e(0,.081,.021,.088,.046,.091,{c:'#ffb337',k:.05})
      ],
      extra(){ K.ball('#ff8678',0,-.093,.038,.065,.027,.033); }
    },...arms(K,c,k=>[.942,.009,.475,.104,k<0?-.284:-.345,.18,.223]),
    ...[-1,1].map(k=>({
      at:[k*.521,-.94,.737],fur:.017,cell:.044,shells:4,
      prims:[
        e(0,-.076,.013,.213,.209,.132,{c:orange,rot:[-.251,0,-k*.19]}),
        ...[-1,0,1].map(j=>e(j*.141,.086+(j?0:.058),.054,.093,.155,.113,{c:orange,k:.039,rot:[-.18,0,-j*.32]}))
      ]
    }))]};
  };
  T.frog=K=>{
    const {e,pair}=K,c='#a5d665';
    return {up:[1.22,.021,.141,.18],parts:[{
      prims:[
        e(0,-.298,0,1.162,1.013,.941,{c}),
        ...pair(k=>[
          e(k*.634,.498,.098,.448,.446,.43,{c,k:.194}),
          e(k*.823,-1.036,.235,.345,.308,.434,{c,k:.04}),
          e(k*.727,-1.109,.586,.335,.264,.247,{c,k:.058})
        ])
      ],
      bare:bare(.62,.523,.18,.155),
      paint(g){
        oval(g,'#ffe5ac',0,-.924,.459,.471);cheeks(K,g,.808,.042,.19);
        seam(K,g,0,-.146,-1.174);
      },
      extra(){
        K.eyes(.62,.523,.17,{tall:1.025});
        K.line(0,.155,.576,.295,ink,.04,g=>{
          g.moveTo(-.218,.069);g.bezierCurveTo(-.201,-.039,-.081,-.066,0,-.012);
          g.bezierCurveTo(.081,-.066,.201,-.039,.218,.069);
        });
        const M = K.gloss('#ffc22e', 0.28, 0.35), R = K.THREE, c = new R.Group(), add = (m, x, y, z, s, rot, geo) => { const q = K.ball(m, x, y, z, ...s, rot, geo); c.add(q); return q; };
        const shape=new R.Shape();
        shape.moveTo(-.27,0); shape.quadraticCurveTo(0,.031,.27,0);
        shape.lineTo(.355,.362); shape.quadraticCurveTo(.172,.084,0,.464);
        shape.quadraticCurveTo(-.172,.084,-.355,.362); shape.closePath();
        const crown=K.keep(new R.ExtrudeGeometry(shape,{depth:.11,bevelSize:.023,bevelThickness:.024,bevelSegments:3,curveSegments:9}));
        add(M,0,.05,.097,[1,1,1],null,crown);
        const band=K.keep(new R.TorusGeometry(.265,.04,8,30));
        add(M,0,.052,0,[1,1,1],[Math.PI/2,0,0],band);
        for(let j=-1;j<=1;j++)add(M,j*.358,j?.428:.532,.209,[.06,.06,.06]);
        add(K.gloss('#ff3474',.18),0,.176,.233,[.082,.082,.055]);
        c.scale.setScalar(1.05);c.position.set(-.048,.664,.177);c.rotation.set(-.012,0,.102);return c;
      }
    },...arms(K,c,k=>[.937,-.424,.293,.05,-.269,.287,.22])]};
  };
})(PC.TOYS);
