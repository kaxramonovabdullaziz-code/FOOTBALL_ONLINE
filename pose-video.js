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
        var a=c[Math.max(0,i-1)],b=c[i],d=c[Math.min(n-1,i+1)];
        sm.push((a+2*b+d)/4);
      }
      cols[k]=sm;
    });
    for(var j=0;j<n;j++){
      out.push(KEYS.map(function(k){return Math.round(cols[k][j]*1000)/1000;}));
    }
    return {fps:opts.fps||12,keys:KEYS.slice(),frames:out};
  }

  var lmPromise=null;
  function getLandmarker(progress){
    if(lmPromise)return lmPromise;
    lmPromise=(async function(){
      var mod=await import(BASE+'/vision_bundle.mjs');
      var fs=await mod.FilesetResolver.forVisionTasks(BASE+'/wasm');
      var opt=function(del){return {baseOptions:{modelAssetPath:MODEL,delegate:del},runningMode:'IMAGE',numPoses:1};};
      try{return await mod.PoseLandmarker.createFromOptions(fs,opt('GPU'));}
      catch(e){return await mod.PoseLandmarker.createFromOptions(fs,opt('CPU'));}
    })();
    lmPromise.catch(function(){lmPromise=null;});
    return lmPromise;
  }

  async function process(file,opts,cb){
    opts=opts||{};cb=cb||function(){};
    var lm=await getLandmarker();
    var v=document.createElement('video');
    v.muted=true;v.playsInline=true;v.preload='auto';
    v.src=URL.createObjectURL(file);
    await new Promise(function(res,rej){v.onloadeddata=res;v.onerror=function(){rej(new Error('Videoni ochib bo\'lmadi'));};});
    var fps=opts.fps||12,dur=Math.min(v.duration||4,opts.maxSec||8),n=Math.max(2,Math.floor(dur*fps));
    var samples=[];
    for(var i=0;i<n;i++){
      v.currentTime=i/fps;
      await new Promise(function(res){v.onseeked=res;});
      var r=lm.detect(v);
      samples.push((r&&r.worldLandmarks&&r.worldLandmarks[0])?{w:r.worldLandmarks[0],n:r.landmarks[0]}:null);
      cb((i+1)/n,'Tahlil: '+(i+1)+' / '+n);
    }
    URL.revokeObjectURL(v.src);
    return toClip(samples,opts);
  }

  window.PoseVideo={process:process,toClip:toClip,frameFromWorld:frameFromWorld,KEYS:KEYS};
})();
