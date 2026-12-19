/* ============================================================
   stadium.js — SANTIAGO BERNABÉU: maydon, chiziqlar, darvozalar,
   tribunalar, muxlislar, tunnel va muxlislar animatsiyasi.
   game.js dagi createStadium() ichidan buildStadium() chaqiriladi.
   ============================================================ */

let crowdTexs=[], crowdTexs2=[], flagList=[], flashList=[];

// Canvas'dan tekstura yasovchi yordamchi funksiya (game.js ham ishlatadi)
function cvs(w,h,fn){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return t;
}

function buildStadium(){
  crowdTexs=[];crowdTexs2=[];flagList=[];flashList=[];

  // ---------- MAYDON ----------
  const grassTex=cvs(256,1024,(g,w,h)=>{
  for(let i=0;i<12;i++){
    g.fillStyle=i%2?'#247c28':'#319b32';
    g.fillRect(0,i*h/12,w,h/12+1);
  }

  for(let i=0;i<18000;i++){
    const x=Math.random()*w;
    const y=Math.random()*h;
    g.fillStyle=Math.random()>.5
      ?'rgba(180,230,120,.10)'
      :'rgba(0,35,0,.12)';
    g.fillRect(x,y,1,Math.random()*5+1);
  }
});
grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping;
grassTex.anisotropy=8;
grassTex.colorSpace=THREE.SRGBColorSpace;
  grassTex.wrapS=grassTex.wrapT=THREE.ClampToEdgeWrapping;
  const apron=new THREE.Mesh(new THREE.PlaneGeometry(130,180),new THREE.MeshBasicMaterial({color:0x2c7a22}));
  apron.rotation.x=-Math.PI/2;
  apron.position.y=-.03;
  scene.add(apron);
  const field=new THREE.Mesh(
    new THREE.PlaneGeometry(68,105),
    new THREE.MeshBasicMaterial({map:grassTex})
  );
  field.rotation.x=-Math.PI/2;
  scene.add(field);

  // ---------- CHIZIQLAR ----------
  const lineMat=new THREE.MeshBasicMaterial({color:0xffffff});
  function line(x1,z1,x2,z2){
    const horiz=(z1===z2);
    const len=horiz?Math.abs(x2-x1):Math.abs(z2-z1);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(horiz?len:.35,horiz?.35:len),lineMat);
    m.rotation.x=-Math.PI/2;
    m.position.set((x1+x2)/2,.06,(z1+z2)/2);
    scene.add(m);
  }
  function disc(x,z,r){
    const m=new THREE.Mesh(new THREE.CircleGeometry(r,16),lineMat);
    m.rotation.x=-Math.PI/2;
    m.position.set(x,.07,z);
    scene.add(m);
  }
  line(-34,-52.5,34,-52.5);
  line(-34,52.5,34,52.5);
  line(-34,-52.5,-34,52.5);
  line(34,-52.5,34,52.5);
  line(-34,0,34,0);
  [1,-1].forEach(s=>{
    line(-20.16,s*52.5,-20.16,s*36);
    line(20.16,s*52.5,20.16,s*36);
    line(-20.16,s*36,20.16,s*36);
    line(-9.16,s*52.5,-9.16,s*47);
    line(9.16,s*52.5,9.16,s*47);
    line(-9.16,s*47,9.16,s*47);
    disc(0,s*41.5,.35);
    const arc=new THREE.Mesh(new THREE.RingGeometry(9.0,9.3,32,1,(s>0?Math.PI/2:-Math.PI/2)-.93,1.86),lineMat);
    arc.rotation.x=-Math.PI/2;
    arc.position.set(0,.07,s*41.5);
    scene.add(arc);
  });
  const circle=new THREE.Mesh(new THREE.RingGeometry(9.7,10.05,64),lineMat);
  circle.rotation.x=-Math.PI/2;
  circle.position.y=.07;
  scene.add(circle);
  disc(0,0,.4);

  // ---------- BURCHAK BAYROQLARI ----------
  [[-34,-52.5],[-34,52.5],[34,-52.5],[34,52.5]].forEach(c=>{
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.6,6),new THREE.MeshBasicMaterial({color:0xffffff}));
    pole.position.set(c[0],.8,c[1]);
    scene.add(pole);
    const fl=new THREE.Mesh(new THREE.BoxGeometry(.05,.4,.6),new THREE.MeshBasicMaterial({color:0xe02020}));
    fl.position.set(c[0],1.4,c[1]+.3);
    scene.add(fl);
  });

  // ---------- REKLAMA TAXTALARI ----------
  const boardTex=cvs(512,32,(g,w,h)=>{
    g.fillStyle='#1b4fd8';g.fillRect(0,0,w,h);
    g.fillStyle='#ffffff';g.font='italic bold 20px Arial';g.textBaseline='middle';
    g.fillText('FOOTBALL ONLINE  •  HALA MADRID  •',8,17);
  });
  function board(len,x,z,rot){
  const t=boardTex.clone();
  t.needsUpdate=true;
  t.repeat.set(len/14,1);

  const frame=new THREE.Mesh(
    new THREE.BoxGeometry(len,1.35,.22),
    new THREE.MeshStandardMaterial({
      color:0x151515,
      metalness:.7,
      roughness:.3
    })
  );
  frame.position.set(x,.55,z);
  frame.rotation.y=rot;
  scene.add(frame);

  const m=new THREE.Mesh(
    new THREE.PlaneGeometry(len,1.1),
    new THREE.MeshBasicMaterial({
      map:t,
      toneMapped:false
    })
  );
  m.position.set(x,.55,z);
  m.rotation.y=rot;
  m.translateZ(.13);
  scene.add(m);
  }
  board(108,-36.5,0,Math.PI/2);
  board(50,36.5,-29,-Math.PI/2);
  board(50,36.5,29,-Math.PI/2);
  board(76,0,56,Math.PI);
  board(76,0,-56,0);

  // ---------- TRIBUNALAR VA MUXLISLAR ----------
  const FAN_COLS=['#ffffff','#ffffff','#e8ecff','#2f4aa8','#6f86d6','#edc45c','#c9a13a','#e53935','#101a3c'];
  const FAN_SKIN=['#f1c27d','#e0ac69','#c68642','#8d5524'];
  function drawFans(g,w,h,dens,bg){
  if(bg){
    g.fillStyle=bg;
    g.fillRect(0,0,w,h);
  }

  for(let y=0;y<h;y+=12){
    for(let x=0;x<w;x+=11){
      if(Math.random()>dens)continue;

      const cx=x+5+(Math.random()*3-1.5);
      const cy=y+4;

      // Bosh
      g.fillStyle=FAN_SKIN[(Math.random()*FAN_SKIN.length)|0];
      g.beginPath();
      g.arc(cx,cy,3.5,0,Math.PI*2);
      g.fill();

      // Soch
      g.fillStyle='#24202a';
      g.beginPath();
      g.arc(cx,cy-2.5,3,Math.PI,Math.PI*2);
      g.fill();

      // Futbolka
      g.fillStyle=FAN_COLS[(Math.random()*FAN_COLS.length)|0];
      g.beginPath();
      g.roundRect(cx-5,cy+4,10,9,2);
      g.fill();

      // Qo'llar
      g.strokeStyle=g.fillStyle;
      g.lineWidth=2;
      g.beginPath();
      g.moveTo(cx-4,cy+5);
      g.lineTo(cx-7,cy-1);
      g.moveTo(cx+4,cy+5);
      g.lineTo(cx+7,cy-1);
      g.stroke();
    }
  }
  }
  const crowdTex=cvs(256,128,(g,w,h)=>drawFans(g,w,h,.95,'#101a3c'));
  const crowdTex2=cvs(256,128,(g,w,h)=>drawFans(g,w,h,.4,null));
  const poleGeo=new THREE.CylinderGeometry(.05,.05,3,5), poleMat=new THREE.MeshBasicMaterial({color:0xcccccc});
  const flagGeo=new THREE.PlaneGeometry(1.5,.9);
  const flagMats=[0xffffff,0xedc45c,0x2f4aa8,0xe02020,0xffffff].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
  const flashGeo=new THREE.PlaneGeometry(.5,.5), flashMat=new THREE.MeshBasicMaterial({color:0xffffff});
  const bannerTex=cvs(1024,64,(g,w,h)=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
    g.fillStyle='#0e2a6b';g.font='bold 40px Arial';g.textAlign='center';g.textBaseline='middle';
    g.fillText('SANTIAGO BERNABÉU  •  HALA MADRID  •  SANTIAGO BERNABÉU',w/2,h/2+2);
  });
  const wallMat=new THREE.MeshStandardMaterial({color:0xe9ecf2,roughness:.7});
  const roofMat=new THREE.MeshStandardMaterial({color:0xdfe3ea,roughness:.5});

  function slope(par,len,y0,z0,D,H){
    const L=Math.hypot(D,H);
    const t=crowdTex.clone();t.needsUpdate=true;t.repeat.set(len/10,L/6);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(len,L),new THREE.MeshBasicMaterial({map:t}));
    m.rotation.x=-Math.atan2(D,H);
    m.position.set(0,y0+H/2,z0-D/2);
    par.add(m);
    crowdTexs.push(t);
    const t2=crowdTex2.clone();t2.needsUpdate=true;t2.repeat.set(len/10,L/6);t2.offset.set(.5,.5);
    crowdTexs2.push(t2);
    const m2=new THREE.Mesh(new THREE.PlaneGeometry(len,L),new THREE.MeshBasicMaterial({map:t2,transparent:true,alphaTest:.4}));
    const sa=Math.atan2(D,H);
    m2.rotation.x=m.rotation.x;
    m2.position.set(0,y0+H/2+Math.sin(sa)*.08,z0-D/2+Math.cos(sa)*.08);
    par.add(m2);
  }
  function stand(px,pz,len,tall){
    const g=new THREE.Group();
    g.position.set(px,0,pz);
    g.rotation.y=Math.atan2(-px,-pz);
    scene.add(g);
    slope(g,len,0,0,tall?14:10,tall?10:6);
    if(tall){
      slope(g,len,12,-16,12,13);
      const nF=Math.round(len/9);
      for(let i=0;i<nF;i++){
        const fx=-len/2+(i+.5)*len/nF+(((i*37)%5)-2)*.4;
        const dd=3+(i%3)*3, fy=dd*10/14;
        const pl=new THREE.Mesh(poleGeo,poleMat);
        pl.position.set(fx,fy+1.5,-dd);
        g.add(pl);
        const fg=new THREE.Mesh(flagGeo,flagMats[i%5]);
        fg.position.set(fx+.8,fy+2.6,-dd);
        g.add(fg);
        flagList.push({m:fg,ph:i*1.7,x:fx+.8});
      }
      for(let i=0;i<14;i++){
        const dd=1+Math.random()*12, fx=(Math.random()-.5)*len;
        const fl=new THREE.Mesh(flashGeo,flashMat);
        fl.position.set(fx,dd*10/14+.8,-dd+.15);
        fl.visible=false;
        g.add(fl);
        flashList.push({m:fl,t:Math.random()*2});
      }
      const t=bannerTex.clone();t.needsUpdate=true;t.repeat.set(len/70,1);
      const b=new THREE.Mesh(new THREE.PlaneGeometry(len,2.2),new THREE.MeshBasicMaterial({map:t}));
      b.position.set(0,11,-15);
      g.add(b);
      const wall=new THREE.Mesh(new THREE.BoxGeometry(len,28,.8),wallMat);
      wall.position.set(0,14,-29);
      g.add(wall);
      const roof=new THREE.Mesh(new THREE.BoxGeometry(len,1,36),roofMat);
      roof.position.set(0,28.5,-11);
      g.add(roof);
    }
  }
 stand(46,0,140,true);
stand(0,66,110,true);
stand(0,-66,110,true);
stand(-46,0,140,false);

  // ---------- DARVOZALAR ----------
  function makeGoal(z){
    const goal=new THREE.Group();
    goal.position.set(0,0,z);
    scene.add(goal);

    const postMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.4});
    const netMat=new THREE.MeshStandardMaterial({color:0xdddddd,transparent:true,opacity:0.35,side:THREE.DoubleSide});

    const leftPost=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,2.44,12),postMat);
    leftPost.position.set(-3.66,1.22,0);
    goal.add(leftPost);

    const rightPost=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,2.44,12),postMat);
    rightPost.position.set(3.66,1.22,0);
    goal.add(rightPost);

    const crossbar=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,7.32,12),postMat);
    crossbar.rotation.z=Math.PI/2;
    crossbar.position.set(0,2.44,0);
    goal.add(crossbar);

    const net=new THREE.Mesh(new THREE.PlaneGeometry(7.32,2.44),netMat);
    net.position.set(0,1.22,z>0?-0.15:0.15);
    goal.add(net);

    const backNet=new THREE.Mesh(new THREE.PlaneGeometry(7.32,2.44),netMat);
    backNet.position.set(0,1.22,z>0?1.8:-1.8);
    goal.add(backNet);
     // DARVOZA TO'RINING KATAKCHALARI
const netLineMat=new THREE.MeshBasicMaterial({
  color:0xffffff,
  transparent:true,
  opacity:.75
});

const backZ=z>0?1.82:-1.82;

for(let x=-3.66;x<=3.66;x+=.4){
  const v=new THREE.Mesh(
    new THREE.BoxGeometry(.025,2.44,.025),
    netLineMat
  );
  v.position.set(x,1.22,backZ);
  goal.add(v);
}

for(let y=.2;y<2.44;y+=.35){
  const h=new THREE.Mesh(
    new THREE.BoxGeometry(7.32,.025,.025),
    netLineMat
  );
  h.position.set(0,y,backZ);
  goal.add(h);
}
  }
  makeGoal(-52.5);
  makeGoal(52.5);

  // ---------- FUTBOLCHILAR TUNELI ----------
  // ---------- HAQIQIY FUTBOLCHILAR TUNELI ----------
(function(){
  const tg=new THREE.Group();
  tg.position.set(39.2,0,0);
  scene.add(tg);

  const W=7,H=4,D=9;

  const dark=new THREE.MeshStandardMaterial({
    color:0x101522,roughness:.85
  });
  const floorMat=new THREE.MeshStandardMaterial({
    color:0x30343d,roughness:.9
  });
  const white=new THREE.MeshStandardMaterial({
    color:0xe9ecf2,roughness:.5
  });
  const blue=new THREE.MeshBasicMaterial({
    color:0x173b9b
  });

  // Pol
  const floor=new THREE.Mesh(
    new THREE.PlaneGeometry(D,W),floorMat
  );
  floor.rotation.x=-Math.PI/2;
  floor.position.y=.04;
  tg.add(floor);

  // Shift va tom
  const roof=new THREE.Mesh(
    new THREE.BoxGeometry(D,.35,W),dark
  );
  roof.position.y=H;
  tg.add(roof);

  [-1,1].forEach(side=>{
    const wall=new THREE.Mesh(
      new THREE.BoxGeometry(D,H,.25),dark
    );
    wall.position.set(0,H/2,side*W/2);
    tg.add(wall);

    // Yorug'lik chiziqlari
    const led=new THREE.Mesh(
      new THREE.BoxGeometry(D-.5,.08,.12),
      new THREE.MeshBasicMaterial({color:0xffffff})
    );
    led.position.set(0,H-.3,side*(W/2-.2));
    tg.add(led);
  });

  // Orqa devor
  const back=new THREE.Mesh(
    new THREE.BoxGeometry(.25,H,W),blue
  );
  back.position.x=-D/2;
  tg.add(back);

  // Tunnel yozuvi
  const signTex=cvs(512,128,(g,w,h)=>{
    g.fillStyle='#102c75';
    g.fillRect(0,0,w,h);
    g.fillStyle='#ffffff';
    g.font='bold 48px Arial';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText('WELCOME TO THE PITCH',w/2,h/2);
  });

  const sign=new THREE.Mesh(
    new THREE.PlaneGeometry(6,1.5),
    new THREE.MeshBasicMaterial({map:signTex})
  );
  sign.position.set(0,2.8,-W/2+.16);
  tg.add(sign);

  // Yon chiroqlar
  for(let i=0;i<5;i++){
    const light=new THREE.Mesh(
      new THREE.BoxGeometry(.12,.12,W-1),
      new THREE.MeshBasicMaterial({color:0xfff0c0})
    );
    light.position.set(-3.5+i*1.7,H-.15,0);
    tg.add(light);
  }
})();
// ---------- MUXLISLAR ANIMATSIYASI (har kadrda chaqiriladi) ----------
// crowdE va ambG o'zgaruvchilari game.js da e'lon qilingan
function crowdUpdate(now,dt){
  crowdE=Math.max(.12,crowdE-dt*.2);
  const amp=.02+.05*crowdE;
  crowdTexs.forEach((t,i)=>{t.offset.y=Math.abs(Math.sin(now/260+i*1.3))*amp;});
  crowdTexs2.forEach((t,i)=>{t.offset.y=.5+Math.abs(Math.sin(now/230+i*2.1+1))*amp;t.offset.x=.5+Math.sin(now/900+i)*.004;});
  flagList.forEach(f=>{
    f.m.rotation.y=Math.sin(now/240+f.ph)*(.4+.4*crowdE);
    f.m.scale.x=.8+.2*Math.sin(now/130+f.ph*2);
  });
  flashList.forEach(f=>{
    f.t-=dt;
    if(f.t<=0){
      if(f.m.visible){f.m.visible=false;f.t=Math.random()*(2.4-crowdE*1.9)+.15;}
      else{f.m.visible=true;f.t=.07;}
    }
  });
  if(ambG)ambG.gain.value=soundOn?(.02+.07*crowdE):0;
}
