/*:
 * @plugindesc 禾生四时 第四章「引水·护禾」。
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
var parts=[
 {name:'Flume',label:'木槽',home:[604,566,114,96],where:[494,314,480,360]},
 {name:'Axle',label:'脚蹬轮轴',home:[726,548,110,80],where:[699,206,146,100]},
 {name:'Chain',label:'循环木叶板',home:[848,566,118,86],where:[506,294,464,196]}
];
var basins=[
 {p:[[253,198],[763,194],[796,267],[211,266]],g:[[195,249],[782,254]],rice:[493,231,410]},
 {p:[[206,304],[795,299],[826,388],[160,389]],g:[[156,365],[829,368]],rice:[492,348,510]},
 {p:[[154,436],[824,435],[858,536],[100,546]],g:[[105,508],[854,514]],rice:[487,487,622]}
];
var ch4Summary='草除了，水也会看了。脚踏翻车引水，晴天补、雨天排，禾苗才长得稳。';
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
                ['陆伯','大暑天热少雨，河水渐低，得赶紧把水引上来。'],
                ['陆伯','脚踏翻车送水上田；若雨多了，记得开闸排水。']],
                function(){this.show('assemble');});
        });
    }
}
function setPart(s,x,y){
    var sel=s.holding&&s.holding.id;
    if(typeof sel!=='number')return;
    var p=parts[sel],w=p.where;
    var accept=sel===1?Y.hit(x,y,box(w[0],w[1],170,108)):Y.hit(x,y,box(w[0],w[1],w[2]*.70,w[3]*.66));
    if(!accept){s.setMsg('接口不合：木槽低端挨河、轮轴居上、叶板绕槽。');return;}
    s.data.parts[sel]=true;s.holding=null;
    Y.tap('Hesheng_WoodMallet',20,90);
    s.animate(p.name,w[0],w[1]-7,sel===1?88:154,320);
    s.clearMsg();
    s.draw();
    if(s.data.parts.every(Boolean)){
        Y.tap('Hesheng_WoodCreak',18,96);
        s.dialogue([['陆伯','踩动轮轴，叶板跟着转，把水一段一段送上去。']],
            function(){this.show('pedal');});
    }
}
function drawJoineryGlow(s,i,highlighted){
    var c=s._paint._context;
    var pulse=0.5+0.5*Math.sin(s.time*0.005);
    var strokeA=highlighted?(0.72+0.24*pulse):(0.34+0.12*pulse);
    var fillA=highlighted?0.18:0.06;
    c.save();
    var drawRing=function(cx,cy,rx,ry,rot){
        c.save();c.translate(cx,cy);if(rot)c.rotate(rot);
        c.fillStyle='rgba(250, 218, 134, '+fillA.toFixed(2)+')';
        c.strokeStyle='rgba(232, 184, 86, '+strokeA.toFixed(2)+')';
        c.lineWidth=highlighted?3:1.8;
        c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.fill();c.stroke();
        c.beginPath();c.ellipse(0,0,rx*0.60,ry*0.60,0,0,Math.PI*2);
        c.strokeStyle='rgba(255, 240, 188, '+(strokeA*0.85).toFixed(2)+')';
        c.lineWidth=highlighted?1.8:1.1;c.stroke();
        c.restore();
    };
    if(i===0){
        if(highlighted){
            c.save();
            c.setLineDash([8,6]);
            c.beginPath();c.moveTo(275,405);c.lineTo(515,285);c.lineTo(699,206);
            c.strokeStyle='rgba(238, 192, 96, '+(0.58+0.24*pulse).toFixed(2)+')';
            c.lineWidth=3.2;c.stroke();
            c.restore();
        }
        drawRing(331,372,25,15,-0.44);
        drawRing(699,206,23,14,-0.44);
    }else if(i===1){
        drawRing(699,206,33,23,-0.12);
    }else{
        if(highlighted){
            c.save();
            c.setLineDash([7,6]);
            c.beginPath();c.ellipse(518,290,158,24,-0.44,0,Math.PI*2);
            c.strokeStyle='rgba(238, 192, 96, '+(0.54+0.24*pulse).toFixed(2)+')';
            c.lineWidth=2.6;c.stroke();
            c.restore();
        }
        drawRing(518,290,28,18,-0.44);
    }
    c.restore();
    s._paint._setDirty();
}
function pumpArt(s,assembled){
    var order=[0,1,2];
    order.forEach(function(i){
        var p=parts[i],q=p.where;
        var active=assembled||s.data.parts[i];
        var pressing=assembled&&s.time<s.data.pressUntil;
        var swing=pressing?Math.sin((s.data.pressUntil-s.time)/395*Math.PI):0;
        var x=q[0]+(i===2?swing*13:0),y=q[1]+(i===2?-swing*11:0);
        if(active){
            var rot=i===1?swing*.21:(i===2?-0.13:0);
            s.img(p.name,x,y,q[2],q[3],{alpha:1,rotate:rot});
        }else{
            drawJoineryGlow(s,i,!!(s.holding&&s.holding.id===i));
        }
    });
    if(assembled&&s.data.beats>0){
        s.img('Ripple',430,340,156,27,{alpha:.77,rotate:-.44});
        s.img('Ripple',585,265,183,30,{alpha:Math.min(1,.40+s.data.beats*.11),rotate:-.44});
        if(s.data.beats>=4)s.img('Ripple',742,212,127,27,{alpha:.78});
    }
}
function pedal(s){
    var d=s.data;
    if(s.time<d.pressUntil||d.beats>=6)return;
    var beat=(s.time%1500)/1500;
    var valid=d.easy||beat>=.40&&beat<=.70;
    d.pressUntil=s.time+395;
    Y.tap('Hesheng_WoodPulley',24,96);
    if(valid){
        d.beats++;
        Y.tap('Hesheng_WaterLift',26,100);
        s.animate('Ripple',585,265,145,540,-.44);
        s.clearMsg();
        s.draw();
    }else s.setMsg('踩踏未合节拍，待游标走到青色区再踩，叶板才能稳稳提水。');
    if(d.beats===6){
        s.wait(1120,'河水送上田边',function(){
            this.dialogue([['陆伯','水送上来啦，接着看哪块田缺水。']],function(){this.show('irrigate');});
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
    dry:'翻车有来水，田里露泥纹。动闸后，下一回合看水势。',
    rain:'雨停了，水漫禾根，有田却正好。下一回合看水势。'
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
                ['陆伯','会看水，也就会护禾了。']],s.complete);
        }
    }else{
        var high=d.levels.some(function(v){return v===4;});
        var low=d.levels.some(function(v){return v<2;});
        s.setMsg(high&&low?'三田水深不均，偏干田开进水闸、积水田开排水闸。':high?'仍有田块积水易涝，请打开对应的排水闸。':'仍有田块偏干失水，请打开对应的进水闸。');
    }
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
        if(d.inlet[k]&&!d.rain&&!final)s.img('Ripple',g[0][0]+38,g[0][1],96,22,{alpha:.76});
        if(d.outlet[k]&&!final)s.img('Ripple',g[1][0]-10,g[1][1]+17,84,21,{alpha:.76,rotate:.63});
        for(var a=0;a<2;a++)(function(side){
            var xy=g[side],which=side===0?'inlet':'outlet',up=!final&&d[which][k];
            var artWidth=66+k*9;
            s.img('Gate',xy[0],xy[1]-(up?15:0),artWidth,up?12:31,{rotate:side?.16:-.13,alpha:up?.78:1});
            if(!final){
                s.addHit(box(xy[0],xy[1],91+k*8,65),function(){
                    d[which][k]=!d[which][k];Y.tap('Hesheng_WoodMallet',18,88);
                    this.clearMsg();this.draw();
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
        }
    },
    assemble:{
        bg:'Pump',title:'大暑 · 认识脚踏翻车',
        enter:function(){this.clearMsg();},
        draw:function(){
            var s=this;
            pumpArt(this,false);
            V.drawGroundedMat(this._paint,this.art.Mat,520,444,408,246);
            if(this.holding&&typeof this.holding.id==='number'){
                var p=parts[this.holding.id].where;
                this.addHit(box(p[0],p[1],p[2]*.71,p[3]*.71),function(x,y){setPart(this,x,y);});
            }
            parts.forEach(function(p,i){
                if(s.data.parts[i])return;
                var h=p.home;
                s.object(p.name,h[0],h[1],h[2],h[3],function(){this.select(i,p.name);},{
                    drag:true,grounded:true,hit:[h[0]-h[2]*.52,h[1]-h[3]*.52,h[2]*1.04,h[3]*1.04]
                });
            });
        },
        tick:function(){
            if(this.time-(this.data.lastGlowPaint||0)>70){
                this.data.lastGlowPaint=this.time;
                this.draw();
            }
        },
        drop:function(x,y){setPart(this,x,y);},
        ground:function(x,y){if(this.holding)setPart(this,x,y);},
        hint:'木槽低端挨河；带脚蹬的轴放在高端；叶板绕轴并贴着木槽。'
    },
    pedal:{
        bg:'Pump',title:'大暑 · 踏翻车提水',
        enter:function(){this.clearMsg();},
        draw:function(){
            pumpArt(this,true);
            var track=this._hud;
            var p=this.paper.speaker;
            track.blt(p,0,0,p.width,p.height,392,574,274,40);
            if(!this.data.easy){
                track.gradientFillRect(433,590,187,6,'rgba(116,82,49,.34)','rgba(116,82,49,.55)');
                track.fillRect(508,589,56,8,'#6c9055');
                track.fillRect(432+188*(this.time%1500)/1500,584,3,20,'#9a4429');
            }
            this.word('入水 '+this.data.beats+' / 6',226,576,154,36,22,{outline:true,align:'right'});
            this.button('踩踏',744,642,176,50,function(){pedal(this);});
            this.button(this.data.easy?'改用节奏':'普通踩踏',749,575,170,45,function(){
                this.data.easy=!this.data.easy;this.clearMsg();this.draw();
            },true);
            this.addHit([620,148,158,118],function(){pedal(this);});
        },
        tick:function(){if(this.time-(this.data.lastPedalPaint||0)>57){this.data.lastPedalPaint=this.time;this.draw();}},
        key:function(){if(Input.isTriggered('ok')){pedal(this);return true;}return false;},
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
            this.button('下一回合',736,642,186,48,function(){runRound(this);});
        },
        tick:function(){
            var d=this.data;if(!d.raining)return;
            var elapsed=this.time-d.weatherStart;
            if(elapsed>=1100&&!d.weatherFilled){resetIrrigation(d,true);d.weatherFilled=true;}
            if(elapsed>=2100){d.raining=false;d.weatherStart=0;AudioManager.playBgs({name:'Hesheng_SummerCicada',volume:14,pitch:100,pan:0});this.dialogue([['陆伯','雨过田满，该开排水闸了。']],function(){this.draw();});return;}
            if(this.time-(d.lastWeatherPaint||0)>60){d.lastWeatherPaint=this.time;this.draw();}
        },
        key:function(){if(Input.isTriggered('pagedown')){runRound(this);return true;}return false;},
        hint:'木闸是收放水的开关，推进回合才变水势。要让三田同时适宜。'
    },
    settled:Y.settlement('Irrigate','护禾 · 夏水有度',function(){drawBasins(this,true);},ch4Summary)
};
Y.register(4,{
 npc:'Aunt',place:'夏田',season:'夏至',startTag:'沿行间看看',first:'weed',stages:stages,propWalk:[295,535],walkArt:'WalkSummer4',sound:'Hesheng_SummerCicada',
 walkPoly:[[225,495],[585,495],[645,668],[160,668]],npcPos:[515,525,-1],heroPos:[280,590,1],
 trailTone:'rgba(110,141,74,.13)',
 art:['Plant','Aunt','GreenRice','Weed','Pump','Irrigate','Flume','Axle','Chain','Gate'].concat(optionalWeedPictures()),
 intro:[['阿婶','夏至后禾苗渐旺，杂草也冒头了。顺着行间拔草，别伤了青禾。'],['小禾','真的有一条一条的路！'],
     ['阿婶','装好脚踏翻车，旱时引水；雨多了再开闸排水。']],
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
    var d={weeds:fill(6,false),weedTurns:fill(6,0),weedSelected:-1,weedMethod:'',parts:fill(3,false),beats:0,easy:false,pressUntil:0};
    resetIrrigation(d,false);return d;
 }
});
}());
