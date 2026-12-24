/*:
 * @requiredAssets img/pictures/HeshengY_FlailStrike
 * @requiredAssets img/pictures/HeshengY_HarvestFine
 * @requiredAssets img/pictures/HeshengY_PrimeSeedSheaf
 * @requiredAssets img/pictures/HeshengY_RipeClumpFine
 * @requiredAssets img/pictures/HeshengY_GreenClumpFine
 * @requiredAssets img/pictures/HeshengY_StubbleFine
 * @requiredAssets img/pictures/HeshengY_NormalFoodSheaf
 * @plugindesc 禾生四时 第五章「候熟·收秋」和第六章「藏谷·留春」。
 * @requiredAssets audio/bgs/Hesheng_FieldWind
 * @requiredAssets audio/se/Hesheng_RiceCut
 * @requiredAssets audio/se/Hesheng_GrainPour
 * @requiredAssets audio/se/Hesheng_GrainPourAlt
 * @requiredAssets audio/se/Hesheng_FlailHit
 * @requiredAssets audio/se/Hesheng_FlailHitAlt
 * @requiredAssets audio/se/Hesheng_WoodScrape
 * @requiredAssets audio/se/Hesheng_GentleRain
 * @requiredAssets audio/se/Hesheng_GrainPick
 */
(function(){
'use strict';
var Y=window.HeshengYear,V=window.HeshengVisual;
function box(x,y,w,h){return [x-w/2,y-h/2,w,h];}
function fill(n,value){var a=[];while(a.length<n)a.push(value);return a;}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function lerp(a,b,u){return a+(b-a)*u;}
function easeOut(u){u=clamp(u,0,1);return 1-Math.pow(1-u,3);}
function easeIn(u){u=clamp(u,0,1);return u*u*u;}
function easeIO(u){u=clamp(u,0,1);return u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;}
function contactShadow(s,x,y,rx,ry,alpha){
    var c=s._paint._context;
    c.save();
    var a=alpha===undefined?.42:alpha;
    var g=c.createRadialGradient(x,y,rx*.1,x,y,rx);
    g.addColorStop(0,'rgba(32,19,9,'+a+')');
    g.addColorStop(.55,'rgba(32,19,9,'+(a*.6)+')');
    g.addColorStop(1,'rgba(32,19,9,0)');
    c.translate(x,y);c.scale(1,ry/rx);c.translate(-x,-y);
    c.fillStyle=g;c.beginPath();c.arc(x,y,rx,0,Math.PI*2);c.fill();
    c.restore();
    c.save();
    c.fillStyle='rgba(28,16,8,'+(a*.55)+')';
    c.beginPath();c.ellipse(x,y+ry*.08,rx*.56,ry*.48,0,0,Math.PI*2);c.fill();
    c.restore();
    s._paint._setDirty();
}
function drawGrainDot(c,x,y,r,rot,alpha){
    c.save();
    c.globalAlpha=alpha===undefined?1:alpha;
    c.translate(x,y);c.rotate(rot||0);c.scale(1,.6);
    var g=c.createLinearGradient(-r,-r,r,r);
    g.addColorStop(0,'#fbe08c');g.addColorStop(.55,'#e6b44c');g.addColorStop(1,'#b97f2c');
    c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
    c.strokeStyle='rgba(116,74,26,0.82)';c.lineWidth=Math.max(.8,r*.18);c.stroke();
    c.strokeStyle='rgba(126,82,30,0.5)';c.lineWidth=Math.max(.6,r*.12);
    c.beginPath();c.moveTo(-r*.55,-r*.1);c.lineTo(r*.55,-r*.1);c.stroke();
    c.restore();
}

/* ================= 第五章 · 候熟收秋 ================= */
var plots=[
 {x:42,y:196,w:260,h:82,ripe:true},
 {x:320,y:196,w:206,h:82,ripe:true},
 {x:534,y:196,w:248,h:82,ripe:false},
 {x:24,y:304,w:248,h:216,ripe:true},
 {x:294,y:304,w:302,h:208,ripe:true},
 {x:586,y:304,w:344,h:182,ripe:false}
];
var ch5Summary='看准熟穗再下镰，饱满好穗留作种；连枷一扬一落，谷粒铺满晒席。这一年收了稻，也留下了明年的种。';
var ch6Summary='晴晒雨收，翻晒散湿；食谷入陶仓，一斗新种倾进布袋系紧绳。留好这一斗，春天便能把希望再种下去。';

function drawPlotClumps(s,p,name,alpha){
    var cw=p.w/3.2,ch=cw*1.125,base=p.y+p.h*.86;
    for(var i=0;i<3;i++){
        var x=p.x+p.w*(i+.5)/3;
        s.img(name,x,base-ch/2,cw,ch,{alpha:alpha||1,rotate:i===1?.012:i===0?-.016:.008});
    }
}
function drawPlotStubble(s,p){
    var cw=p.w/3.2,ch=cw*180/320,base=p.y+p.h*.86;
    for(var i=0;i<3;i++)s.img("StubbleFine",p.x+p.w*(i+.5)/3,base-ch/2,cw,ch,{alpha:.96});
}

function fieldTap(s,i){
    var d=s.data,p=plots[i];
    if(s.pending||d.cutStage)return;
    if(!p.ripe){
        d.wiggle[i]=s.time;
        Y.tap('Hesheng_GrassRustle',13,112);
        s.clearMsg();
        s.setMsg('这丛穗梢还青，谷粒没结实，没熟透不必割，再候几日。');
        return;
    }
    openCut(s);
}
function openCut(s){
    var d=s.data;
    if(!d.cutStage){
        d.cutStage={clumps:[{cutAt:0,dir:1,via:''},{cutAt:0,dir:1,via:''},{cutAt:0,dir:1,via:''}],done:0,spans:[null,null,null],auto:null,greenWigAt:0,lastPaint:0};
    }
    s.clearMsg();
    s.holding=null;s.gesture=null;
    Y.tap('Hesheng_GrassRustle',14,104);
    s.draw();
}

function drawField(s,settled){
    var d=s.data,now=s.time;
    plots.forEach(function(p,i){
        var cut=settled||d.fieldCut;
        if(p.ripe&&cut){drawPlotStubble(s,p);return;}
        drawPlotClumps(s,p,p.ripe?"RipeClumpFine":"GreenClumpFine",p.ripe?1:.96);
        if(p.ripe){
            var pulse=.5+.5*Math.sin(now/620+i*.9),c=s._paint._context;
            c.save();c.globalAlpha=.08+.08*pulse;c.fillStyle="#ffe9a8";
            c.beginPath();c.ellipse(p.x+p.w/2,p.y+p.h*.42,p.w*.42,p.h*.30,0,0,Math.PI*2);c.fill();c.restore();
        }else if(d.wiggle&&d.wiggle[i]){
            var wt=(now-d.wiggle[i])/640,c2=s._paint._context;
            if(wt>=0&&wt<1){
                var wc=c2.createRadialGradient(p.x+p.w/2,p.y+p.h*.5,4,p.x+p.w/2,p.y+p.h*.5,p.w*.55);
                wc.addColorStop(0,"rgba(198,230,150,"+(.42*(1-wt)).toFixed(2)+")");
                wc.addColorStop(1,"rgba(198,230,150,0)");
                c2.fillStyle=wc;c2.beginPath();c2.ellipse(p.x+p.w/2,p.y+p.h*.5,p.w*.55,p.h*.55,0,0,Math.PI*2);c2.fill();
            }else if(wt>=1)d.wiggle[i]=0;
        }
        if(!settled)s.addHit([p.x,p.y,p.w,p.h],function(){fieldTap(this,i);});
    });
    if(!settled)s._paint._setDirty();
}

/* ---- 近景割稻 ---- */
/* ---- 近景割稻 ---- */
var CUT_FRAME={x:167,y:120,w:626,h:412};
var CUT_VIEW={x:174,y:127,w:612,h:398};
var CUT_BASE=444;
var CUT_X=[296,480,664];
var CUT_W=160,CUT_H=262;
var CUT_GREEN={x:790,y:352,w:150,h:128,band:[745,284,42,172]};
function cutBackdrop(s){
    if(s._cutBg)return s._cutBg;
    var b=new Bitmap(CUT_VIEW.w,CUT_VIEW.h),c=b._context,harvest=s.art.HarvestFine||s.art.Harvest;
    c.save();
    if(harvest&&harvest.isReady()){
        try{c.filter='blur(5px)';}catch(e){}
        c.drawImage(harvest._canvas,150-CUT_VIEW.x,96-CUT_VIEW.y,660,475);
        try{c.filter='none';}catch(e2){}
    }
    c.fillStyle='rgba(80,52,20,.20)';c.fillRect(0,0,CUT_VIEW.w,CUT_VIEW.h);
    var baseY=CUT_BASE-CUT_VIEW.y;
    var gg=c.createLinearGradient(0,baseY-18,0,CUT_VIEW.h);
    gg.addColorStop(0,'rgba(116,88,52,0)');
    gg.addColorStop(.24,'rgba(112,84,48,.86)');
    gg.addColorStop(.62,'#7b6040');
    gg.addColorStop(1,'#4a3822');
    c.fillStyle=gg;c.fillRect(0,baseY-18,CUT_VIEW.w,CUT_VIEW.h-baseY+18);
    c.strokeStyle='rgba(244,224,172,.22)';c.lineWidth=2;
    c.restore();
    b._setDirty();
    s._cutBg=b;return b;
}
function inClump(k,x,y){
    return Math.abs(x-CUT_X[k])<=CUT_W*.52&&y>=CUT_BASE-CUT_H+2&&y<=CUT_BASE+26;
}
function inGreen(x,y){var b=CUT_GREEN.band;return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3];}
function greenWiggle(s){
    var cs=s.data.cutStage;
    if(cs.greenWigAt&&s.time-cs.greenWigAt<520)return;
    cs.greenWigAt=s.time;
    Y.tap('Hesheng_GrassRustle',13,112);
    s.setMsg('这丛还是青穗，谷粒没长实，没熟透不必割。');
}
function drawCutStubble(s,k){
    s.img("StubbleFine",CUT_X[k],CUT_BASE-38,CUT_W*1.32,CUT_W*1.32*180/320,{alpha:.98});
}
function drawGreenClump(s){
    var cs=s.data.cutStage,now=s.time,wig=0;
    if(cs.greenWigAt){var wt=(now-cs.greenWigAt)/640;if(wt<1)wig=Math.sin(wt*24)*.10*(1-wt);}
    var sway=Math.sin(now/900+1.2)*.018;
    s.img("GreenClumpFine",CUT_GREEN.x+10,CUT_BASE-96,182,205,{rotate:sway+wig-.02,alpha:.98});
}

function drawClump(s,k,now){
    var cs=s.data.cutStage,cl=cs.clumps[k],cx=CUT_X[k],art=s.art.RipeClumpFine;
    if(!art||!art.isReady())return;
    var c=s._paint._context,img=art._canvas||art._image;
    if(!cl.cutAt){
        var sway=Math.sin(now/820+k*1.6)*.016;
        c.save();c.translate(cx,CUT_BASE);c.rotate(sway);
        c.drawImage(img,-104,-228,208,234);
        c.restore();
        return;
    }
    var t=now-cl.cutAt;
    if(t>=900)return;
    var qa=cl.dir*.05*Math.exp(-t/115)*Math.sin(t/20);
    var fu=clamp((t-120)/390,0,1);
    var fall=1.30*Math.pow(fu,1.8);
    if(t>510)fall+=0.05*Math.exp(-(t-510)/95)*Math.sin((t-510)/55);
    var fa=clamp((t-660)/240,0,1);
    var th=qa+cl.dir*fall;
    c.save();
    c.globalAlpha=1-fa;
    c.translate(cx,CUT_BASE+fa*14);
    c.rotate(th);
    c.drawImage(img,-104,-226,208,234);
    c.restore();
    if(t<200){
        var a=1-t/200;
        c.save();c.globalAlpha=a*.85;c.strokeStyle='#fff7da';c.lineWidth=4;c.lineCap='round';
        c.beginPath();c.moveTo(cx-80,CUT_BASE-8);c.lineTo(cx+80,CUT_BASE-13);c.stroke();
        c.restore();
        for(var i2=0;i2<6;i2++){
            var ang=-Math.PI/2+(i2-2.5)*.42;
            var dist=(t/200)*(34+i2*6);
            var sx=cx+Math.cos(ang)*dist*1.15,sy=CUT_BASE-10+Math.sin(ang)*dist+(t/200)*(t/200)*26;
            c.save();c.globalAlpha=a;c.translate(sx,sy);c.rotate(cl.dir*i2*.5+t/120);
            c.fillStyle=['#e8c15c','#cf9a3c','#f2d989'][i2%3];c.fillRect(-5,-1.6,10,3.2);
            c.restore();
        }
    }
}
function drawCutLine(s,k,span){
    var cx=CUT_X[k],c=s._paint._context,half=CUT_W*.48,y=CUT_BASE-11;
    c.save();
    c.setLineDash([9,6]);c.strokeStyle='rgba(255,246,214,.78)';c.lineWidth=2.2;
    c.beginPath();c.moveTo(cx-half,y-3);c.lineTo(cx+half,y-3);c.stroke();
    c.setLineDash([]);
    if(span){
        var x0=clamp(span[0],cx-half,cx+half),x1=clamp(span[1],cx-half,cx+half);
        var lo=Math.min(x0,x1),hi=Math.max(x0,x1);
        if(hi-lo>3){
            c.strokeStyle='rgba(255,236,168,.95)';c.lineWidth=5;c.lineCap='round';
            c.shadowColor='rgba(255,220,120,.85)';c.shadowBlur=8;
            c.beginPath();c.moveTo(lo,y-4);c.lineTo(hi,y-4);c.stroke();
        }
    }
    c.restore();
    s._paint._setDirty();
}
function cutClump(s,k,dir,via){
    var d=s.data,cs=d.cutStage;
    if(!cs)return;
    var cl=cs.clumps[k];
    if(cl.cutAt||cs.done>=3)return;
    var fallDir=k===0?1:(k===2?-1:(dir||1));
    cl.cutAt=s.time;cl.dir=fallDir;cl.via=via||'';
    cs.done++;
    cs.spans[k]=null;
    cs.auto=null;
    Y.tap('Hesheng_RiceCut',24,96+k*6+Math.floor(Math.random()*5));
    s.clearMsg();
    s.draw();
    if(cs.done>=3){d.cutFinishAt=s.time;d.cutFinishShown=false;}
}
function autoCut(s,k){
    var d=s.data,cs=d.cutStage;
    if(!cs||s.pending||cs.done>=3||cs.auto)return;
    if(cs.clumps[k].cutAt)return;
    var dir=k===0?1:(k===2?-1:(Math.random()<.5?1:-1));
    cs.auto={k:k,dir:dir,start:s.time,dur:230};
    Y.tap('Hesheng_GrassRustle',12,116);
    s.clearMsg();s.draw();
}
function pressCut(s,x,y){
    var d=s.data,cs=d.cutStage;
    if(!cs||s.pending||cs.done>=3||cs.auto)return;
    cs.spans=[null,null,null];
    s._cutPress={x:x,y:y,moved:false,clump:-1,t:s.time};
    for(var k=0;k<3;k++){
        if(!cs.clumps[k].cutAt&&inClump(k,x,y)){s._cutPress.clump=k;break;}
    }
    if(inGreen(x,y))greenWiggle(s);
}
function strokeCut(s,x,y){
    var d=s.data,cs=d.cutStage;
    if(!cs||s.pending||cs.done>=3||cs.auto)return;
    var press=s._cutPress;
    if(press&&!press.moved&&Math.abs(x-press.x)+Math.abs(y-press.y)>10)press.moved=true;
    var hitClump=false;
    for(var k=0;k<3;k++){
        if(cs.clumps[k].cutAt||!inClump(k,x,y))continue;
        hitClump=true;
        var sp=cs.spans[k];
        if(!sp)cs.spans[k]=[x,x];
        else{if(x<sp[0])sp[0]=x;if(x>sp[1])sp[1]=x;}
        var span=cs.spans[k][1]-cs.spans[k][0];
        if(span>=CUT_W*.86){
            cutClump(s,k,(cs.spans[k][1]>=cs.spans[k][0]?1:-1),'swipe');
        }
        break;
    }
    if(!hitClump&&inGreen(x,y))greenWiggle(s);
    if(s.time-(cs.lastPaint||0)>=18){cs.lastPaint=s.time;s.draw();}
}
function strokeEndCut(s,x,y){
    var d=s.data,cs=d.cutStage,press=s._cutPress;
    s._cutPress=null;
    if(!cs||s.pending||cs.done>=3||cs.auto)return;
    if(press&&!press.moved&&press.clump>=0&&!cs.clumps[press.clump].cutAt)autoCut(s,press.clump);
    cs.spans=[null,null,null];
    s.draw();
}
function drawSickle(s){
    var cs=s.data.cutStage,art=s.art.Sickle;
    if(!art||!art.isReady())return;
    if(cs.auto){
        var u=clamp((s.time-cs.auto.start)/cs.auto.dur,0,1),k=cs.auto.k,dir=cs.auto.dir;
        var cx=CUT_X[k],x0=cx-dir*CUT_W*.55,x1=cx+dir*CUT_W*.55;
        s.img('Sickle',lerp(x0,x1,easeIO(u)),CUT_BASE-20-Math.sin(u*Math.PI)*5,118,104,{flip:dir>0,rotate:dir*.18+dir*(u-.5)*.3});
        return;
    }
    if(s._curX===undefined)return;
    var x=s._curX,y=s._curY;
    if(!(x>=CUT_VIEW.x&&x<=CUT_VIEW.x+CUT_VIEW.w&&y>=CUT_VIEW.y&&y<=CUT_VIEW.y+CUT_VIEW.h))return;
    var flip=s._cutFlip===undefined?true:s._cutFlip;
    if(s._lastCutX!==undefined){var dx=x-s._lastCutX;if(dx>1.5)flip=true;else if(dx<-1.5)flip=false;}
    s._lastCutX=x;s._cutFlip=flip;
    var rot=flip?.16:-.16;
    if(TouchInput.isPressed())rot+=(flip?1:-1)*.12;
    s.img('Sickle',x+(flip?14:-14),y+4,112,100,{flip:flip,rotate:rot});
}
function drawCut(s){
    var d=s.data,cs=d.cutStage,now=s.time,c=s._paint._context,k;
    c.save();c.fillStyle='rgba(46,31,16,.52)';c.fillRect(0,0,960,720);
    c.fillStyle='#f1dfbd';c.fillRect(CUT_FRAME.x,CUT_FRAME.y,CUT_FRAME.w,CUT_FRAME.h);
    c.restore();
    var bg=cutBackdrop(s);
    c.drawImage(bg._canvas,CUT_VIEW.x,CUT_VIEW.y,CUT_VIEW.w,CUT_VIEW.h);
    c.save();
    c.beginPath();c.rect(CUT_VIEW.x,CUT_VIEW.y,CUT_VIEW.w,CUT_VIEW.h);c.clip();
    for(k=0;k<3;k++){
        c.save();c.fillStyle='rgba(38,24,10,.30)';
        c.beginPath();c.ellipse(CUT_X[k],CUT_BASE+5,CUT_W*.42,10,0,0,Math.PI*2);c.fill();c.restore();
    }
    c.save();c.fillStyle='rgba(38,24,10,.24)';c.beginPath();c.ellipse(CUT_GREEN.x-10,CUT_BASE+3,44,8,0,0,Math.PI*2);c.fill();c.restore();
    drawGreenClump(s);
    for(k=0;k<3;k++)if(cs.clumps[k].cutAt)drawCutStubble(s,k);
    for(k=0;k<3;k++)if(!cs.clumps[k].cutAt)drawClump(s,k,now);
    for(k=0;k<3;k++)if(!cs.clumps[k].cutAt)drawCutLine(s,k,cs.spans[k]);
    for(k=0;k<3;k++)if(cs.clumps[k].cutAt)drawClump(s,k,now);
    c.restore();
    c.save();
    c.strokeStyle='#8b6a45';c.lineWidth=2.4;c.strokeRect(CUT_VIEW.x+.5,CUT_VIEW.y+.5,CUT_VIEW.w-1,CUT_VIEW.h-1);
    c.strokeStyle='rgba(255,247,222,.55)';c.lineWidth=1;c.strokeRect(CUT_VIEW.x+3.5,CUT_VIEW.y+3.5,CUT_VIEW.w-7,CUT_VIEW.h-7);
    c.restore();
    drawSickle(s);
    s.word(cs.done+' / 3',CUT_VIEW.x+CUT_VIEW.w-104,CUT_FRAME.y+8,90,30,21,{outline:true,color:'#4e321c',align:'right'});
}
var harvest={
    bg:'HarvestFine',title:'秋分 · 候熟收穗',
    enter:function(){this.clearMsg();this._cutBg=null;this._curX=undefined;this._cutPress=null;},
    draw:function(){
        var d=this.data;
        if(!d.cutStage){drawField(this,false);return;}
        drawCut(this);
    },
    tick:function(){
        var d=this.data,now=this.time,cs=d.cutStage;
        if(!cs){
            if(now-(d.lastFieldPaint||0)>=70){d.lastFieldPaint=now;this.draw();}
            return;
        }
        if(cs.auto&&now-cs.auto.start>=cs.auto.dur){
            var ak=cs.auto.k,ad=cs.auto.dir;
            cutClump(this,ak,ad,'click');
            return;
        }
        if(cs.done>=3){
            if(!d.cutFinishShown&&now-(d.cutFinishAt||0)>=1020){
                d.cutFinishShown=true;
                this.wait(760,'抱起稻束 · 回晒场',function(){
                    d.fieldCut=true;
                    this.show('pick');
                });
                return;
            }
        }
        var tx=TouchInput.x,ty=TouchInput.y,moved=(tx!==this._curX||ty!==this._curY);
        this._curX=tx;this._curY=ty;
        var animate=!!cs.auto||(!!cs.greenWigAt&&now-cs.greenWigAt<700);
        for(var k=0;k<3&&!animate;k++)if(cs.clumps[k].cutAt&&now-cs.clumps[k].cutAt<900)animate=true;
        if(moved||animate){
            if(now-(cs.lastPaint||0)>=(animate?30:16)){cs.lastPaint=now;this.draw();}
        }
    },
    ground:function(x,y){
        var cs=this.data.cutStage;
        if(cs&&x>=CUT_VIEW.x&&x<=CUT_VIEW.x+CUT_VIEW.w&&y>=CUT_VIEW.y&&y<=CUT_VIEW.y+CUT_VIEW.h)pressCut(this,x,y);
    },
    stroke:function(x,y){strokeCut(this,x,y);},
    strokeEnd:function(x,y){strokeEndCut(this,x,y);},
    key:function(){
        var cs=this.data.cutStage;
        if(Input.isTriggered('ok')){
            if(cs&&!this.pending&&cs.done<3&&!cs.auto){
                for(var k=0;k<3;k++)if(!cs.clumps[k].cutAt){autoCut(this,k);break;}
            }
            return true;
        }
        return false;
    },
    help:function(){
        if(!this.data.cutStage)this.setMsg('点金黄成熟的稻区下镰，青穗留着再长几日。');
        else this.setMsg('按住鼠标左右横划割下熟稻；割下的稻束抱回晒场再挑种。');
    },
    demo:function(c,u,now,cycle){
        var d=this.data;
        if(!d.cutStage){
            if(d.fieldCut)return false;
            var target=-1;
            for(var i=0;i<plots.length;i++)if(plots[i].ripe){target=i;break;}
            if(target<0)return false;
            var p=plots[target];
            Y.demo.tap(c,p.x,p.y-6,44,u,.62);
            return true;
        }
        var cs=d.cutStage;
        if(cs.done>=3||cs.auto)return false;
        var k=-1;
        for(var j=0;j<3;j++)if(!cs.clumps[j].cutAt){k=j;break;}
        if(k<0)return false;
        var cx=CUT_X[k],env=Y.demo.env(u,.06,.9),dir=cycle%2===0?1:-1;
        var t=Y.demo.clamp(u/.8),e=Y.demo.ease(t);
        var sx=lerp(cx-dir*CUT_W*.55,cx+dir*CUT_W*.55,e),sy=CUT_BASE-18-Math.sin(Math.PI*t)*6;
        c.save();c.globalAlpha=Y.demo.alpha(.5*env);
        c.setLineDash([9,6]);c.strokeStyle='rgba(255,246,214,0.9)';c.lineWidth=2.4;
        c.beginPath();c.moveTo(cx-CUT_W*.48,CUT_BASE-14);c.lineTo(cx+CUT_W*.48,CUT_BASE-14);c.stroke();
        c.setLineDash([]);c.restore();
        Y.demo.art(c,this.art.Sickle,sx,sy,108,96,.62*env,dir*(.18+(e-.5)*.26),dir>0);
        return true;
    },
    hint:'稻穗沉了，秋风里该开镰了。'
};

/* ---- 收后挑留种 ---- */
var pickSheaves=[
 {good:false,x:342,y:446,rot:-.06},
 {good:true, x:480,y:438,rot:.04},
 {good:false,x:618,y:448,rot:.08},
 {good:true, x:342,y:560,rot:.06},
 {good:false,x:480,y:566,rot:-.04},
 {good:true, x:618,y:556,rot:-.07}
];
var pickZones={
    seed:{cx:143,cy:466,label:'留种席',color:'#8d3d29'},
    food:{cx:817,cy:466,label:'食谷',color:'#5a3d28'}
};
function zoneSlot(zone,idx){
    var z=pickZones[zone],off=[[-44,-18],[44,-16],[0,26]][idx%3];
    return [z.cx+off[0],z.cy+off[1]];
}
function drawSheafAt(s,item,x,y,alpha,rot,scale){
    var sc=scale||1,r=rot===undefined?item.rot:rot;
    if(item.good){
        if(s.art.PrimeSeedSheaf&&s.art.PrimeSeedSheaf.isReady())s.img('PrimeSeedSheaf',x,y,124*sc,124*sc,{rotate:r,alpha:alpha});
        else s.img('NormalFoodSheaf',x,y,116*sc,116*sc,{rotate:r,alpha:alpha});
    }else{
        s.img('NormalFoodSheaf',x,y,116*sc,116*sc,{rotate:r,alpha:alpha,filter:'saturate(.92)'});
    }
}
function zoneTap(s,zone){
    if(s.holding&&typeof s.holding.id==='number'){sortSheaf(s,s.holding.id,zone);return;}
    s.setMsg(zone==='seed'?'先点选一束稻穗，把最饱满沉垂的好穗挑进留种席。':'先点选一束稻穗，把寻常稻穗归入食谷。');
}
function sortSheaf(s,i,zone){
    var d=s.data,item=pickSheaves[i];
    if(!item||d.pick[i]||d.pickDone||s.pending)return;
    var correct=(zone==='seed'&&item.good)||(zone==='food'&&!item.good);
    if(!correct){
        s.holding=null;s._ghost.visible=false;
        Y.tap('Hesheng_SoftDeny',15,100);
        s.setMsg(zone==='seed'?'这束穗小粒瘪，做种难出壮秧，还是归入食谷吧。':'这样饱满沉垂的好穗混进食谷可惜，挑去留种席吧。');
        return;
    }
    d.pick[i]=zone;
    s.holding=null;s._ghost.visible=false;if(s.gesture)s.gesture=null;
    d.pickFx.push({i:i,zone:zone,at:s.time});
    Y.tap(zone==='seed'?'Hesheng_GrainPick':'Hesheng_GrainPour',18,zone==='seed'?104:96);
    s.clearMsg();s.draw();
    if(d.pick.every(Boolean)){
        d.pickDone=true;d.finishAt=s.time;d.finishShown=false;
        if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('seed');
    }
}
function drawPick(s){
    var d=s.data,now=s.time,i;
    s.mat(245,372,470,268);
    s.mat(48,392,190,156);
    s.mat(722,392,190,156);
    var seedCount=0,foodCount=0;
    for(i=0;i<6;i++){if(d.pick[i]==='seed')seedCount++;if(d.pick[i]==='food')foodCount++;}
    s.word(pickZones.seed.label+'  '+seedCount+' / 3',48,354,190,32,22,{align:'center',outline:true,color:pickZones.seed.color});
    s.word(pickZones.food.label+'  '+foodCount+' / 3',722,354,190,32,22,{align:'center',outline:true,color:pickZones.food.color});
    s.addHit([36,344,214,236],function(){zoneTap(this,'seed');});
    s.addHit([710,344,214,236],function(){zoneTap(this,'food');});
    if(s.holding&&typeof s.holding.id==='number'){
        var hi=pickSheaves[s.holding.id],hz=pickZones[hi&&hi.good?'seed':'food'];
        var cc=s._paint._context,pl=.5+.5*Math.sin(now/170);
        cc.save();cc.globalAlpha=.20+.18*pl;cc.fillStyle=hi&&hi.good?'#ffd98a':'#ffe9c4';
        cc.beginPath();cc.ellipse(hz.cx,hz.cy+4,84,66,0,0,Math.PI*2);cc.fill();cc.restore();
    }
    var slotSeed=0,slotFood=0;
    for(i=0;i<6;i++){
        var zz=d.pick[i];if(!zz)continue;
        var it=pickSheaves[i],sp;
        if(zz==='seed'){sp=zoneSlot('seed',slotSeed++);drawSheafAt(s,it,sp[0],sp[1],1,it.rot*.6,.88);}
        else{sp=zoneSlot('food',slotFood++);drawSheafAt(s,it,sp[0],sp[1],1,it.rot*.6,.92);}
    }
    if(d.pickFx&&d.pickFx.length){
        d.pickFx.forEach(function(fx){
            var u=(now-fx.at)/430;if(u<0||u>1)return;
            var item=pickSheaves[fx.i],z=pickZones[fx.zone];
            var e=easeIO(u);
            var x=lerp(item.x,z.cx,e),y=lerp(item.y,z.cy-14,e)-Math.sin(Math.PI*u)*64;
            drawSheafAt(s,item,x,y,1,item.rot+(1-u)*.5,.9+.1*u);
        });
    }
    for(i=0;i<6;i++){
        if(d.pick[i])continue;
        (function(idx){
            var it=pickSheaves[idx];
            if(s.holding&&s.holding.id===idx)return;
            if(it.good){
                if(s.art.PrimeSeedSheaf&&s.art.PrimeSeedSheaf.isReady())s.object('PrimeSeedSheaf',it.x,it.y,124,124,function(){this.select(idx,'PrimeSeedSheaf');},{drag:true,rotate:it.rot,hit:box(it.x,it.y,134,134)});
                else s.object('NormalFoodSheaf',it.x,it.y,116,116,function(){this.select(idx,'NormalFoodSheaf');},{drag:true,rotate:it.rot,hit:box(it.x,it.y,126,126)});
            }else{
                drawSheafAt(s,it,it.x,it.y,1,it.rot,1);
                s.addHit(box(it.x,it.y,126,126),function(){this.select(idx,'NormalFoodSheaf');},{drag:true});
            }
        })(i);
    }
}
var pick={
    bg:'Yard',title:'秋分 · 挑穗留种',
    enter:function(){this.clearMsg();},
    draw:function(){drawPick(this);},
    tick:function(){
        var d=this.data,now=this.time;
        if(d.pickDone){
            if(!d.finishShown&&now-(d.finishAt||0)>=480){
                d.finishShown=true;
                this.wait(900,'好穗留种 · 余归食谷',function(){
                    this.dialogue([['阿婶','饱满沉手的好穗留作来年种，其余的脱粒作食谷。']],function(){this.show('thresh');});
                });
            }
        }
        if(d.pickFx&&d.pickFx.length){
            var alive=false;
            for(var i=0;i<d.pickFx.length;i++)if(now-d.pickFx[i].at<440)alive=true;
            d.pickFx=d.pickFx.filter(function(fx){return now-fx.at<440;});
            if(alive&&now-(d.lastPickPaint||0)>33){d.lastPickPaint=now;this.draw();}
        }else if(this.holding&&now-(d.lastPickPaint||0)>110){d.lastPickPaint=now;this.draw();}
    },
    drop:function(x,y){
        var d=this.data;
        if(!this.holding||typeof this.holding.id!=='number'){this.holding=null;return;}
        var idx=this.holding.id;
        if(x<262)sortSheaf(this,idx,'seed');
        else if(x>700)sortSheaf(this,idx,'food');
        else{
            this.holding=null;this._ghost.visible=false;
            this.setMsg('把好穗拖进左侧留种席，把寻常稻穗拖进右侧食谷。');
        }
    },
    key:function(){return false;},
    help:function(){this.setMsg('点选或拖起一束稻穗：饱满沉垂的好穗入留种席，其余归食谷。');},
    demo:function(c,u,now,cycle){
        var d=this.data;
        if(d.pickDone||this.pending)return false;
        var wantGood=(cycle%2===0),idx=-1,i;
        for(i=0;i<6;i++){if(!d.pick[i]&&pickSheaves[i].good===wantGood){idx=i;break;}}
        if(idx<0){wantGood=!wantGood;for(i=0;i<6;i++){if(!d.pick[i]&&pickSheaves[i].good===wantGood){idx=i;break;}}}
        if(idx<0)return false;
        var item=pickSheaves[idx],target=pickZones[item.good?'seed':'food'];
        var t=Y.demo.clamp(u/.72),e=Y.demo.ease(t);
        var x=lerp(item.x,target.cx,e),y=lerp(item.y,target.cy-20,e)-Math.sin(Math.PI*t)*54;
        var fade=Y.demo.env(u,.08,.86);
        Y.demo.art(c,this.art[item.good?'PrimeSeedSheaf':'NormalFoodSheaf'],x,y,item.good?104:100,.6*fade,Math.sin(Math.PI*t)*.14);
        var arr=Y.demo.clamp((u-.62)/.3);
        if(arr>0)Y.demo.ripple(c,target.cx,target.cy,44,arr,.6,item.good?'#9e3323':'#8c6a44',.5);
        return true;
    },
    hint:'割回的稻束铺在竹席上：饱满沉垂的好穗挑进留种席，其余归入食谷。'
};

/* ---- 连枷物理挥打脱粒 ---- */
var TH_GRIP={x:695,y:545};
var TH_REST=.16,TH_RAISE=.66,TH_HIT=-.12;
var TH_FLAIL_W=280,TH_FLAIL_SCALE=280/324;
var TH_IMPACT={x:484,y:480};
var TH_NEED=5;
var TH_FLOOR_MIN=486,TH_FLOOR_MAX=556;
function threshAngle(s,now){
    var d=s.data,sw=d.swing;
    if(!sw){
        if(d.charging)return TH_REST+(TH_RAISE-TH_REST)*clamp(d.charge,0,1);
        return TH_REST+Math.sin(now/700)*.012;
    }
    if(sw.pre){
        var u=clamp((now-sw.t0)/sw.preMs,0,1);
        return sw.th0+(sw.raiseTo-sw.th0)*(1-Math.pow(1-u,2.4));
    }
    if(now<sw.tDown)return sw.th1;
    if(now<sw.tHit){
        var v=clamp((now-sw.tDown)/sw.downMs,0,1);
        return sw.th1+(TH_HIT-sw.th1)*Math.pow(v,2.15);
    }
    if(now<sw.stopEnd)return TH_HIT;
    if(now<sw.recoverEnd){
        var r=clamp((now-sw.stopEnd)/sw.recoverMs,0,1);
        var e=1-Math.pow(1-r,3);
        return TH_HIT+(TH_REST-TH_HIT)*e+Math.sin(r*Math.PI)*.025*(1-r);
    }
    return TH_REST;
}
function startSwing(s,power){
    var d=s.data;
    if(d.swing||d.done||s.pending)return;
    var p=clamp(power===undefined?.82:power,.3,1),from=clamp(d.charge,0,1),now=s.time;
    var sw={power:p,th0:TH_REST+(TH_RAISE-TH_REST)*from,th1:0,pre:false,t0:now};
    if(from<.16){
        sw.pre=true;sw.preMs=120;sw.raiseTo=TH_REST+(TH_RAISE-TH_REST)*Math.max(.72,p);
        sw.t1=now+sw.preMs;sw.th1=sw.raiseTo;
    }else{sw.th1=sw.th0;sw.t1=now;}
    sw.downMs=190-70*p;
    sw.tDown=sw.t1;sw.tHit=sw.tDown+sw.downMs;
    sw.stopEnd=sw.tHit+72;sw.recoverMs=250;sw.recoverEnd=sw.stopEnd+sw.recoverMs;
    sw.hitDone=false;
    d.swing=sw;d.charging=false;d.drag=null;
    s.clearMsg();s.draw();
}
function pressFlail(s,x,y){
    var d=s.data;
    if(d.swing||d.done||s.pending||s.dialog)return;
    d.charging=true;
    d.drag={x0:x,y0:y,up:0};
    d.charge=0;
    s.clearMsg();s.draw();
}
function strokeFlail(s,x,y){
    var d=s.data,dr=d.drag;
    if(!d.charging||!dr||d.swing||d.done)return;
    var up=dr.y0-y;
    if(up>dr.up){dr.up=up;d.charge=clamp(up/118,0,1);}
    var dropFromTop=y-(dr.y0-dr.up);
    if(dr.up>26&&dropFromTop>44){startSwing(s,Math.max(.5,d.charge));return;}
    if(s.time-(d.lastChargePaint||0)>24){d.lastChargePaint=s.time;s.draw();}
}
function strokeEndFlail(s,x,y){
    var d=s.data;
    if(!d.charging||d.swing||d.done)return;
    var power=(d.drag&&d.drag.up>24)?clamp(d.charge,.5,1):.82;
    startSwing(s,power);
}
function spawnGrains(s,n){
    var d=s.data;
    for(var i=0;i<n;i++){
        d.grains.push({
            x:TH_IMPACT.x+(Math.random()-.5)*78,y:TH_IMPACT.y+(Math.random()-.5)*24,
            vx:(Math.random()-.5)*310,vy:-(165+Math.random()*215),
            rot:Math.random()*6.28,vr:(Math.random()-.5)*16,
            r:5.1+Math.random()*2.4,
            restY:TH_FLOOR_MIN+Math.random()*(TH_FLOOR_MAX-TH_FLOOR_MIN),
            bounced:false
        });
    }
}
function settleGrain(d,g){
    if(d.scatter.length>=112)d.scatter.shift();
    d.scatter.push({x:clamp(g.x,252,708),y:g.restY,rot:g.rot,r:g.r});
}
function updateGrains(s,dt){
    var d=s.data,sec=Math.min(.05,Math.max(0,dt/1000));
    if(!d.grains.length)return false;
    var G=980,keep=[];
    for(var i=0;i<d.grains.length;i++){
        var g=d.grains[i];
        g.vy+=G*sec;
        g.x+=g.vx*sec;g.y+=g.vy*sec;g.rot+=g.vr*sec;
        if(g.y>=g.restY&&g.vy>0){
            if(!g.bounced){
                g.y=g.restY;g.bounced=true;
                g.vy=-Math.abs(g.vy)*.40;
                g.vx*=.55;g.vr*=.4;
                if(g.vy>-58){settleGrain(d,g);continue;}
            }else{settleGrain(d,g);continue;}
        }
        keep.push(g);
    }
    d.grains=keep;
    return true;
}
function applyImpact(s){
    var d=s.data,now=s.time;
    d.hits++;
    d.lastHitAt=now;d.shakeAt=now;
    Y.tap(d.hits%2?'Hesheng_FlailHitAlt':'Hesheng_FlailHit',27,92+d.hits*3);
    spawnGrains(s,16);
    if(d.hits>=TH_NEED&&!d.done){d.done=true;d.doneAt=now;}
    s.clearMsg();
    s.draw();
}
function shakeOffset(s){
    var d=s.data,dt=s.time-(d.shakeAt||-9999);
    if(dt<0||dt>230)return null;
    var amp=6.5*Math.exp(-dt/72);
    return {x:Math.round(Math.sin(dt/13)*amp),y:Math.round(Math.cos(dt/17)*amp*.7)};
}
function flailPose(s,now){
    var d=s.data,sw=d.swing,th=threshAngle(s,now),lift=0;
    if(d.charging)lift=clamp(d.charge,0,1);
    else if(sw)lift=clamp((th-TH_REST)/(TH_RAISE-TH_REST),0,1);
    var gx=TH_GRIP.x-16*lift,gy=TH_GRIP.y-22*lift;
    if(sw&&now>=sw.tDown){
        var v=clamp((now-sw.tDown)/(sw.recoverEnd-sw.tDown),0,1);
        var push=Math.sin(Math.min(1,v*1.6)*Math.PI);
        gx-=10*push;gy+=10*push;
    }
    return {theta:th,gx:gx,gy:gy};
}
function drawFlail(s,now){
    var d=s.data,sw=d.swing,art=s.art.Flail,strike=s.art.FlailStrike,c=s._paint._context;
    if(!art||!art.isReady())return;
    var pose=flailPose(s,now),img=art._canvas||art._image;
    if(sw&&!sw.pre&&now>=sw.tDown&&now<sw.tHit+50){
        var v=clamp((now-sw.tDown)/sw.downMs,0,1);
        if(v>.12){
            var headAngle=-2.74+pose.theta;
            c.save();
            c.translate(pose.gx,pose.gy);
            c.lineCap='round';
            for(var t=0;t<3;t++){
                c.strokeStyle='rgba(255,242,205,'+(0.36*v*(1-t*.24)).toFixed(3)+')';
                c.lineWidth=15-t*4.2;
                c.beginPath();
                c.arc(0,0,236+t*12,headAngle-0.02,headAngle+0.44*v,false);
                c.stroke();
            }
            c.restore();
        }
    }
    var useStrike=false,strikeAlpha=0;
    if(sw&&!sw.pre&&now>=sw.tHit-34&&now<=sw.stopEnd+80){
        useStrike=true;
        var inA=clamp((now-(sw.tHit-34))/34,0,1);
        var outA=clamp((now-sw.stopEnd)/80,0,1);
        strikeAlpha=inA*(1-outA);
    }
    if(useStrike&&strike&&strike.isReady())strikeAlpha=Math.max(0,Math.min(1,strikeAlpha));
    else strikeAlpha=0;
    var plainAlpha=1-strikeAlpha;
    if(plainAlpha>0.01){
        c.save();
        c.globalAlpha=plainAlpha;
        c.translate(pose.gx,pose.gy);
        c.rotate(pose.theta);
        c.scale(-1,1);
        c.drawImage(img,-16*TH_FLAIL_SCALE,-322*TH_FLAIL_SCALE,TH_FLAIL_W,340*TH_FLAIL_SCALE);
        c.restore();
    }
    if(strikeAlpha>0.01&&strike&&strike.isReady()){
        var sp=sw?clamp((now-sw.tDown)/sw.downMs,0,1):1;
        var kx=(1-sp)*26,ky=-(1-sp)*18;
        c.save();
        c.globalAlpha=strikeAlpha;
        c.translate(600+kx,380+ky);
        c.rotate(-.06*(1-sp));
        c.drawImage(strike._canvas,-200,-139.5,400,279);
        c.restore();
    }
}
function drawThresh(s){
    var d=s.data,now=s.time,c=s._paint._context;
    s.mat(235,372,490,256);
    var p=clamp(d.hits/TH_NEED,0,1);
    var e=1-Math.pow(1-p,1.5);
    if(d.hits>0||d.grains.length||d.scatter.length){
        s.img('GrainPile',480,506,150+250*e,89+148*e,{alpha:.55+.45*Math.min(1,p*1.25)});
    }
    var jig=0,jt=now-d.lastHitAt;
    if(d.lastHitAt&&jt<420)jig=Math.exp(-jt/110)*Math.cos(jt/26);
    var flat=1-.05*Math.min(1,d.hits/TH_NEED);
    c.save();
    c.translate(480,512);
    c.scale(1+.03*jig,flat-.045*jig);
    c.translate(-480,-512);
    s.img('NormalFoodSheaf',454,492,152,152,{rotate:-1.12,alpha:1-.12*p});
    s.img('NormalFoodSheaf',504,484,146,146,{rotate:.96,alpha:1-.16*p,filter:'brightness(.96)'});
    s.img('NormalFoodSheaf',456,518,154,154,{rotate:-1.36,alpha:1-.1*p});
    c.restore();
    var i;
    for(i=0;i<d.scatter.length;i++){var g=d.scatter[i];drawGrainDot(c,g.x,g.y,g.r,g.rot,1);}
    for(i=0;i<d.grains.length;i++){var fg=d.grains[i];drawGrainDot(c,fg.x,fg.y,fg.r,fg.rot,1);}
    var fxT=now-d.lastHitAt;
    if(d.lastHitAt&&fxT<210){
        var fa=1-fxT/210;
        c.save();c.globalAlpha=fa*.55;c.fillStyle='#ffe9a8';
        c.beginPath();c.ellipse(TH_IMPACT.x,TH_IMPACT.y,84*(1-.4*fa),40*(1-.4*fa),0,0,Math.PI*2);c.fill();
        c.restore();
        for(var sb=0;sb<7;sb++){
            var sang=-Math.PI/2+(sb-3)*.36,sdist=(fxT/210)*(46+sb*7);
            var sx=TH_IMPACT.x+Math.cos(sang)*sdist,sy=TH_IMPACT.y+Math.sin(sang)*sdist+(fxT/210)*(fxT/210)*46;
            c.save();c.globalAlpha=fa;c.translate(sx,sy);c.rotate(sb+fxT/90);
            c.fillStyle=['#e8c15c','#cf9a3c','#f2d989'][sb%3];c.fillRect(-6,-1.8,12,3.6);
            c.restore();
        }
    }
    drawFlail(s,now);
}
function tickThresh(s,dt){
    var d=s.data,now=s.time;
    if(d.swing){
        var sw=d.swing;
        if(!sw.hitDone&&now>=sw.tHit){sw.hitDone=true;applyImpact(s);}
        if(d.swing&&now>=sw.recoverEnd){d.swing=null;s.draw();}
    }
    if(d.done&&!d.doneHandled&&now>=d.doneAt+760){
        d.doneHandled=true;
        s.wait(900,'谷粒铺满竹席',function(){
            this.dialogue([['小禾','陆伯借我的种，今年真长成了一田稻谷。'],
                ['阿婶','好收成还要会存，留好了种，明年才有得长。']],this.complete);
        });
        return;
    }
    var moving=updateGrains(s,dt);
    var busy=!!d.swing||moving||d.charging||(d.lastHitAt&&now-d.lastHitAt<260);
    if(busy&&now-(d.lastPaint||0)>=33){d.lastPaint=now;s.draw();}
}
var thresh={
    bg:'Yard',title:'霜降 · 连枷打谷',
    enter:function(){this.clearMsg();},
    draw:function(){
        var d=this.data,sh=shakeOffset(this),c=this._paint._context;
        c.save();
        if(sh)c.translate(sh.x,sh.y);
        drawThresh(this);
        c.restore();
        this.word(Math.min(d.hits,TH_NEED)+' / '+TH_NEED,571,14,146,34,22,{align:'right',outline:true});
    },
    tick:function(dt){tickThresh(this,dt);},
    ground:function(x,y){pressFlail(this,x,y);},
    stroke:function(x,y){strokeFlail(this,x,y);},
    strokeEnd:function(x,y){strokeEndFlail(this,x,y);},
    key:function(){
        var d=this.data;
        if(Input.isTriggered('ok')){
            if(!d.swing&&!d.done&&!this.pending&&!this.dialog)startSwing(this,.9);
            return true;
        }
        return false;
    },
    demo:function(c,u,now,cycle){
        var d=this.data;
        if(d.swing||d.charging||d.done)return false;
        var env=Y.demo.env(u,.06,.92),th;
        if(u<.42)th=TH_REST+(TH_RAISE-TH_REST)*Y.demo.ease(u/.42);
        else if(u<.52)th=TH_RAISE;
        else if(u<.68)th=TH_RAISE+(TH_HIT-TH_RAISE)*Math.pow((u-.52)/.16,2);
        else if(u<.82)th=TH_HIT;
        else th=TH_HIT+(TH_REST-TH_HIT)*Y.demo.ease((u-.82)/.18);
        var lift=Math.max(0,Math.sin(Math.PI*Math.min(1,u/.62)));
        var gx=TH_GRIP.x-16*lift,gy=TH_GRIP.y-22*lift;
        var img=this.art.Flail;if(!img||!img.isReady())return false;
        c.save();c.globalAlpha=Y.demo.alpha(.6*env);
        c.translate(gx,gy);c.rotate(th);c.scale(-1,1);
        c.drawImage(img._canvas||img._image,-16*TH_FLAIL_SCALE,-322*TH_FLAIL_SCALE,TH_FLAIL_W,340*TH_FLAIL_SCALE);
        c.restore();
        if(u<.52){
            var av=Y.demo.alpha(.5*env*Math.sin(Math.PI*Math.min(1,u/.52)));
            c.save();c.globalAlpha=av;c.strokeStyle='rgba(255,246,214,0.95)';c.lineWidth=3;c.lineCap='round';
            var ax=TH_GRIP.x+66,ay=TH_GRIP.y-70,ah=56;
            c.beginPath();c.moveTo(ax,ay);c.lineTo(ax,ay-ah);c.stroke();
            c.beginPath();c.moveTo(ax-11,ay-ah+13);c.lineTo(ax,ay-ah);c.lineTo(ax+11,ay-ah+13);c.stroke();
            c.restore();
        }
        var arr=Y.demo.clamp((u-.62)/.22);
        if(arr>0&&arr<1)Y.demo.ripple(c,TH_IMPACT.x,TH_IMPACT.y,74,arr,.58,'#8c6a44',.42);
        return true;
    },
    help:function(){this.setMsg('按住鼠标向上拖动扬起连枷，松开或向下挥落；也可直接点击或按确认键。');},
    hint:'连枷起落，谷粒离穗。'
};

Y.register(5,{
 npc:'Aunt',place:'秋田',season:'秋分',startTag:'看看稻穗',first:'harvest',trailTone:'rgba(209,128,61,.19)',
 walkPoly:[[260,525],[710,525],[885,668],[160,668]],npcPos:[620,540,-1],heroPos:[290,600,1],
 obstacles:[[235,520,90,60]],propWalk:[350,560],walkArt:'WalkAutumn5',
 art:['Aunt','Harvest','HarvestFine','PrimeSeedSheaf','NormalFoodSheaf','RipeClumpFine','GreenClumpFine','StubbleFine','Yard','Flail','FlailStrike','Sickle','Mat','GrainPile','Grain'],
 intro:[['小禾','终于黄了！这一田稻谷，够不够我们吃到明年？'],
     ['阿婶','先看熟没熟。青穗留着再长几日；金黄熟稻一片一片收，割下的稻束抱回晒场。'],
     ['阿婶','晒场上把饱满沉垂的好穗挑去留种，其余铺开，用连枷扬起来拍谷脱粒。'],
     ['小禾','记得！我得把最好的好穗留起来。']],
 trailDraw:function(){
     this.mat(242,526,76,48);
     this.img('Sickle',280,548,66,56,{grounded:true});
     this.addHit([235,520,90,60],function(){
         if(Y.near(this._hero.x,this._hero.y,350,560)<135)this.meet();
         else this.moveTo(350,560,this.meet);
     });
 },
 init:function(){return {fieldCut:false,wiggle:[0,0,0,0,0,0],cutStage:null,cutFinishAt:0,cutFinishShown:false,pick:fill(6,null),pickFx:[],pickDone:false,finishAt:0,finishShown:false,hits:0,grains:[],scatter:[],swing:null,charge:0,charging:false,drag:null,lastHitAt:0,shakeAt:-9999,done:false,doneAt:0,doneHandled:false};},
 stages:{harvest:harvest,pick:pick,thresh:thresh,settled:Y.settlement('HarvestFine','收秋 · 留下好穗',function(){drawField(this,true);},ch5Summary)}
});

/* ================= 第六章 · 藏谷留春 ================= */
var outdoor=[[260,488],[520,505]],shelter=[[648,316],[802,326]];
function matching(d){return d.wet.every(function(v){return v===0;})&&d.inside.every(Boolean);}
function weather(d){return d.day===1?'阴云将至':d.day===2?'阴雨':'晴和';}
function matName(i){return i===0?'食谷':'种谷';}
function matPut(s,i,inside){
    var d=s.data;
    d.inside[i]=inside;
    if(!inside&&d.day===2){d.wet[i]=2;s.setMsg(matName(i)+'在阴雨天摊在露天会淋湿霉变，请立刻收回屋檐下。');}
    else{s.clearMsg();s.draw();}
    if(!inside&&(d.day===0||d.day>=3))d.demoKick=true;
}
function dryTurn(s,i){
    var d=s.data;
    if(d.inside[i]){s.select(i,'Mat');s.setMsg('谷席还在屋檐下晒不到日头，请拖到院中或点“摊开此席”。');return;}
    if(d.day===1||d.day===2){s.select(i,'Mat');s.setMsg('阴云雨气将至晒不透且易淋湿，请把'+matName(i)+'拖回屋檐下。');return;}
    s.animate('GrainPile',outdoor[i][0],outdoor[i][1]-12,128,440,.17);
    if(!d.turned[i]&&d.wet[i]>0){
        d.turned[i]=true;d.wet[i]--;
        Y.tap('Hesheng_GrainPour',20,96);
        s.clearMsg();s.draw();
        for(var k=0;k<2;k++)if(!d.inside[k]&&d.wet[k]>0&&!d.turned[k]){d.demoKick=false;return;}
        if(d.wet.every(function(v){return v===0;}))d.demoKick=true;
    }else s.setMsg(d.wet[i]===0?'这席谷粒已经晒透，不必再反复翻晒，可收拢入檐。':'这一时段已经翻晒散湿过了，请等下一晴段再翻晒。');
}
function nextWeather(s){
    var d=s.data;
    if(matching(d)){s.show('store');return;}
    d.day++;d.turned=[false,false];
    if(d.day===1){
        Y.tap('Wind2',18,96);
        if(!d.inside.every(Boolean))s.setMsg('阴云压境将要落雨，快把露天谷席收回屋檐下。');
        else{s.clearMsg();s.draw();}
    }else if(d.day===2){
        d.inside.forEach(function(v,i){if(!v)d.wet[i]=2;});
        Y.tap('Hesheng_GentleRain',18,96);
        if(!d.inside.every(Boolean))s.setMsg('露天的谷淋湿了！收回去，等天气转晴还能晒。');
        else{s.clearMsg();s.draw();}
    }else{s.clearMsg();s.draw();}
    d.demoKick=true;
}
function matDraw(s,i){
    var d=s.data,p=d.inside[i]?shelter[i]:outdoor[i],w=d.inside[i]?132:223,h=d.inside[i]?58:114;
    var label=matName(i);
    s.mat(Math.round(p[0]-w/2),Math.round(p[1]-h/2),w,h);
    s.addHit([p[0]-w*.53,p[1]-h*.53,w*1.06,h*1.06],function(){this.select(i,'Mat');},{drag:true,tap:function(){dryTurn(this,i);}});
    s.img('GrainPile',p[0],p[1]-4,w*.83,h*.74,{filter:d.wet[i]===2?'brightness(.63) saturate(.78)':d.wet[i]===1?'brightness(.85)':'none',flip:i===1});
    s.word(label+(d.wet[i]===0?' · 已晒妥':d.wet[i]===2?' · 偏湿':' · 略湿'),p[0]-105,d.inside[i]?p[1]+h*.52:(i?566:550),210,34,22,{outline:true,align:'center'});
}
function rainWash(s){
    s.wash('rgba(77,95,117,.24)');
    var c=s._paint._context;
    c.save();c.lineWidth=1.15;c.strokeStyle='rgba(232,241,246,.56)';
    for(var i=0;i<37;i++){
        var x=(i*137)%960,y=(i*123)%644;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y+22);c.stroke();
    }
    c.restore();
}
function slideMatGhost(c,mat,pile,from,to,fw,fh,tw2,th2,u){
    var env=Y.demo.env(u,.06,.94);
    var t=Y.demo.ease(Y.demo.clamp(u/.82));
    c.save();
    c.globalAlpha=Y.demo.alpha(.42*env);c.strokeStyle='rgba(255,246,216,0.95)';c.lineWidth=2.4;c.setLineDash([10,8]);
    c.beginPath();c.moveTo(from[0],from[1]);
    c.quadraticCurveTo((from[0]+to[0])/2,(from[1]+to[1])/2-96,to[0],to[1]);
    c.stroke();c.setLineDash([]);c.restore();
    var x=lerp(from[0],to[0],t),y=lerp(from[1],to[1],t)-Math.sin(Math.PI*t)*50;
    var w=lerp(fw,tw2,t),h=lerp(fh,th2,t);
    c.save();
    c.globalAlpha=Y.demo.alpha(.58*env);
    if(mat&&mat.isReady())c.drawImage(mat._canvas||mat._image,x-w/2,y-h/2,w,h);
    c.globalAlpha=Y.demo.alpha(.52*env);
    if(pile&&pile.isReady())c.drawImage(pile._canvas||pile._image,x-w*.41,y-h*.40,w*.82,h*.64);
    c.restore();
    var arr=Y.demo.clamp((u-.64)/.3);
    if(arr>0)Y.demo.ripple(c,to[0],to[1]+4,42,arr,.6,'#8c6a44',.42);
}
function rakeGhost(c,pos,u,matW){
    var cx=pos[0],cy=pos[1]-4;
    var win=Y.demo.env(u,.08,.92);
    var ph=u*Math.PI*2;
    var sweep=.5+.5*Math.sin(ph-Math.PI/2);
    var dx=(sweep-.5)*matW*.64;
    var a=Y.demo.alpha(.64*win);
    c.save();
    c.globalAlpha=a*.5;c.fillStyle='rgba(255,242,203,0.9)';
    c.beginPath();c.ellipse(cx+dx*.55,cy+10,matW*.30,16,0,0,Math.PI*2);c.fill();
    for(var k=0;k<8;k++){
        var gx=cx+(((k*61)%matW)-matW/2)*.72+(sweep-.5)*40+Math.sin(ph+k*1.7)*5;
        var gy=cy-10+((k*29)%30)-Math.sin(sweep*Math.PI)*4;
        var tw=.5+.5*Math.sin(ph*4+k*2.1);
        c.save();
        c.globalAlpha=Y.demo.alpha((.36+.42*tw)*win);
        c.translate(gx,gy);c.rotate(k*.9+ph*1.5);c.scale(1,.56);
        c.fillStyle=k%2?'#f8d878':'#e7b848';
        c.beginPath();c.arc(0,0,5.4,0,Math.PI*2);c.fill();
        c.strokeStyle='rgba(140,96,36,0.6)';c.lineWidth=1;c.stroke();
        c.restore();
        if(tw>.74){
            c.save();c.globalAlpha=Y.demo.alpha(.62*win*(tw-.74)/.26);
            c.strokeStyle='#fff7dc';c.lineWidth=1.6;c.lineCap='round';
            c.beginPath();c.moveTo(gx-7,gy);c.lineTo(gx+7,gy);c.moveTo(gx,gy-7);c.lineTo(gx,gy+7);c.stroke();
            c.restore();
        }
    }
    var hx=cx+dx,hy=cy-34;
    c.globalAlpha=a;c.lineCap='round';
    c.strokeStyle='rgba(96,62,30,0.78)';c.lineWidth=10;
    c.beginPath();c.moveTo(hx+30,hy-2);c.lineTo(hx+136,hy-96);c.stroke();
    c.strokeStyle='rgba(228,184,120,0.94)';c.lineWidth=5.6;
    c.beginPath();c.moveTo(hx+30,hy-2);c.lineTo(hx+136,hy-96);c.stroke();
    c.strokeStyle='rgba(92,58,28,0.82)';c.lineWidth=12;
    c.beginPath();c.moveTo(hx-40,hy);c.lineTo(hx+40,hy);c.stroke();
    c.strokeStyle='rgba(232,190,128,0.96)';c.lineWidth=6.8;
    c.beginPath();c.moveTo(hx-38,hy);c.lineTo(hx+38,hy);c.stroke();
    c.strokeStyle='rgba(220,176,112,0.96)';c.lineWidth=4.4;
    for(var t=0;t<5;t++){
        var tx=hx-31+t*15.5;
        c.beginPath();c.moveTo(tx,hy+3);c.lineTo(tx-1.5,hy+16);c.stroke();
    }
    c.globalAlpha=a*.9;c.fillStyle='rgba(255,247,228,0.82)';
    c.beginPath();c.ellipse(hx+136,hy-96,12.5,9.5,-.72,0,Math.PI*2);c.fill();
    c.restore();
}
var dry={
    bg:'Yard',title:'霜降 · 晒谷看晴雨',
    enter:function(){this.clearMsg();this.data.demoKick=true;},
    draw:function(){
        var d=this.data;
        if(d.day===1)this.wash('rgba(80,82,105,.24)');
        if(d.day===2)rainWash(this);
        VTag(this,weather(d),24,20,146,44);
        matDraw(this,0);matDraw(this,1);
        if(this.holding&&typeof this.holding.id==='number'&&d.inside[this.holding.id]){
            this.button('摊开此席',560,586,156,44,function(){var i=this.holding.id;this.holding=null;matPut(this,i,false);this.draw();},true);
        }
        this.button('收谷入檐',738,586,166,44,function(){
            d.inside=[true,true];this.holding=null;this.clearMsg();this.draw();d.demoKick=true;
        },true);
        this.button(matching(d)?'收谷入仓':d.day>=3?'再候晴日':'下一时段',728,642,196,49,function(){nextWeather(this);});
    },
    drop:function(x,y){
        if(!this.holding||typeof this.holding.id!=='number')return;
        if(x>540&&y<385){matPut(this,this.holding.id,true);this.holding=null;this.draw();}
        else if(y>436&&y<643){matPut(this,this.holding.id,false);this.holding=null;this.draw();}
        else this.setMsg('屋檐下能避雨，院中晴天才摊得开。');
    },
    ground:function(x,y){dry.drop.call(this,x,y);},
    stroke:function(x,y){
        var d=this.data;
        if(d.day===1||d.day===2||this.holding)return;
        for(var i=0;i<2;i++){
            if(d.inside[i]||d.turned[i]||d.wet[i]<=0)continue;
            var p=outdoor[i],w=223,h=114;
            if(Y.hit(x,y,[p[0]-w*.53,p[1]-h*.53,w*1.06,h*1.06])){
                if(this.time-(d.lastStrokeTurn||0)>420){d.lastStrokeTurn=this.time;dryTurn(this,i);}
                return;
            }
        }
    },
    tick:function(){
        var d=this.data;
        if(d.demoKick&&this._demo&&!TouchInput.isPressed()&&!TouchInput.isTriggered()&&!TouchInput.isReleased()&&!Input.isPressed('ok')){
            d.demoKick=false;
            this._demo.lastInputAt=this.time-6000;
            this._demo.animStart=null;
        }
    },
    demo:function(c,u,now,cycle){
        var d=this.data,s=this,i;
        if(matching(d)){Y.demo.tap(c,826,666,30,u,.58);return true;}
        if(this.holding&&typeof this.holding.id==='number'&&d.inside[this.holding.id]){
            Y.demo.tap(c,638,608,28,u,.6);return true;
        }
        if(d.day===1||d.day===2){
            var outside=[];
            for(i=0;i<2;i++)if(!d.inside[i])outside.push(i);
            if(outside.length){
                outside.forEach(function(k,order){
                    slideMatGhost(c,s.art.Mat,s.art.GrainPile,outdoor[k],shelter[k],223,114,132,58,(u+order*.14)%1);
                });
                return true;
            }
            Y.demo.tap(c,826,666,30,u,.58);return true;
        }
        var turn=-1,inner=-1;
        for(i=0;i<2;i++)if(!d.inside[i]&&d.wet[i]>0&&!d.turned[i]){turn=i;break;}
        if(turn>=0){rakeGhost(c,outdoor[turn],u,223);return true;}
        for(i=0;i<2;i++)if(d.inside[i]){inner=i;break;}
        if(inner>=0){
            slideMatGhost(c,s.art.Mat,s.art.GrainPile,shelter[inner],outdoor[inner],132,58,223,114,u);
            return true;
        }
        if(d.wet.every(function(v){return v===0;})){Y.demo.tap(c,821,608,30,u,.58);return true;}
        Y.demo.tap(c,826,666,30,u,.58);return true;
    },
    hint:'晴天把谷席摊到院中，点或拂过谷堆翻晒散湿；乌云来了先收回屋檐下。'
};
function VTag(s,t,x,y,w,h){window.HeshengVisual.drawTag(s._hud,s.paper,t,x,y,w,h,23);}

/* ---- 一斗分储（食谷陶仓 · 一斗木斗 · 留种布袋） ---- */
var ST_JAR={x:188,y:394,w:224,h:232,bottom:510};
var ST_DOU={x:480,y:401,w:292,h:292,bottom:523};
var ST_DOU_EMPTY={x:480,y:394,w:292,h:260};
var ST_SACK={x:772,y:382,w:270,h:270,bottom:508};
var ST_TIED={x:772,y:393,w:268,h:268,bottom:508};
var ST_PILE={x:112,y:546,w:132,h:78};
function pourPose(u){
    if(u<.22){var e=easeOut(u/.22);return {x:ST_DOU.x+60*e,y:ST_DOU.y-48*e,rot:.64*e,sc:1-.03*e};}
    if(u<.74){var w=(u-.22)/.52;return {x:ST_DOU.x+60+Math.sin(w*Math.PI*3)*2.4,y:ST_DOU.y-48+Math.sin(w*Math.PI*2)*2,rot:.64+Math.sin(w*Math.PI*2)*.018,sc:.97};}
    var b=easeIO((u-.74)/.26);
    return {x:ST_DOU.x+60*(1-b),y:ST_DOU.y-48*(1-b),rot:.64*(1-b),sc:.97+.03*b};
}
function storeFood(s){
    var d=s.data;
    if(d.foodStored||d.pour||s.pending||d.done)return;
    d.foodStored=true;d.foodFxAt=s.time;
    s.holding=null;s._ghost.visible=false;
    Y.tap('Hesheng_GrainPour',18,110);
    s.clearMsg();s.draw();
    d.demoKick=true;
}
function startPour(s){
    var d=s.data;
    if(d.douPoured||d.pour||s.pending||d.done)return;
    if(!d.foodStored){s.setMsg('先把左下的寻常食谷拨入陶仓封存，再倾这一斗新种。');return;}
    s.holding=null;s._ghost.visible=false;
    s.clearMsg();
    d.pour={t0:s.time,dur:1500};
    Y.tap('Hesheng_GrainPourAlt',22,96);
    s.draw();
}
function tieBag(s){
    var d=s.data;
    if(d.bagTied||!d.douPoured||s.pending||d.done)return;
    d.bagTied=true;d.tieAt=s.time;
    d.done=true;d.doneAt=s.time;
    Y.tap('Hesheng_WoodMallet',14,112);
    if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('dou');
    s.clearMsg();
    s.draw();
}
function drawGrainStream(c,mx,my,tx,ty,qx,qy,now,strength){
    var n=26,i;
    c.save();
    c.globalAlpha=strength*.30;c.strokeStyle='rgba(255,224,140,0.9)';c.lineWidth=13;c.lineCap='round';
    c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(qx,qy,tx,ty);c.stroke();
    c.globalAlpha=1;
    for(i=0;i<n;i++){
        var f=(now/520+i*0.17)%1;
        var x=(1-f)*(1-f)*mx+2*(1-f)*f*qx+f*f*tx+Math.sin(i*2.3+now/90)*5;
        var y=(1-f)*(1-f)*my+2*(1-f)*f*qy+f*f*ty+Math.cos(i*1.7+f*6)*3;
        drawGrainDot(c,x,y,5.2+((i*7)%3)*.8,i+f*6,strength*(0.55+0.45*Math.sin(Math.PI*Math.min(1,f*1.2))));
    }
    c.restore();
}
function drawStore(s){
    var d=s.data,now=s.time,c=s._paint._context;
    var pour=d.pour?clamp((now-d.pour.t0)/d.pour.dur,0,1):0;
    var bulge=0;
    if(d.pour&&pour>.26&&pour<.74)bulge=clamp((pour-.26)/.44,0,1);
    else if(d.pour&&pour>=.74)bulge=1;
    else if(d.douPoured)bulge=1+0.03*Math.exp(-(now-d.bulgeAt)/180)*Math.sin((now-d.bulgeAt)/55);
    contactShadow(s,ST_JAR.x,ST_JAR.bottom+4,92,18,.42);
    contactShadow(s,ST_DOU.x,ST_DOU.bottom+4,104,20,.46);
    contactShadow(s,ST_SACK.x,ST_SACK.bottom+4,104,20,.44);
    var jarFull=d.foodStored&&(now-d.foodFxAt>=240);
    s.img(jarFull?'JarFull':'Jar',ST_JAR.x,ST_JAR.y,ST_JAR.w,ST_JAR.h);
    if(!d.foodStored){
        s.img('GrainPile',ST_PILE.x,ST_PILE.y,ST_PILE.w,ST_PILE.h);
    }else if(now-d.foodFxAt<260){
        var pa=1-(now-d.foodFxAt)/260;
        s.img('GrainPile',ST_PILE.x,ST_PILE.y+(1-pa)*8,ST_PILE.w*.94,ST_PILE.h*.94,{alpha:pa});
    }
    if(d.foodStored&&now-d.foodFxAt<560){
        var fu=clamp((now-d.foodFxAt)/560,0,1);
        for(var gi=0;gi<14;gi++){
            var t=clamp(fu*1.25-gi*.018,0,1);
            if(t<=0||t>=1)continue;
            var gx=lerp(ST_PILE.x-10+gi*3,ST_JAR.x-14+((gi*7)%30),t);
            var gy=lerp(ST_PILE.y-18,ST_JAR.y-96,Math.pow(t,.8))-Math.sin(Math.PI*t)*46;
            drawGrainDot(c,gx,gy,5.5,gi+t*5,1-t*.25);
        }
        var ga=Math.max(0,1-fu*2);
        if(ga>0){
            c.save();c.globalAlpha=ga*.75;c.strokeStyle='rgba(255,240,200,0.9)';c.lineWidth=2.6;
            c.beginPath();c.ellipse(ST_JAR.x,ST_JAR.y-98,32,10,0,0,Math.PI*2);c.stroke();c.restore();
        }
    }
    if(d.pour){
        var pp=pourPose(pour),douArt=s.art.DouFull;
        c.save();
        c.translate(pp.x,pp.y);c.rotate(pp.rot);
        if(douArt&&douArt.isReady())c.drawImage(douArt._canvas,-ST_DOU.w*pp.sc/2,-ST_DOU.h*pp.sc/2,ST_DOU.w*pp.sc,ST_DOU.h*pp.sc);
        c.restore();
    }else if(!d.douPoured){
        s.img('DouFull',ST_DOU.x,ST_DOU.y,ST_DOU.w,ST_DOU.h);
    }else{
        s.img('Dou',ST_DOU_EMPTY.x,ST_DOU_EMPTY.y,ST_DOU_EMPTY.w,ST_DOU_EMPTY.h);
    }
    if(d.bagTied){
        var ta=now-d.tieAt;
        var sq=ta<320?1-0.045*Math.sin(ta/320*Math.PI):1;
        var th=ST_TIED.h*sq,tw2=ST_TIED.w*(2-sq);
        var tcy=ST_TIED.bottom-0.43*th;
        s.img('SackTiedSeed',ST_TIED.x,tcy,tw2,th);
        if(ta<560){
            var ra=1-ta/560;
            c.save();c.globalAlpha=ra*.85;c.strokeStyle='rgba(255,242,205,0.95)';c.lineWidth=3;
            c.beginPath();c.ellipse(ST_TIED.x,ST_TIED.y-64,42+(1-ra)*30,12+(1-ra)*8,0,0,Math.PI*2);c.stroke();
            c.restore();
        }
    }else{
        var sc=1+0.05*bulge,sw2=ST_SACK.w*(1+0.03*bulge),sh2=ST_SACK.h*sc;
        var scy=ST_SACK.bottom-0.467*sh2;
        s.img('SackOpenFull',ST_SACK.x,scy,sw2,sh2);
    }
    if(d.pour){
        var streamIn=clamp((pour-.22)/.08,0,1)*(1-clamp((pour-.70)/.06,0,1));
        if(streamIn>0){
            var pp2=pourPose(pour);
            var mx=pp2.x+102*Math.sin(pp2.rot),my=pp2.y-102*Math.cos(pp2.rot);
            var tx=ST_SACK.x,ty=ST_SACK.y-64;
            drawGrainStream(c,mx,my,tx,ty,(mx+tx)/2,Math.min(my,ty)-74,now,streamIn);
        }
    }
}
var store={
    bg:'Table',title:'霜降 · 分储留春',
    enter:function(){this.clearMsg();},
    draw:function(){
        var s=this,d=s.data;
        drawStore(s);
        s.addHit(box(ST_JAR.x,ST_JAR.y,ST_JAR.w,ST_JAR.h),function(){
            if(d.foodStored){this.setMsg('寻常食谷已经封进陶仓了。');return;}
            storeFood(this);
        });
        if(!d.foodStored){
            s.addHit(box(ST_PILE.x,ST_PILE.y,150,100),function(){this.select('food','GrainPile');},{drag:true,tap:function(){storeFood(this);}});
        }
        if(!d.pour&&!d.douPoured){
            s.addHit(box(ST_DOU.x,ST_DOU.y+6,ST_DOU.w,ST_DOU.h),function(){
                if(!d.foodStored){this.setMsg('先点左下的寻常食谷，把它拨进陶仓封存。');return;}
                this.select('dou','DouFull');
            },{drag:true,tap:function(){startPour(this);}});
        }
        s.addHit(box(ST_SACK.x,ST_SACK.y+4,ST_SACK.w-10,ST_SACK.h-8),function(){
            if(d.bagTied)return;
            if(!d.foodStored){this.setMsg('先拨食谷入陶仓，再把这满斗新种倾进布袋。');return;}
            if(!d.douPoured){this.setMsg(d.pour?'木斗正倾种入袋……':'把中央这一斗新种倾进右边的留种布袋。');return;}
            tieBag(this);
        });
        if(d.douPoured&&!d.bagTied){
            var c=s._paint._context,pl=.5+.5*Math.sin(s.time/180);
            c.save();c.globalAlpha=.25+.35*pl;c.strokeStyle='rgba(255,242,205,0.95)';c.lineWidth=2.6;
            c.beginPath();c.ellipse(ST_SACK.x,ST_SACK.y-66,46,13,0,0,Math.PI*2);c.stroke();
            c.restore();
        }
    },
    tick:function(){
        var d=this.data,s=this,now=s.time,anim=false;
        if(d.pour){
            if(now-d.pour.t0>=d.pour.dur){
                d.pour=null;d.douPoured=true;d.bulge=1;d.bulgeAt=now;
                s.setMsg('种谷成束倾进布袋，轻点袋口把麻绳系紧。');
            }
            anim=true;
        }
        if(d.foodStored&&d.foodFxAt&&now-d.foodFxAt<600)anim=true;
        if(d.bagTied&&now-d.tieAt<600)anim=true;
        if(d.bulgeAt&&now-d.bulgeAt<700)anim=true;
        if(d.douPoured&&!d.bagTied&&now-(d.lastPulse||0)>110){d.lastPulse=now;anim=true;}
        if(d.demoKick&&this._demo&&!TouchInput.isPressed()&&!TouchInput.isTriggered()&&!TouchInput.isReleased()&&!Input.isPressed('ok')){
            d.demoKick=false;this._demo.lastInputAt=now-6000;this._demo.animStart=null;
        }
        if(d.done&&!d.completed&&now-d.doneAt>=1100){d.completed=true;s.complete();return;}
        if(anim&&now-(d.lastPaint||0)>33){d.lastPaint=now;s.draw();}
    },
    drop:function(x,y){
        var d=this.data;
        if(!this.holding)return;
        var id=this.holding.id;
        if(id==='food'){
            if(Y.hit(x,y,[ST_JAR.x-ST_JAR.w*.56,ST_JAR.y-ST_JAR.h*.56,ST_JAR.w*1.12,ST_JAR.h*1.12]))storeFood(this);
            else{this.holding=null;this._ghost.visible=false;this.setMsg('把寻常食谷拖进左边的食谷陶仓。');}
        }else if(id==='dou'){
            if(Y.hit(x,y,[ST_SACK.x-ST_SACK.w*.56,ST_SACK.y-ST_SACK.h*.56,ST_SACK.w*1.12,ST_SACK.h*1.12]))startPour(this);
            else{this.holding=null;this._ghost.visible=false;this.setMsg('把这满斗新种拖向右侧的留种布袋倾倒。');}
        }
    },
    key:function(){return false;},
    help:function(){this.setMsg('先拨食谷入左陶仓，再把中央满斗新种倾入右袋，最后轻点袋口系紧麻绳。');},
    demo:function(c,u,now,cycle){
        var d=this.data;
        if(d.pour||d.done)return false;
        var env=Y.demo.env(u,.08,.9);
        if(!d.foodStored){
            var t=Y.demo.ease(Y.demo.clamp(u/.74));
            var x=lerp(ST_PILE.x,ST_JAR.x,t),y=lerp(ST_PILE.y-6,ST_JAR.y-98,t)-Math.sin(Math.PI*t)*44;
            Y.demo.art(c,this.art.GrainPile,x,y,76,44,.6*env,Math.sin(Math.PI*t)*.14);
            var arr=Y.demo.clamp((u-.58)/.3);
            if(arr>0)Y.demo.ripple(c,ST_JAR.x,ST_JAR.y-90,38,arr,.58,'#8c6a44',.42);
            return true;
        }
        if(!d.douPoured){
            var t2=Y.demo.ease(Y.demo.clamp(u/.74));
            var x2=lerp(ST_DOU.x,ST_SACK.x-36,t2),y2=lerp(ST_DOU.y-10,ST_SACK.y-74,t2)-Math.sin(Math.PI*t2)*58;
            Y.demo.art(c,this.art.DouFull,x2,y2,132,132,.6*env,Math.sin(Math.PI*t2)*.55);
            var arr2=Y.demo.clamp((u-.6)/.3);
            if(arr2>0)Y.demo.ripple(c,ST_SACK.x,ST_SACK.y-60,46,arr2,.58,'#8c6a44',.44);
            return true;
        }
        if(!d.bagTied){Y.demo.doubleTap(c,ST_SACK.x,ST_SACK.y-62,28,u,.62);return true;}
        return false;
    },
    hint:'先拨食谷入左陶仓，再把中央满斗新种倾入右袋，最后轻点袋口系紧麻绳。'
};
function winter(s){
    s.wash('rgba(83,96,126,.20)');
    s.mat(300,448,360,190);
    contactShadow(s,416,566,58,12,.48);
    contactShadow(s,566,570,62,13,.48);
    s.img('SackTiedSeed',416,500,150,150);
    s.img('FilledDou',566,509,152,126);
}
Y.register(6,{
 npc:'Lu',place:'晒谷院',season:'霜降',startTag:'去晒谷',first:'dry',trailTone:'rgba(158,107,69,.15)',
 walkArt:'Yard',walkPoly:[[140,445],[855,445],[900,668],[75,668]],npcPos:[655,465,-1],heroPos:[250,565,1],
 obstacles:[[760,495,145,95]],propWalk:[752,536],
 art:['Yard','Table','Mat','Jar','JarFull','Sack','SackOpenFull','SackTiedSeed','GrainPile','Dou','DouFull','Gate','Cloth'],
 intro:[['陆伯','霜降后天凉，趁晴把新谷摊开晒透；翻一翻散散湿气，乌云来了先收回屋檐下。'],
     ['陆伯','谷晒干后，食谷拨进陶仓，满斗新种倾进布袋系紧绳，留作来年春种。'],
     ['小禾','我记得春天那一斗种，一定留得好好的。']],
 trailDraw:function(){
     V.drawGroundedItem(this._paint,this.art.Sack,805,523,103,125);
     V.drawGroundedItem(this._paint,this.art.Jar,859,552,86,81);
     this.addHit([752,460,152,135],function(){
         if(Y.near(this._hero.x,this._hero.y,752,536)<135)this.meet();
         else this.moveTo(752,536,this.meet);
     });
 },
 init:function(){return {inside:[true,true],wet:[2,2],turned:[false,false],day:0,demoKick:false,
     foodStored:false,foodFxAt:0,pour:null,douPoured:false,bulge:0,bulgeAt:0,bagTied:false,tieAt:0,done:false,doneAt:0,completed:false};},
 stages:{dry:dry,store:store,
     settled:Y.settlement('Room','留春 · 一斗种',function(){winter(this);},ch6Summary)}
});
}());