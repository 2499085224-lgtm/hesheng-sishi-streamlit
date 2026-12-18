/*:
 * @requiredAssets img/pictures/HeshengY_GrainHeadGreen
 * @requiredAssets img/pictures/HeshengY_GrainHeadRipe
 * @requiredAssets img/pictures/HeshengY_GrainHeadThin
 * @requiredAssets img/pictures/HeshengY_FlailStrike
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
var plots=[
 {x:185,y:242,w:185,h:72,ripe:true,grade:'seed'},
 {x:440,y:242,w:185,h:72,ripe:true,grade:'food'},
 {x:650,y:242,w:180,h:72,ripe:false,grade:'food'},
 {x:175,y:332,w:185,h:82,ripe:true,grade:'thin'},
 {x:470,y:332,w:215,h:82,ripe:true,grade:'seed'},
 {x:750,y:332,w:205,h:82,ripe:false,grade:'food'}
];
var ch5Probes={
    ripe:[
        ['阿婶','谷色转黄，穗头低垂，便可先收这一片。青穗还要再候几日。']
    ],
    seed:[
        ['阿婶','把饱满结实的好穗另收一束，留作来年的种谷。']
    ],
    thresh:[
        ['阿婶','连枷打落谷粒，稻草留在一旁。留种的好穗，可别混进食谷里。']
    ]
};
var ch5Summary='先辨熟，再分批收；好穗留种，普通稻束脱粒。丰收的一年，也给明年留下了新种。';
var ch6Probes={
    dry:[
        ['陆伯','晴天把谷摊薄、翻匀；乌云压来就赶紧收，湿谷不能急着入仓。']
    ],
    store:[
        ['陆伯','食谷收入陶仓，种谷另装布袋。分开放、放干燥处，来年取种才不混。']
    ],
    dou:[
        ['陆伯','添到斗口，再刮平谷面。量足一斗，明年春天就有种可下。']
    ]
};
var ch6Summary='谷晒干了，食谷和种谷也各有归处。一斗种谷留好，春天便能把希望再种下去。';
function clue(d,i){
    var p=plots[i];
    return !p.ripe&&!d.later?'穗梢还青，谷粒没结实，再候几日。':
      p.grade==='seed'?'穗子金黄弯垂，谷粒饱满，可以留种。':
      p.grade==='thin'?'已经成熟，谷粒偏瘪，另收作食谷。':'色泽转黄，谷粒已硬，适合收作食谷。';
}
function isLastSeed(d,i){
    return !d.seed&&plots[i].grade==='seed'&&!d.marks[i]&&!plots.some(function(p,j){return i!==j&&p.grade==='seed'&&!d.cut[j];});
}
function drawInspectDetail(s,p,green){
    var thin=!green&&p.grade==='thin';
    var name=green?'GrainHeadGreen':thin?'GrainHeadThin':'GrainHeadRipe';
    var rice=s.art[name];
    var panel=s.paper.panel;
    s._paint.blt(panel,0,0,panel.width,panel.height,414,70,287,134);
    var sx=thin?Math.floor(rice.width*.25):0;
    var sw=thin?Math.floor(rice.width*.52):rice.width;
    var sh=Math.floor(rice.height*.64);
    var w=Math.round(96*sw/sh);
    s.crop(name,sx,0,sw,sh,503-w/2,86,w,96);
    if(!green&&p.grade==='seed')s.img('Grain',628,134,89,66,{rotate:-.08});
    else if(thin)s.img('Husk',628,134,75,54,{rotate:.16});
    else s.img('Grain',628,135,green?61:72,green?46:54,{
        rotate:-.12,filter:green?'sepia(.25) hue-rotate(37deg) saturate(.9)':'saturate(.75)'
    });
}
function bundleTracks(s,final){
    var d=s.data, flight=final?null:s._harvestFx;
    [false,true].forEach(function(seed){
        var x=seed?638:301, count=seed?d.seed:d.food;
        var visible=count-(flight&&flight.toSeed===seed?1:0);
        s.mat(x-76,576,152,58);
        for(var i=0;i<Math.min(visible,3);i++){
            V.drawGroundedItem(s._paint,s.art.Bundle,x+(i-1)*28,595-i*6,82,48,{rotate:(seed?.24:-.24)+i*.08});
        }
        s.word(seed?'留种':'食谷',x-60,540,120,30,22,{align:'center',outline:true});
    });
    if(flight){
        var u=Math.min(1,(s.time-flight.start)/390);
        var endX=flight.toSeed?638:301;
        s.img('Bundle',flight.x+(endX-flight.x)*u,flight.y+(590-flight.y)*u-Math.sin(Math.PI*u)*42,
            91-16*u,51-9*u,{rotate:(flight.toSeed?.24:-.24)*u});
    }
}
function cut(s,i){
    var d=s.data,p=plots[i];
    if(d.cut[i]||s.pending||d.autumnStart||s.time<(d.cutUntil||0))return;
    d.inspect=i;
    if(!p.ripe&&!d.later){s.animate('GrainHeadGreen',p.x,p.y-30,115,440);s.holding=null;s.gesture=null;if(s._ghost)s._ghost.visible=false;s.dialogue([['阿婶','谷青未实，早刈成瘪。再候几日，待穗黄粒实再收。']],function(){this.draw();});return;}
    if(isLastSeed(d,i)){
        s.holding=null;s.gesture=null;if(s._ghost)s._ghost.visible=false;
        s.dialogue([['阿婶','先挑几穗留给明年吧。']],function(){this.clearMsg();this.draw();});
        return;
    }
    d.cut[i]=true;
    d.cutUntil=s.time+390;
    var toSeed=p.grade==='seed'&&d.marks[i];
    if(toSeed){d.seed++;if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('seed');}else d.food++;
    d.saw=null;
    s.animate('Sickle',p.x+43,p.y+6,97,440,.21);
    Y.tap('Hesheng_RiceCut',22,96+Math.floor(Math.random()*9));
    s._harvestFx={x:p.x,y:p.y-12,start:s.time,toSeed:!!toSeed};
    s.clearMsg();
    s.draw();
}
function mark(s){
    var i=s.data.inspect,d=s.data,p=plots[i];
    if(i<0)return;
    if(d.cut[i]){s.setMsg('这片稻谷已收割归类，无法再改留种，请另选未割好穗。');return;}
    if(p.grade!=='seed'){s.setMsg(p.grade==='thin'?'这片谷粒偏瘪作种难出壮苗，留种要挑饱满好穗。':'这片只宜作食谷，请另选谷粒饱满的金黄好穗标记留种。');return;}
    d.marks[i]=!d.marks[i];
    s.clearMsg();
    s.draw();
}
function firstBatch(d){return [0,1,3,4].every(function(i){return d.cut[i];});}
function harvestRows(s,final){
    var d=s.data;
    plots.forEach(function(p,i){
        var green=!p.ripe&&!d.later;
        if(!final&&!d.cut[i]){
            for(var n=0;n<5;n++){
                var x=p.x+(n-2)*p.w*(p.grade==='thin'?.17:.154),y=p.y+(n%2?7:0);
                var sway=d.saw&&d.saw.plot===i&&s.time-d.saw.at<350?Math.sin(s.time*.045)*.12:0;
                var riceName=green?'GrainHeadGreen':p.grade==='thin'?'GrainHeadThin':'GrainHeadRipe';
                s.img(riceName,x,y-12,p.grade==='thin'?46:p.grade==='seed'?58:52,48+(i>2?10:0),
                    {flip:n%2===1,rotate:(p.grade==='seed'?(n-2)*.09:0)+sway,filter:p.grade==='thin'?'saturate(.65)':'none'});
            }
            if(d.marks[i])s.word('留种',p.x-48,p.y+12,96,30,22,{align:'center',outline:true,color:'#8d3d29'});
        }
        if(!final)s.addHit(box(p.x,p.y-8,p.w,p.h),function(){
            if(d.inspect===i&&s.holding&&s.holding.id==='sickle')assistSaw(this,i);
            else{
                d.inspect=i;
                if(d.cut[i]){this.clearMsg();this.draw();}
                else this.setMsg(clue(d,i));
            }
        });
    });
    if(!final&&d.saw&&s.time-d.saw.at<350){
        var sawp=plots[d.saw.plot],age=(s.time-d.saw.at)/350;
        for(var k=0;k<4;k++)s.img('Grain',sawp.x+(k-1.5)*18+age*(k-1)*16,sawp.y-42-age*25,11,6,{alpha:1-age,rotate:k*.7});
    }
    bundleTracks(s,final);
}
function nearestPlot(x,y){
    for(var i=0;i<plots.length;i++){
        var p=plots[i];
        if(Y.hit(x,y,box(p.x,p.y-8,p.w,p.h)))return i;
    }
    return -1;
}
function assistSaw(s,i){
    var d=s.data,p=plots[i];if(!p||d.cut[i]||d.autumnStart)return;
    d.inspect=i;
    if(!p.ripe&&!d.later){cut(s,i);return;}
    if(!d.saw||d.saw.plot!==i)d.saw={plot:i,clicks:0,turns:0,dir:0,lastX:null,at:s.time};
    d.saw.clicks++;d.saw.at=s.time;
    if(d.saw.turns+d.saw.clicks*2>=6){cut(s,i);return;}s.clearMsg();s.draw();
}
function sawStroke(s,x,y){
    var d=s.data,i=nearestPlot(x,y),p=plots[i];if(i<0||!p||d.cut[i]||d.autumnStart||s.time<(d.cutUntil||0))return;
    d.inspect=i;
    if(!p.ripe&&!d.later){cut(s,i);return;}
    if(!d.saw||d.saw.plot!==i)d.saw={plot:i,clicks:0,turns:0,dir:0,lastX:x,at:s.time};
    var saw=d.saw;if(saw.lastX===null){saw.lastX=x;return;}
    var dx=x-saw.lastX;
    if(Math.abs(dx)<8)return;
    var dir=dx>0?1:-1;if(saw.dir&&dir!==saw.dir)saw.turns++;
    saw.dir=dir;saw.lastX=x;saw.at=s.time;
    if(saw.turns+saw.clicks*2>=6){cut(s,i);return;}s.clearMsg();s.draw();
}
var harvest={
    bg:'Harvest',title:'秋分 · 候熟收穗',
    enter:function(){this.clearMsg();},
    draw:function(){
        var d=this.data;
        harvestRows(this,false);
        if(d.inspect>=0&&!d.cut[d.inspect]){
            var p=plots[d.inspect],g=!p.ripe&&!d.later;
            drawInspectDetail(this,p,g);
            if(p.grade==='seed')this.button(d.marks[d.inspect]?'撤去留种':'标记留种',39,575,168,45,function(){mark(this);},true);
        }
        this.mat(804,502,128,118);
        this.object('Sickle',868,561,96,83,function(){this.select('sickle','Sickle');},{drag:true,grounded:true});
        if(!d.later&&firstBatch(d)&&d.seed>0&&!d.autumnStart){
            this.button('再候几日',752,642,179,51,function(){d.autumnStart=this.time||1;this.holding=null;this.clearMsg();this.draw();});
        }
        if(d.autumnStart){
            var elapsed=this.time-d.autumnStart,shade=Math.sin(Math.min(1,elapsed/1600)*Math.PI),ctx=this._paint._context;
            ctx.save();ctx.fillStyle='rgba(96,91,76,'+(shade*.28)+')';ctx.fillRect(0,0,960,720);
            ctx.strokeStyle='rgba(255,239,197,'+(shade*.75)+')';ctx.lineWidth=3;
            for(var w=0;w<5;w++){var wx=(elapsed*.35+w*220)%1150-100,wy=110+w*81;ctx.beginPath();ctx.moveTo(wx,wy);ctx.bezierCurveTo(wx+50,wy-15,wx+95,wy+12,wx+150,wy-6);ctx.stroke();}
            ctx.restore();this.targets=[];
        }
        this.probe('察·稻穗熟度',145,200,146,30,ch5Probes.ripe);
        this.probe('察·选穗留种',405,588,134,30,ch5Probes.seed);
    },
    tick:function(){
        var d=this.data;if(d.autumnStart){var elapsed=this.time-d.autumnStart;
            if(elapsed>=800)d.later=true;
            if(elapsed>=1600){d.autumnStart=0;this.draw();return;}
            if(this.time-(d.lastAutumnPaint||0)>55){d.lastAutumnPaint=this.time;this.draw();}return;
        }
        if(this.gesture&&this.holding&&this.holding.id==='sickle'&&TouchInput.isPressed()){
            sawStroke(this,TouchInput.x,TouchInput.y);
        }
        var flight=this._harvestFx;
        if(!flight){if(d.saw&&this.time-d.saw.at<350&&this.time-(d.sawPaint||0)>55){d.sawPaint=this.time;this.draw();}return;}
        if(this.time-flight.start>=390){
            this._harvestFx=null;
            if(this.data.cut.every(Boolean)&&this.data.seed>0){
                this.wait(510,'把两类稻束分开',function(){this.show('thresh');});
                return;
            }
        }else if(this.time-(flight.lastFrame||0)<33)return;
        else flight.lastFrame=this.time;
        this.draw();
    },
    drop:function(x,y){if(this.holding&&this.holding.id==='sickle'){if(this.time<(this.data.cutUntil||0))return;var i=nearestPlot(x,y);if(i>=0)assistSaw(this,i);else this.setMsg('镰刀需落到成熟稻穗下方才能割穗，请先辨熟度再下刀。');}},
    stroke:function(x,y){if(this.holding&&this.holding.id==='sickle')sawStroke(this,x,y);},
    hint:'先留好穗。按住在熟稻上来回晃动三次，或点选三次。'
};
var threshBins=[[219,502],[746,502]];
function pickBundle(s,i){s.data.group=i;s.select(i,'Bundle');}
function flail(s){
    var d=s.data,i=d.group;
    if(s.time<(d.hitUntil||0))return;
    if(i<0){s.setMsg('打谷席上还没放稻束，先拿食谷或留种稻束再挥连枷脱粒。');return;}
    if(d.beaten[i]>=4){s.setMsg('这组稻束已经脱粒完毕，请换另一组分开脱粒以免混杂。');return;}
    d.hitUntil=s.time+360;d.beaten[i]++;
    s._threshFx={at:s.time};
    Y.tap(d.beaten[i]%2?'Hesheng_FlailHit':'Hesheng_FlailHitAlt',20,94+3*d.beaten[i]);
    s.clearMsg();
    s.draw();
    if(d.beaten.every(function(q){return q>=4;})){
        s.wait(850,'两路谷粒，分开留存',function(){
            this.dialogue([['小禾','陆伯借我的种，今年真长成了一田稻谷。'],
                ['阿婶','好收成还要会存，留好了种，明年才有得长。']],this.complete);
        });
    }
}
var thresh={
    bg:'Yard',title:'霜降 · 分开脱粒',
    enter:function(){this.clearMsg();},
    draw:function(){
        var s=this,d=this.data;
        this.mat(488-192,479-83,384,165);
        if(d.group>=0)this.img('Bundle',489,450,166,91,{alpha:d.beaten[d.group]>=4?.37:1,rotate:-.28,grounded:true});
        var t=this._threshFx?Math.min(1,(this.time-this._threshFx.at)/360):1;
        var baseY=430;
        var angle=0,fy=378;
        if(this._threshFx){
            if(t<0.65){
                var u=t/0.65,ease=u*u;
                angle=-0.55+0.63*ease;
                fy=(baseY-24)+34*ease;
            }else{
                var v=(t-0.65)/0.35;
                angle=0.08*(1-v);
                fy=(baseY+10)-20*v;
            }
        }
        this.object(this._threshFx?'FlailStrike':'Flail',538,fy,196,this._threshFx?137:153,function(){flail(this);},{grounded:true,rotate:angle,hit:[450,280,190,200]});
        if(d.group>=0){
            for(var k=0;k<d.beaten[d.group]*3;k++)this.img('Grain',444+(k*31)%104,480+(k*13)%34,19,10,{rotate:k*.6});
            if(this._threshFx&&t>=0.55){
                var gu=(t-0.55)/0.45;
                for(var k=0;k<8;k++){
                    var dir=k%2?1:-1,spread=18+k*11;
                    this.img('Grain',489+dir*spread*(0.3+gu*1.2),450-Math.sin(gu*Math.PI)*(22+(k%3)*10)+gu*14,17,9,{rotate:k*.8+dir*gu*1.4,alpha:Math.max(0,1-gu)});
                }
            }
        }
        threshBins.forEach(function(p,i){
            var cur=d.beaten[i];
            s.img(i?'Sack':'Jar',p[0],p[1]+66,115,111,{grounded:true});
            if(cur>0)s.img('GrainPile',p[0],p[1]+33,32+cur*13,19+cur*3);
            s.mat(p[0]-76,p[1]-102,152,66);
            s.object('Bundle',p[0],p[1]-70,140,80,function(){pickBundle(this,i);},{drag:true,grounded:true,alpha:cur===4?.43:1});
            s.word((i?'留种':'食谷')+'  '+cur+' / 4',p[0]-82,374,164,32,22,{align:'center',outline:true});
        });
        this.button('敲一下连枷',722,643,208,50,function(){flail(this);});
        this.probe('察·脱粒分存',295,290,146,30,ch5Probes.thresh);
    },
    tick:function(){
        if(!this._threshFx)return;
        if(this.time-this._threshFx.at>=360){this._threshFx=null;this.draw();return;}
        if(this.time-(this.data.lastFlailPaint||0)>30){this.data.lastFlailPaint=this.time;this.draw();}
    },
    drop:function(x,y){
        var i=this.data.group;
        if(i<0)return;
        if(Y.hit(x,y,box(threshBins[1-i][0],557,142,130)))this.setMsg('食谷与留种必须分开容器脱粒，不能混在一处以免杂乱种源。');
        else if(Y.hit(x,y,[306,363,367,228])){this.clearMsg();this.draw();}
    },
    key:function(){if(Input.isTriggered('ok')){flail(this);return true;}return false;},
    hint:'点一边的稻束，再点连枷。两组各打四次，谷粒分开留。'
};
Y.register(5,{
 npc:'Aunt',place:'秋田',season:'秋分',startTag:'看看稻穗',first:'harvest',trailTone:'rgba(209,128,61,.19)',
 walkPoly:[[260,525],[710,525],[885,668],[160,668]],npcPos:[620,540,-1],heroPos:[290,600,1],
 obstacles:[[235,520,90,60]],propWalk:[350,560],walkArt:'WalkAutumn5',
 art:['Aunt','Harvest','Yard','GreenRice','RipeRice','GrainHeadGreen','GrainHeadRipe','GrainHeadThin','FlailStrike','Bundle','Sickle','Mat','Flail','Jar','Sack','GrainPile','Grain','Husk'],
 intro:[['小禾','终于黄了！这一田稻谷，够不够我们吃到明年？'],
     ['阿婶','先看熟没熟，饱满的好穗也别一股脑混进去。你还记得那一斗种么？'],
     ['阿婶','秋分后谷穗渐黄，熟一片收一片。饱满好穗另留种，再用连枷给稻束脱粒。'],
     ['小禾','记得！我得把好穗留起来。']],
 trailDraw:function(){
     this.mat(242,526,76,48);
     this.img('Sickle',280,548,66,56,{grounded:true});
     this.addHit([235,520,90,60],function(){
         if(Y.near(this._hero.x,this._hero.y,350,560)<135)this.meet();
         else this.moveTo(350,560,this.meet);
     });
 },
 init:function(){return {cut:fill(6,false),marks:fill(6,false),inspect:-1,later:false,food:0,seed:0,group:-1,beaten:[0,0]};},
 stages:{harvest:harvest,thresh:thresh,settled:Y.settlement('Harvest','收秋 · 留下好穗',function(){harvestRows(this,true);},ch5Summary)}
});

var outdoor=[[260,488],[520,505]],shelter=[[648,316],[802,326]];
function matching(d){return d.wet.every(function(v){return v===0;})&&d.inside.every(Boolean);}
function weather(d){return d.day===1?'阴云将至':d.day===2?'阴雨':'晴和';}
function matName(i){return i===0?'食谷':'种谷';}
function matPut(s,i,inside){
    var d=s.data;
    d.inside[i]=inside;
    if(!inside&&d.day===2){d.wet[i]=2;s.setMsg(matName(i)+'在阴雨天摊在露天会淋湿霉变，请立刻收回屋檐下。');}
    else{s.clearMsg();s.draw();}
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
var dry={
    bg:'Yard',title:'霜降 · 晒谷看晴雨',
    enter:function(){this.clearMsg();},
    draw:function(){
        var d=this.data;
        if(d.day===1)this.wash('rgba(80,82,105,.24)');
        if(d.day===2)rainWash(this);
        VTag(this,weather(d),24,20,146,44);
        matDraw(this,0);matDraw(this,1);
        if(this.holding&&typeof this.holding.id==='number'&&d.inside[this.holding.id]){
            this.button('摊开此席',560,586,156,44,function(){matPut(this,this.holding.id,false);this.holding=null;this.draw();},true);
        }
        this.button('收谷入檐',738,586,166,44,function(){
            d.inside=[true,true];this.holding=null;this.clearMsg();this.draw();
        },true);
        this.button(matching(d)?'收谷入仓':d.day>=3?'再候晴日':'下一时段',728,642,196,49,function(){nextWeather(this);});
        this.probe('察·看天晒翻',165,395,146,30,ch6Probes.dry);
    },
    drop:function(x,y){
        if(!this.holding||typeof this.holding.id!=='number')return;
        if(x>540&&y<385){matPut(this,this.holding.id,true);this.holding=null;this.draw();}
        else if(y>436&&y<643){matPut(this,this.holding.id,false);this.holding=null;this.draw();}
        else this.setMsg('屋檐下能避雨，院中晴天才摊得开。');
    },
    ground:function(x,y){dry.drop.call(this,x,y);},
    hint:'晴天摊开并翻一次。云来了先收回；雨湿后还能在下个晴段晒干。'
};
function VTag(s,t,x,y,w,h){window.HeshengVisual.drawTag(s._hud,s.paper,t,x,y,w,h,23);}
var jars=[[285,405],[690,405]],grainTools=[[285,515],[690,515]];
function storeGrain(s,i){
    var d=s.data;
    if(!s.holding||typeof s.holding.id!=='number'){s.setMsg('请先点击或拖拽下方「食谷」入陶仓、「种谷」入布袋。');return;}
    var chosen=s.holding.id;
    if(i!==chosen){
        s.setMsg('留种稻谷若与食谷混装会损伤种源，食谷入陶仓、种谷入布袋分开存。');
        return;
    }
    if(d.stored[i])return;
    d.stored[i]=true;s.holding=null;
    d.storeFx.push({x:jars[i][0],y:jars[i][1]-66,at:s.time,kind:i});
    Y.tap('Hesheng_GrainPour',22,98);
    s.clearMsg();
    s.draw();
    if(d.stored.every(Boolean)&&d.bagTied){
        s.wait(920,'种谷另存',function(){this.show('measure');});
    }else if(d.stored[1]&&!d.bagTied){
        s.setMsg('种谷已入袋，轻点布袋口「系紧袋绳」防潮防虫。');
    }
}
function tieSeedBag(s){
    var d=s.data;
    if(!d.stored[1]||d.bagTied)return;
    d.bagTied=true;
    Y.tap('Hesheng_WoodMallet',14,112);
    s.clearMsg();
    s.draw();
    if(d.stored.every(Boolean)){
        s.wait(920,'种谷封袋妥当',function(){this.show('measure');});
    }
}
var store={
    bg:'Table',title:'霜降 · 食谷种谷分储',
    enter:function(){this.clearMsg();},
    draw:function(){
        var s=this,d=this.data,c=this._paint._context;
        jars.forEach(function(p,i){
            var key=i===0?(d.stored[0]?'JarFull':'Jar'):(!d.stored[1]?'Sack':(d.bagTied?'SackTiedSeed':'SackOpenFull'));
            s.object(key,p[0],p[1],186,188,function(){
                if(i===1&&d.stored[1]&&!d.bagTied){tieSeedBag(this);return;}
                storeGrain(this,i);
            },{grounded:true,hit:box(p[0],p[1],186,188)});
            if(d.stored[1]&&i===1&&!d.bagTied){
                s.button('系紧袋绳',p[0]-58,p[1]-124,116,36,function(){tieSeedBag(this);},true);
            }
            s.word(i===0?'食谷陶仓':'留种布袋',p[0]-84,274,168,35,22,{outline:true,align:'center'});
        });
        grainTools.forEach(function(p,i){
            if(d.stored[i])return;
            var pileKey=i===1?'GrainSeed':'GrainPile';
            s.mat(p[0]-76,p[1]-16,152,58);
            s.object(pileKey,p[0],p[1]+10,114,52,function(){this.select(i,pileKey);},{drag:true,grounded:true,hit:[p[0]-76,p[1]-16,152,58]});
            s.word(i===0?'寻常食谷':'饱粒种谷',p[0]-64,p[1]+44,128,28,17,{outline:true,align:'center',color:i===0?'#5a3d28':'#9e3323'});
        });
        if(d.storeFx&&d.storeFx.length){
            c.save();
            d.storeFx.forEach(function(fx){
                var u=(s.time-fx.at)/560;if(u<0||u>1)return;
                for(var g=0;g<14;g++){
                    var gx=fx.x+((g%5)-2)*11+Math.sin(g*2.1)*4;
                    var gy=fx.y-18+u*44+(g%3)*6;
                    c.globalAlpha=(1-u)*0.9;
                    c.fillStyle=g%2===0?'#E4B44C':'#C9922C';
                    c.beginPath();c.ellipse(gx,gy,3.4,2.1,0.4*g,0,Math.PI*2);c.fill();
                }
            });
            c.restore();
            this._paint._setDirty();
        }
        this.probe('察·分储防潮',424,388,146,30,ch6Probes.store);
    },
    tick:function(){
        var s=this,d=this.data;
        if(d.storeFx&&d.storeFx.length){
            d.storeFx=d.storeFx.filter(function(fx){return s.time-fx.at<560;});
            this.draw();
        }
    },
    drop:function(x,y){
        for(var i=0;i<2;i++)if(Y.hit(x,y,box(jars[i][0],jars[i][1],190,190))){storeGrain(this,i);return;}
        this.setMsg('食谷入陶仓、种谷入布袋，请放进对应容器。');
    },
    hint:'两种谷分别储存：食谷入左陶仓，种谷入右布袋并系紧袋绳。'
};
function add(s,dir){
    var d=s.data;
    if(s.time<(d.scoopUntil||0))return;
    d.scoopUntil=s.time+340;
    var prev=d.measure;
    d.measure=Math.max(0,Math.min(7,d.measure+dir));
    d.leveling=false;
    d.scrapeAt=null;
    if(d.measure!==prev){
        d.pourAt=s.time;d.pourDir=dir;
        Y.tap('Hesheng_GrainPick',18,dir>0?100:94);
    }
    if(d.measure===7)s.setMsg('谷堆冒尖溢出斗口了，减一勺再刮平。');
    else{s.clearMsg();s.draw();}
}
function level(s){
    if(s.data.measure!==6){s.setMsg(s.data.measure<6?'未量满六格斗口会使来年种粮不足，请再添几勺。':'谷堆高出斗口直接留存不准，请先减一勺再刮平。');return;}
    s.data.leveling=true;
    s.data.scrapeAt=s.time;
    Y.tap('Hesheng_WoodScrape',17,100);
    s.clearMsg();
    s.draw();
}
var measure={
    bg:'Table',title:'立冬 · 留下一斗种',
    enter:function(){this.clearMsg();},
    draw:function(){
        var d=this.data,c=this._paint._context,now=this.time;
        this.img('SackOpenFull',205,430,214,218,{grounded:true});
        var douKey=d.measure===0?'Dou':(d.measure<=5?'DouHalf':(d.measure===6?'DouFull':'DouOver'));
        this.object(douKey,483,433,342,296,function(){level(this);},{grounded:true});
        // 六格斗口量度标尺
        c.save();
        var gx=318,gy=314,gw=18,gh=150;
        c.fillStyle='rgba(248,239,217,0.92)';c.strokeStyle='#7a573b';c.lineWidth=1.4;
        c.fillRect(gx,gy,gw,gh);c.strokeRect(gx,gy,gw,gh);
        for(var seg=0;seg<6;seg++){
            var sy=gy+gh-(seg+1)*(gh/6);
            c.fillStyle=d.measure>seg?(d.measure===7?'#c95134':'#d49b35'):'rgba(122,87,59,0.12)';
            c.fillRect(gx+2,sy+2,gw-4,gh/6-3);
            c.strokeStyle='rgba(122,87,59,0.45)';c.lineWidth=1;
            c.beginPath();c.moveTo(gx,sy);c.lineTo(gx+gw,sy);c.stroke();
        }
        c.restore();
        this.word(d.measure>=6?(d.measure===7?'溢出':'满斗'):(d.measure+'/6'),gx-22,gy-26,64,24,16,{outline:true,align:'center',color:d.measure===6?'#9e3323':'#4b3526'});
        // 倾倒动画与颗粒
        if(d.pourAt&&now-d.pourAt<380){
            var pu=(now-d.pourAt)/380;
            var sx=d.pourDir>0?(245+235*pu):(485+220*pu);
            var sy=310-Math.sin(pu*Math.PI)*65;
            this.img('Scoop',sx,sy,118,96,{rotate:d.pourDir>0?(-0.35+0.9*pu):(0.35-0.8*pu)});
            c.save();
            for(var pi=0;pi<12;pi++){
                var px=478+((pi%4)-1.5)*14,py=325+pu*86+(pi%3)*8;
                c.globalAlpha=(1-pu)*0.95;c.fillStyle=pi%2===0?'#E6B74E':'#CC922C';
                c.beginPath();c.ellipse(px,py,3.3,2.0,pi*0.5,0,Math.PI*2);c.fill();
            }
            c.restore();
            this._paint._setDirty();
        }
        // 木斗概刮平动画与平口结果
        if(d.scrapeAt&&now-d.scrapeAt<460){
            var su=(now-d.scrapeAt)/460;
            var rx=366+su*224;
            c.save();
            c.fillStyle='#9C6B3F';c.strokeStyle='#5A3D28';c.lineWidth=1.5;
            c.fillRect(rx-12,350,24,38);c.strokeRect(rx-12,350,24,38);
            c.restore();
            this._paint._setDirty();
        }else if(d.leveling){
            c.save();
            c.strokeStyle='rgba(255,244,196,0.82)';c.lineWidth=2.5;
            c.beginPath();c.moveTo(392,366);c.lineTo(582,366);c.stroke();
            c.restore();
            this._paint._setDirty();
        }
        this.mat(696,424,198,140);
        this.object('Scoop',795,494,180,142,function(){this.select('scoop','Scoop');},{drag:true,grounded:true,tap:function(){add(this,1);}});
        this.button('舀一勺',54,556,136,44,function(){add(this,1);},true);
        this.button('减一勺',202,556,136,44,function(){add(this,-1);},true);
        this.button('刮平斗口',350,556,152,44,function(){level(this);},true);
        this.probe('察·六格量斗',414,246,146,30,ch6Probes.dou);
        this.button('留作来年种',711,640,218,54,function(){
            if(d.measure!==6||!d.leveling){this.setMsg(d.measure!==6?'未量满六格斗口，来年种粮恐不足，请添减至斗口再刮平。':'虽已到斗口但尚未刮平，请划过斗口或点“刮平斗口”才算一满斗种。');return;}
            if(d.reserved)return;
            d.reserved=true;
            if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('dou');
            this.dialogue([['小禾','这一斗，就是明年要给别人的种。'],
                ['陆伯','斗口刮平了，谷粒也干透实成，够来年春天再发一田新秧。'],
                ['陆伯','好。今年的谷进了仓，你也没忘记春天的话。']],function(){this.show('winter');});
        });
    },
    tick:function(){
        var d=this.data,now=this.time;
        if((d.pourAt&&now-d.pourAt<420)||(d.scrapeAt&&now-d.scrapeAt<500))this.draw();
    },
    drop:function(x,y){
        if(this.holding&&this.holding.id==='scoop'&&Y.hit(x,y,[309,282,358,286]))add(this,1);
    },
    stroke:function(x,y){if(this.data.measure===6&&!this.data.leveling&&Y.hit(x,y,[326,321,328,134]))level(this);},
    hint:'从左袋舀谷倒入木斗，添满六格斗口再用木概刮平留种。'
};
function winter(s){
    s.wash('rgba(83,96,126,.21)');
    s.img('Sack',398,288,105,106);
    s.img('FilledDou',493,339,102,87);
}
var winterStage={
    bg:'Room',title:'立冬 · 一斗种藏好了',
    enter:function(){
        AudioManager.playBgs({name:'Hesheng_FieldWind',volume:15,pitch:93,pan:0});
        this.wait(3070,'立冬 · 把春天藏进仓里',this.complete);
    },
    draw:function(){winter(this);}
};
Y.register(6,{
 npc:'Lu',place:'晒谷院',season:'霜降',startTag:'去晒谷',first:'dry',trailTone:'rgba(158,107,69,.15)',
 walkArt:'Yard',walkPoly:[[140,445],[855,445],[900,668],[75,668]],npcPos:[655,465,-1],heroPos:[250,565,1],
 obstacles:[[760,495,145,95]],propWalk:[752,536],
 art:['Yard','Table','Mat','Jar','JarFull','Sack','SackOpenFull','SackTiedSeed','GrainPile','GrainSeed','Scoop','Dou','DouHalf','DouFull','DouOver','Gate','Cloth'],
 intro:[['陆伯','霜降后天凉，趁晴把新谷晒透；雨来前收起，食谷、种谷要分开。'],
     ['陆伯','谷晒干后，食谷入陶仓，种谷装布袋。再量一斗，留作来年春种。'],
     ['小禾','我记得春天那一斗种。一定留得好好的。']],
 trailDraw:function(){
     V.drawGroundedItem(this._paint,this.art.Sack,805,523,103,125);
     V.drawGroundedItem(this._paint,this.art.Jar,859,552,86,81);
     this.addHit([752,460,152,135],function(){
         if(Y.near(this._hero.x,this._hero.y,752,536)<135)this.meet();
         else this.moveTo(752,536,this.meet);
     });
 },
 init:function(){return {inside:[true,true],wet:[2,2],turned:[false,false],day:0,stored:[false,false],bagTied:false,storeFx:[],measure:0,leveling:false,reserved:false,pourAt:null,pourDir:1,scrapeAt:null};},
 stages:{dry:dry,store:store,measure:measure,winter:winterStage,
     settled:Y.settlement('Room','留春 · 一斗种',function(){winter(this);},ch6Summary)}
});
}());
