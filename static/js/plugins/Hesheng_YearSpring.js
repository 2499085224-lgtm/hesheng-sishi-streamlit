/*:
 * @plugindesc 禾生四时 第二章「耕育·播春」和第三章「栽秧·入夏」。
 * @requiredAssets audio/se/Hesheng_GrainPour
 * @requiredAssets audio/se/Hesheng_MudPack
 * @requiredAssets audio/se/Hesheng_WoodMallet
 * @requiredAssets audio/se/Hesheng_GentleRain
 * @requiredAssets audio/se/Hesheng_GrainPick
 */
(function(){
'use strict';
var Y=window.HeshengYear,V=window.HeshengVisual;
function box(x,y,w,h){return [x-w/2,y-h/2,w,h];}
function fill(n,v){var a=[];for(var i=0;i<n;i++)a.push(v);return a;}
var places=[
 [[6,434],[298,254],[548,268],[228,494],[84,536],[6,496]],
 [[546,246],[740,148],[956,88],[956,264],[818,324],[554,292]],
 [[232,508],[494,302],[834,344],[868,396],[534,622],[320,564]]
];
var fields=[{x:246,y:372,w:295},{x:786,y:222,w:291},{x:556,y:454,w:390}];
var fieldClues=['河滩低处积着水，旧槽不容易排出去。','坡地干得快，离河水和沟渠都远。','地略高于河滩，旁边有引水和排水的沟。'];
var stones={8:true,21:true};
var ch2Summary='挑好秧田，育出齐苗，再候一场好天播种。地、种与天时，少一样都不成。';
var ch3Summary='浅水栽秧，行间留路。今日栽得齐整，往后耘田照看才方便。';

function furrowAt(id){
    var r=Math.floor(id/6),c=id%6,w=495+r*53;
    return {x:491-w/2+c*w/6+w/12,y:204+r*87,w:w/6+4,h:79};
}
function seedAt(i){
    var pos=[[250,352],[278,352],[306,352],[334,352],
        [250,366],[278,366],[306,366],[334,366],
        [250,380],[278,380],[306,380],[334,380]];
    return pos[i];
}
function pondPoints(id){
    var r=Math.floor(id/6),c=id%6;
    return {x:229-r*14+c*(96+r*5),y:154+r*85,r:r};
}
function pondLayer(s,level){
    var shape=[[174,84],[787,83],[865,536],[101,585]];
    if(level>0)s.paintClippedPicture('Pool',shape,level===2?.92:.52);
    if(level===2){
        s.paintClippedPicture('Pool',shape,.84);
        for(var i=0;i<6;i++)s.img('Ripple',232+i*116,236+(i%2)*128,144,34,{alpha:.58,rotate:-.06});
    }else if(level===1){
        s.img('Ripple',228,324,125,26,{alpha:.35});s.img('Ripple',651,397,157,30,{alpha:.29});
    }
}
function sowSpotAt(i){
    var row=Math.floor(i/3),col=i%3;
    var rowW=380+row*46;
    return {x:492-rowW/2+col*(rowW/2),y:236+row*86,r:row};
}
function nearestSowSpot(x,y){
    var best=-1,bestD=1e9;
    for(var i=0;i<12;i++){
        var p=sowSpotAt(i);
        var dx=(x-p.x)/(64+p.r*4),dy=(y-p.y)/34;
        var d=dx*dx+dy*dy;
        if(d<=1&&d<bestD){best=i;bestD=d;}
    }
    return best;
}
function resetPlowData(d){
    var p=fill(30,false);p[0]=true;
    d.plowed=p;d.ox=0;d.oxFlip=false;d.plowTrail=[0];
    d.plowDragging=false;d.plowFail='';d.plowComplete=false;d.pathHint=-1;
}
function resetSowData(d){
    d.sown=fill(12,false);d.sowClump=fill(12,false);d.sowHistory=[];
    d.sowLastSpot=-1;d.sowFx=[];d.sowDriftFail=null;d.grown=false;
}
function nurseryArtwork(s,all){
    var d=s.data;
    for(var i=0;i<12;i++){
        var p=sowSpotAt(i);
        if(!all&&!d.sown[i]){
            s.img('Ripple',p.x,p.y+4,48+p.r*3,14,{alpha:.26});
            continue;
        }
        if(all||d.grown){
            for(var k=-1;k<=1;k++)s.img('Seedling',p.x+k*18,p.y-6,32+p.r*2,54+p.r*4);
        }else if(d.sowClump&&d.sowClump[i]){
            for(var m=0;m<5;m++)s.img('Grain',p.x+(m-2)*5,p.y+(m%2)*5-3,24,13,{rotate:.3*m,filter:'sepia(.4) saturate(1.4)'});
            s.img('Ripple',p.x,p.y+3,52,18,{alpha:.55});
        }else{
            for(var g=-1;g<=1;g++)s.img('Grain',p.x+g*15,p.y+(g%2)*3,23,12,{rotate:g*.25});
        }
    }
}
var badGrain={2:true,6:true,9:true};
function hasClump(d){return d.sowClump&&d.sowClump.some(Boolean);}
function finishSow(s){
    s.clearMsg();
    s.wait(2800,'谷雨前后 · 秧田渐绿',function(){
        this.data.grown=true;this.draw();
        this.dialogue([['小禾','原来不是把谷撒下去，就能长成庄稼。'],
            ['陆伯','谷雨春雨渐足，秧田里冒出新绿。苗壮了，才好移栽到大田。'],
            ['陆伯','先把秧苗养壮，待天暖、水合宜，再移栽到大田。']],this.complete);
    });
}
function sowAt(s,index,fromStroke){
    var d=s.data;
    if(s.pending||d.grown)return;
    if(fromStroke&&index===d.sowLastSpot)return;
    d.sowLastSpot=index;
    var p=sowSpotAt(index);
    if(d.sown[index]){
        d.sowClump[index]=true;
        d.sowHistory.push({index:index,clump:true});
        Y.tap('Hesheng_MudPack',10,84);
        d.sowFx.push({x:p.x-d.windDir*14,y:p.y-20,tx:p.x,ty:p.y,at:s.time});
        s.setMsg('这一处撒重了，点撤回或重来以匀开行距。');
        return;
    }
    d.sown[index]=true;
    d.sowHistory.push({index:index,clump:false});
    d.sowFx.push({x:p.x-d.windDir*16,y:p.y-22,tx:p.x,ty:p.y,at:s.time});
    Y.tap('Hesheng_GrainPour',22,96+Math.floor(Math.random()*9));
    var count=d.sown.filter(Boolean).length;
    if(count===12&&hasClump(d)){
        s.setMsg('有几处落种偏密，点撤回或重来让行距匀称。');
        return;
    }else if(count===12){
        finishSow(s);
    }else{
        s.clearMsg();
    }
    s.draw();
}
function undoSow(s){
    var d=s.data;
    if(s.pending||d.grown||!d.sowHistory.length)return;
    var last=d.sowHistory.pop();
    if(last.clump){
        d.sowClump[last.index]=false;
    }else{
        d.sown[last.index]=false;
        d.sowClump[last.index]=false;
    }
    d.sowLastSpot=-1;
    Y.tap('Hesheng_MudPack',9,96);
    if(d.sown.filter(Boolean).length===12&&!hasClump(d))finishSow(s);
    else{s.clearMsg();s.draw();}
}
var stages2={};
stages2.land={
    bg:'Land',title:'清明 · 寻找秧田',guide:'点看三块地形，选出合适秧田',
    enter:function(){
        this.clearMsg();
        if(!this.data.rainIntro){
            this.data.rainIntro=true;
            this.data.rainUntil=this.time+1900;
            Y.tap('Hesheng_GentleRain',13,96);
        }
    },
    draw:function(){
        var s=this,t=this.time*.001,c=this._paint._context;
        var pulse=.35+.16*Math.sin(t*2.5);
        this.img('Ripple',190,375,180,32,{alpha:pulse});
        this.img('Ripple',118,432,124,22,{alpha:.26+.14*Math.sin(t*2.1+1.3)});
        this.img('Ripple',282,344,112,20,{alpha:.24+.13*Math.sin(t*2.3+2.4)});
        this.img('Ripple',520,514,104,19,{alpha:.36+.12*Math.sin(t*3.0)});
        c.save();
        c.beginPath();
        places[0].forEach(function(pt,idx){if(idx)c.lineTo(pt[0],pt[1]);else c.moveTo(pt[0],pt[1]);});
        c.closePath();c.clip();
        c.lineCap='round';
        for(var wi=0;wi<6;wi++){
            var sx=48+(wi*58)%285+Math.sin(t*1.1+wi)*8;
            var sy=318+(wi*34)%158;
            var wa=0.18+0.16*Math.sin(t*2.4+wi*1.5);
            c.strokeStyle='rgba(236,249,252,'+wa.toFixed(2)+')';
            c.lineWidth=1.8;
            c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+18,sy-2,sx+36,sy+1);c.stroke();
        }
        c.restore();
        c.save();
        c.beginPath();
        places[1].forEach(function(pt,idx){if(idx)c.lineTo(pt[0],pt[1]);else c.moveTo(pt[0],pt[1]);});
        c.closePath();c.clip();
        for(var n=0;n<10;n++){
            var uDust=(t*0.16+n*0.13)%1;
            var dx=555+((n*47+Math.floor(uDust*62)+Math.sin(t*1.4+n)*7)%365);
            var dy=402-uDust*235-(n%3)*18;
            var da=0.42*Math.sin(uDust*Math.PI);
            c.fillStyle=(n%2===0?'rgba(222,182,114,':'rgba(192,148,86,')+da.toFixed(2)+')';
            c.beginPath();c.arc(dx,dy,1.8+(n%3)*0.7,0,Math.PI*2);c.fill();
        }
        c.restore();
        var ditch=[[870,320],[912,392],[870,470],[815,535],[745,578]];
        function ditchPt(u){
            var seg=Math.min(3,Math.floor(u*4)),f=u*4-seg;
            var a=ditch[seg],b=ditch[seg+1];
            return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,dx:b[0]-a[0],dy:b[1]-a[1]};
        }
        c.save();c.lineCap='round';
        for(var fi=0;fi<9;fi++){
            var fu=(t*0.38+fi/9)%1;
            var p0=ditchPt(fu),len=Math.sqrt(p0.dx*p0.dx+p0.dy*p0.dy)||1;
            var tx=p0.dx/len,ty=p0.dy/len,nx=-ty,ny=tx;
            var off=((fi%3)-1)*4.5,fa=0.58*Math.sin(fu*Math.PI);
            c.strokeStyle=(fi%2===0?'rgba(246,252,255,':'rgba(182,232,240,')+fa.toFixed(2)+')';
            c.lineWidth=fi%2===0?2.1:1.6;
            c.beginPath();
            c.moveTo(p0.x+nx*off-tx*9,p0.y+ny*off-ty*9);
            c.lineTo(p0.x+nx*off+tx*10,p0.y+ny*off+ty*10);
            c.stroke();
        }
        var splashA=0.35+0.25*Math.sin(t*5.5);
        c.strokeStyle='rgba(242,250,255,'+splashA.toFixed(2)+')';
        c.lineWidth=1.8;
        c.beginPath();c.arc(870,324,7+2*Math.sin(t*4),0.1,Math.PI-0.1);c.stroke();
        c.restore();
        places.forEach(function(p,i){
            s.addHit([0,90,960,620],function(){this.data.land=i;this.setMsg(fieldClues[i]);},
                {poly:p});
        });
        if(this.data.land>=0){
            var selPoly=places[this.data.land],f=fields[this.data.land],lc=this._paint._context;
            var pulse=0.5+0.5*Math.sin((this.time||0)*0.005);
            if(lc&&selPoly&&selPoly.length){
                lc.save();
                lc.beginPath();
                lc.moveTo(selPoly[0][0],selPoly[0][1]);
                for(var pi=1;pi<selPoly.length;pi++)lc.lineTo(selPoly[pi][0],selPoly[pi][1]);
                lc.closePath();
                lc.fillStyle='rgba(255,244,212,'+(0.14+0.06*pulse).toFixed(3)+')';
                lc.fill();
                lc.strokeStyle='rgba(158,51,35,'+(0.68+0.22*pulse).toFixed(3)+')';
                lc.lineWidth=2.5;
                lc.setLineDash([8,5]);
                lc.stroke();
                lc.setLineDash([]);
                lc.beginPath();
                lc.arc(f.x,f.y,11+3*pulse,0,Math.PI*2);
                lc.strokeStyle='rgba(255,248,228,'+(0.75-0.25*pulse).toFixed(3)+')';
                lc.lineWidth=2;
                lc.stroke();
                lc.restore();
                this._paint._setDirty();
            }
            this.button('选作秧田',749,643,180,50,function(){
                var id=this.data.land;
                this.clearMsg();
                if(id===2){this.data.selected=true;this.dialogue([['陆伯','此处引水近，又不易被水漫住。']],function(){this.show('plow');});}
                else{
                    this.dialogue([['陆伯',id===0?'这里地势偏低、雨多容易积水难排，不适合作秧田。':'这里地势偏高离水路远，引水浇灌不易，不适合作秧田。']]);
                }
            });
        }
        if(this.data.rainUntil&&this.time<this.data.rainUntil){
            var fade=Math.max(0,(this.data.rainUntil-this.time)/1900);
            this.wash('rgba(124,158,132,'+(0.16*fade).toFixed(2)+')');
            var c=this._paint._context;
            c.save();c.strokeStyle='rgba(226,238,236,'+(0.42*fade).toFixed(2)+')';c.lineWidth=1.2;
            for(var ri=0;ri<28;ri++){
                var rx=(ri*97+Math.floor(this.time*.18))%960,ry=(ri*113+Math.floor(this.time*.32))%620;
                c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-7,ry+18);c.stroke();
            }
            c.restore();
        }
    },
    tick:function(){
        if(this.data.rainUntil&&this.time>=this.data.rainUntil)this.data.rainUntil=0;
        if(this.time-(this.data.lastLandPaint||0)>=50){this.data.lastLandPaint=this.time;this.draw();}
    },
    hint:'低处要能排水，高处还得引得到水。三块地都可点看。'
};
stages2.plow={
    bg:'Plow',title:'谷雨前 · 牛犁整地',guide:'从起点一笔连耕二十八格',
    enter:function(){
        this.clearMsg();
        if(!this.data.plowGuided){this.data.plowGuided=true;this.dialogue([
            ['陆伯','一笔连耕全部二十八格，避开田石、不走回头交叉路；可拖曳耕牛、点相邻格或用方向键移动，走错可点退回一格。']
        ]);}
    },
    draw:function(){
        var s=this,d=this.data;
        for(var i=0;i<30;i++){
            (function(id){
                var f=furrowAt(id);
                if(d.plowed[id])s.img('Furrow',f.x,f.y,f.w+9,f.h,{alpha:.82});
                s.addHit(box(f.x,f.y,f.w-4,f.h-4),function(){
                    if(d.plowFail)return;
                    if(id===d.ox){d.plowDragging=true;this.draw();return;}
                    stepOx(this,id,true);
                    d.plowDragging=true;
                });
            }(i));
        }
        if(d.plowTrail.length>1){
            var c=this._paint._context;
            c.save();
            c.strokeStyle=d.plowFail?'rgba(154,68,41,0.58)':'rgba(104,76,46,0.48)';
            c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
            c.beginPath();
            for(var ti=0;ti<d.plowTrail.length;ti++){
                var tp=furrowAt(d.plowTrail[ti]);
                if(ti===0)c.moveTo(tp.x,tp.y+4);else c.lineTo(tp.x,tp.y+4);
            }
            c.stroke();c.restore();
        }
        if(d.pathHint>=0){
            var hint=furrowAt(d.pathHint);
            this.img('Ripple',hint.x,hint.y+14,45,16,{alpha:.76});
        }
        var oxRow=Math.floor(d.ox/6);
        for(var r=0;r<5;r++){
            for(var col=0;col<6;col++){
                var cell=r*6+col;
                if(stones[cell]){
                    var sf=furrowAt(cell);
                    this.img('Stone',sf.x,sf.y+2,59,41,{grounded:true});
                }
            }
            if(r===oxRow){
                var ox=furrowAt(d.ox);
                var oxArt=this.art.Ox;
                var oxWidth=150+oxRow*15;
                var oxHeight=oxArt?oxWidth*oxArt.height/oxArt.width:90+oxRow*9;
                this.img('Ox',ox.x,ox.y-14,oxWidth,oxHeight,{flip:d.oxFlip,rotate:d.plowFail?-0.16:0,grounded:true});
            }
        }
        this.word('已耕 '+d.plowTrail.length+' / 28',722,645,150,40,22,{outline:true,align:'center'});
        if(d.plowFail){
            this.button('再试一次',740,578,170,46,function(){resetPlowData(d);this.clearMsg();this.draw();},true);
        }
        if(d.plowTrail.length>1){
            this.button('退回一格',560,642,152,46,function(){undoPlow(this);},true);
        }
        if(!d.plowFail&&d.plowTrail.length>1){
            this.circleIcon('retry',906,665,20,function(){resetPlowData(d);this.clearMsg();this.draw();});
        }
    },
    stroke:function(x,y){
        var d=this.data;
        if(!d.plowDragging||d.plowFail||d.plowComplete)return;
        for(var i=0;i<30;i++){
            var f=furrowAt(i);
            if(Y.hit(x,y,box(f.x,f.y,f.w-6,f.h-6))){
                if(i!==d.ox)stepOx(this,i,false);
                return;
            }
        }
    },
    strokeEnd:function(){if(this.data)this.data.plowDragging=false;},
    key:function(){
        var d=this.data;
        if(d.plowFail&&Input.isTriggered('ok')){resetPlowData(d);this.clearMsg();this.draw();return true;}
        var a=d.ox,row=Math.floor(a/6),col=a%6,n=-1;
        if(Input.isTriggered('left')&&col>0)n=a-1;
        if(Input.isTriggered('right')&&col<5)n=a+1;
        if(Input.isTriggered('up')&&row>0)n=a-6;
        if(Input.isTriggered('down')&&row<4)n=a+6;
        if(n>=0){stepOx(this,n,true);return true;}
        if(Input.isTriggered('left')||Input.isTriggered('right')||Input.isTriggered('up')||Input.isTriggered('down')){
            this.setMsg('已到田埂边，请沿相邻田垄走。');return true;
        }
        return false;
    },
    help:function(){
        var d=this.data;
        if(d.plowComplete)return;
        if(d.plowFail){resetPlowData(d);this.setMsg('已回到起点，先绕着田边或里行一笔连过去。');return;}
        var n=d.ox;
        var next=[n%6>0?n-1:-1,n%6<5?n+1:-1,n>=6?n-6:-1,n<24?n+6:-1].filter(function(k){return k>=0&&!stones[k]&&!d.plowed[k];});
        if(next.length){
            d.pathHint=next[0];
            this.setMsg('按住耕牛向相邻水痕处一笔拖曳，尽量不留孤角。');
        }
    }
};
function undoPlow(s){
    var d=s.data;if(d.plowTrail.length<2||d.plowComplete)return;
    d.plowed[d.ox]=false;d.plowTrail.pop();d.ox=d.plowTrail[d.plowTrail.length-1];
    d.plowFail='';d.plowDragging=false;d.pathHint=-1;s.clearMsg();s.draw();
}
function hasFreeNeighbor(d){
    var n=d.ox;
    return [n%6>0?n-1:-1,n%6<5?n+1:-1,n>=6?n-6:-1,n<24?n+6:-1].some(function(k){
        return k>=0&&!stones[k]&&!d.plowed[k];
    });
}
function stepOx(s,id,allowSingle){
    var d=s.data,a=d.ox;
    if(d.plowFail||d.plowComplete)return;
    var dist=Math.abs(id%6-a%6)+Math.abs(Math.floor(id/6)-Math.floor(a/6));
    if(dist!==1){
        if(allowSingle)s.setMsg('请沿相邻田垄连续拖犁。');
        return;
    }
    var f=furrowAt(id);
    if(stones[id]){
        d.plowFail='撞上田石，牛犁卡住了。';
        d.plowDragging=false;
        Y.tap('Hesheng_OxBlocked',22,100);
        s.animate('Ripple',f.x,f.y,66,520);
        s.setMsg(d.plowFail);
        return;
    }
    if(d.plowTrail.length>=2&&id===d.plowTrail[d.plowTrail.length-2]){
        d.plowed[d.ox]=false;
        d.plowTrail.pop();
        var prevDx=id%6-a%6;
        if(prevDx)d.oxFlip=prevDx<0;
        d.ox=id;
        d.pathHint=-1;
        s.clearMsg();
        s.draw();
        return;
    }
    if(d.plowed[id]){
        d.plowFail='犁沟交叉回头，这趟没接通。';
        d.plowDragging=false;
        Y.tap('Hesheng_MudPack',12,72);
        s.animate('Ripple',f.x,f.y,66,520);
        s.setMsg(d.plowFail);
        return;
    }
    var dx=id%6-a%6;
    if(dx)d.oxFlip=dx<0;
    d.ox=id;d.plowed[id]=true;d.plowTrail.push(id);d.pathHint=-1;
    Y.tap('Hesheng_OxPlow',18,96+(d.plowTrail.length%7));
    if(d.plowTrail.length===28){
        d.plowComplete=true;d.plowDragging=false;
        if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('plow');
        s.clearMsg();
        s.draw();
        s.dialogue([['陆伯','秧田松整了，再把种准备好。']],function(){this.show('seed');});
        return;
    }
    if(!hasFreeNeighbor(d)){
        d.plowFail='前无未耕田面，困在死角了。';
        d.plowDragging=false;
        Y.tap('Hesheng_MudPack',12,74);
        s.setMsg(d.plowFail);
        return;
    }
    s.clearMsg();
    s.draw();
}
var SEED_BASIN_HIT=[442,316,144,96];
var SEED_BASKET_HIT=[654,316,152,98];
var SEED_WIN_HIT=[275,142,560,178];
stages2.seed={
    bg:'Seed',title:'谷雨前后 · 挑种育秧',guide:'挑出瘪粒，浸润催芽再候晴',enter:function(){this.clearMsg();if(!this.data.ready)AudioManager.playBgs({name:'Hesheng_RainLoop',volume:12,pitch:100,pan:0});},
    draw:function(){
        var s=this,d=this.data,t=this.time*.001;
        var sc=this._paint._context;
        if(d.seedPhase==='dry'){
            this.img('Ripple',514,362,108,22,{alpha:.32});
        }else if(d.seedPhase==='soaked'){
            var soakP1=(t*0.75)%1,soakP2=(t*0.75+0.5)%1;
            this.img('Ripple',514,362,86+soakP1*22,18+soakP1*4,{alpha:.62*(1-soakP1*.55)});
            this.img('Ripple',514,362,74+soakP2*20,16+soakP2*4,{alpha:.52*(1-soakP2*.55)});
            sc.save();
            [soakP1,soakP2].forEach(function(rp){
                sc.strokeStyle='rgba(232,248,252,'+(0.52*(1-rp)).toFixed(2)+')';
                sc.lineWidth=1.6;
                sc.beginPath();sc.ellipse(514,362,26+rp*20,7+rp*6,0,0,Math.PI*2);sc.stroke();
            });
            sc.restore();
        }
        for(var j=0;j<d.removed.filter(Boolean).length;j++)this.img('Husk',180+j*16,388,20,12,{grounded:true});
        if(!d.sorted){
            for(var i=0;i<12;i++)(function(id){
                if(d.removed[id])return;
                var p=seedAt(id);
                s.object(badGrain[id]?'Husk':'Grain',p[0],p[1],22,14,function(){
                    if(!badGrain[id]){this.setMsg('这粒饱满应留在筛中育秧，只需挑出空瘪坏粒。');return;}
                    d.removed[id]=true;Y.tap('Hesheng_GrainPick',14,96);
                    this.animate('Husk',194,386,22,390);
                    if(d.removed.filter(Boolean).length===3)d.sorted=true;
                    this.clearMsg();this.draw();
                });
            }(i));
        }else if(d.seedPhase==='dry'){
            this.object('GrainPile',292,366,96,34,function(){this.select('seed','Grain');},{drag:true,grounded:true});
        }else if(d.seedPhase==='soaked'){
            this.object('GrainPile',514,362,88,32,function(){
                if(!d.soakReady){this.setMsg('再等一会儿，让种谷吸足水分。');return;}
                this.select('seed','Grain');
            },{drag:true,alpha:d.soakReady?.96:.80});
            if(d.soakReady){
                var readyPulse=0.45+0.25*Math.sin(t*3.6);
                this.img('Ripple',514,362,108,22,{alpha:readyPulse});
                sc.save();
                sc.strokeStyle='rgba(246,232,172,'+(readyPulse*0.95).toFixed(2)+')';
                sc.lineWidth=2;
                sc.beginPath();sc.ellipse(514,362,46,12,0,0,Math.PI*2);sc.stroke();
                sc.restore();
            }
        }else if(d.seedPhase==='germinating'){
            var breath=Math.sin(t*2.4)*1.2;
            sc.save();
            var warmG=sc.createRadialGradient(730,364,10,730,364,74);
            warmG.addColorStop(0,'rgba(242,226,184,'+(0.20+0.08*Math.sin(t*2.4)).toFixed(2)+')');
            warmG.addColorStop(1,'rgba(242,226,184,0)');
            sc.fillStyle=warmG;sc.fillRect(654,300,152,128);
            sc.restore();
            this.img('GrainPile',730,362,88,32,{alpha:.82});
            this.img('Cloth',730,356+breath,134,54);
            this.button('过些时辰',717,641,205,54,function(){
                this.wait(1550,'过些时辰',function(){
                    d.seedPhase='sprouted';
                    this.dialogue([['小禾','芽已冒出来了。'],['陆伯','待天色合宜，再撒到秧田。']],function(){this.clearMsg();this.draw();});
                });
            });
        }else if(d.seedPhase==='sprouted'){
            var lift=Math.sin(t*2.2)*1.5;
            var glowA=(d.ready?0.36:0.22)+0.10*Math.sin(t*3.2);
            sc.save();
            var spGlow=sc.createRadialGradient(730,360,10,730,360,74);
            spGlow.addColorStop(0,d.ready?'rgba(232,246,164,'+glowA.toFixed(2)+')':'rgba(176,222,142,'+glowA.toFixed(2)+')');
            spGlow.addColorStop(1,'rgba(176,222,142,0)');
            sc.fillStyle=spGlow;sc.fillRect(654,286,152,148);
            sc.restore();
            this.img('Cloth',730,366+lift,128,44,{alpha:.78,rotate:0.06});
            this.object('Sprout',730,354,112,62,function(){
                if(!d.ready){this.holding=null;this.dialogue([['陆伯','冷雨伤芽，须候晴明再播。']],function(){this.draw();});return;}
                this.select('seed','Sprout');
            },{drag:true,grounded:true});
            if(!d.ready){
                this.button('候些时日',714,642,209,53,function(){
                    this.wait(1800,'候个晴和日子',function(){d.ready=true;d.sunnyAt=this.time;AudioManager.playBgs({name:'Hesheng_RiverAmbience',volume:14,pitch:100,pan:0});Y.tap('Hesheng_SpringBird',18,100);});
                });
            }else this.button('去秧田撒种',715,642,211,53,function(){toSow(this);});
        }
        var winCtx=this._paint._context;
        winCtx.save();
        winCtx.beginPath();winCtx.rect(275,142,560,178);winCtx.clip();
        if(!d.ready){
            winCtx.fillStyle=d.seedPhase==='sprouted'?'rgba(56,70,84,0.43)':'rgba(84,96,108,0.16)';
            winCtx.fillRect(275,142,560,178);
            var rxOff=Math.floor(this.time*0.09),ryOff=Math.floor(this.time*0.27);
            winCtx.strokeStyle=d.seedPhase==='sprouted'?'rgba(220,234,242,0.56)':'rgba(220,232,238,0.44)';
            winCtx.lineWidth=1.2;
            for(var wi=0;wi<28;wi++){
                var wx=275+((wi*53+rxOff)%560),wy=142+((wi*31+ryOff)%178);
                winCtx.beginPath();winCtx.moveTo(wx,wy);winCtx.lineTo(wx-7,wy+17);winCtx.stroke();
            }
        }else{
            var sunnyFade=d.sunnyAt?Math.min(1,(this.time-d.sunnyAt)/850):1;
            winCtx.fillStyle='rgba(255,222,148,'+(0.22*sunnyFade).toFixed(3)+')';
            winCtx.fillRect(275,142,560,178);
            for(var b=0;b<3;b++){
                var bx=335+b*135,beamA=(0.18+0.05*Math.sin(t*2+b))*sunnyFade;
                var beam=winCtx.createLinearGradient(bx,142,bx+95,320);
                beam.addColorStop(0,'rgba(255,248,208,'+beamA.toFixed(3)+')');
                beam.addColorStop(1,'rgba(255,248,208,0)');
                winCtx.fillStyle=beam;
                winCtx.beginPath();
                winCtx.moveTo(bx,142);winCtx.lineTo(bx+56,142);
                winCtx.lineTo(bx+150,320);winCtx.lineTo(bx+78,320);
                winCtx.closePath();winCtx.fill();
            }
            var swallows=[
                {x0:300,y0:196,speed:42,amp:11,scale:1.0,phase:0},
                {x0:430,y0:176,speed:36,amp:9,scale:0.78,phase:2.1}
            ];
            winCtx.strokeStyle='rgba(54,44,38,'+(0.82*sunnyFade).toFixed(3)+')';
            winCtx.lineCap='round';
            for(var si=0;si<swallows.length;si++){
                var sw=swallows[si];
                var swx=280+((sw.x0-280+t*sw.speed)%570);
                var swy=sw.y0+Math.sin(t*2.1+sw.phase)*sw.amp;
                var flap=Math.sin(t*7.2+sw.phase)*3.2;
                var scw=sw.scale;
                winCtx.lineWidth=2.0*scw;
                winCtx.beginPath();
                winCtx.moveTo(swx-12*scw,swy-(4+flap)*scw);
                winCtx.quadraticCurveTo(swx-5*scw,swy-(8+flap*0.4)*scw,swx,swy);
                winCtx.quadraticCurveTo(swx+5*scw,swy-(8+flap*0.4)*scw,swx+12*scw,swy-(3+flap)*scw);
                winCtx.stroke();
                winCtx.lineWidth=1.4*scw;
                winCtx.beginPath();
                winCtx.moveTo(swx-1*scw,swy+1*scw);winCtx.lineTo(swx-6*scw,swy+5*scw);
                winCtx.moveTo(swx+1*scw,swy+1*scw);winCtx.lineTo(swx-2.5*scw,swy+5.5*scw);
                winCtx.stroke();
            }
        }
        winCtx.restore();
        if(this.holding){
            this.addHit(SEED_BASIN_HIT,function(x,y){deliverSeed(this,x,y);});
            this.addHit(SEED_BASKET_HIT,function(x,y){deliverSeed(this,x,y);});
            this.addHit(SEED_WIN_HIT,function(x,y){deliverSeed(this,x,y);});
        }
    },
    tick:function(){
        if(this.dialog)return;
        if(this.time-(this.data.lastSeedPaint||0)>=50){this.data.lastSeedPaint=this.time;this.draw();}
    },
    drop:function(x,y){deliverSeed(this,x,y);},
    hint:'竹筛挑瘪粒，陶盆浸润，铺湿布候芽；看窗外天晴再撒种。'
};
function deliverSeed(s,x,y){
    var d=s.data;
    if(!s.holding)return;
    if(Y.hit(x,y,SEED_BASIN_HIT)&&d.seedPhase==='dry'&&d.sorted){
        s.holding=null;d.seedPhase='soaked';d.soakReady=false;
        Y.tap('Water1',26,94);s.animate('Ripple',514,362,108,850);
        s.wait(1350,'让种谷浸润',function(){d.soakReady=true;});
    }else if(Y.hit(x,y,SEED_BASKET_HIT)){
        if(d.seedPhase==='soaked'&&d.soakReady){
            s.holding=null;d.seedPhase='germinating';
            s.clearMsg();s.draw();
        }else s.setMsg('种谷尚未浸润吸水，若直接催芽难出齐，请先放进陶盆浸润。');
    }else if(Y.hit(x,y,SEED_WIN_HIT)){
        if(d.seedPhase==='sprouted'&&d.ready)toSow(s);
        else if(d.seedPhase==='sprouted'){s.holding=null;s.dialogue([['陆伯','冷雨伤芽，须候晴明再播。']],function(){this.draw();});}
        else s.setMsg('稻种还未出芽，急着撒种会出苗不齐，先在湿布下候芽。');
    }else s.setMsg('请按挑种、浸润、催芽与候晴播种的顺序放到对应器物。');
}
function toSow(s){
    var d=s.data;
    if(d.plowComplete&&d.seedPhase==='sprouted'&&d.ready)s.show('sow');
}
stages2.sow={
    bg:'Plow',title:'谷雨前后 · 晴时撒种',guide:'在耕好的田垄撒下十二处芽谷',
    enter:function(){this.clearMsg();},
    draw:function(){
        var s=this,d=this.data;
        for(var i=0;i<30;i++)if(!stones[i]){
            var f=furrowAt(i);
            this.img('Furrow',f.x,f.y,f.w+4,f.h,{alpha:.42});
        }
        var c=this._paint._context;
        c.save();
        for(var wi=0;wi<6;wi++){
            var wx=((wi*165+Math.floor(this.time*0.09*d.windDir))%960+960)%960;
            var wy=145+(wi%4)*112;
            c.strokeStyle='rgba(248,242,216,0.45)';c.lineWidth=1.5;
            c.beginPath();c.moveTo(wx,wy);c.quadraticCurveTo(wx+22*d.windDir,wy-4,wx+42*d.windDir,wy+2);c.stroke();
        }
        c.restore();
        nurseryArtwork(this,false);
        for(var fi=d.sowFx.length-1;fi>=0;fi--){
            var fx=d.sowFx[fi],u=Math.min(1,(this.time-fx.at)/320);
            this.img('Grain',fx.x+(fx.tx-fx.x)*u,fx.y+(fx.ty-fx.y)*u,22,12,{alpha:1-u*.3});
            if(u>.6)this.img('Ripple',fx.tx,fx.ty+4,30+u*18,12+u*5,{alpha:(1-u)*.9});
            if(u>=1)d.sowFx.splice(fi,1);
        }
        if(d.sowDriftFail&&this.time<d.sowDriftFail.until){
            this.img('Ripple',d.sowDriftFail.x,d.sowDriftFail.y,46,16,{alpha:.65});
            this.img('Grain',d.sowDriftFail.x+10*d.windDir,d.sowDriftFail.y-4,20,10,{alpha:.7,rotate:.5});
        }
        for(var si=0;si<12;si++)(function(idx){
            var sp=sowSpotAt(idx);
            s.addHit(box(sp.x,sp.y,86,48),function(x,y){
                d.sowLastSpot=-1;
                var driftId=nearestSowSpot(x+d.windDir*12,y);
                if(driftId>=0)sowAt(this,driftId,false);
                else sowAt(this,idx,false);
            });
        }(si));
        V.drawTag(this._hud,this.paper,d.windDir>0?'微风向东 →':'微风向西 ←',24,20,168,42,22);
        this.word(d.sown.filter(Boolean).length+' / 12',792,650,90,36,22,{outline:true,align:'center'});
        this.circleIcon('undo',712,668,20,function(){undoSow(this);});
        this.circleIcon('retry',760,668,20,function(){resetSowData(d);this.clearMsg();this.draw();});
    },
    tick:function(){
        var d=this.data;
        if(this.time-(d.lastSowPaint||0)>55){
            d.lastSowPaint=this.time;
            this.draw();
        }
    },
    stroke:function(x,y){
        var d=this.data;
        if(this.pending||d.grown)return;
        var spot=nearestSowSpot(x+d.windDir*12,y);
        if(spot>=0){
            sowAt(this,spot,true);
        }else if(x>165&&x<795&&y>190&&y<545&&this.time-(d.lastDriftAt||0)>420){
            d.lastDriftAt=this.time;
            d.sowDriftFail={x:x+d.windDir*16,y:y,until:this.time+750};
            this.setMsg('顺风向落点偏离田垄，种子被风吹进沟中。');
        }
    },
    strokeEnd:function(){if(this.data)this.data.sowLastSpot=-1;},
    ground:function(x,y){
        var d=this.data;
        if(x>165&&x<795&&y>190&&y<545){
            d.sowDriftFail={x:x+d.windDir*16,y:y,until:this.time+750};
            this.setMsg('顺风向须略提前半指落手，沿田垄短划撒种。');
        }
    },
    key:function(){
        var d=this.data;
        if(Input.isTriggered('pageup')){undoSow(this);return true;}
        if(Input.isTriggered('ok')){
            var next=d.sown.indexOf(false);
            if(next>=0){sowAt(this,next,false);return true;}
        }
        return false;
    },
    help:function(){this.setMsg('顺着风向沿四条田垄短拖曳撒种；撒重可点左下圆形撤回/重来。');}
};
stages2.settled=Y.settlement('Plow','耕育 · 秧田渐绿',function(){nurseryArtwork(this,true);},ch2Summary);
Y.register(2,{
    npc:'Lu',place:'村口',season:'清明',startTag:'寻找秧田',first:'land',stages:stages2,propWalk:[620,558],walkArt:'WalkSpring2',
    walkPoly:[[80,508],[685,508],[895,588],[880,672],[45,672]],npcPos:[625,518,-1],heroPos:[200,585,1],obstacles:[[670,500,140,75]],
    art:['Land','Plow','Seed','Ox','Stone','Furrow','Grain','Husk','Sprout','GrainPile','Seedling','Cloth'],
    intro:[['小禾','田埂补好了，春水也来了。这回我总能把种谷撒下去了吧？'],
        ['陆伯','先得育秧。水多的地方容易积水，太远的地又难取水。河边这几块地，哪块合适？'],
        ['陆伯','清明后春雨渐多，先把秧田整平，再挑种育秧。'],
        ['小禾','我去看看。选好了地，再把地耕松、挑种浸润催芽，等天晴再下田撒种。']],
    trailDraw:function(){
        V.drawGroundedItem(this._paint,this.art.Ox,740,540,153,95);
        this.addHit([670,490,140,90],function(){
            if(Y.near(this._hero.x,this._hero.y,620,558)<135)this.meet();
            else this.moveTo(620,558,this.meet);
        });
    },
    init:function(){
        var d={land:-1,selected:false,removed:fill(12,false),
            sorted:false,seedPhase:'dry',ready:false,windDir:1};
        resetPlowData(d);
        resetSowData(d);
        return d;
    },
    onReturn:function(){
        if(this._phase!=='plow'||!this.data)return;
        resetPlowData(this.data);
    }
});

function pondRadius(r){
    return {x:29+r*1.5,y:26};
}
function pondDistSq(i,x,y){
    var p=pondPoints(i),rad=pondRadius(p.r);
    var dx=(x-p.x)/rad.x,dy=(y-p.y)/rad.y;
    return dx*dx+dy*dy;
}
function inPondPoint(i,x,y){
    return pondDistSq(i,x,y)<=1;
}
function warnPondState(s,mode,x,y,z){
    var d=s.data;
    if(mode==='stroke'&&d.warnAt&&s.time-d.warnAt<320)return;
    d.warnAt=s.time;
    if(d.level!==1){
        var deep=d.level===2;
        if(z){
            s.animate('Ripple',z.x,z.y+10,40,490);
            if(d.selected)s.animate('Seedling',z.x,z.y-8,23,520,.36);
        }else if(typeof x==='number'&&typeof y==='number'){
            s.animate('Ripple',x,y,42,460);
        }
        s.animate('Ripple',deep?860:128,314,108,600,deep?2.91:.18);
        s.setMsg(deep?'田水过深会漂苗不稳，请先点右侧水闸排水。':'田面过干无浅水护根，请先点左侧水闸进水。');
        return;
    }
    if(!d.selected){
        if(typeof x==='number'&&typeof y==='number')s.animate('Ripple',x,y,38,420);
        s.animate('Ripple',832,586,144,540);
        s.animate('PlantHand',854,536,68,540,-.16);
        s.setMsg('手里尚未取苗，请先点击或拖拽右下竹篮取秧苗。');
    }
}
function plant(s,i,mode){
    var d=s.data,z=pondPoints(i);
    if(s.pending||d.finished)return;
    if(d.level!==1){warnPondState(s,mode,z.x,z.y,z);return;}
    if(d.planted[i]){
        if(!mode){
            d.planted[i]=false;
            Y.tap('Water1',14,92);
            s.animate('Ripple',z.x,z.y+4,38,380);
            s.clearMsg();s.draw();
        }else if(mode==='drop'){
            s.animate('Ripple',z.x,z.y+4,34,360);
            s.setMsg('此处已有秧苗，请顺着行间空点栽插。');
        }
        return;
    }
    if(!d.selected){warnPondState(s,mode,z.x,z.y);return;}
    d.planted[i]=true;
    s.animate('PlantHand',z.x+31,z.y+20,88,335,.05);
    Y.tap('Water1',16,98+Math.floor(Math.random()*9));
    var n=d.planted.filter(Boolean).length;
    s.clearMsg();
    s.draw();
    if(n===30){
        d.finished=true;
        if(window.HeshengAwards&&window.HeshengAwards.unlock)window.HeshengAwards.unlock('plant');
        s.wait(1650,'芒种前后 · 栽秧成行',function(){
            this.dialogue([['阿婶','瞧，横竖成行，往后下田耘草才有地方落脚。'],
                ['阿婶','芒种前后，秧苗正好移入大田。先调浅水，再按行插稳。'],
                ['小禾','这样栽，原来不只是好看。']],this.complete);
        });
    }
}
function water(s,amount){
    var d=s.data;
    if(s.pending||d.finished)return;
    var newLevel=Math.max(0,Math.min(2,d.level+amount));
    if(newLevel===d.level){
        s.animate('Ripple',amount>0?860:128,314,96,520,amount>0?2.91:.18);
        s.setMsg(amount>0?'田水已满过泥面会漂苗，请点右侧排水留浅水。':'泥面已无水层过干难稳根，请点左侧进水补浅水。');
        return;
    }
    d.level=newLevel;
    d.gate=amount;d.gateUntil=s.time+460;
    s.animate('Ripple',amount>0?139:858,306,119,550,amount>0?.18:2.91);
    Y.tap('Water2',24,96);
    if(newLevel===1){
        s.clearMsg();s.draw();
    }else if(newLevel===2){
        s.setMsg('水面漫住了泥面，需先排去多余积水。');
    }else{
        s.setMsg('泥面太干难稳根，需先补些浅水。');
    }
}
function drawPond(s,final){
    var level=final?1:s.data.level;
    if(level===0){
        var c=s._paint._context;
        c.save();c.strokeStyle='rgba(122,98,64,0.42)';c.lineWidth=1.5;
        for(var ci=0;ci<8;ci++){
            var cx=220+(ci%4)*155,cy=210+Math.floor(ci/4)*175;
            c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+24,cy+14);c.lineTo(cx+14,cy+30);c.stroke();
        }
        c.restore();
    }else if(level===1){
        s.paintClippedPicture('Pool',[[174,84],[787,83],[865,536],[101,585]],.38);
        s.img('Ripple',236,282,118,22,{alpha:.22});
        s.img('Ripple',642,368,146,26,{alpha:.20});
        for(var r=0;r<5;r++){
            for(var col=0;col<5;col++){
                var a=pondPoints(r*6+col),b=pondPoints(r*6+col+1);
                s.img('Ripple',(a.x+b.x)/2,(a.y+b.y)/2+2,44+r*2,8,{alpha:.16});
            }
        }
    }else{
        pondLayer(s,level);
    }
    var guide=!final&&s.data.guideUntil>s.time;
    var ready=!final&&s.data.selected;
    for(var i=0;i<30;i++){
        var f=pondPoints(i);
        if(final||s.data.planted[i]){
            if(level>=1)s.img('Ripple',f.x,f.y+3,34+f.r*2,11,{alpha:level===2?.62:.44});
            s.img('Seedling',f.x,f.y-(level===2?8:14),30+f.r*2,43+f.r*5,level===2?{alpha:.66,rotate:.14}:{});
        }else if(level===1){
            s.img('Ripple',f.x,f.y+1,46+f.r*2.5,16,{alpha:guide?.84:ready?.62:.44});
            s.img('Ripple',f.x,f.y+1,20+f.r,8,{alpha:guide?.72:ready?.44:.28});
        }
    }
}
var planting={
    bg:'Plant',title:'小满 · 调水栽秧',guide:'先调浅水，再按行栽稳三十株苗',
    enter:function(){this.clearMsg();},
    draw:function(){
        var s=this,d=this.data;
        drawPond(this,false);
        this.object('Gate',112,304-(d.gate===1?12:0),51,25,function(){water(this,1);},{hit:[61,253,106,99]});
        this.object('Gate',874,307-(d.gate===-1?12:0),52,25,function(){water(this,-1);},{hit:[816,251,128,104]});
        if(d.level===0&&!d.finished)this.img('Ripple',136,316,86,22,{alpha:.58});
        if(d.level===2&&!d.finished)this.img('Ripple',854,316,86,22,{alpha:.58});
        this.mat(728,514,208,136);
        this.object('SeedlingBasket',832,578,164,106,function(){
            if(this.pending||d.finished)return;
            d.selected=true;
            this.select('seedlings','PlantHand');
            if(d.level!==1){
                this.setMsg(d.level===2?'水偏深会漂苗，先点右侧水闸排水。':'泥面太干难稳根，先点左侧水闸进水。');
                this.animate('Ripple',d.level===2?860:128,314,108,600,d.level===2?2.91:.18);
            }
        },{drag:true,grounded:true});
        if(!d.selected&&d.level===1&&!d.finished){
            this.img('Ripple',832,586,152,42,{alpha:.46});
            this.img('PlantHand',856,534,66,66,{alpha:.76,rotate:-.16});
        }else if(d.selected&&!d.finished){
            this.img('Ripple',832,586,144,38,{alpha:.52});
        }
        this.word('进水',59,242,96,34,22,{outline:true,align:'center'});
        this.word('排水',828,242,96,34,22,{outline:true,align:'center'});
        this.word(d.planted.filter(Boolean).length+' / 30',772,658,120,36,22,{outline:true,align:'center'});
        for(var i=0;i<30;i++)(function(j){
            var f=pondPoints(j),rad=pondRadius(f.r);
            s.addHit(box(f.x,f.y,rad.x*2,rad.y*2),function(x,y){
                if(typeof x==='number'&&typeof y==='number'&&!inPondPoint(j,x,y)){
                    planting.ground.call(this,x,y);
                    return;
                }
                plant(this,j,false);
            });
        }(i));
    },
    tick:function(){
        var d=this.data,redraw=false;
        if(d.gate&&this.time>=d.gateUntil){d.gate=0;redraw=true;}
        if(d.guideUntil&&this.time>=d.guideUntil){d.guideUntil=0;redraw=true;}
        if(redraw)this.draw();
    },
    ground:function(x,y){
        var d=this.data;
        if(this.pending||d.finished)return;
        if(x>121&&x<794&&y>106&&y<564){
            if(d.level!==1||!d.selected){warnPondState(this,'click',x,y);return;}
            this.animate('Ripple',x,y,45,530);
            this.setMsg('栽到行间空隙会堵住日后耘草通道，请对准浅水空点成行栽插。');
        }
    },
    drop:function(x,y){
        var point=nearestPond(x,y);
        if(point>=0)plant(this,point,'drop');else planting.ground.call(this,x,y);
    },
    stroke:function(x,y){
        var point=nearestPond(x,y);
        if(point>=0)plant(this,point,'stroke');
    },
    help:function(){this.data.guideUntil=this.time+10500;this.setMsg('先点水口留浅水，再取苗。点或划过空点栽苗，再点已栽苗可起苗。');}
};
function nearestPond(x,y){
    var best=-1,bestScore=1.000001;
    for(var i=0;i<30;i++){
        var now=pondDistSq(i,x,y);
        if(now<=1&&now<bestScore){best=i;bestScore=now;}
    }
    return best;
}
Y.register(3,{
    npc:'Aunt',place:'田边',season:'小满',startTag:'查看秧苗篮',first:'planting',propWalk:[640,565],walkArt:'WalkSummer3',
    walkPoly:[[190,520],[740,520],[875,668],[60,668]],npcPos:[610,535,-1],heroPos:[230,595,1],obstacles:[[675,535,100,60]],
    art:['Plant','Aunt','Gate','SeedlingBasket','Seedling','PlantHand'],
    intro:[['阿婶','秧苗长得壮实啦。可别急着往水里插，先看田里的水深不深。'],
        ['小禾','水太深了，秧苗站不稳吧？'],
        ['阿婶','正是。先用左右水闸把水调成浅水，再从竹篮取苗沿三十个点成行栽稳。'],
        ['阿婶','小满将过，秧苗长成。先看水深浅，再把苗栽齐，行间留条好走的路。']],
    trailDraw:function(){
        V.drawGroundedItem(this._paint,this.art.SeedlingBasket,725,565,120,81);
        this.addHit([665,517,128,96],function(){
            if(Y.near(this._hero.x,this._hero.y,640,565)<135)this.meet();
            else this.moveTo(640,565,this.meet);
        });
    },
    init:function(){return {level:2,planted:fill(30,false),selected:false,guideUntil:0};},
    stages:{planting:planting,settled:Y.settlement('Plant','栽秧 · 芒种前后',function(){drawPond(this,true);},ch3Summary)}
});
window.HeshengPaddy={pond:pondPoints,water:pondLayer,nearest:nearestPond};
}());
