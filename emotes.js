/* ============================================================
   emotes.js — YANGI GOL SEVINCHLARI (+18 ta)
   players.js dagi emotePose ni o'raydi; yangi sevinchlar tasodifiy tanlovga ham qo'shiladi.
   Ulanish: game.js dan KEYIN, custom.js DAN OLDIN.
   ============================================================ */
(function(){
  if(typeof emotePose!=='function')return;
  var NEW=[
    ['airplane','Samolyot'],['dab','Dab'],['robot','Robot'],['muscle','Kuch ko\'rsatish'],
    ['bow','Ta\'zim'],['salute','Salom berish'],['cradle','Beshik'],['spin','Aylanish'],
    ['jumpjack','Yulduzcha sakrash'],['twist','Raqs (twist)'],['shock','Ishonmayman!'],['swim','Suzish'],
    ['bike','Velosiped'],['boxing','Boks'],['jump','Qo\'l ko\'tarib sakrash'],['kiss','Havo o\'pichi'],
    ['sleep','Uxlash'],['moonwalk','Mun-uok']
  ];
  window.FOEmotes={list:NEW};
  try{if(typeof EMO_LIST!=='undefined'&&EMO_LIST.push){NEW.forEach(function(e){if(EMO_LIST.indexOf(e[0])<0)EMO_LIST.push(e[0]);});}}catch(e){}

  function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
  var S=Math.sin,A=Math.abs,PI=Math.PI;
  // har bir sevinch: (p,u,ps,t) — ps: sevinch boshlanganidan keyingi vaqt (s)
  var F={
    airplane:function(p,u,ps){
      u.armL.rotation.set(0,0,-1.5);u.armR.rotation.set(0,0,1.5);
      u.upper.rotation.set(-.45,0,S(ps*2.2)*.35);
      u.legL.rotation.x=.25;u.legR.rotation.x=-.2;
    },
    dab:function(p,u,ps){
      var k=ease(ps/.25);
      u.armL.rotation.set(0,0,-2.5*k);
      u.armR.rotation.set(1.35*k,0,-.9*k);
      u.upper.rotation.set(.3*k,0,-.18*k);
      u.headG.rotation.x=.55*k;
    },
    robot:function(p,u,ps){
      var st=Math.floor(ps*3.2)%4;
      u.armL.rotation.set([1.57,0,1.57,0][st],0,-.15);
      u.armR.rotation.set([0,1.57,0,1.57][st],0,.15);
      u.legL.rotation.x=[.35,0,-.35,0][st];u.legR.rotation.x=[-.35,0,.35,0][st];
      u.upper.rotation.set(0,0,0);
    },
    muscle:function(p,u,ps){
      var pu=S(ps*6)*.18;
      u.armL.rotation.set(.35,0,-1.75+pu);u.armR.rotation.set(.35,0,1.75-pu);
      u.upper.rotation.set(-.1,0,0);u.legL.rotation.z=-.2;u.legR.rotation.z=.2;
    },
    bow:function(p,u,ps){
      var k=ease(ps/.6)*(1-ease((ps-1.6)/.6));
      u.upper.rotation.set(-1.25*k,0,0);
      u.armL.rotation.set(.25*k,0,-.1);u.armR.rotation.set(.25*k,0,.1);
    },
    salute:function(p,u,ps){
      var k=ease(ps/.25);
      u.armR.rotation.set(2.6*k,0,.55*k);u.armL.rotation.set(0,0,-.08);
      u.upper.rotation.set(0,0,0);u.legL.rotation.z=-.05;u.legR.rotation.z=.05;
    },
    cradle:function(p,u,ps){
      var sw=S(ps*3.5);
      u.armL.rotation.set(1.25,0,.85);u.armR.rotation.set(1.25,0,-.85);
      u.upper.rotation.set(-.08,0,sw*.2);
      u.legL.rotation.x=sw*.15;u.legR.rotation.x=-sw*.15;
    },
    spin:function(p,u,ps){
      p.rotation.y=PI/2+ps*9;
      u.armL.rotation.set(0,0,-1.55);u.armR.rotation.set(0,0,1.55);
      u.legL.rotation.x=.3;u.legR.rotation.x=-.3;
    },
    jumpjack:function(p,u,ps){
      var a=A(S(ps*6.5));
      p.position.y=a*.55;
      u.armL.rotation.set(0,0,-.15-2.5*a);u.armR.rotation.set(0,0,.15+2.5*a);
      u.legL.rotation.z=-.08-.5*a;u.legR.rotation.z=.08+.5*a;
    },
    twist:function(p,u,ps){
      var w=S(ps*7);
      u.upper.rotation.set(0,w*.9,0);
      u.armL.rotation.set(w*1.1,0,-.35);u.armR.rotation.set(-w*1.1,0,.35);
      u.legL.rotation.x=w*.3;u.legR.rotation.x=-w*.3;
      p.position.y=A(S(ps*7))*.12;
    },
    shock:function(p,u,ps){
      var k=ease(ps/.2);
      u.armL.rotation.set(2.85*k,0,-.45*k);u.armR.rotation.set(2.85*k,0,.45*k);
      u.upper.rotation.set(.25*k,0,0);u.headG.rotation.x=-.35*k;
      u.legL.rotation.x=-.15*k;u.legR.rotation.x=.15*k;
    },
    swim:function(p,u,ps){
      var q=ps*6;
      u.armL.rotation.set(q,0,-.2);u.armR.rotation.set(q+PI,0,.2);
      u.upper.rotation.set(-.7,0,0);
      u.legL.rotation.x=S(q*1.5)*.5;u.legR.rotation.x=-S(q*1.5)*.5;
    },
    bike:function(p,u,ps){
      var q=ps*9;
      u.legL.rotation.x=S(q)*1.1;u.legR.rotation.x=S(q+PI)*1.1;
      u.armL.rotation.set(1.4,0,-.25);u.armR.rotation.set(1.4,0,.25);
      u.upper.rotation.set(-.35,0,0);p.position.y=A(S(q))*.08;
    },
    boxing:function(p,u,ps){
      var a=S(ps*10);
      u.armL.rotation.set(1.57*(a>0?1:.25),0,-.12);u.armR.rotation.set(1.57*(a>0?.25:1),0,.12);
      u.upper.rotation.set(-.12,a*.35,0);
      u.legL.rotation.x=a*.2;u.legR.rotation.x=-a*.2;
    },
    jump:function(p,u,ps){
      var j=A(S(ps*5));
      p.position.y=j*1.25;
      u.armL.rotation.set(0,0,-2.85);u.armR.rotation.set(0,0,2.85);
      u.legL.rotation.x=j*.5;u.legR.rotation.x=j*.5;
    },
    kiss:function(p,u,ps){
      var k=ease(ps/.3),th=ease((ps-.9)/.3);
      u.armR.rotation.set((2.4*k)+(th*.4),0,.2-th*1.1);
      u.armL.rotation.set(0,0,-.1);
      u.upper.rotation.set(-.08*th,0,0);
    },
    sleep:function(p,u,ps){
      var k=ease(ps/.7);
      p.rotation.x=-1.45*k;p.position.y=.35*k;
      u.armL.rotation.set(2.8*k,0,-.6*k);u.armR.rotation.set(2.8*k,0,.6*k);
      u.legL.rotation.z=-.1;u.legR.rotation.z=.1;
    },
    moonwalk:function(p,u,ps){
      var q=S(ps*7);
      u.legL.rotation.x=q*.55;u.legR.rotation.x=-q*.55;
      u.armL.rotation.set(0,0,-2.7);u.armR.rotation.set(.5,0,.15);
      u.upper.rotation.set(.1,0,0);
    }
  };
  var _ep=emotePose;
  emotePose=function(p,u,C){
    _ep(p,u,C);
    try{
      if(p===C.p&&F[C.kind]&&C.t>=1.3){
        var ps=C.t-1.3;
        F[C.kind](p,u,ps);
      }
    }catch(e){}
  };
  if(typeof resetPose==='function'){
    var _rp=resetPose;
    resetPose=function(p){_rp(p);try{if(p.userData&&p.userData.headG)p.userData.headG.rotation.x=0;}catch(e){}};
  }
})();
