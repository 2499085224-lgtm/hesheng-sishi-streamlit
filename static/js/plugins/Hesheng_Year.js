/*:
 * @plugindesc 禾生四时：二至六章与终章共用操作及剧情进度。
 * @requiredAssets img/pictures/HeshengY_Aunt
 * @requiredAssets img/pictures/HeshengY_Cloth
 * @requiredAssets img/pictures/HeshengY_Dou
 * @requiredAssets img/pictures/HeshengY_Flail
 * @requiredAssets img/pictures/HeshengY_Furrow
 * @requiredAssets img/pictures/HeshengY_Gate
 * @requiredAssets img/pictures/HeshengY_Grain
 * @requiredAssets img/pictures/HeshengY_GrainPile
 * @requiredAssets img/pictures/HeshengY_GreenRice
 * @requiredAssets img/pictures/HeshengY_Guest
 * @requiredAssets img/pictures/HeshengY_Harvest
 * @requiredAssets img/pictures/HeshengY_Husk
 * @requiredAssets img/pictures/HeshengY_Irrigate
 * @requiredAssets img/pictures/HeshengY_Jar
 * @requiredAssets img/pictures/HeshengY_Land
 * @requiredAssets img/pictures/HeshengY_Mat
 * @requiredAssets img/pictures/HeshengY_Ox
 * @requiredAssets img/pictures/HeshengY_Plant
 * @requiredAssets img/pictures/HeshengY_PlantHand
 * @requiredAssets img/pictures/HeshengY_Plow
 * @requiredAssets img/pictures/HeshengY_Pump
 * @requiredAssets img/pictures/HeshengY_PumpFine
 * @requiredAssets img/pictures/HeshengY_PumpAxleFine
 * @requiredAssets img/pictures/HeshengY_PumpChainFine
 * @requiredAssets img/pictures/HeshengY_GateFine
 * @requiredAssets img/pictures/HeshengY_RipeRice
 * @requiredAssets img/pictures/HeshengY_Sack
 * @requiredAssets img/pictures/HeshengY_Scoop
 * @requiredAssets img/pictures/HeshengY_Seed
 * @requiredAssets img/pictures/HeshengY_Seedling
 * @requiredAssets img/pictures/HeshengY_SeedlingBasket
 * @requiredAssets img/pictures/HeshengY_Sickle
 * @requiredAssets img/pictures/HeshengY_Sprout
 * @requiredAssets img/pictures/HeshengY_Stone
 * @requiredAssets img/pictures/HeshengY_Table
 * @requiredAssets img/pictures/HeshengY_Weed
 * @requiredAssets img/pictures/HeshengY_Yard
 * @requiredAssets img/pictures/Hesheng_Walk_Spring2
 * @requiredAssets img/pictures/Hesheng_Walk_Summer3
 * @requiredAssets img/pictures/Hesheng_Walk_Summer4
 * @requiredAssets img/pictures/Hesheng_Walk_Autumn5
 * @requiredAssets img/pictures/HeshengY_Bubble
 * @requiredAssets img/pictures/Hesheng_Village_Mended
 * @requiredAssets img/pictures/Hesheng_Village_SpringLeaves
 * @requiredAssets img/pictures/Hesheng_SeedHouse
 * @requiredAssets img/pictures/Hesheng_EarlyVillage
 * @requiredAssets img/pictures/Hesheng_Xiaohe_Gait
 * @requiredAssets img/pictures/Hesheng_Lubo_Stand
 * @requiredAssets img/pictures/Hesheng_SeedMeasure
 * @requiredAssets img/pictures/Hesheng_Bund_PaintedRunoff
 * @requiredAssets img/pictures/Hesheng_Bund_RetainedWater
 * @requiredAssets img/pictures/Hesheng_Bund_Plate
 * @requiredAssets img/pictures/Hesheng_Title_Seed
 * @requiredAssets audio/bgm/Hesheng_OrientalSpring
 * @requiredAssets audio/se/Hesheng_WoodMallet
 * @requiredAssets audio/bgs/Hesheng_RiverAmbience
 * @requiredAssets audio/bgs/Hesheng_FieldWind
 * @requiredAssets audio/se/Hesheng_MudStep
 * @requiredAssets audio/se/Hesheng_SpringBird
 */
(function(){
'use strict';
var V=window.HeshengVisual;
var registry={};
var W=960,H=720;
var original={
    Paper:'Hesheng_Paper_Speaker',Village:'Hesheng_EarlyVillage',Mended:'Hesheng_Village_Mended',
    Leaves:'Hesheng_Village_SpringLeaves',Room:'Hesheng_SeedHouse',Hero:'Hesheng_Xiaohe_Gait',
    Lu:'Hesheng_Lubo_Stand',FilledDou:'Hesheng_SeedMeasure',Ripple:'Hesheng_Bund_PaintedRunoff',
    Pool:'Hesheng_Bund_RetainedWater',Basket:'Hesheng_Bund_MudBasket',Cover:'Hesheng_Title_Seed',
    WalkSpring2:'Hesheng_Walk_Spring2',WalkSummer3:'Hesheng_Walk_Summer3',WalkSummer4:'Hesheng_Walk_Summer4',WalkAutumn5:'Hesheng_Walk_Autumn5'
};
function file(name){return original[name]||'HeshengY_'+name;}
function has(id){return !!(($gameSystem._heshengCompleted||[])[id]);}
function all(){for(var i=1;i<=6;i++)if(!has(i))return false;return true;}
function nextMissing(){for(var i=1;i<=6;i++)if(!has(i))return i;return 7;}
function videoSeen(key){return !!(window.$gameTemp&&$gameTemp._heshengVideoSeen&&$gameTemp._heshengVideoSeen[key]);}
function markVideoSeen(key){if(!window.$gameTemp)return;if(!$gameTemp._heshengVideoSeen)$gameTemp._heshengVideoSeen={};$gameTemp._heshengVideoSeen[key]=true;}
function tap(name,vol,pitch){AudioManager.playSe({name:name,volume:vol||31,pitch:pitch||100,pan:0});}
function save(){
    var sys=$gameSystem,slot=Number(sys._heshengSpringSlot||0);
    if(!(slot>=1&&slot<=DataManager.maxSavefiles())){
        slot=0;
        for(var i=1;i<=DataManager.maxSavefiles();i++)if(!StorageManager.exists(i)){slot=i;break;}
        if(!slot)slot=1;
    }
    if(!slot)return false;
    sys._heshengSpringSlot=slot;
    sys.onBeforeSave();
    var written=DataManager.saveGame(slot);
    if(written)StorageManager.cleanBackup(slot);
    return !!written;
}
function hit(x,y,r){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];}
function near(x,y,u,v){return Math.sqrt((x-u)*(x-u)+(y-v)*(y-v));}
function poly(x,y,p){
    var yes=false;
    for(var i=0,j=p.length-1;i<p.length;j=i++){
        var a=p[i],b=p[j];
        if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;
    }
    return yes;
}
function wrapLines(bitmap,text,maxWidth){
    var lines=[],cur='';
    for(var i=0;i<text.length;i++){
        var ch=text.charAt(i);
        if(ch==='\n'){lines.push(cur);cur='';continue;}
        if(cur&&bitmap.measureTextWidth(cur+ch)>maxWidth){lines.push(cur);cur=ch;}
        else cur+=ch;
    }
    if(cur)lines.push(cur);
    return lines;
}
var DEMO_PERIOD=1500;
function clamp01(v){return v<0?0:(v>1?1:v);}
function easeInOut(u){u=clamp01(u);return u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;}
function easeOutCubic(u){u=clamp01(u);return 1-Math.pow(1-u,3);}
function demoEnvelope(u,inEnd,outStart){
    u=clamp01(u);
    var a=inEnd>0?Math.min(1,u/inEnd):1;
    if(outStart<1)a*=Math.min(1,(1-u)/(1-outStart));
    a=clamp01(a);
    a=a*a*(3-2*a);
    return Math.max(0,a);
}
function demoAlpha(a){return Math.max(0,Math.min(.68,a));}
var demoDraw={
    PERIOD:DEMO_PERIOD,
    clamp:clamp01,
    ease:easeInOut,
    out:easeOutCubic,
    env:demoEnvelope,
    alpha:demoAlpha,
    art:function(c,img,cx,cy,w,h,alpha,rot,flip){
        if(!c||!img||!img.isReady()||!img.width||!img.height)return false;
        var src=img._canvas||img._image;
        if(!src)return false;
        c.save();
        c.globalAlpha=demoAlpha(alpha===undefined?.58:alpha);
        c.translate(cx,cy);
        if(rot)c.rotate(rot);
        if(flip)c.scale(-1,1);
        c.drawImage(src,-w/2,-h/2,w,h);
        c.restore();
        return true;
    },
    ring:function(c,x,y,rx,ry,alpha,color,width){
        if(!c||alpha<=0)return;
        c.save();
        c.globalAlpha=demoAlpha(alpha);
        c.strokeStyle=color||'#9e3323';
        c.lineWidth=width||2.2;
        c.beginPath();
        if(ry!==undefined&&ry!==null)c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
        else c.arc(x,y,rx,0,Math.PI*2);
        c.stroke();
        c.restore();
    },
    ripple:function(c,x,y,r,p,alpha,color,ryScale){
        p=clamp01(p);
        var rad=r*(.35+.9*easeOutCubic(p));
        var a=demoAlpha((alpha===undefined?.58:alpha)*(1-p));
        if(a<=0.002)return;
        var ry=ryScale?rad*ryScale:undefined;
        this.ring(c,x,y,rad,ry,a,color||'#9e3323',2.4);
        this.ring(c,x,y,rad,ry,a*.75,'rgba(255,247,220,0.95)',1.2);
    },
    tap:function(c,x,y,r,u,alpha){
        u=clamp01(u);
        var win=clamp01((u-.04)/.62);
        if(win<=0)return;
        var fade=Math.sin(Math.PI*win);
        var base=alpha===undefined?.58:alpha;
        c.save();
        c.globalAlpha=demoAlpha(base*fade);
        c.fillStyle='rgba(255,244,210,0.92)';
        c.beginPath();
        c.arc(x,y,Math.max(4,r*.18),0,Math.PI*2);
        c.fill();
        c.restore();
        this.ripple(c,x,y,r,win,base*1.05,'#9e3323');
        this.ripple(c,x,y,r*1.38,clamp01(win-.16),base*.9,'#9e3323');
    },
    doubleTap:function(c,x,y,r,u,alpha){
        var win=demoEnvelope(u,.12,.78);
        var a=demoAlpha((alpha===undefined?.6:alpha)*win);
        if(a<=0.002)return;
        var pulse=.94+.1*Math.sin(u*Math.PI*2);
        this.ring(c,x,y,r*pulse,undefined,a,'#9e3323',2.4);
        this.ring(c,x,y,r*.6*pulse,undefined,a*.85,'rgba(255,247,220,0.95)',1.6);
        c.save();
        c.globalAlpha=demoAlpha(a*.85);
        c.fillStyle='rgba(255,244,210,0.95)';
        c.beginPath();
        c.arc(x,y,Math.max(3,r*.12),0,Math.PI*2);
        c.fill();
        c.restore();
    }
};
function Scene_HeshengYear(){this.initialize.apply(this,arguments);}
Scene_HeshengYear.prototype=Object.create(Scene_Base.prototype);
Scene_HeshengYear.prototype.constructor=Scene_HeshengYear;
Scene_HeshengYear.prototype.prepare=function(id,options){this._id=id;this._opts=options||{};};
Scene_HeshengYear.prototype.create=function(){
    Scene_Base.prototype.create.call(this);
    this.def=registry[this._id];
    if(!this.def)throw Error('Unknown Hesheng chapter '+this._id);
    this.art={};
    var names=this.def.art.concat(['Village','Mended','Leaves','Room','Hero','Lu','Ripple','Pool','FilledDou','Mat']);
    if(this.def.walkArt)names.push(this.def.walkArt);
    names.forEach(function(a){if(!this.art[a])this.art[a]=ImageManager.loadPicture(file(a));},this);
    if(window.HeshengSpringCam)HeshengSpringCam.preload();
    this.paper=V.dialogueArt();
    V.badges();
    this._land=new Sprite();this.addChild(this._land);
    this._paint=new Bitmap(W,H);this.addChild(new Sprite(this._paint));
    this._actors=new PIXI.Container();this.addChild(this._actors);
    this._feetLayer=new PIXI.Container();this._actorLayer=new PIXI.Container();
    this._actors.addChild(this._feetLayer,this._actorLayer);
    this._hero=window.Scene_HeshengFirstWalk.prototype.actor.call(this,this.art.Hero,true);
    this._npc=window.Scene_HeshengFirstWalk.prototype.actor.call(this,this.art[this.def.npc]||this.art.Lu,false);
    this._hud=new Bitmap(W,H);this._hudSprite=new Sprite(this._hud);this.addChild(this._hudSprite);
    this._effect=new Sprite();this._effect.anchor.set(.5,.5);this._effect.visible=false;this.addChild(this._effect);
    this._ghost=new Sprite();this._ghost.anchor.set(.5,.52);this._ghost.visible=false;this.addChild(this._ghost);
    this._demoBitmap=new Bitmap(W,H);this._demoSprite=new Sprite(this._demoBitmap);this._demoSprite.visible=false;this.addChild(this._demoSprite);
    this._demoPaintDirty=false;this._demo=null;
    this._layer=new Bitmap(W,H);this.addChild(new Sprite(this._layer));
    this._stageFadeSprite=new Sprite(new Bitmap(W,H));this._stageFadeSprite.bitmap.fillAll('#f6eedc');this._stageFadeSprite.opacity=0;this._stageFadeSprite.visible=false;this.addChild(this._stageFadeSprite);
    this._stageFadeAt=null;
    this.data=this.def.init();
    this.time=0;this.last=performance.now();this.focus=-1;this._lastStepAt=-1000;
    this.targets=[];this.msg='';this._msgUntil=0;this.armed=false;this._phase='';this._route=[];this._walkSpeed=0;this._turn=null;this.guide=null;
    var hp=this.def.heroPos,np=this.def.npcPos;
    this._hero.x=hp?hp[0]:(this.def.indoor?535:210);this._hero.y=hp?hp[1]:(this.def.indoor?520:548);this._hero.facing=hp&&hp[2]!==undefined?hp[2]:1;
    this._npc.x=np?np[0]:(this.def.indoor?782:698);this._npc.y=np?np[1]:(this.def.indoor?430:484);this._npc.facing=np&&np[2]!==undefined?np[2]:-1;
    this._home=[this._hero.x,this._hero.y];
};
Scene_HeshengYear.prototype.start=function(){
    Scene_Base.prototype.start.call(this);
    var bgmName=this._id===7?'Hesheng_EndingWarm':this._id>=5?'Hesheng_AutumnHarvest':'Hesheng_OrientalSpring';
    var keepBgm=AudioManager.isCurrentBgm({name:bgmName});
    AudioManager.playBgm({name:bgmName,volume:24,pitch:100,pan:0});
    if(!keepBgm)AudioManager.fadeInBgm(1);
    this.last=performance.now();
    if(this._id===7&&!all()){this.panorama(1);return;}
    var intro=this.introVideo();
    if(intro&&window.HeshengVideo&&!videoSeen(intro.key)&&!window.HeshengVideo.isPlaying()){
        var self=this;
        var started=window.HeshengVideo.play(intro.name,{cues:intro.cues},function(){
            self.enterTrail();
        });
        if(started){
            markVideoSeen(intro.key);
            return;
        }
    }
    this.enterTrail();
};
Scene_HeshengYear.prototype.introVideo=function(){
    if(this._opts.practice||this._opts.review)return null;
    if(this.data.met||has(this._id))return null;
    if(this._id===3)return {
        key:'rainSeedling',name:'Hesheng_RainSeedling',
        cues:[
            {at:0,name:'Hesheng_GentleRain',volume:18},
            {at:2.05,name:'Hesheng_GentleRain',volume:14}
        ]
    };
    if(this._id===5)return {
        key:'autumnHarvest',name:'Hesheng_AutumnHarvest',
        cues:[
            {at:0,name:'Wind2',volume:20},
            {at:2.5,name:'Wind2',volume:15}
        ]
    };
    return null;
};
Scene_HeshengYear.prototype.enterTrail=function(){
    this.show(this._opts.practice||(this._opts.review&&this.def.review?this.def.review:'trail'));
    this.startFadeIn(19,false);
    if(this._phase!=='comic')AudioManager.playBgs({name:this.def.sound||'Hesheng_RiverAmbience',volume:17,pitch:100,pan:0});
    AudioManager.fadeInBgs(.5);
};
Scene_HeshengYear.prototype.backdrop=function(n){
    var b=this.art[n];
    if(!b)return;
    this._land.bitmap=b;
    this._land.setFrame(0,0,b.width,b.height);
    this._land.anchor.set(.5,.5);
    this._land.position.set(480,360);
    var scale=Math.max(W/b.width,H/b.height);
    this._land.scale.set(scale);
    this._land.visible=true;
};
Scene_HeshengYear.prototype.show=function(phase){
    var prev=this._phase;
    this._phase=phase;
    if(prev&&prev!==phase&&(phase!=='trail'||this._fadeToTrail)&&phase!=='settled'&&this._stageFadeSprite&&!this._cameraLanding){
        this._stageFadeAt=this.time;
        this._stageFadeSprite.visible=true;
        var snap=this._stageFadeSprite.bitmap;
        snap.clear();
        var old=this._land.bitmap;
        if(old&&old.isReady())snap.blt(old,0,0,old.width,old.height,0,0,W,H);
        snap.blt(this._paint,0,0,W,H,0,0);
        this._stageFadeSprite.scale.set(1,1);this._stageFadeSprite.position.set(0,0);
        this._stageFadeSprite.opacity=255;
    }
    this.stage=this.def.stages[phase]||null;
    this.dialog=null;this.gesture=null;this.holding=null;this._ghost.visible=false;
    this._effect.visible=false;this.effect=null;this.pending=null;this._move=null;this._route=[];this._walkSpeed=0;this._turn=null;this._autoWalk=null;
    this.armed=false;this.focus=-1;this.msg='';this._msgUntil=0;this.guide=null;
    this._demo={acted:false,lastInputAt:this.time-9999,animStart:null,shown:false};
    this.hideDemo();
    var trail=phase==='trail';
    this._actors.visible=trail;
    if(trail){
        this.backdrop(this.def.indoor?'Room':'Village');
        this.positionActors(false);
        if(!this.data.met&&this._id!==7){
            var npcName=this.def.npc==='Lu'?'陆伯':(this.def.npc==='Aunt'?'阿婶':'乡邻');
            this.guide={text:'走近与'+npcName+'交谈，开启本章农事',at:this.time};
        }
    }else{
        if(!this.stage)throw Error('Unknown chapter phase '+phase);
        this.backdrop(this.stage.bg);
        if(this.stage.enter)this.stage.enter.call(this);
    }
    this.draw();
};
Scene_HeshengYear.prototype.img=function(name,x,y,w,h,opts){
    var art=this.art[name];
    if(!art||!art.isReady())return;
    h=h||w*art.height/art.width;
    opts=opts||{};
    if(opts.grounded&&!opts.filter){
        V.drawGroundedItem(opts.hud?this._hud:this._paint,art,x,y,w,h,opts);
        return;
    }
    var context=(opts.hud?this._hud:this._paint)._context;
    context.save();
    context.translate(x,y);
    context.rotate(opts.rotate||0);
    if(opts.flip)context.scale(-1,1);
    context.globalAlpha=opts.alpha===undefined?1:opts.alpha;
    if(opts.filter)context.filter=opts.filter;
    context.drawImage(art._canvas,-w/2,-h/2,w,h);
    context.restore();
};
Scene_HeshengYear.prototype.mat=function(x,y,w,h){
    V.drawGroundedMat(this._paint,this.art.Mat,x,y,w,h);
};
Scene_HeshengYear.prototype.paintClippedPicture=function(name,points,alpha){
    var b=this.art[name];
    if(!b||!b.isReady()||b.width<=0||b.height<=0)return;
    var c=this._paint._context;
    c.save();
    c.beginPath();
    points.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);});
    c.closePath();c.clip();
    c.globalAlpha=alpha;
    if(name==='Pool')c.drawImage(b._canvas,130,152,440,400,0,0,W,H);
    else c.drawImage(b._canvas,0,0,W,H);
    c.restore();
};
Scene_HeshengYear.prototype.crop=function(name,sx,sy,sw,sh,x,y,w,h,alpha){
    var b=this.art[name];
    if(!b||!b.isReady())return;
    var c=this._paint._context;
    c.save();c.globalAlpha=alpha===undefined?1:alpha;
    c.drawImage(b._canvas,sx,sy,sw,sh,x,y,w,h);
    c.restore();
};
Scene_HeshengYear.prototype.word=function(t,x,y,w,h,sz,opt){
    opt=opt||{};
    var b=this._hud;
    b.fontFace=opt.title?V.font.display:V.font.text;b.fontSize=sz||23;
    b.outlineColor='rgba(250,226,184,.93)';b.outlineWidth=opt.outline?5:0;
    b.textColor=opt.color||'#443326';
    b.drawText(t,x,y,w,h,opt.align||'left');
};
Scene_HeshengYear.prototype.wash=function(color){this._paint.fillRect(0,0,W,H,color);};
Scene_HeshengYear.prototype.addHit=function(area,fn,opts){
    this.targets.push({r:area,run:fn,opts:opts||{}});
};
Scene_HeshengYear.prototype.object=function(name,x,y,w,h,fn,opt){
    opt=opt||{};
    var b=this.art[name];
    h=h||w*(b?b.height/b.width:1);
    this.img(name,x,y,w,h,opt);
    this.addHit(opt.hit||[x-w*.53,y-h*.53,w*1.06,h*1.06],fn,opt);
};
Scene_HeshengYear.prototype.button=function(text,x,y,w,h,fn,small){
    V.drawTag(this._hud,this.paper,text,x,y,w,h,small?22:24);
    this.addHit([x,y,w,h],fn);
};
Scene_HeshengYear.prototype.circleIcon=function(kind,cx,cy,r,fn,opts){
    V.drawCircleIcon(this._hud,cx,cy,r,kind,opts);
    this.addHit([cx-r-4,cy-r-4,(r+4)*2,(r+4)*2],fn,opts);
};
Scene_HeshengYear.prototype.probe=function(){};
Scene_HeshengYear.prototype.sundial=function(done,ms){
    this.hideDemo();
    this._sundial={start:this.time,dur:ms||1300,done:done||null};
    this.drawSundial();
};
Scene_HeshengYear.prototype.drawSundial=function(){
    var sd=this._sundial;
    if(!sd)return;
    var b=this._layer,c=b._context;
    if(!c)return;
    b.clear();
    var p=clamp01((this.time-sd.start)/sd.dur);
    var a=Math.min(1,Math.min(p/.16,(1-p)/.22));
    if(a<0)a=0;
    var cx=480,cy=340,rad=124,i,ang,len;
    c.save();
    c.globalAlpha=.34*a;c.fillStyle='#241a10';c.fillRect(0,0,W,H);
    var dawn=Math.max(0,1-p*1.35);
    var lg=c.createLinearGradient(0,0,W,H);
    lg.addColorStop(0,'rgba(146,180,198,'+(.13*a*dawn).toFixed(3)+')');
    lg.addColorStop(1,'rgba(255,214,154,'+(.15*a*p).toFixed(3)+')');
    c.globalAlpha=1;c.fillStyle=lg;c.fillRect(0,0,W,H);
    c.globalAlpha=a;
    var halo=c.createRadialGradient(cx,cy,40,cx,cy,300);
    halo.addColorStop(0,'rgba(255,246,224,.22)');
    halo.addColorStop(1,'rgba(255,246,224,0)');
    c.fillStyle=halo;c.beginPath();c.arc(cx,cy,300,0,Math.PI*2);c.fill();
    var dg=c.createRadialGradient(cx-rad*.32,cy-rad*.34,rad*.16,cx,cy,rad);
    dg.addColorStop(0,'#fdf7e8');dg.addColorStop(.72,'#f3e5c8');dg.addColorStop(1,'#e2cda6');
    c.fillStyle=dg;c.beginPath();c.arc(cx,cy+4,rad,0,Math.PI*2);c.fill();
    c.strokeStyle='rgba(90,61,40,.52)';c.lineWidth=1.6;c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2);c.stroke();
    c.strokeStyle='rgba(90,61,40,.24)';c.lineWidth=1;c.beginPath();c.arc(cx,cy,rad-11,0,Math.PI*2);c.stroke();
    for(i=0;i<12;i++){
        ang=-Math.PI/2+i*Math.PI/6;
        len=(i%3===0)?17:10;
        c.strokeStyle=(i%3===0)?'rgba(90,61,40,.60)':'rgba(90,61,40,.38)';
        c.lineWidth=(i%3===0)?2:1.1;
        c.beginPath();
        c.moveTo(cx+Math.cos(ang)*(rad-9),cy+Math.sin(ang)*(rad-9));
        c.lineTo(cx+Math.cos(ang)*(rad-9-len),cy+Math.sin(ang)*(rad-9-len));
        c.stroke();
        if(i%3!==0){
            c.fillStyle='rgba(158,51,35,.42)';
            c.beginPath();c.arc(cx+Math.cos(ang)*(rad-40),cy+Math.sin(ang)*(rad-40),2,0,Math.PI*2);c.fill();
        }
    }
    c.strokeStyle='rgba(90,61,40,.16)';c.lineWidth=1;
    c.beginPath();c.arc(cx,cy,rad-54,0,Math.PI*2);c.stroke();
    var na=-Math.PI/2+(easeInOut(p)-.5)*Math.PI;
    var tipx=cx+Math.cos(na)*100,tipy=cy+Math.sin(na)*100;
    c.lineCap='round';
    c.strokeStyle='rgba(60,40,24,.22)';c.lineWidth=9;
    c.beginPath();c.moveTo(cx+3,cy+4);c.lineTo(tipx+3,tipy+5);c.stroke();
    var ng=c.createLinearGradient(cx,cy,tipx,tipy);
    ng.addColorStop(0,'#8e6029');ng.addColorStop(1,'#caa05a');
    c.strokeStyle=ng;c.lineWidth=4.4;
    c.beginPath();c.moveTo(cx,cy);c.lineTo(tipx,tipy);c.stroke();
    c.fillStyle='#8a5a2b';
    c.beginPath();c.moveTo(tipx,tipy);
    c.lineTo(cx+Math.cos(na+.10)*90,cy+Math.sin(na+.10)*90);
    c.lineTo(cx+Math.cos(na-.10)*90,cy+Math.sin(na-.10)*90);
    c.closePath();c.fill();
    c.fillStyle='#f7eedb';c.strokeStyle='rgba(90,61,40,.62)';c.lineWidth=1.4;
    c.beginPath();c.arc(cx,cy,9,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#9e3323';c.beginPath();c.arc(cx,cy,3.4,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(224,168,92,.62)';
    c.beginPath();c.arc(cx+Math.cos(na)*rad,cy+Math.sin(na)*rad,4.6,0,Math.PI*2);c.fill();
    c.restore();
    b._setDirty();
};
Scene_HeshengYear.prototype.clearMsg=function(){
    if(this.msg||this._msgUntil){this.msg='';this._msgUntil=0;}
};
Scene_HeshengYear.prototype.setMsg=function(t){
    this.msg=t||'';
    this._msgUntil=this.msg?(this.time+2400):0;
    if(this.msg&&(!this._lastDenyAt||this.time-this._lastDenyAt>450)){
        tap('Hesheng_SoftDeny',16);
        this._lastDenyAt=this.time;
    }
    this.draw();
};
Scene_HeshengYear.prototype.noteLine=function(){
    if(!this.msg)return;
    if(this._msgUntil&&this.time>=this._msgUntil){this.msg='';this._msgUntil=0;return;}
    var b=this._hud,p=this.paper.panel;
    var text=String(this.msg).replace(/\s*\n+\s*/g,' ').trim();
    if(!text)return;
    var padX=22,maxBoxW=520,maxTextW=maxBoxW-padX*2;
    b.fontFace=V.font.text;b.outlineWidth=0;b.textColor='#443326';
    var sz=21;
    b.fontSize=sz;
    var tw=b.measureTextWidth(text);
    while(sz>16&&tw>maxTextW){
        sz--;b.fontSize=sz;tw=b.measureTextWidth(text);
    }
    var bw=Math.max(200,Math.min(maxBoxW,Math.ceil(tw)+padX*2));
    var by=646,bh=48;
    if(p&&p.isReady()&&p.width>0&&p.height>0)b.blt(p,0,0,p.width,p.height,24,by,bw,bh);
    b.drawText(text,24+padX,by+6,bw-padX*2,bh-12,'left');
};
Scene_HeshengYear.prototype.draw=function(){
    if(!this._paint)return;
    this.targets=[];
    this._paint.clear();this._hud.clear();this._layer.clear();
    if(this._phase==='trail')this.drawTrail();
    else if(this.stage&&this.stage.draw)this.stage.draw.call(this);
    if(!this.dialog&&!this.pending&&!this._autoWalk&&!(this.stage&&this.stage.clean)){
        this.circleIcon('journal',910,42,20,function(){
            if(window.HeshengJournal)window.HeshengJournal.open(this._id-1,this);
            else this.panorama(this._id,true);
        });
        this.noteLine();
    }
    if(this.dialog){
        var lead=this.dialog.lines[this.dialog.index];
        V.drawSpeech(this._layer,this.paper,lead[0],lead[1]);
    }
    if(this.pending&&this.pending.caption){
        var cw=Math.max(260,Math.min(460,64+28*this.pending.caption.length));
        V.drawTag(this._layer,this.paper,this.pending.caption,Math.round((W-cw)/2),56,cw,54,28);
    }
    if(this.focus>=0&&this.targets.length&&!this.dialog&&!this.pending){
        var g=this.targets[this.focus%this.targets.length].r;
        var p=this.paper.next;
        this._layer.blt(p,0,0,p.width,p.height,g[0]+g[2]/2-8,Math.max(3,g[1]-11),16,8);
    }
    if(this.guide&&!this.dialog&&!this.pending){
        var gDur=this._phase==='trail'&&!this.data.met?4500:3400;
        if(this.time-this.guide.at<gDur)this.drawGuide();
        else this.guide=null;
    }
    this._paint._setDirty();
};
Scene_HeshengYear.prototype.drawGuide=function(){
    if(!this.guide)return;
    var age=Math.max(0,this.time-this.guide.at);
    var gDur=this._phase==='trail'&&!this.data.met?4500:3400;
    if(V&&V.drawCloudGuide){
        V.drawCloudGuide(this._layer,this.guide.text,age,gDur);
        return;
    }
    var p=Math.max(0,Math.min(1,age/2600));
    var b=this._layer,c=b._context;
    var fade=p<0.15?p/0.15:(p>0.78?(1-p)/0.22:1);
    var alpha=Math.max(0,Math.min(1,fade));
    var y=18+Math.round((1-Math.min(1,p/0.22))*-10);
    b.fontFace=V.font.display;b.fontSize=24;
    var tw=Math.ceil(b.measureTextWidth(this.guide.text));
    var bw=Math.max(220,tw+64),bh=44,bx=Math.round((W-bw)/2);
    c.save();
    c.globalAlpha=alpha*0.92;
    c.fillStyle='rgba(250,242,224,0.95)';
    c.strokeStyle='rgba(122,87,59,0.55)';
    c.lineWidth=1.5;
    c.beginPath();
    if(c.roundRect)c.roundRect(bx,y,bw,bh,22);
    else c.rect(bx,y,bw,bh);
    c.fill();c.stroke();
    b.outlineWidth=0;b.textColor='#4b3624';
    b.drawText(this.guide.text,bx,y+4,bw,bh-8,'center');
    c.restore();
    b._setDirty();
};
Scene_HeshengYear.prototype.dialogue=function(lines,then){
    this.clearMsg();this.dialog={lines:lines,index:0,then:then};this.armed=false;this.draw();
};
Scene_HeshengYear.prototype.advance=function(){
    var d=this.dialog;
    d.index++;this.armed=false;
    if(d.index>=d.lines.length){
        this.dialog=null;
        if(d.then)d.then.call(this);
    }
    this.draw();
};
Scene_HeshengYear.prototype.wait=function(ms,caption,done){
    this.clearMsg();this.pending={due:this.time+ms,caption:caption,done:done};this.armed=false;this.draw();
};
Scene_HeshengYear.prototype.animate=function(name,x,y,w,ms,rotation){
    var b=this.art[name];
    if(!b||!b.isReady()||b.width<=0||b.height<=0)return;
    var item=this._effect;
    item.bitmap=b;item.visible=true;item.alpha=1;
    item.position.set(x,y);item.rotation=rotation||0;
    var scale=w/b.width;item.scale.set(scale);
    this.effect={start:this.time,end:this.time+ms,y:y,r:rotation||0};
};
Scene_HeshengYear.prototype.select=function(id,art){
    this.holding={id:id,art:art};
    this.clearMsg();
    this.draw();
};
Scene_HeshengYear.prototype.activate=function(x,y,physical){
    for(var i=this.targets.length-1;i>=0;i--){
        var item=this.targets[i];
        if(hit(x,y,item.r)&&(!item.opts.poly||poly(x,y,item.opts.poly))){
            item.run.call(this,x,y);
            if(physical&&item.opts.drag&&this.holding)this.gesture={x:x,y:y,moved:false,click:item.opts.tap};
            return true;
        }
    }
    return false;
};
Scene_HeshengYear.prototype.hideDemo=function(){
    if(this._demoSprite)this._demoSprite.visible=false;
    if(this._demoBitmap&&this._demoPaintDirty){
        this._demoBitmap.clear();
        this._demoPaintDirty=false;
    }
};
Scene_HeshengYear.prototype.demoInput=function(){
    if(TouchInput.isTriggered()||TouchInput.isPressed()||TouchInput.isMoved()||TouchInput.isReleased()||TouchInput.isCancelled())return true;
    var state=Input._currentState;
    if(state){
        for(var k in state){
            if(state[k])return true;
        }
    }
    return false;
};
Scene_HeshengYear.prototype.demoReady=function(){
    if(!this._demo)return false;
    if(this._phase==='trail'||this._phase==='settled'||this._phase==='comic'||this._phase==='inherit'||this._phase==='winter')return false;
    if(!this.stage||typeof this.stage.demo!=='function')return false;
    if(this.dialog||this.pending||this._turn||this._stageFadeAt!==null)return false;
    if(this._cameraLock||this.leaving)return false;
    if(this._autoWalk)return false;
    return true;
};
Scene_HeshengYear.prototype.updateDemo=function(){
    var demo=this._demo;
    if(!demo||!this.demoReady()){
        if(demo){demo.shown=false;demo.animStart=null;}
        this.hideDemo();
        return;
    }
    if(this.demoInput()){
        demo.acted=true;
        demo.lastInputAt=this.time;
    }
    var show=!demo.acted||this.time-demo.lastInputAt>=5500;
    if(!show){
        demo.shown=false;
        demo.animStart=null;
        this.hideDemo();
        return;
    }
    var period=this.stage.demoPeriod||DEMO_PERIOD;
    if(period<1400)period=1400;
    if(period>1600)period=1600;
    if(demo.animStart===null){
        demo.animStart=this.time;
        demo.shown=true;
    }
    var elapsed=Math.max(0,this.time-demo.animStart);
    var u=(elapsed%period)/period;
    var cycle=Math.floor(elapsed/period);
    var b=this._demoBitmap,c=b._context;
    b.clear();
    var drawn=false;
    if(c){
        c.save();
        drawn=this.stage.demo.call(this,c,u,this.time,cycle)!==false;
        c.restore();
    }
    if(drawn){
        b._setDirty();
        this._demoSprite.visible=true;
        this._demoPaintDirty=true;
    }else{
        this._demoSprite.visible=false;
        this._demoPaintDirty=false;
    }
};
Scene_HeshengYear.prototype.update=function(){
    Scene_Base.prototype.update.call(this);
    if(this.leaving)return;
    if(this._cameraLock)return;
    var now=performance.now(),dt=Math.min(60,Math.max(0,now-this.last));this.last=now;this.time+=dt;
    if(this._sundial){
        this.drawSundial();
        if(this.time-this._sundial.start>=this._sundial.dur){
            var sd=this._sundial;
            this._sundial=null;
            this._layer.clear();
            if(sd.done)sd.done.call(this);
            this.draw();
        }
        return;
    }
    if(this.msg&&this._msgUntil&&this.time>=this._msgUntil){
        this.msg='';this._msgUntil=0;
        if(!this.pending&&!this.dialog&&!this._turn)this.draw();
    }
    if(this.effect){
        var u=Math.min(1,(this.time-this.effect.start)/(this.effect.end-this.effect.start));
        this._effect.y=this.effect.y-Math.sin(u*Math.PI)*18;
        this._effect.rotation=this.effect.r+Math.sin(u*Math.PI)*.23;
        this._effect.alpha=1-u*.45;
        if(u>=1){this._effect.visible=false;this.effect=null;}
    }
    if(this._stageFadeAt!==null&&this._stageFadeSprite){
        var fp=Math.min(1,(this.time-this._stageFadeAt)/510);
        var ease=fp*fp*(3-2*fp);
        this._stageFadeSprite.opacity=Math.round((1-ease)*255);
        this._stageFadeSprite.scale.set(1+.12*ease,1+.12*ease);
        this._stageFadeSprite.position.set(-W*.06*ease,-H*.06*ease);
        if(fp<1){this.hideDemo();return;}
        if(fp>=1){this._stageFadeAt=null;this._stageFadeSprite.visible=false;}
    }
    if(this._phase==='trail'&&(this._turn||this.pending||this.dialog||this.isBusy()))this.positionActors(false);
    if(this._turn){
        var tp=Math.min(1,(this.time-this._turn.start)/420);
        this._layer.clear();
        V.drawCloudWipe(this._layer,tp);
        if(tp>=1){var fn=this._turn.fn;this._turn=null;if(fn)fn.call(this);}
        this.hideDemo();
        return;
    }
    if(this.pending){
        if(this.time>=this.pending.due){
            var end=this.pending.done;this.pending=null;this.armed=false;
            if(end)end.call(this);
            this.draw();
        }
        this.hideDemo();
        return;
    }
    if(this.stage&&this.stage.tick)this.stage.tick.call(this,dt);
    if(this.guide){
        var gLimit=this._phase==='trail'&&!this.data.met?4500:3400;
        if(this.time-this.guide.at>=gLimit){
            this.guide=null;
            if(!this.dialog&&!this.pending&&!this._turn)this.draw();
        }else if(!this.dialog&&!this.pending&&!this._turn){
            this._layer.clear();
            if(this.focus>=0&&this.targets.length){
                var fg=this.targets[this.focus%this.targets.length].r;
                var fp=this.paper.next;
                this._layer.blt(fp,0,0,fp.width,fp.height,fg[0]+fg[2]/2-8,Math.max(3,fg[1]-11),16,8);
            }
            this.drawGuide();
        }
    }
    this.updateDemo();
    if(this._autoWalk){this.walk(dt/1000);return;}
    if(this.isBusy())return;
    if(!this.armed){this.armed=!TouchInput.isPressed()&&!Input.isPressed('ok');return;}
    if(this.dialog){if(Input.isTriggered('ok')||TouchInput.isTriggered())this.advance();return;}
    if(Input.isTriggered('cancel')||TouchInput.isCancelled()){this.back();return;}
    if(TouchInput.isTriggered()){
        this.focus=-1;
        if(!this.activate(TouchInput.x,TouchInput.y,true)){
            if(this._phase==='trail'&&!this._autoWalk)this.moveTo(TouchInput.x,TouchInput.y);
            else if(this.stage&&this.stage.ground)this.stage.ground.call(this,TouchInput.x,TouchInput.y);
        }
        return;
    }
    if(this.gesture){
        var gesture=this.gesture,x=TouchInput.x,y=TouchInput.y;
        var dragged=gesture.moved||near(x,y,gesture.x,gesture.y)>12;
        if(TouchInput.isReleased()){
            this.gesture=null;this._ghost.visible=false;
            if(dragged){
                if(this.stage&&this.stage.drop)this.stage.drop.call(this,x,y);
                else this.activate(x,y,false);
            }else if(gesture.click)gesture.click.call(this);
        }else if(!TouchInput.isPressed()||!this.holding){
            this.gesture=null;this._ghost.visible=false;
        }else if(dragged){
            gesture.moved=true;
            var gb=this.art[this.holding.art];
            if(gb&&gb.isReady()&&gb.width>0&&gb.height>0){
                this._ghost.bitmap=gb;
                this._ghost.scale.set(78/gb.width);
                this._ghost.position.set(x,y);
                this._ghost.visible=true;
            }else{
                this._ghost.visible=false;
            }
        }
        return;
    }
    if(TouchInput.isPressed()&&TouchInput.isMoved()&&this.stage&&this.stage.stroke){
        this.stage.stroke.call(this,TouchInput.x,TouchInput.y);
    }
    if(TouchInput.isReleased()&&this.stage&&this.stage.strokeEnd){
        this.stage.strokeEnd.call(this,TouchInput.x,TouchInput.y);
    }
    if(this._phase==='trail'){this.walk(dt/1000);return;}
    if(this.stage&&this.stage.key&&this.stage.key.call(this))return;
    var d=Input.isTriggered('right')||Input.isTriggered('down')?1:
          Input.isTriggered('left')||Input.isTriggered('up')?-1:0;
    if(d&&this.targets.length){
        var count=this.targets.length;
        this.focus=this.focus<0?(d>0?0:count-1):(this.focus+d+count)%count;
        this.draw();
    }
    if(Input.isTriggered('ok')&&this.targets.length){
        var item=this.targets[(this.focus<0?0:this.focus)%this.targets.length];
        item.run.call(this,item.r[0]+item.r[2]/2,item.r[1]+item.r[3]/2);
        if(item.opts.tap)item.opts.tap.call(this);
    }
};
Scene_HeshengYear.prototype.help=function(){
    if(this._phase==='trail'){this.setMsg(this.def.hintTrail||'和田边的人说说话。');return;}
    if(this.stage&&this.stage.help)this.stage.help.call(this);
    else this.setMsg(this.stage&&this.stage.hint||'看看画面里的农具和田面，点物件就能操作。');
};
Scene_HeshengYear.prototype.back=function(force){
    if(this._phase==='inherit'&&this.data&&this.data.leafZoom){this.data.leafZoom=false;this.draw();return;}
    if(this.holding&&!force){this.holding=null;this.gesture=null;this._ghost.visible=false;this.draw();return;}
    if(this.def.onReturn&&this.def.onReturn.call(this))return;
    if(this._phase==='trail'||this._phase==='settled'||this._opts.review){this.panorama(this._id>=7?1:this._id);return;}
    this.returnPhase=this._phase;
    this.show('trail');
};
Scene_HeshengYear.prototype.panorama=function(id,note){
    this.leaving=true;this.startFadeOut(15,false);
    SceneManager.clearStack();
    SceneManager.goto(window.Scene_HeshengPanorama);
    SceneManager.prepareNextScene({chapter:id,note:!!note});
};
Scene_HeshengYear.prototype.positionActors=function(moved){
    var h=this._hero,n=this._npc;
    h.height=V.characterHeight(this.def.indoor?'room':'village',h.y);
    n.height=V.characterHeight(this.def.indoor?'room':'village',n.y,this._id===7?.77:1.12);
    if(!moved)V.gait(h,0);
    V.applyActorPose(h);V.applyActorPose(n);
    this._actorLayer.setChildIndex(h.sprite,h.y>n.y?1:0);
};
Scene_HeshengYear.prototype.canWalk=function(x,y){
    var n=this._npc;
    if(this.def.walkPoly){
        if(!poly(x,y,this.def.walkPoly))return false;
    }else{
        var dir=this.def.walkRect||(this.def.indoor?[108,432,788,197]:[89,450,824,171]);
        if(!hit(x,y,dir))return false;
    }
    if(near(x,y,n.x,n.y)<=20)return false;
    var obs=this.def.obstacles;
    if(obs){
        for(var i=0;i<obs.length;i++){
            var o=obs[i];
            if(o.length>=4){if(hit(x,y,o))return false;}
            else if(o.length===3){if(near(x,y,o[0],o[1])<=o[2])return false;}
        }
    }
    return true;
};
Scene_HeshengYear.prototype.clearLine=function(x,y,nx,ny){
    var n=Math.max(1,Math.ceil(near(x,y,nx,ny)/6));
    for(var i=1;i<=n;i++){
        if(!this.canWalk(x+(nx-x)*i/n,y+(ny-y)*i/n))return false;
    }
    return true;
};
Scene_HeshengYear.prototype.moveTo=function(x,y,fn){
    var r=this.def.walkRect;
    if(!r&&this.def.walkPoly&&this.def.walkPoly.length){
        var wp=this.def.walkPoly,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
        for(var wi=0;wi<wp.length;wi++){
            if(wp[wi][0]<minX)minX=wp[wi][0];
            if(wp[wi][1]<minY)minY=wp[wi][1];
            if(wp[wi][0]>maxX)maxX=wp[wi][0];
            if(wp[wi][1]>maxY)maxY=wp[wi][1];
        }
        r=[minX,minY,maxX-minX,maxY-minY];
    }
    if(!r)r=this.def.indoor?[108,432,788,197]:[89,450,824,171];
    var tx=Math.max(r[0],Math.min(r[0]+r[2],x)),ty=Math.max(r[1],Math.min(r[1]+r[3],y));
    var h=this._hero;
    if(!this.canWalk(tx,ty)){this._move=null;this._route=[];return false;}
    if(this.clearLine(h.x,h.y,tx,ty)){
        this._route=[{x:tx,y:ty,after:fn}];
    }else{
        var turns=this.def.indoor?[[524,506],[645,487],[748,471]]:
            [[289,492],[490,502],[662,503],[698,536],[813,518]];
        var best=null,bestCost=Infinity;
        for(var i=0;i<turns.length;i++){
            var p=turns[i];
            if(this.clearLine(h.x,h.y,p[0],p[1])&&this.clearLine(p[0],p[1],tx,ty)){
                var cost=near(h.x,h.y,p[0],p[1])+near(p[0],p[1],tx,ty);
                if(cost<bestCost){bestCost=cost;best=p;}
            }
        }
        if(!best){this._move=null;this._route=[];return false;}
        this._route=[{x:best[0],y:best[1]},{x:tx,y:ty,after:fn}];
    }
    this._move=this._route.shift();
    return true;
};
Scene_HeshengYear.prototype.autoWalk=function(points,done){
    this._move=null;this._route=[];this._walkSpeed=0;
    this._autoWalk={points:points||[],i:0,done:done||null};
    this._autoWalkAt=Date.now();
    this.hideDemo();
};
Scene_HeshengYear.prototype.isBusy=function(){return !!this._autoWalk||Scene_Base.prototype.isBusy.call(this);};
Scene_HeshengYear.prototype.walk=function(dt){
    var h=this._hero,n=this._npc;
    var aw=this._autoWalk;
    if(aw){
        var skip=Date.now()-(this._autoWalkAt||0)>4500;
        if(!skip&&(TouchInput.isTriggered()||Input.isTriggered('ok')))skip=true;
        if(skip){
            aw.i=aw.points.length;
            this._move=null;this._route=[];this._walkSpeed=0;
        }
    }
    if(aw&&!this._move){
        if(aw.i>=aw.points.length){
            this._autoWalk=null;this._walkSpeed=0;
            if(aw.done)aw.done.call(this);
            return;
        }
        var pt=aw.points[aw.i++];
        if(!this.moveTo(pt[0],pt[1]))return;
    }
    var dx=(Input.isPressed('right')?1:0)-(Input.isPressed('left')?1:0),
        dy=(Input.isPressed('down')?1:0)-(Input.isPressed('up')?1:0);
    var move=this._move;
    if(!aw&&(dx||dy)){
        this._move=null;this._route=[];move=null;
    }else if(move){
        dx=move.x-h.x;dy=move.y-h.y;
    }
    var vec=Math.sqrt(dx*dx+dy*dy),moved=0,blocked=false;
    if(vec>.001&&dt>0){
        var goal=V.walkSpeed(this.def.indoor?'room':'village',h.height);
        if(move&&!(this._route&&this._route.length))goal*=Math.min(1,.30+vec/72);
        this._walkSpeed+=(goal-this._walkSpeed)*(1-Math.exp(-dt*13));
        var step=this._walkSpeed*dt;
        if(move)step=Math.min(step,vec);
        var ux=dx/vec,uy=dy/vec,oldX=h.x,oldY=h.y;
        var samples=Math.max(1,Math.ceil(step/6)),sub=step/samples;
        for(var i=0;i<samples;i++){
            var sx=h.x+ux*sub,sy=h.y+uy*sub;
            if(this.canWalk(sx,sy)){
                h.x=sx;h.y=sy;
            }else{
                var slid=false;
                if(Math.abs(ux)>1e-6&&this.canWalk(sx,h.y)){h.x=sx;slid=true;}
                if(Math.abs(uy)>1e-6&&this.canWalk(h.x,sy)){h.y=sy;slid=true;}
                if(!slid){blocked=true;break;}
            }
        }
        moved=near(oldX,oldY,h.x,h.y);
        if(moved>.015){
            if(Math.abs(dx)>Math.max(.25,Math.abs(dy)*.34))h.facing=dx<0?-1:1;
            var self=this;
            V.gait(h,moved,function(){
                if(self.time-self._lastStepAt>=320){
                    self._lastStepAt=self.time;
                    tap('Hesheng_MudStep',21,95+Math.floor(Math.random()*10));
                }
            });
        }else if(move&&blocked){
            this._move=null;this._route=[];
        }
    }
    if(vec<=.001||(blocked&&moved<=.015)||(!move&&moved<=.015))this._walkSpeed=0;
    this.positionActors(moved>.015);
    if(move&&this._move&&near(h.x,h.y,move.x,move.y)<2){
        this._move=this._route.shift()||null;
        if(!this._move&&move.after){move.after.call(this);return;}
    }
    if(!aw&&Input.isTriggered('ok')){
        if(this.def.trailOk&&this.def.trailOk.call(this))return;
        var pw=this.def.propWalk;
        if(near(h.x,h.y,n.x,n.y)<120||(pw&&near(h.x,h.y,pw[0],pw[1])<135))this.meet();
    }
};
Scene_HeshengYear.prototype.drawTrail=function(){
    var n=this._npc;
    if(!this.def.indoor){
        if(this.def.walkArt)this.img(this.def.walkArt,480,360,960,720);
        else {this.img('Mended',480,360,960,720);this.img('Leaves',480,360,960,720,{alpha:.66});
            if(this.def.trailTone)this.wash(this.def.trailTone);}
    }
    if(this.def.trailDraw)this.def.trailDraw.call(this);
    this.addHit([n.x-55,n.y-n.height,110,n.height+20],function(){
        if(near(this._hero.x,this._hero.y,n.x,n.y)<120)this.meet();
        else this.moveTo(n.x>520?n.x-91:n.x+83,n.y+38,this.meet);
    });
};
Scene_HeshengYear.prototype.meet=function(){
    if(this.def.meet){this.def.meet.call(this);return;}
    if(this.data.met){this.show(this.returnPhase||this.def.first);return;}
    this.dialogue(this.def.intro,function(){
        this.data.met=true;
        this.clearMsg();
        var next=this.returnPhase||this.def.first;
        if(next==='land'&&this._id===2&&!this._practiceStage&&!this._opts.replay&&!this._opts.review&&!$gameSystem._heshengCamLand&&this.startLanding())return;
        this.show(next);
    });
};
Scene_HeshengYear.prototype.startLanding=function(){
    if(!window.HeshengSpringCam)return false;
    var self=this,go=function(){
        self._cameraLanding=true;
        self.show('land');
        self._cameraLanding=false;
    };
    if(!HeshengSpringCam.land(this,go))return false;
    $gameSystem._heshengCamLand=true;
    this._cameraLock=true;
    return true;
};
Scene_HeshengYear.prototype.complete=function(){
    if(this.finished)return;
    if(!this._practiceStage&&!this._knowledgeShown&&window.HeshengKnowledge&&this._id>=2&&this._id<=6){
        this._knowledgeShown=true;
        var self=this;
        window.HeshengKnowledge.open(this._id,function(){self.complete();},this);
        return;
    }
    this.finished=true;
    var id=this._id, done=$gameSystem._heshengCompleted||[];
    this.newAward=!done[id];
    if(this.newAward){
        done[id]=true;$gameSystem._heshengCompleted=done;
        $gameSystem._heshengLastChapter=id;
        $gameSystem._heshengSelectedChapter=id;
        if(id===6)$gameSystem._heshengSeedReserved=true;
        this.saveFailed=!save();
        tap('Hesheng_SealStamp',26);   // 章末落印，与长卷/手札同步
    }
    this.show('settled');
};
Scene_HeshengYear.prototype.turnTo=function(fn){
    if(this._turn||this.leaving)return;
    this._turn={start:this.time,fn:fn};
    tap('Hesheng_WoodMallet',9,126);
};
Scene_HeshengYear.prototype.next=function(){
    var id=this._id;
    if(id<6)this.panorama(id+1);
    else this.panorama(all()?6:nextMissing());
};
Scene_HeshengYear.prototype.leaveTo=function(id){
    this.leaving=true;this.startFadeOut(16,false);
    SceneManager.clearStack();
    SceneManager.goto(Scene_HeshengYear);
    SceneManager.prepareNextScene(id,{story:true});
};
Scene_HeshengYear.prototype.terminate=function(){
    if(window.HeshengSpringCam)HeshengSpringCam.abort(this);
    AudioManager.stopBgs();
    Scene_Base.prototype.terminate.call(this);
};
function settlement(bg,finish,draw){
    return {
        bg:bg,title:finish,clean:true,
        enter:function(){
            this.settledAt=this.time;
            this.clearMsg();
            tap('Hesheng_SealStamp',24);
        },
        draw:function(){
            if(draw)draw.call(this);
            this.wash('rgba(244,232,206,.22)');
            var b=this._hud;
            var sealAge=Math.min(1,Math.max(0,(this.time-(this.settledAt||0))/420));
            V.drawAchievementBanner(b,this._id,null,sealAge,this.paper.next);
            if(this.saveFailed)this.word('本次进度未能写入存档。',300,326,360,34,22,{color:'#8d3829',align:'center',outline:true});
            this.addHit([0,0,W,H],function(){this.turnTo(this.next);});
            this.circleIcon('journal',910,42,20,function(){if(window.HeshengJournal)window.HeshengJournal.open(this._id-1,this);else this.panorama(this._id,true);});
        },
        tick:function(){
            if(this.time-(this.lastSettlePaint||0)>55){
                this.lastSettlePaint=this.time;
                this.draw();
            }
        },
        key:function(){if(Input.isTriggered('ok')){this.turnTo(this.next);return true;}return false;}
    };
}
window.HeshengYear={register:function(id,data){registry[id]=data;},scene:Scene_HeshengYear,
    tap:tap,has:has,all:all,save:save,settlement:settlement,hit:hit,near:near,poly:poly,wrapLines:wrapLines,demo:demoDraw};
window.Scene_HeshengYear=Scene_HeshengYear;
}());
