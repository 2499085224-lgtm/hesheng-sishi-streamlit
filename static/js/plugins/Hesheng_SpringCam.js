/*:
 * @plugindesc 禾生四时：春季两段连续运镜（第一章田边→修埂、第二章村口→选田）。
 * @requiredAssets img/pictures/HeshengY_SpringRoute
 */
(function(){
'use strict';
var W=960,H=720,IMG_W=1672,IMG_H=941;
var PICTURE='HeshengY_SpringRoute';
var cover=null,active=null;
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function bitmap(){return ImageManager.loadPicture(PICTURE);}
function ready(){var b=bitmap();return !!(b&&b.isReady()&&b.width);}
function preload(){bitmap();}
function smooth(t){return t*t*(3-2*t);}
function catmull(p0,p1,p2,p3,t){
    var t2=t*t,t3=t2*t;
    return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);
}
function rectFor(k){
    var s=Math.max(W/IMG_W,H/IMG_H)*k.z,w=W/s,h=H/s;
    w=Math.min(w,IMG_W);h=Math.min(h,IMG_H);
    var x=clamp(k.fx*IMG_W-w/2,0,IMG_W-w);
    var y=clamp(k.fy*IMG_H-h/2,0,IMG_H-h);
    return [x,y,w,h];
}
function keyAt(keys,t){
    if(keys.length<2)return keys[0];
    var span=1/(keys.length-1),i=Math.min(keys.length-2,Math.floor(t/span)),u=(t-i*span)/span;
    var p0=keys[Math.max(0,i-1)],p1=keys[i],p2=keys[i+1],p3=keys[Math.min(keys.length-1,i+2)];
    return {
        fx:catmull(p0.fx,p1.fx,p2.fx,p3.fx,u),
        fy:catmull(p0.fy,p1.fy,p2.fy,p3.fy,u),
        z:catmull(p0.z,p1.z,p2.z,p3.z,u)
    };
}
function Camera(scene,opts){
    this.scene=scene;this.opts=opts;this.keys=opts.keys;this.duration=opts.duration||1000;
    this.started=performance.now();this.elapsed=0;this.finished=false;this.landing=false;this.landAt=0;
    this.committed=false;this.disposed=false;this.skipArmed=false;
    this.bitmap=new Bitmap(W,H);
    this.sprite=new Sprite(this.bitmap);this.sprite.opacity=0;scene.addChild(this.sprite);
    var self=this;
    this.sprite.update=function(){self.update();};
    this.draw(0);
}
Camera.prototype.draw=function(t){
    if(this.disposed||!this.bitmap)return;
    var b=bitmap();
    if(!b||!b.isReady()||!b.width)return;
    var k=keyAt(this.keys,smooth(clamp(t,0,1)));
    var r=rectFor(k),ctx=this.bitmap._context;
    this.bitmap.clear();
    ctx.drawImage(b._canvas,Math.round(r[0]),Math.round(r[1]),Math.round(r[2]),Math.round(r[3]),0,0,W,H);
    this.bitmap._setDirty();
};
Camera.prototype.update=function(){
    if(this.disposed)return;
    if(this.scene!==SceneManager._scene){this.dispose();return;}
    var now=performance.now();
    if(!this.skipArmed){
        if(!Input.isPressed('ok')&&!Input.isPressed('cancel')&&!TouchInput.isPressed())this.skipArmed=true;
    }
    if(this.finished){
        if(this.landing)this.fadeToScene(now);
        return;
    }
    if(this.skipArmed&&(Input.isTriggered('ok')||Input.isTriggered('cancel')||TouchInput.isTriggered())){
        Input.clear();TouchInput.clear();
        this.elapsed=this.duration;
        this.finished=true;
        this.draw(1);
        this.complete();
        return;
    }
    this.elapsed=now-this.started;
    var t=clamp(this.elapsed/this.duration,0,1);
    if(this.sprite)this.sprite.opacity=Math.min(255,Math.round(this.elapsed/210*255));
    this.draw(t);
    if(t>=1){
        this.finished=true;
        this.complete();
    }
};
Camera.prototype.complete=function(){
    if(this.committed||this.disposed)return;
    this.committed=true;
    try{
        if(this.opts.landing){
            this.landing=true;this.landAt=performance.now();
            if(this.sprite)this.sprite.opacity=255;
            this.invokeCommit();
            return;
        }
        var snap=new Bitmap(W,H);
        snap.blt(this.bitmap,0,0,W,H,0,0);
        cover={bitmap:snap,at:performance.now()};
        this.invokeCommit();
        this.dispose();
    }catch(e){
        this.dispose();
        if(this.scene)this.scene._cameraLock=false;
        throw e;
    }
};
Camera.prototype.invokeCommit=function(){
    if(this.opts.commit)this.opts.commit.call(this.scene,this);
};
Camera.prototype.fadeToScene=function(now){
    if(this.disposed)return;
    var scene=this.scene;
    var art=scene&&scene.art&&(scene.art.Land||scene.art.Plate);
    var ok=!(art&&art.isReady&&!art.isReady());
    if(!this.sprite)return;
    if(now-this.landAt<90||!ok){this.sprite.opacity=255;return;}
    var p=clamp((now-this.landAt-90)/240,0,1);
    this.sprite.opacity=Math.round(255*(1-p));
    if(p>=1){
        this.dispose();
        if(scene)scene._cameraLock=false;
    }
};
Camera.prototype.dispose=function(){
    if(this.disposed)return;
    this.disposed=true;
    if(this.sprite&&this.sprite.parent)this.sprite.parent.removeChild(this.sprite);
    this.sprite=null;this.bitmap=null;
    if(active===this)active=null;
};
function start(scene,opts){
    if(active&&(!active.sprite||!active.sprite.parent)){var dead=active;active=null;dead.disposed=true;if(dead.scene)dead.scene._cameraLock=false;}
    if(active)return false;
    if(!ready()){preload();return false;}
    active=new Camera(scene,opts);
    return true;
}
function abort(scene){
    if(active&&(!scene||active.scene===scene)){
        var s=active.scene;
        active.dispose();
        if(s)s._cameraLock=false;
    }
}
function hasCover(){return !!cover;}
function attachCover(scene){
    if(!cover)return null;
    var sprite=new Sprite(cover.bitmap);
    sprite.opacity=255;
    scene.addChild(sprite);
    var at=cover.at,obj={sprite:sprite,at:at};
    cover=null;
    scene._hsCamCover=obj;
    return obj;
}
function updateCover(scene){
    var obj=scene._hsCamCover;
    if(!obj)return;
    var art=scene._art&&scene._art.Plate;
    var readyArt=art?art.isReady():true;
    if(!readyArt)return;
    var p=clamp((performance.now()-obj.at-110)/240,0,1);
    obj.sprite.opacity=Math.round(255*(1-p));
    if(p>=1){
        if(obj.sprite.parent)obj.sprite.parent.removeChild(obj.sprite);
        scene._hsCamCover=null;
    }
}
window.HeshengSpringCam={
    preload:preload,
    ready:ready,
    start:function(scene,opts){return start(scene,opts);},
    abort:abort,
    hasCover:hasCover,
    attachCover:attachCover,
    updateCover:updateCover,
    // 第一章：田边拉高看清田埂与水口，再推近缺口。约 0.9 秒。
    bund:function(scene,commit,fallback){
        return start(scene,{
            duration:900,commit:commit,fallback:fallback,
            keys:[{fx:0.5,fy:0.5,z:1.0},{fx:0.60,fy:0.53,z:1.02},{fx:0.66,fy:0.63,z:2.15}]
        });
    },
    // 第二章：村口屋檐拉远，过石桥，落到三块秧田。约 1.6 秒。
    land:function(scene,commit,fallback){
        return start(scene,{
            duration:1600,landing:true,commit:commit,fallback:fallback,
            keys:[{fx:0.23,fy:0.33,z:2.0},{fx:0.50,fy:0.47,z:1.18},{fx:0.83,fy:0.37,z:1.5}]
        });
    }
};
}());
