/* ============================================================
   pose-video.js — videodan odam harakatini o'qib, futbolchi uchun "klip" yasaydi.
   MediaPipe Pose (brauzerda ishlaydi, serverga hech narsa yuborilmaydi).
   Klip: {fps, keys:[...], frames:[[...],[...]]} — human.js shu pozalarni o'ynaydi.
   ============================================================ */
(function(){
  var KEYS=['alx','alz','arx','arz','eL','eR','ltx','ltz','rtx','rtz','kL','kR','cx','cz','jy'];
  var VER='0.10.14';
  var BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+VER;
  var MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

  // ---- vektor yordamchilari ----
  function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function len(a){return Math.sqrt(dot(a,a));}
  function nrm(a){var l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];}
  function mid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];}
  function cl(x,a,b){return x<a?a:(x>b?b:x);}
  function P(l){return [l.x,l.y,l.z];}

  // ko'zguda bo'lsa chap-o'ng juftliklarini almashtirish
  var SWAP={11:12,12:11,13:14,14:13,15:16,16:15,23:24,24:23,25:26,26:25,27:28,28:27};

  // Bitta kadr: world landmarks (33 ta, metr, y pastga) -> poza qiymatlari
  function frameFromWorld(wl,opts){
    function L(i){return P(wl[opts.flipLR?SWAP[i]:i]);}
    var LS=L(11),RS=L(12),LE=L(13),RE=L(14),LW=L(15),RW=L(16),
        LH=L(23),RH=L(24),LK=L(25),RK=L(26),LA=L(27),RA=L(28);
    var U=[0,-1,0];                                   // yuqori yo'nalish (y pastga bo'lgani uchun)
    var r=sub(RS,LS);r=sub(r,[U[0]*dot(r,U),U[1]*dot(r,U),U[2]*dot(r,U)]);r=nrm(r);  // odamning o'ng tomoni
    var b=nrm(cross(r,U));                            // orqa tomon
    var fb=opts.flipFB?-1:1;
    function G(v){return [dot(v,r),dot(v,U),dot(v,b)*fb];}
    function dir(a,c){return G(nrm(sub(c,a)));}
    function swing(d){return [Math.asin(cl(d[0],-1,1)),Math.atan2(-d[2],-d[1])]; } // [z, x]
    function bend(d1,d2){return Math.acos(cl(dot(d1,d2),-1,1));}
    var o={};
    var uaL=dir(LS,LE),faL=dir(LE,LW),uaR=dir(RS,RE),faR=dir(RE,RW);
    var a=swing(uaL);o.alz=a[0];o.alx=a[1];o.eL=bend(uaL,faL);
    a=swing(uaR);o.arz=a[0];o.arx=a[1];o.eR=bend(uaR,faR);
    var thL=dir(LH,LK),shL=dir(LK,LA),thR=dir(RH,RK),shR=dir(RK,RA);
    a=swing(thL);o.ltz=a[0];o.ltx=a[1];o.kL=bend(thL,shL);
    a=swing(thR);o.rtz=a[0];o.rtx=a[1];o.kR=bend(thR,shR);
    var s=nrm(sub(mid(LS,RS),mid(LH,RH)));
    var sg=G(s);
    o.cx=Math.atan2(sg[2],sg[1]);
    o.cz=-Math.asin(cl(sg[0],-1,1));
    return o;
  }

  function unwrap(arr){
    for(var i=1;i<arr.length;i++){
      while(arr[i]-arr[i-1]>Math.PI)arr[i]-=2*Math.PI;
      while(arr[i]-arr[i-1]<-Math.PI)arr[i]+=2*Math.PI;
    }
  }

  // samples: [{w:worldLandmarks, n:normalizedLandmarks}|null, ...]
  function toClip(samples,opts){
    opts=opts||{};
    var fr=[],lastOk=null,hips=[],torso=[];
    samples.forEach(function(s){
      if(s&&s.w){lastOk=s;}
      var u=lastOk;
      if(!u){fr.push(null);hips.push(null);torso.push(null);return;}
      fr.push(frameFromWorld(u.w,opts));
      var n=u.n||u.w;
      hips.push((n[23].y+n[24].y)/2);
      torso.push(Math.hypot((n[11].x+n[12].x)/2-(n[23].x+n[24].x)/2,(n[11].y+n[12].y)/2-(n[23].y+n[24].y)/2)||.2);
    });
    // boshidagi bo'sh kadrlarni to'ldirish
    var first=fr.filter(function(x){return x;})[0];
    if(!first)throw new Error('Videoda odam topilmadi. Butun tana ko\'rinsin.');
    for(var i=0;i<fr.length;i++){if(!fr[i]){fr[i]=first;hips[i]=hips.filter(function(h){return h!==null;})[0];torso[i]=.25;}}
    // sakrash: eng past (yerdagi) holatga nisbatan
    var base=Math.max.apply(null,hips),tl=torso.slice().sort(function(a,b){return a-b;})[Math.floor(torso.length/2)]||.25;
    var cols={};
    KEYS.forEach(function(k){cols[k]=[];});
    fr.forEach(function(f,i){
      KEYS.forEach(function(k){
        if(k==='jy')cols.jy.push(Math.max(0,Math.min(1.4,(base-hips[i])/tl*.8)));
        else cols[k].push(f[k]);
      });
    });
    ['alx','arx','ltx','rtx'].forEach(function(k){unwrap(cols[k]);});
    // silliqlash (3 kadr)
    var out=[];
    var n=fr.length;
    KEYS.forEach(function(k){
      var c=cols[k],sm=[];
      for(var i=0;i<n;i++){
        var a2=c[Math.max(0,i-2)],a=c[Math.max(0,i-1)],b=c[i],d=c[Math.min(n-1,i+1)],d2=c[Math.min(n-1,i+2)];
        sm.push((a2+2*a+3*b+2*d+d2)/9);
      }
      cols[k]=sm;
    });
    for(var j=0;j<n;j++){
      out.push(KEYS.map(function(k){return Math.round(cols[k][j]*1000)/1000;}));
    }
    return {fps:opts.fps||12,keys:KEYS.slice(),frames:out};
  }

  var lmPromise=null;
  var MODEL_FULL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
  function withTimeout(pr,ms,msg){
    return new Promise(function(res,rej){
      var t=setTimeout(function(){rej(new Error(msg));},ms);
      pr.then(function(v){clearTimeout(t);res(v);},function(e){clearTimeout(t);rej(e);});
    });
  }
  function getLandmarker(cb){
    if(window.__PV_MOCK)return Promise.resolve(window.__PV_MOCK);
    if(lmPromise)return lmPromise;
    lmPromise=(async function(){
      cb(0,'1/3 Kutubxona yuklanmoqda...');
      var mod;
      try{mod=await withTimeout(import(BASE+'/vision_bundle.mjs'),40000,'Kutubxona yuklanmadi (internetni tekshiring)');}
      catch(e){throw new Error('Kutubxona yuklanmadi: internetni tekshiring. '+(e&&e.message||''));}
      cb(0,'2/3 Dastur fayllari yuklanmoqda...');
      var fs=await withTimeout(mod.FilesetResolver.forVisionTasks(BASE+'/wasm'),40000,'WASM yuklanmadi (internet sekin)');
      var make=async function(model,del){
        return mod.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:model,delegate:del},runningMode:'IMAGE',numPoses:1,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.4});
      };
      cb(0,'3/3 Model yuklanmoqda (10 MB gacha, birinchi marta)...');
      var tries=[[MODEL_FULL,'GPU'],[MODEL_FULL,'CPU'],[MODEL,'CPU']],last=null;
      for(var i=0;i<tries.length;i++){
        try{return await withTimeout(make(tries[i][0],tries[i][1]),90000,'Model yuklanishi uzoq cho\'zildi');}
        catch(e){last=e;}
      }
      throw new Error('Model yuklanmadi: '+(last&&last.message||''));
    })();
    lmPromise.catch(function(){lmPromise=null;});
    return lmPromise;
  }

  function seekTo(v,t){
    return new Promise(function(res){
      var done=false,to;
      function fin(){if(done)return;done=true;clearTimeout(to);v.removeEventListener('seeked',fin);res();}
      v.addEventListener('seeked',fin);
      to=setTimeout(fin,2500);
      try{v.currentTime=Math.max(0,t);}catch(e){fin();}
    });
  }
  var BONES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
  function drawPreview(cv,v,lm){
    if(!cv)return;
    try{
      var w=cv.width,h=cv.height,g=cv.getContext('2d');
      g.fillStyle='#000';g.fillRect(0,0,w,h);
      var vw=v.videoWidth||1,vh=v.videoHeight||1,sc=Math.min(w/vw,h/vh),dw=vw*sc,dh=vh*sc,ox=(w-dw)/2,oy=(h-dh)/2;
      g.drawImage(v,ox,oy,dw,dh);
      if(lm){
        g.strokeStyle='#ffd24a';g.lineWidth=3;
        BONES.forEach(function(b){g.beginPath();g.moveTo(ox+lm[b[0]].x*dw,oy+lm[b[0]].y*dh);g.lineTo(ox+lm[b[1]].x*dw,oy+lm[b[1]].y*dh);g.stroke();});
        g.fillStyle='#2d5bff';
        [11,12,13,14,15,16,23,24,25,26,27,28].forEach(function(i){g.beginPath();g.arc(ox+lm[i].x*dw,oy+lm[i].y*dh,4,0,7);g.fill();});
      }
    }catch(e){}
  }

  async function process(file,opts,cb){
    opts=opts||{};cb=cb||function(){};
    var lm=await getLandmarker(cb);
    var v=document.createElement('video');
    v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('playsinline','');
    v.style.cssText='position:fixed;left:-9999px;top:0;width:320px;height:240px;opacity:0';
    document.body.appendChild(v);
    var url=URL.createObjectURL(file);v.src=url;
    try{
      await withTimeout(new Promise(function(res,rej){
        v.onloadeddata=res;v.onloadedmetadata=function(){};
        v.onerror=function(){rej(new Error('Videoni ochib bo\'lmadi. MP4 (H.264) formatda yuboring.'));};
        v.load();
      }),20000,'Video ochilmadi (fayl juda katta yoki format mos emas)');
      try{await v.play();v.pause();}catch(e){}
      var total=isFinite(v.duration)&&v.duration>0?v.duration:5;
      var st=Math.max(0,Math.min(total-.5,+opts.start||0));
      var dur=Math.min(total-st,Math.max(1,+opts.maxSec||7));
      var fps=opts.fps||12,n=Math.max(3,Math.floor(dur*fps));
      var samples=[],found=0;
      for(var i=0;i<n;i++){
        await seekTo(v,st+i/fps);
        var r=null;
        try{r=lm.detect(v);}catch(e){r=null;}
        var ok=!!(r&&r.worldLandmarks&&r.worldLandmarks[0]);
        if(ok)found++;
        samples.push(ok?{w:r.worldLandmarks[0],n:r.landmarks[0]}:null);
        drawPreview(opts.canvas,v,ok?r.landmarks[0]:null);
        cb((i+1)/n,'Tahlil: '+(i+1)+' / '+n+'  (odam topildi: '+found+')');
        if(i%4===3)await new Promise(function(r2){setTimeout(r2,0);});
      }
      if(found<Math.max(3,n*.35))throw new Error('Odam yaxshi aniqlanmadi ('+found+'/'+n+' kadr). Butun tana ko\'rinsin, yorug\' joy, fonda boshqa odam bo\'lmasin.');
      return toClip(samples,opts);
    }finally{
      URL.revokeObjectURL(url);v.remove();
    }
  }

  window.PoseVideo={process:process,toClip:toClip,frameFromWorld:frameFromWorld,KEYS:KEYS};
})();
