/*:
 * @requiredAssets img/pictures/HeshengY_Inherit
 * @requiredAssets img/pictures/HeshengY_EndPage1
 * @requiredAssets img/pictures/HeshengY_EndPage2
 * @requiredAssets img/pictures/HeshengY_QiminLeaf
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
    if(window.HeshengExtras&&HeshengExtras.inPractice&&HeshengExtras.inPractice()){
        HeshengExtras.leavePractice();
        return;
    }
    var firstGallery=!(window.ConfigManager&&ConfigManager.heshengGallery);
    if(!$gameSystem._heshengEndingSeen){
        $gameSystem._heshengEndingSeen=true;
        $gameSystem._heshengSeedReserved=true;
        Y.save();
    }
    if(window.ConfigManager&&firstGallery){
        ConfigManager.heshengGallery=true;
        ConfigManager.heshengGalleryGuideShown=true;
        ConfigManager.save();
    }
    if(window.Scene_HeshengGalleryWalk){
        this.leaving=true;
        this.startFadeOut(18,false);
        SceneManager.clearStack();
        SceneManager.goto(window.Scene_HeshengGalleryWalk);
        SceneManager.prepareNextScene({fromTitle:false,guide:firstGallery,from:'ending'});
        return;
    }
    if(window.$gameTemp)$gameTemp._heshengEndingGuide=true;
    this.panorama(6,false);
}
function step(){
    if(this.data.panel>=4){this.show('inherit');return;}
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
        this.button(data.panel===4?'递出农笺':'继续',756,650,176,46,step,true);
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

var inherit={
 bg:'Inherit',title:'又一年立春',clean:true,
 quotePage:function(){
  return ['旧笺翻到末页','页角留着前人摩挲的旧痕，','一季一季的农时都记在上面。','小禾把农笺同种谷一并递出。'];
 },
 enter:function(){this.data.leaf=0;this.data.leafZoom=false;this.data.leafAt=this.time;this.clearMsg();},
 draw:function(){
    if(this.data.leafZoom){drawLeafZoom.call(this);return;}
    var pages=[
      inherit.quotePage(),
      ['田里的话，书里的字','有人记下每个月该忙的事，','有人把选种、耕田的法子编成书。','从《四民月令》到《齐民要术》，','书里也有许多人的一辈子。'],
      ['还剩一页','“这页怎么空着？”','“等你种过这一年，','也把自己的法子写下来。”','孩子把书裹好，抱紧了种谷。']
    ];
    var j=this.data.leaf,lines=pages[j],c=this._paint._context;
    var g=c.createLinearGradient(0,0,594,0);g.addColorStop(0,'rgba(35,23,13,.92)');g.addColorStop(.68,'rgba(35,23,13,.78)');g.addColorStop(1,'rgba(35,23,13,0)');
    c.fillStyle=g;c.fillRect(0,0,960,720);
    this.word('翌年还春',63,119,334,44,27,{color:'#ebc78b',title:true});
    this.word(lines[0],61,175,405,64,36,{color:'#fff2cf',title:true});
    for(var i=1;i<lines.length;i++)this.word(lines[i],62,233+i*49,401,40,22,{color:'#fff4dc'});
    if(j===1){
        this.word('《齐民要术》第一册   ·   明钞本书影',63,480,400,28,17,{color:'#e1c18e'});
        var lp=ImageManager.loadPicture('HeshengY_QiminLeaf'),self0=this;
        if(lp.isReady()&&lp.width){
            var lsc=Math.min(392/lp.width,494/lp.height),lw=lp.width*lsc,lh=lp.height*lsc,lx=506,ly=92;
            this._paint.blt(lp,0,0,lp.width,lp.height,lx,ly,lw,lh);
            var lc=this._paint._context;lc.save();lc.strokeStyle='rgba(226,196,146,.6)';lc.lineWidth=2;lc.strokeRect(lx-2,ly-2,lw+4,lh+4);lc.restore();
            this.addHit([lx,ly,lw,lh],function(){this.data.leafZoom=true;this.draw();});
            var hc=this._hud._context;hc.save();hc.globalAlpha=.78;hc.strokeStyle='#f0d9a8';hc.lineWidth=2;hc.beginPath();hc.arc(lx+lw-19,ly+lh-19,7,0,Math.PI*2);hc.moveTo(lx+lw-14,ly+lh-14);hc.lineTo(lx+lw-8,ly+lh-8);hc.stroke();hc.restore();
        }else lp.addLoadListener(function(){self0.draw();});
        this.button('在线查阅',275,544,148,51,function(){
            var url='https://commons.wikimedia.org/wiki/File:NLC892-412000003467-229570_%E9%BD%8A%E6%B0%91%E8%A6%81%E8%A1%93_%E7%AC%AC1%E5%86%8A.pdf';
            if(window.nw&&nw.Shell)nw.Shell.openExternal(url);
            else if(typeof require==='function')require('nw.gui').Shell.openExternal(url);
            else window.open(url,'_blank','noopener,noreferrer');
        },true);
    }
    this.button(['翻看旧页','翻到末页','把书交给他'][j],62,544,198,51,passPage);
 },
 key:function(){if(this.data.leafZoom){if(Input.isTriggered('ok')||Input.isTriggered('cancel')){this.data.leafZoom=false;this.draw();return true;}return false;}if(Input.isTriggered('ok')&&this.focus<0){passPage.call(this);return true;}return false;}
};
function drawLeafZoom(){
    var c=this._paint._context,lp=ImageManager.loadPicture('HeshengY_QiminLeaf'),self=this;
    c.save();c.fillStyle='rgba(18,12,7,.92)';c.fillRect(0,0,960,720);c.restore();
    if(lp.isReady()&&lp.width){
        var sc=Math.min(500/lp.width,596/lp.height),w=lp.width*sc,h=lp.height*sc,x=(960-w)/2,y=16;
        this._paint.blt(lp,0,0,lp.width,lp.height,x,y,w,h);
        c.save();c.strokeStyle='rgba(214,186,138,.55)';c.lineWidth=2;c.strokeRect(x-2,y-2,w+4,h+4);c.restore();
        this.word('《齊民要術》第一冊 · 序',x,y+h+10,w,28,20,{color:'#f0dcae',align:'center'});
        this.word('四部叢刊景明鈔本 · 國家圖書館藏 · 公有領域',x,y+h+38,w,24,16,{color:'#c9ac7d',align:'center'});

    }else{lp.addLoadListener(function(){self.draw();});this.word('正在加载书影…',0,344,960,32,22,{color:'#f0dcae',align:'center'});}
    this.addHit([0,0,960,720],function(){this.data.leafZoom=false;this.draw();});
};
function passPage(){
 if(this.data.leaf===2){finish.call(this);return;}
 this.data.leaf++;this.armed=false;Y.tap('Hesheng_UiClick',15);this.draw();
}
Y.register(7,{
    npc:'Guest',indoor:true,place:'归春',season:'又一年立春',review:'comic',
    walkPoly:[[165,455],[885,455],[895,645],[120,645]],
    art:['Guest','Sack','Bubble','Cover','EndPage1','EndPage2','Inherit'],
    sound:'Hesheng_RiverAmbience',hintTrail:'桌上的木斗先取来，再和门口的孩子说话。',
    init:function(){return {took:false,offered:false,panel:0};},
    meet:meet,
    trailDraw:function(){
        if(!this.data.took){
            var c=this._paint._context;
            c.save();c.fillStyle='rgba(30,18,8,0.42)';
            c.beginPath();c.ellipse(408,335,40,7.2,0,0,Math.PI*2);c.fill();
            c.fillStyle='rgba(30,18,8,0.30)';
            c.beginPath();c.ellipse(408,335.5,23,4,0,0,Math.PI*2);c.fill();
            c.restore();
            this.object('FilledDou',408,302,86,77,function(){this.moveTo(445,458,take);},{hit:[340,252,136,96],grounded:true});
        }else if(this.data.offered){
            this.button('把种谷交给他',683,542,224,51,give);
        }
    },
    trailOk:function(){
        if(Y.near(this._hero.x,this._hero.y,445,458)<102&&!this.data.took){take.call(this);return true;}
        return false;
    },
    onReturn:function(){
        if(this._phase==='inherit'||this._phase==='comic'){finish.call(this);return true;}
        return false;
    },
    stages:{comic:comic,inherit:inherit}
});
}());
