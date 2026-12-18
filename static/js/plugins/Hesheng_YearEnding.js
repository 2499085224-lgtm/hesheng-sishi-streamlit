/*:
 * @requiredAssets img/pictures/HeshengY_EndPage1
 * @requiredAssets img/pictures/HeshengY_EndPage2
 * @plugindesc 禾生四时 终章「翌年还春」。
 * @requiredAssets audio/bgs/Hesheng_RiverAmbience
 * @requiredAssets audio/se/Hesheng_GrainPour
 */
(function(){
'use strict';
var Y=window.HeshengYear;
var panels=[
 {page:'EndPage1',poly:[[20,48],[655,48],[655,524],[20,524]]},
 {page:'EndPage1',poly:[[655,70],[1430,70],[1430,566],[655,566]],lines:['还有种谷吗？'],text:[642,72,142,58,21]},
 {page:'EndPage1',poly:[[124,534],[655,534],[655,567],[1325,567],[1325,1052],[124,1052]],lines:['先拿去种吧。'],text:[404,412,143,48,21]},
 {page:'EndPage2',poly:[[0,0],[1248,0],[1198,475],[0,536]],lines:['留一斗种，','借给','需要的人。'],text:[388,38,132,62,19]},
 {page:'EndPage2',poly:[[0,536],[1198,475],[1214,422],[1448,422],[1448,940],[0,940]],lines:['一斗种谷，传到下一个春天。'],text:[160,636,560,44,27]}
];
function give(){
    if(!this.data.took||!this.data.offered)return;
    this.show('comic');
}
function take(){
    if(this.data.took)return;
    this.data.took=true;
    this.animate('FilledDou',this._hero.x+22,this._hero.y-84,86,800);
    Y.tap('Hesheng_GrainPour',16,94);
    this.clearMsg();
    this.draw();
}
function meet(){
    if(!this.data.took){
        this.setMsg('先去木桌边，把冬里留下的那斗种谷取来。');
        return;
    }
    if(this.data.offered){give.call(this);return;}
    this.dialogue([['孩子','听说你这里……还有种谷？'],['小禾','有，跟我来。']],function(){
        this.data.offered=true;
        this.clearMsg();
        this.draw();
    });
}
function finish(){
    if(!Y.all())return;
    if(!$gameSystem._heshengEndingSeen){
        $gameSystem._heshengEndingSeen=true;
        $gameSystem._heshengSeedReserved=true;
        Y.save();
    }
    if(window.ConfigManager&&!ConfigManager.heshengGallery){
        ConfigManager.heshengGallery=true;
        ConfigManager.save();
    }
    if(window.$gameTemp)$gameTemp._heshengEndingGuide=true;
    this.panorama(6,false);
}
function step(){
    if(this.data.panel>=4){finish.call(this);return;}
    this.data.panel++;
    this.data.revealedAt=this.time;
    this.armed=false;
    this.draw();
}
var comic={
    bg:'Cover',title:'翌年还春 · 一斗种谷',clean:true,
    enter:function(){
        this.data.panel=0;
        this.data.revealedAt=this.time;
        this.clearMsg();
        AudioManager.stopBgs();
        Y.tap('Hesheng_SpringBird',20,102);
    },
    draw:function(){
        var data=this.data,frame=panels[data.panel],fade=Math.min(1,(this.time-data.revealedAt)/340);
        var page=data.panel<3?'EndPage1':'EndPage2',first=data.panel<3?0:3;
        this.wash('#f4e6cd');
        var bitmap=this.art[page],ctx=this._paint._context;
        if(bitmap&&bitmap.isReady()){
            var sx=960/bitmap.width,sy=720/bitmap.height;
            for(var i=first;i<=data.panel;i++){
                var p=panels[i];ctx.save();ctx.beginPath();
                if(p.poly){
                    p.poly.forEach(function(pt,k){if(k)ctx.lineTo(pt[0]*sx,pt[1]*sy);else ctx.moveTo(pt[0]*sx,pt[1]*sy);});
                    ctx.closePath();
                }else{
                    var r=p.rect;ctx.rect(r[0]*sx,r[1]*sy,r[2]*sx,r[3]*sy);
                }
                ctx.clip();
                ctx.globalAlpha=i===data.panel?Math.max(.02,fade):1;
                ctx.drawImage(bitmap._canvas,0,0,bitmap.width,bitmap.height,0,0,960,720);ctx.restore();
            }
        }
        if(frame.lines){
            var t=frame.text,lh=t[4]+1,lineH=t[4]+4,totalH=(frame.lines.length-1)*lh+lineH;
            var baseY=t[1]+Math.round((t[3]-totalH)/2);
            frame.lines.forEach(function(line,i){
                this.word(line,t[0],baseY+i*lh,t[2],lineH,t[4],{align:'center',color:'#493322'});
            },this);
        }
        this.button('跳过',840,15,100,43,finish,true);
        this.button(data.panel===4?'回农事长卷':'继续',756,650,176,46,step,true);
        this.addHit([0,0,750,650],step);
    },
    key:function(){if(Input.isTriggered('ok')){step.call(this);return true;}return false;},
    ground:function(){step.call(this);},
    tick:function(){
        if(this.time-this.data.revealedAt<365&&this.time-(this.data.lastComicPaint||0)>35){
            this.data.lastComicPaint=this.time;this.draw();
        }
    }
};
Y.register(7,{
    npc:'Guest',indoor:true,place:'归春',season:'又一年立春',review:'comic',
    walkPoly:[[165,455],[885,455],[895,645],[120,645]],
    art:['Guest','Sack','Bubble','Cover','EndPage1','EndPage2'],
    sound:'Hesheng_RiverAmbience',hintTrail:'桌上的木斗先取来，再和门口的孩子说话。',
    init:function(){return {took:false,offered:false,panel:0};},
    meet:meet,
    trailDraw:function(){
        if(!this.data.took){
            this.object('FilledDou',435,312,85,76,function(){this.moveTo(445,458,take);},{hit:[368,261,133,99],grounded:true});
        }else if(this.data.offered){
            this.button('把种谷交给他',683,542,224,51,give);
        }
    },
    trailOk:function(){
        if(Y.near(this._hero.x,this._hero.y,445,458)<102&&!this.data.took){take.call(this);return true;}
        return false;
    },
    onReturn:function(){
        if(this._phase==='comic'){finish.call(this);return true;}
        return false;
    },
    stages:{comic:comic}
});
}());
