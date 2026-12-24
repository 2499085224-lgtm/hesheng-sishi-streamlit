/*:
 * @plugindesc 禾生四时 第四章「引水·护禾」。
 * @requiredAssets img/pictures/HeshengY_PumpFine
 * @requiredAssets img/pictures/HeshengY_PumpAxleFine
 * @requiredAssets img/pictures/HeshengY_PumpChainFine
 * @requiredAssets img/pictures/HeshengY_GateFine
 * @requiredAssets img/pictures/HeshengY_Weed1
 * @requiredAssets img/pictures/HeshengY_Weed2
 * @requiredAssets img/pictures/HeshengY_Weed3
 * @requiredAssets audio/se/Hesheng_WoodCreak
 * @requiredAssets audio/se/Hesheng_WoodPulley
 * @requiredAssets audio/se/Hesheng_WaterLift
 * @requiredAssets audio/se/Hesheng_GrassRustle
 * @requiredAssets audio/se/Hesheng_WoodMallet
 * @requiredAssets audio/se/Hesheng_TroughFlow
 */
(function(){
'use strict';
var Y=window.HeshengYear,V=window.HeshengVisual,P=window.HeshengPaddy;
var weeds=[[315,196],[560,197],[406,279],[656,282],[300,380],[557,463]];
var basins=[
 {p:[[253,198],[763,194],[796,267],[211,266]],g:[[195,249],[782,254]],rice:[493,231,410]},
 {p:[[206,304],[795,299],[826,388],[160,389]],g:[[156,365],[829,368]],rice:[492,348,510]},
 {p:[[154,436],[824,435],[858,536],[100,546]],g:[[105,508],[854,514]],rice:[487,487,622]}
];
var ch4Summary='草除了，水也会看了。脚踏翻车引水，晴天补、雨天排，禾苗才长得稳。';
function clamp(n,min,max){return Math.min(max,Math.max(min,n));}
function fill(count,value){var a=[];while(a.length<count)a.push(value);return a;}
function box(x,y,w,h){return [x-w/2,y-h/2,w,h];}
function cropRows(s){
    P.water(s,1);
    for(var i=0;i<30;i++){
        var f=P.pond(i);
        s.img('GreenRice',f.x,f.y-25,53+f.r*3,67+f.r*5,{flip:i%2===0});
    }
}
function optionalWeedPictures(){
    return ['Weed1','Weed2','Weed3'];
}
function drawMiniDial(c,x,y,r,t){
    c.save();c.globalAlpha=.96;
    c.fillStyle='rgba(248,236,210,.97)';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.strokeStyle='#8b6a45';c.lineWidth=1.3;c.stroke();
    for(var i=0;i<12;i++){
        var a=i*Math.PI/6,rr=r-3;
        c.beginPath();c.moveTo(x+Math.cos(a)*(rr-2.2),y+Math.sin(a)*(rr-2.2));c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);
        c.lineWidth=i%3?1:1.7;c.strokeStyle=i%3?'#9c7c55':'#6f5232';c.stroke();
    }
    var na=((t||0)/2600)%1*Math.PI*2-Math.PI/2;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(na)*(r-4.6),y+Math.sin(na)*(r-4.6));
    c.strokeStyle='#9e3323';c.lineWidth=2;c.stroke();
    c.fillStyle='#9e3323';c.beginPath();c.arc(x,y,2.1,0,Math.PI*2);c.fill();
    c.restore();
}
var pullSound;
function weedSound(){
    if(pullSound===undefined){
        pullSound='Hesheng_GrassRustle';
        try{
            if(Utils.isNwjs()){
                var fs=require('fs'),path=require('path');
                var base=path.resolve(StorageManager.localFileDirectoryPath(),'..','audio','se');
                var ext=AudioManager.audioFileExt();
                if(fs.existsSync(path.join(base,'Hesheng_WeedPull'+ext)))pullSound='Hesheng_WeedPull';
            }
        }catch(e){pullSound='Hesheng_GrassRustle';}
    }
    Y.tap(pullSound,18,92);
}
function pull(s,i,method){
    var d=s.data;
    if(d.weeds[i]||s.pending)return;
    if(d.weedSelected!==i){d.weedSelected=i;d.weedMethod=method;}
    if(method==='key'&&d.weedMethod==='mouse'&&d.weedTurns[i]===1)d.weedTurns[i]=0;
    d.weedMethod=method;
    d.weedTurns[i]++;
    d.weedFx={index:i,start:s.time};
    if(d.weedTurns[i]<3){s.clearMsg();s.draw();return;}
    d.weeds[i]=true;d.weedSelected=-1;
    var w=weeds[i];
    var popArt=s.art.Weed3&&s.art.Weed3.isReady()?'Weed3':s.art.Weed2&&s.art.Weed2.isReady()?'Weed2':'Weed';
    s.animate(popArt,w[0],w[1]-16,54,450,-.24);
    weedSound();
    var count=s.data.weeds.filter(Boolean).length;
    s.clearMsg();
    s.draw();
    if(count===6){
        s.data.cornClean=true;
        s.wait(2040,'大暑前后 · 河水渐低',function(){
            this.dialogue([['小禾','这几日没下雨，田里的水快干了。'],
                ['阿婶','大暑天热少雨，河水渐低，得赶紧把水引上来。'],
                ['阿婶','脚踏翻车就在河岸架着，上去踩动轮轴，把水送进田里。']],
                function(){this.show('pedal');});
        });
    }
}

// 新翻车底图（HeshengY_PumpFine）槽位：左下溪口 → 右上车轴，木叶板与水流沿槽动态贴合
var PUMP_A=[138,608],PUMP_B=[616,344];
var PUMP_DX=PUMP_B[0]-PUMP_A[0],PUMP_DY=PUMP_B[1]-PUMP_A[1];
var PUMP_LEN=Math.sqrt(PUMP_DX*PUMP_DX+PUMP_DY*PUMP_DY);
var PUMP_UX=PUMP_DX/PUMP_LEN,PUMP_UY=PUMP_DY/PUMP_LEN;
var PUMP_NX=-PUMP_UY,PUMP_NY=PUMP_UX;
var PUMP_ANG=Math.atan2(PUMP_DY,PUMP_DX);
var PUMP_TROUGH=[[122,586],[596,328],[636,346],[158,624]];
function pumpClip(c){
    c.beginPath();
    c.moveTo(PUMP_TROUGH[0][0],PUMP_TROUGH[0][1]);
    for(var i=1;i<PUMP_TROUGH.length;i++)c.lineTo(PUMP_TROUGH[i][0],PUMP_TROUGH[i][1]);
    c.closePath();c.clip();
}
function pumpArt(s){
    var c=s._paint._context,d=s.data,now=s.time;
    var phase=clamp(((d.liftUntil||0)-now)/395,0,1);
    var prog=clamp((d.beats-phase)/6,0,1);
    c.save();
    pumpClip(c);
    // 木叶板链条：整图随槽倾角旋转，在槽腔内循环上移
    var chain=s.art.PumpChainFine;
    if(chain&&chain.isReady()){
        var cw=560,ch=192,rolling=(d.beats<6&&(phase>0||now<(d.pressUntil||0)+220))?now/9000:0,off=((prog*1.8+rolling)%1)*cw;
        c.save();
        c.translate(378,476);c.rotate(PUMP_ANG);
        c.globalAlpha=.96;
        for(var t=-1;t<=1;t++)c.drawImage(chain._canvas,-cw/2+t*cw+off,-ch/2,cw,ch);
        c.restore();
    }
    // 槽内水位随有效踩踏抬升，水光顺着槽向槽口流
    var fill=0.05+0.95*prog;
    var g=c.createLinearGradient(PUMP_A[0],PUMP_A[1],PUMP_B[0],PUMP_B[1]);
    g.addColorStop(0,'rgba(112,176,188,0.42)');
    g.addColorStop(1,'rgba(158,212,210,0.26)');
    c.globalAlpha=1;c.fillStyle=g;
    c.beginPath();
    c.moveTo(PUMP_A[0]+PUMP_NX*20,PUMP_A[1]+PUMP_NY*20);
    c.lineTo(PUMP_A[0]+PUMP_UX*PUMP_LEN*fill+PUMP_NX*20,PUMP_A[1]+PUMP_UY*PUMP_LEN*fill+PUMP_NY*20);
    c.lineTo(PUMP_A[0]+PUMP_UX*PUMP_LEN*fill-PUMP_NX*20,PUMP_A[1]+PUMP_UY*PUMP_LEN*fill-PUMP_NY*20);
    c.lineTo(PUMP_A[0]-PUMP_NX*20,PUMP_A[1]-PUMP_NY*20);
    c.closePath();c.fill();
    c.strokeStyle='rgba(238,252,250,0.55)';c.lineWidth=1.6;c.lineCap='round';
    for(var i=0;i<4;i++){
        var hf=((now/1000*0.38+i*0.25)%1)*fill;
        var hx=PUMP_A[0]+PUMP_UX*PUMP_LEN*hf,hy=PUMP_A[1]+PUMP_UY*PUMP_LEN*hf;
        c.beginPath();
        c.moveTo(hx-PUMP_NX*9-PUMP_UX*8,hy-PUMP_NY*9-PUMP_UY*8);
        c.lineTo(hx+PUMP_NX*9+PUMP_UX*8,hy+PUMP_NY*9+PUMP_UY*8);
        c.stroke();
    }
    c.restore();
    // 车轴与脚踏：整图挂载在右上轴位，随踩踏转动
    var spin=prog*4.8;
    s.img('PumpAxleFine',618,322,180,180,{rotate:spin});
    // 入水口涟漪
    var ia=(now%900)/900;
    c.save();
    c.globalAlpha=.30*(1-ia)+phase*.30;
    c.strokeStyle='#eaf8f5';c.lineWidth=1.6;
    c.beginPath();c.ellipse(PUMP_A[0]-8,PUMP_A[1]+14,20+ia*26,6+ia*7,0,0,Math.PI*2);c.stroke();
    c.restore();
    // 踩下瞬间：槽口水花
    if(phase>0&&d.beats>=5){
        var age=1-phase,t=age*0.40;
        c.save();
        c.globalAlpha=Math.min(1,phase*1.8);
        c.fillStyle='rgba(236,250,250,0.92)';
        for(var j=0;j<7;j++){
            var vx=150+j*13,vy=-84+j*7;
            var dx=PUMP_B[0]+6+vx*t,dy=PUMP_B[1]-6+vy*t+0.5*560*t*t;
            c.beginPath();c.ellipse(dx,dy,2.6-age*1.1,1.7-age*.6,-.5,0,Math.PI*2);c.fill();
        }
        c.restore();
    }
    // 水足之后：槽口清水沿田渠向右涌出
    if(d.beats>=6||phase>0&&d.beats>=5){
        var wa=d.beats>=6?.82:Math.min(1,phase*1.9);
        c.save();
        c.globalAlpha=wa;
        var wg=c.createLinearGradient(628,350,940,384);
        wg.addColorStop(0,'rgba(210,245,245,0.92)');
        wg.addColorStop(1,'rgba(164,216,214,0.30)');
        c.fillStyle=wg;
        c.beginPath();c.moveTo(628,350);
        c.quadraticCurveTo(762,344,940,384);
        c.lineTo(940,396);c.quadraticCurveTo(762,362,634,362);
        c.closePath();c.fill();
        c.strokeStyle='rgba(244,254,252,0.92)';c.lineWidth=2.4;c.lineCap='round';
        c.beginPath();c.moveTo(628,350);c.quadraticCurveTo(762,344,940,384);c.stroke();
        c.lineWidth=1.2;c.globalAlpha=wa*.55;
        for(var q=0;q<5;q++){
            c.beginPath();c.ellipse(668+q*58,356+q*6.2,17+q*2,4.5+q*.5,-.06,0,Math.PI*2);c.stroke();
        }
        c.restore();
    }
    s._paint._setDirty();
}

function pedal(s){
    var d=s.data;
    if(s.time<d.pressUntil||d.beats>=6)return;
    var beat=(s.time%1500)/1500;
    var valid=d.easy||beat>=.40&&beat<=.70;
    d.pressUntil=s.time+395;
    Y.tap('Hesheng_WoodPulley',24,96);
    if(valid){
        d.beats++;d.liftUntil=s.time+395;
        Y.tap('Hesheng_WaterLift',26,100);
        
        s.clearMsg();
        s.draw();
    }else s.setMsg('踩踏未合节拍，待游标走到青色区再踩，叶板才能稳稳提水。');
    if(d.beats===6){
        s.wait(1120,'河水送上田边',function(){
            this.dialogue([['阿婶','水送上来啦，接着看哪块田缺水。']],function(){this.show('irrigate');});
        });
    }
}
function resetIrrigation(d,rain){
    d.levels=rain?[4,4,3]:[0,1,1];
    d.inlet=fill(3,false);d.outlet=fill(3,false);
    d.rain=rain;d.round=0;
}
function levelsGood(levels){return levels.every(function(x){return x>=2&&x<=3;});}
var irrigationCue={
    dry:'翻车有来水，田里露泥纹。动闸后，推进时辰看水势。',
    rain:'雨停了，水漫禾根，有田却正好。动闸后，推进时辰看水势。'
};
function runRound(s){
    var d=s.data;
    if(s.pending||d.finished||d.weatherStart)return;
    d.round++;
    d.levels=window.HeshengWaterRules.next(d.levels,d.inlet,d.outlet,d.rain);
    Y.tap('Hesheng_TroughFlow',20,96);
    if(levelsGood(d.levels)){
        if(!d.rain){
            d.raining=true;d.weatherStart=s.time||1;d.weatherFilled=false;AudioManager.playSe({name:'Hesheng_DistantThunder',volume:26,pitch:100,pan:0});AudioManager.playBgs({name:'Hesheng_RainLoop',volume:14,pitch:100,pan:0});s.clearMsg();s.draw();
        }else{
            d.finished=true;
            if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('water');
            s.dialogue([['小禾','旱时要引，雨多时要排。同一块田，得看天办事。'],
                ['阿婶','会看水，也就会护禾了。']],s.complete);
        }
    }else{
        var high=d.levels.some(function(v){return v===4;});
        var low=d.levels.some(function(v){return v<2;});
        var correct=d.levels.every(function(v,i){return d.inlet[i]===(v<2)&&d.outlet[i]===(v>3);});
        var shut=d.levels.some(function(v,i){return v>=2&&v<=3&&(d.inlet[i]||d.outlet[i]);});
        s.setMsg(correct?'闸已开好，再过一阵看水位。':shut?'水已适宜的田先关闸，让缺水的田接着进水。':high&&low?'三田水深不均，偏干田开进水闸、积水田开排水闸。':high?'仍有田块积水易涝，请打开对应的排水闸。':'仍有田块偏干失水，请打开对应的进水闸。');
    }
}
function gateFlow(s,k,side,g,q,v){
    var d=s.data,c=s._paint._context,now=s.time;
    var open=side===0?d.inlet[k]:d.outlet[k];
    if(!open)return;
    var flash=d.gateFlash&&d.gateFlash.k===k&&d.gateFlash.side===side?Math.max(0,1-(now-d.gateFlash.start)/900):0;
    var x1,y1,x2,y2;
    if(side===0){x1=g[0][0]+22;y1=g[0][1]+2;x2=q[0]-88;y2=q[1]+10;}
    else{x1=q[0]+70;y1=q[1]+20;x2=g[1][0]-14;y2=g[1][1]+10;}
    c.save();
    c.globalAlpha=.52+flash*.42;
    c.strokeStyle='rgba(126,190,184,.88)';
    c.lineWidth=2.4+flash*2.6;
    c.setLineDash([11,8]);
    c.lineDashOffset=-(now/52)%19;
    c.beginPath();c.moveTo(x1,y1);
    c.quadraticCurveTo((x1+x2)/2,y1+Math.sin(now/240)*7+(side===0?26:-22),x2,y2);
    c.stroke();
    c.setLineDash([]);
    if(flash>0){
        c.globalAlpha=flash*.26;c.fillStyle='#9fd3cb';
        c.beginPath();c.ellipse(q[0],q[1]+6,q[2]*.36,48,0,0,Math.PI*2);c.fill();
    }
    c.restore();
    s.img('Ripple',x2,y2,88+flash*34,19,{alpha:.66+flash*.2});
}
function advanceRound(s){
    if(s._sundial||s.pending||s.data.finished||s.data.weatherStart)return;
    Y.tap('Hesheng_WoodPulley',16,88);
    s.sundial(function(){runRound(this);},1200);
}
function drawBasins(s,final){
    var d=s.data;
    var names=['上田','中田','下田'];
    for(var i=0;i<3;i++)(function(k){
        var v=final?2:d.levels[k],b=basins[k],g=b.g;
        if(v)s.paintClippedPicture('Pool',b.p,.27+v*.16);
        if(v===4)s.paintClippedPicture('Pool',b.p,.78);
        var q=b.rice;
        for(var j=0;j<5;j++){
            var x=q[0]-q[2]*.34+j*q[2]*.17;
            s.img('GreenRice',x,q[1]+3,40+k*9,v===4?35+k*7:55+k*8,{alpha:v===0?.58:.92,filter:v===0?'sepia(.55)':'none'});
        }
        if(v>=2)s.img('Ripple',q[0]-13,q[1]+13,148+k*14,18,{alpha:v===4?.8:.46});
        if(!final)gateFlow(s,k,0,g,q,v);
        if(!final)gateFlow(s,k,1,g,q,v);
        for(var a=0;a<2;a++)(function(side){
            var xy=g[side],which=side===0?'inlet':'outlet',up=!final&&d[which][k];
            var artWidth=66+k*9;
            s.img('GateFine',xy[0],xy[1]-(up?18:0),86+k*6,64+k*4,{rotate:side?.08:-.07,alpha:up?.88:1});
            if(!final){
                s.addHit(box(xy[0],xy[1],124+k*10,92),function(){
                    var on=!d[which][k];
                    d[which][k]=on;
                    d.gateFlash={k:k,side:side,start:this.time};
                    Y.tap('Hesheng_WoodMallet',18,88);
                    this.animate('Ripple',xy[0],xy[1],92,460);
                    this.setMsg(on?(side===0?'进水闸已开，水正沿渠流进'+names[k]+'。':'排水闸已开，'+names[k]+'的积水正往外退。'):
                        (side===0?'进水闸已合，渠水停在闸外。':'排水闸已合，田水留在田里。'));
                    this.draw();
                });
            }
        }(a));
        if(!final)s.word(names[k]+' · '+(v===4?'积水':v<2?'偏干':'适宜'),q[0]-96,q[1]+26,192,34,22,{align:'center',outline:true});
    }(i));
    if(!final&&!d.rain&&!d.raining){
        var sun=s._paint._context,glow=sun.createRadialGradient(786,50,10,786,50,410);
        glow.addColorStop(0,'rgba(255,224,157,.32)');glow.addColorStop(1,'rgba(255,223,165,0)');
        sun.save();sun.fillStyle=glow;sun.fillRect(0,0,960,720);sun.restore();
    }
    if(d.rain&&!d.raining&&!final)s.wash('rgba(200,213,201,.12)');
    if(d.raining){
        var elapsed=s.time-d.weatherStart,shade=elapsed<1250?Math.min(1,elapsed/450):Math.max(0,1-(elapsed-1250)/850);
        s.wash('rgba(59,80,98,'+(0.35*shade)+')');
        var c=s._paint._context;
        c.save();c.strokeStyle='rgba(221,235,236,.53)';c.lineWidth=1.4;
        c.globalAlpha=shade;
        for(var i=0;i<38;i++){
            var x=(i*107+24)%960,y=(i*133+Math.floor(elapsed*.25))%636;
            c.beginPath();c.moveTo(x,y);c.lineTo(x-9,y+21);c.stroke();
        }
        c.restore();
    }
}
var stages={
    weed:{
        bg:'Plant',title:'夏至 · 顺行耘草',
        enter:function(){this.clearMsg();if(!this.data.weedGuided){this.data.weedGuided=true;this.dialogue([['阿婶','选中杂草后按三下空格，或连点三下，把根一同拔出。']]);}},
        draw:function(){
            var s=this,d=this.data;
            cropRows(this);
            weeds.forEach(function(p,i){
                if(d.weeds[i])return;
                var turns=d.weedTurns[i];
                var hasW3=!!(s.art.Weed3&&s.art.Weed3.isReady());
                var name=turns===0?'Weed1':turns===1?'Weed2':(hasW3?'Weed3':'Weed2');
                if(!s.art[name])name='Weed';
                var wy=p[1]-(turns===1?5:turns===2?16:0);
                var ww=turns===0?50:turns===2&&hasW3?54:55;
                var wh=turns===0?43:turns===2&&hasW3?60:48;
                var rot=turns===1?-.14:turns===2?.10:0;
                if(turns>=1)s.img('Ripple',p[0],p[1]+13,44,12,{alpha:turns===1?.45:.34});
                s.object(name,p[0],wy,ww,wh,function(){pull(this,i,'mouse');},{rotate:rot});
                if(d.weedSelected===i)s.img('Ripple',p[0],p[1]+17,58,14,{alpha:.48});
            });
            var fx=d.weedFx;
            if(fx&&s.time-fx.start<260){
                var pos=weeds[fx.index],c=s._paint._context,u=(s.time-fx.start)/260;
                s.img('Ripple',pos[0],pos[1]+13,40+u*20,11+u*4,{alpha:(1-u)*.62});
                c.save();c.fillStyle='rgba(123,85,48,'+(1-u)*.65+')';
                for(var n=0;n<5;n++){var dx=(n-2)*(4+u*5),dy=-Math.sin(u*Math.PI)*(4+Math.abs(n-2)*3);c.beginPath();c.arc(pos[0]+dx,pos[1]+12+dy,2.2-u,0,Math.PI*2);c.fill();}c.restore();
            }
        },
        tick:function(){var fx=this.data.weedFx;if(!fx)return;if(this.time-fx.start>=260)this.data.weedFx=null;this.draw();},
        key:function(){if(Input.isTriggered('ok')&&this.data.weedSelected>=0){pull(this,this.data.weedSelected,'key');return true;}return false;},
        ground:function(x,y){
            if(Y.hit(x,y,[130,84,699,505]))this.setMsg('这株是稻禾而非杂草，请沿行间找低矮阔叶杂草。');
        },
        help:function(){
            var i=this.data.weeds.indexOf(false);
            if(i>=0)this.animate('Ripple',weeds[i][0],weeds[i][1]+14,52,1200);
        },
        demo:function(c,u,now,cycle){
            var d=this.data;
            var idx=d.weeds.indexOf(false);
            if(idx<0)return false;
            var p=weeds[idx];
            var env=Y.demo.env(u,.04,.96);
            var k=(u*3)%1;
            var sc=1+.26*Math.sin(Math.PI*k);
            Y.demo.ring(c,p[0],p[1]+4,24*sc,11*sc,.56*env,'#2f5b3a',2.2);
            Y.demo.ring(c,p[0],p[1]+4,14*sc,6*sc,.48*env,'rgba(255,247,220,0.95)',1.2);
            Y.demo.ripple(c,p[0],p[1]+4,34,k,.64*env,'#2f5b3a',.42);
            return true;
        }
    },
    pedal:{
        bg:'PumpFine',title:'大暑 · 踏翻车提水',
        enter:function(){this.clearMsg();},
        draw:function(){
            pumpArt(this);
            var track=this._hud;
            var p=this.paper.speaker;
            track.blt(p,0,0,p.width,p.height,392,574,274,40);
            if(!this.data.easy){
                track.gradientFillRect(433,590,187,6,'rgba(116,82,49,.34)','rgba(116,82,49,.55)');
                track.fillRect(508,589,56,8,'#6c9055');
                track.fillRect(432+188*(this.time%1500)/1500,584,3,20,'#9a4429');
            }
            this.word(this.data.beats+'/6',640,578,76,30,22,{outline:true,align:'left'});
            this.button('踩踏',744,642,176,50,function(){pedal(this);});
            this.button(this.data.easy?'切换节奏':'切换普通',749,575,170,45,function(){
                this.data.easy=!this.data.easy;this.clearMsg();this.draw();
            },true);
            this.addHit([548,262,208,150],function(){pedal(this);});
        },
        tick:function(){if(this.time-(this.data.lastPedalPaint||0)>57){this.data.lastPedalPaint=this.time;this.draw();}},
        key:function(){if(Input.isTriggered('ok')){pedal(this);return true;}return false;},
        demo:function(c,u,now,cycle){
            var d=this.data;
            if(d.beats>=6)return false;
            var px=652,py=338;
            if(d.easy){
                Y.demo.tap(c,px,py,38,u,.58);
                return true;
            }
            var beat=(now%1500)/1500;
            if(beat>=.40&&beat<=.70){
                var p=(beat-.40)/.30;
                Y.demo.ripple(c,px,py,42,p,.66,'#3c7a6a');
                c.save();
                c.globalAlpha=Y.demo.alpha(.6*Math.sin(Math.PI*p)*(1-p*.4));
                c.fillStyle='rgba(255,244,210,0.95)';
                c.beginPath();
                c.arc(px,py,10,0,Math.PI*2);
                c.fill();
                c.restore();
                return true;
            }
            return false;
        },
        hint:'踩动脚蹬带起木叶板，把低处河水沿木槽托上田边。'
    },
    irrigate:{
        bg:'Irrigate',title:'旱时 · 看三田引水',
        enter:function(){this.clearMsg();},
        draw:function(){
            drawBasins(this,false);
            if(this.data.raining){this.targets=[];return;}
            this.button('本段重来',562,642,152,46,function(){
                resetIrrigation(this.data,this.data.rain);this.clearMsg();this.draw();
            },true);
            this.button('推进时辰',780,642,148,48,function(){advanceRound(this);});
            drawMiniDial(this._hud._context,797,666,12,this.time);
        },
        tick:function(){
            var d=this.data;if(!d.raining)return;
            var elapsed=this.time-d.weatherStart;
            if(elapsed>=1100&&!d.weatherFilled){resetIrrigation(d,true);d.weatherFilled=true;}
            if(elapsed>=2100){d.raining=false;d.weatherStart=0;AudioManager.playBgs({name:'Hesheng_SummerCicada',volume:14,pitch:100,pan:0});this.dialogue([['阿婶','雨过田满，该开排水闸了。']],function(){this.draw();});return;}
            if(this.time-(d.lastWeatherPaint||0)>60){d.lastWeatherPaint=this.time;this.draw();}
        },
        key:function(){
            if(Input.isTriggered('pagedown')){advanceRound(this);return true;}
            return false;
        },
        demo:function(c,u,now,cycle){
            var d=this.data;
            if(d.raining||d.finished)return false;
            var target=null,i,g,lv;
            for(i=0;i<3&&!target;i++){
                lv=d.levels[i];g=basins[i].g;
                if(lv<2&&!d.inlet[i])target=g[0];
                else if(lv>3&&!d.outlet[i])target=g[1];
            }
            if(!target){
                for(i=0;i<3&&!target;i++){
                    lv=d.levels[i];g=basins[i].g;
                    if(!d.rain&&d.inlet[i]&&lv>=3)target=g[0];
                    else if(d.outlet[i]&&lv<=2)target=g[1];
                }
            }
            if(target){
                Y.demo.tap(c,target[0],target[1]+4,34,u,.62);
                return true;
            }
            Y.demo.tap(c,854,666,30,u,.56);
            return true;
        },
        hint:'点木闸即见水流方向；开启后再推进时辰，水势才会变。要让三田同时适宜。'
    },
    settled:Y.settlement('Irrigate','护禾 · 夏水有度',function(){drawBasins(this,true);},ch4Summary)
};
Y.register(4,{
 npc:'Aunt',place:'夏田',season:'夏至',startTag:'沿行间看看',first:'weed',stages:stages,propWalk:[295,535],walkArt:'WalkSummer4',sound:'Hesheng_SummerCicada',
 walkPoly:[[225,495],[585,495],[645,668],[160,668]],npcPos:[515,525,-1],heroPos:[280,590,1],
 trailTone:'rgba(110,141,74,.13)',
 art:['Plant','Aunt','GreenRice','Weed','Pump','PumpFine','PumpAxleFine','PumpChainFine','GateFine','Irrigate'].concat(optionalWeedPictures()),
 intro:[['阿婶','夏至后禾苗渐旺，杂草也冒头了。顺着行间拔草，别伤了青禾。'],['小禾','真的有一条一条的路！'],
     ['阿婶','河岸的脚踏翻车已经架好，旱时踩水入田；雨多了再开闸排水。']],
 trailDraw:function(){
     var weedArt=this.art.Weed1&&this.art.Weed1.isReady()?this.art.Weed1:this.art.Weed;
     V.drawGroundedItem(this._paint,this.art.GreenRice,234,510,96,56);
     V.drawGroundedItem(this._paint,weedArt,248,520,56,48);
     this.addHit([180,476,120,80],function(){
         if(Y.near(this._hero.x,this._hero.y,295,535)<135)this.meet();
         else this.moveTo(295,535,this.meet);
     });
 },
 init:function(){
    var d={weeds:fill(6,false),weedTurns:fill(6,0),weedSelected:-1,weedMethod:'',beats:0,easy:false,pressUntil:0,gateFlash:null};
    resetIrrigation(d,false);return d;
 }
});
}());
