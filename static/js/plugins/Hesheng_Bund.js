/*:
 * @plugindesc 第一章「观候寻春」：填土、压实、验水。
 * @author 禾生四时
 * @help HeshengStartBundPuzzle 可从旧地图打开本场景。
 * @requiredAssets img/pictures/Hesheng_Bund_Plate
 * @requiredAssets img/pictures/Hesheng_Bund_Banks
 * @requiredAssets img/pictures/Hesheng_Bund_MudBasket
 * @requiredAssets img/pictures/Hesheng_Bund_ShortTamper
 * @requiredAssets img/pictures/Hesheng_Bund_WetClod
 * @requiredAssets img/pictures/Hesheng_Bund_PaintedRunoff
 * @requiredAssets img/pictures/Hesheng_Bund_RetainedWater
 * @requiredAssets img/pictures/HeshengY_Mat
 * @requiredAssets audio/bgs/Hesheng_RiverAmbience
 * @requiredAssets audio/se/Hesheng_BundMudA
 * @requiredAssets audio/se/Hesheng_BundMudB
 * @requiredAssets audio/se/Hesheng_BundTamperA
 * @requiredAssets audio/se/Hesheng_BundTamperB
 * @requiredAssets audio/se/Hesheng_BundGateWater
 * @requiredAssets audio/se/Hesheng_BundLeak
 */
(function() {
    'use strict';

    var W=960, H=720;
    var V=window.HeshengVisual;
    var breaks=[
        { x:460,y:129,rx:42,ry:24, rect:[392,90,145,86], soil:[68,30,0], out:[451,116,-1.95] },
        { x:652,y:351,rx:28,ry:43, rect:[600,298,112,107], soil:[55,39,-.81], out:[676,354,-.24] },
        { x:359,y:590,rx:52,ry:26, rect:[279,542,154,94], soil:[88,36,.06], out:[364,611,.89] }
    ];
    var gateRect=[57,199,141,134], gate=[109,256,41,42];
    var matRect=[710,424,230,154];
    var basket=[772,496,48,44], mallet=[884,502,42,48];
    var scrollBtn=[858,42,22,22], exitBtn=[910,42,22,22], check=[763,641,168,53];
    var introLines=[
        ['陆伯','立春田未耕，先查裂口、补实田埂。取湿泥填缝，用木夯压牢，再开水口验一验。']
    ];
    var keys=[
        {type:'mud',at:basket}, {type:'wood',at:mallet},
        {type:'hole',index:0,at:[460,129,42,24]},
        {type:'hole',index:1,at:[652,351,28,43]},
        {type:'hole',index:2,at:[359,590,52,26]},
        {type:'gate',at:gate}, {type:'check',at:[846,667,84,26]},
        {type:'scroll',at:[858,42,20,20]}, {type:'return',at:[910,42,20,20]}
    ];

    function rect(p,x,y) {
        return x>=p[0] && y>=p[1] && x<=p[0]+p[2] && y<=p[1]+p[3];
    }
    function disk(p,x,y) {
        var rx=p[2], ry=p[3]||p[2];
        var dx=(x-p[0])/rx,dy=(y-p[1])/ry;
        return dx*dx+dy*dy<=1;
    }
    function sprite(parent, image, x,y,w,h) {
        var item=new Sprite(image);
        item.anchor.set(.5,.5);
        item.position.set(x,y);
        if(w) item.scale.set(w/image.width,(h||w*image.height/image.width)/image.height);
        parent.addChild(item);
        return item;
    }
    function fit(item,w,h) {
        item.scale.set(w/item.bitmap.width,(h||w*item.bitmap.height/item.bitmap.width)/item.bitmap.height);
    }
    function crop(parent, atlas, b) {
        var item=new Sprite(atlas);
        item.setFrame(b[0],b[1],b[2],b[3]);
        item.position.set(b[0],b[1]);
        parent.addChild(item);
        return item;
    }
    function sound(name,volume,pitch,pan) {
        AudioManager.playSe({name:name,volume:volume,pitch:pitch||100,pan:pan||0});
        return AudioManager._seBuffers[AudioManager._seBuffers.length-1];
    }

    function Scene_HeshengBund(){ this.initialize.apply(this,arguments); }
    Scene_HeshengBund.prototype=Object.create(Scene_Base.prototype);
    Scene_HeshengBund.prototype.constructor=Scene_HeshengBund;

    Scene_HeshengBund.prototype.prepare=function(entry){
        this._story=!!(entry&&entry.story);
        this._fromScroll=entry===true||!!(entry&&entry.fromScroll);
    };

    Scene_HeshengBund.prototype.create=function(){
        Scene_Base.prototype.create.call(this);
        this._art={};
        var self=this;
        ['Plate','Banks','MudBasket','ShortTamper','WetClod','PaintedRunoff','RetainedWater'].forEach(function(name){
            self._art[name]=ImageManager.loadPicture('Hesheng_Bund_'+name);
        });
        this._art.Mat=ImageManager.loadPicture('HeshengY_Mat');
        this._paper=V.dialogueArt();
        this._state=['empty','empty','empty'];
        this._tool=null;
        this._armed=false;
        this._last=0;
        this._time=0;
        this._hintIndex=0;
        this._hintUntil=0;
        this._focus=0;
        this._speech={lines:introLines,index:0,kind:'intro'};
        this._lastMud=null;
        this._lastTamper=null;
        this._savedBgm=null;
        this._bgmRestored=false;
    };

    Scene_HeshengBund.prototype.start=function(){
        Scene_Base.prototype.start.call(this);
        var layer=new PIXI.Container();
        this.addChild(layer);
        layer.addChild(new Sprite(this._art.Plate));
        this._pool=new Sprite(this._art.RetainedWater);
        this._pool.opacity=0;
        layer.addChild(this._pool);
        this._banks=breaks.map(function(hole){return crop(layer,this._art.Banks,hole.rect);},this);
        this._openGate=crop(layer,this._art.Banks,gateRect);
        this._openGate.opacity=0;
        this._fills=breaks.map(function(hole){
            var mud=sprite(layer,this._art.WetClod,hole.x,hole.y-2,hole.soil[0],hole.soil[1]);
            mud.rotation=hole.soil[2];
            mud.visible=false;
            return mud;
        },this);
        this._flows=breaks.map(function(hole){
            var item=sprite(layer,this._art.PaintedRunoff,hole.out[0],hole.out[1],64,20);
            item.rotation=hole.out[2];
            item.opacity=0;
            return item;
        },this);
        this._toolPad=new Bitmap(W,H);
        layer.addChild(new Sprite(this._toolPad));
        this._toolDrawn='';
        this._pointer=sprite(layer,this._paper.next,0,0,22,12);
        this._hand=sprite(layer,this._art.WetClod,0,0,61,42);
        this._hand.visible=false;
        this._crumbs=[];
        for(var i=0;i<3;i++){
            var crumb=sprite(layer,this._art.WetClod,0,0,9+i,6+i);
            crumb.visible=false;
            this._crumbs.push(crumb);
        }
        this._hud=new Bitmap(W,H);
        this.addChild(new Sprite(this._hud));
        this._last=performance.now();
        this.refresh();
        this._savedBgm=AudioManager.saveBgm();
        if(this._savedBgm&&this._savedBgm.name){
            var ducked=this._savedBgm.volume>0?Math.max(4,Math.round(this._savedBgm.volume*0.25)):0;
            AudioManager.updateBgmParameters({
                name:this._savedBgm.name,
                volume:ducked,
                pitch:this._savedBgm.pitch,
                pan:this._savedBgm.pan
            });
        }
        AudioManager.playBgs({name:'Hesheng_RiverAmbience',volume:19,pitch:100,pan:0});
        this.startFadeIn(18,false);
    };

    Scene_HeshengBund.prototype.drawToolMat=function(){
        if(!this._toolPad) return;
        var art=this._art;
        if(!art.Mat.isReady()||!art.MudBasket.isReady()||!art.ShortTamper.isReady()) return;
        var key=this._tool||'none';
        if(this._toolDrawn===key) return;
        this._toolDrawn=key;
        var b=this._toolPad;
        b.clear();
        V.drawGroundedMat(b,art.Mat,matRect[0],matRect[1],matRect[2],matRect[3]);
        if(key==='mud'||key==='wood'){
            var sel=key==='mud'?basket:mallet;
            var c=b._context;
            c.save();
            c.beginPath();
            c.ellipse(sel[0],sel[1]+6,key==='mud'?54:38,key==='mud'?38:42,0,0,Math.PI*2);
            c.fillStyle='rgba(248, 224, 166, 0.42)';
            c.fill();
            c.lineWidth=2;
            c.strokeStyle='rgba(138, 72, 42, 0.72)';
            c.stroke();
            c.restore();
            b._setDirty();
        }
        V.drawGroundedItem(b,art.MudBasket,basket[0],basket[1]-(key==='mud'?4:0),116,93,{shadow:true});
        V.drawGroundedItem(b,art.ShortTamper,mallet[0],mallet[1]-(key==='wood'?4:0),76,102,{shadow:true});
    };

    Scene_HeshengBund.prototype.advanceSpeech=function(cancel){
        if(!this._speech) return;
        var kind=this._speech.kind;
        if(cancel){
            this._speech=null;
        } else {
            this._speech.index++;
            if(this._speech.index>=this._speech.lines.length) this._speech=null;
        }
        if(!this._speech&&kind==='intro'){
            this._hintUntil=this._time+2100;
        }
        this._armed=false;
        this.refresh();
    };

    Scene_HeshengBund.prototype.speak=function(who,content){
        this._speech={lines:[[who,content]],index:0,kind:'feedback'};
        this._armed=false;
        this.refresh();
    };

    Scene_HeshengBund.prototype.refresh=function(){
        this.drawToolMat();
        var b=this._hud;
        b.clear();
        if(this._done){
            V.drawSpeech(b,this._paper,'陆伯','这下水可留得住了。也别忘了，水口还得留着。');
            return;
        }
        if(this._speech){
            var sline=this._speech.lines[this._speech.index];
            V.drawSpeech(b,this._paper,sline[0],sline[1]);
            return;
        }
        V.drawTag(b,this._paper,'立春 · 整修春田',24,16,216,43,24);
        V.drawCircleIcon(b,exitBtn[0],exitBtn[1],20,'back');
        V.drawTag(b,this._paper,this._checking?'查漏中…':'检查水路',check[0],check[1],check[2],check[3],23);
    };

    Scene_HeshengBund.prototype.updatePointer=function(){
        if(this._done||this._checking||this._speech){
            this._pointer.visible=false;
            return;
        }
        var target;
        if(this._hintUntil>this._time){
            var h=breaks[this._hintIndex];
            if(h) target=[h.x,h.y-h.ry-11];
            else if(this._hintIndex===3) target=[basket[0],basket[1]-basket[3]-8];
            else if(this._hintIndex===4) target=[mallet[0],mallet[1]-mallet[3]-8];
            else target=[846,630];
        } else if(this._keyFocus){
            var p=keys[this._focus].at;
            target=[p[0],p[1]-p[3]-11];
        }
        this._pointer.visible=!!target;
        if(target){
            this._pointer.x=target[0];
            this._pointer.y=target[1]+3*Math.sin(this._time*.012);
            this._pointer.opacity=170+Math.round(75*Math.sin(this._time*.009)*.5);
        }
    };

    Scene_HeshengBund.prototype.update=function(){
        Scene_Base.prototype.update.call(this);
        if(this._leaving) return;
        if(!this._toolDrawn) this.drawToolMat();
        var now=performance.now(), dt=Math.min(70,Math.max(0,now-this._last));
        this._last=now;
        this._time+=dt;
        this.updatePointer();
        if(this._checking) this.animateCheck();
        if(this._strike) this.animateMallet();
        if(!this._armed){
            this._armed=!TouchInput.isPressed()&&!Input.isPressed('ok');
            return;
        }
        if(this._done) {
            if(Input.isTriggered('ok')||Input.isTriggered('cancel')||TouchInput.isCancelled()||TouchInput.isTriggered()) this.leave();
            return;
        }
        if(this._speech){
            if(Input.isTriggered('cancel')||TouchInput.isCancelled()){
                this.advanceSpeech(true);return;
            }
            if(Input.isTriggered('ok')||TouchInput.isTriggered()){
                this.advanceSpeech(false);
            }
            return;
        }
        if(Input.isTriggered('cancel')||TouchInput.isCancelled()){
            if(this._drag||this._tool){
                this._drag=null;
                this._hand.visible=false;
                this.pick(null);
            } else this.leave();
            return;
        }
        if(TouchInput.isTriggered()){
            this._keyFocus=false;
            this.press(TouchInput.x,TouchInput.y);
            return;
        }
        if(this._checking||this._strike) return;
        if(this._drag&&TouchInput.isMoved()&&TouchInput.isPressed()){
            var x=TouchInput.x,y=TouchInput.y;
            if(Math.abs(x-this._drag.x)+Math.abs(y-this._drag.y)>11) this._drag.moving=true;
            if(this._drag.moving) this.showHand(this._tool,x,y);
        }
        if(this._drag&&TouchInput.isReleased()){
            var moving=this._drag.moving;
            this._drag=null;
            this._hand.visible=false;
            if(moving) this.place(TouchInput.x,TouchInput.y);
            return;
        }
        if(!this._drag) this.keyboard();
    };

    Scene_HeshengBund.prototype.keyboard=function(){
        var step=Input.isTriggered('right')||Input.isTriggered('down')?1:
            Input.isTriggered('left')||Input.isTriggered('up')?-1:0;
        if(step){
            this._keyFocus=true;
            this._hintUntil=0;
            this._focus=(this._focus+step+keys.length)%keys.length;
        }
        if(Input.isTriggered('pagedown')) {this.checkWater();return;}
        if(Input.isTriggered('pageup')) {this.hint();return;}
        if(!Input.isTriggered('ok')) return;
        var entry=keys[this._focus];
        this._keyFocus=true;
        if(entry.type==='mud'||entry.type==='wood') this.pick(entry.type);
        else if(entry.type==='hole') this.place(entry.at[0],entry.at[1]);
        else if(entry.type==='gate') this.place(gate[0],gate[1]);
        else if(entry.type==='check') this.checkWater();
        else if(entry.type==='scroll') this.openScroll();
        else this.leave();
    };

    Scene_HeshengBund.prototype.press=function(x,y){
        if(disk(exitBtn,x,y)){this.leave();return;}
        if(this._checking||this._strike) return;
        if(rect(check,x,y)){this.checkWater();return;}
        if(disk(basket,x,y)||disk(mallet,x,y)){
            this.pick(disk(basket,x,y)?'mud':'wood');
            this._drag={x:x,y:y,moving:false};
            return;
        }
        this.place(x,y);
    };

    Scene_HeshengBund.prototype.pick=function(tool){
        this._tool=tool;
        this._hintUntil=0;
        this.refresh();
    };

    Scene_HeshengBund.prototype.showHand=function(tool,x,y){
        var hand=this._hand;
        hand.bitmap=tool==='wood'?this._art.ShortTamper:this._art.WetClod;
        hand.anchor.set(tool==='wood'?.43:.5,tool==='wood'?.89:.52);
        fit(hand,tool==='wood'?78:63);
        hand.position.set(x,y);
        hand.visible=true;
    };

    Scene_HeshengBund.prototype.place=function(x,y){
        if(disk(gate,x,y)){
            if(!this._tool&&this._state.every(function(v){return v==='packed';})){
                this.checkWater();
            }else{
                this.speak('陆伯','此处是调水用的水口，封死后蓄水就无法再调进排了。');
            }
            return;
        }
        var index=breaks.findIndex(function(h){return disk([h.x,h.y,h.rx,h.ry],x,y);});
        if(index<0){
            if(this._tool) this.speak('陆伯','此处没有裂口，湿泥与木夯需先排查并对准田埂缺口使用。');
            return;
        }
        var before=this._state[index];
        if(this._tool==='mud'&&before==='empty'){
            this._state[index]='filled';
            this._fills[index].visible=true;
            this._lastMud=this._lastMud==='A'?'B':'A';
            sound('Hesheng_BundMud'+this._lastMud,17,96);
            this.refresh();
        } else if(this._tool==='wood'&&before==='filled'){
            this._strike={index:index,time:this._time,impact:false};
            this.showHand('wood',breaks[index].x,breaks[index].y-36);
        } else if(before==='packed') this.speak('陆伯','这一处已经压实，不漏水了。');
        else if(before==='empty') this.speak('陆伯','未先排查填土就直接夯打，虚空缺口仍会漏水，请先取湿泥。');
        else this.speak('陆伯','只填虚土未压实，蓄水后会再松垮漏水，请取木夯夯实。');
    };

    Scene_HeshengBund.prototype.animateMallet=function(){
        var animation=this._strike;
        var h=breaks[animation.index];
        var t=Math.min(1,(this._time-animation.time)/530);
        this._hand.y=h.y-39+39*Math.sin(Math.PI*Math.min(1,t*1.34));
        if(t>=.38&&!animation.impact){
            animation.impact=true;
            this._state[animation.index]='packed';
            this._banks[animation.index].visible=false;
            this._fills[animation.index].visible=false;
            this._lastTamper=this._lastTamper==='A'?'B':'A';
            sound('Hesheng_BundTamper'+this._lastTamper,16,92);
            if(this._state.every(function(v){return v==='packed';})){
                this._hintIndex=5;
                this._hintUntil=this._time+2200;
            }
        }
        for(var i=0;i<this._crumbs.length;i++){
            var grain=this._crumbs[i];
            grain.visible=t>.38&&t<.95;
            grain.position.set(h.x+(i-1)*(14+t*19),h.y-11-Math.sin(t*Math.PI)*18+i*3);
            grain.opacity=Math.round(230*(1-t));
        }
        if(t>=1){
            this._hand.visible=false;
            this._strike=null;
        }
    };

    Scene_HeshengBund.prototype.hint=function(){
        var open=this._state.indexOf('empty');
        var soft=this._state.indexOf('filled');
        this._hintIndex=open>=0?(this._tool==='mud'?open:3):soft>=0?(this._tool==='wood'?soft:4):5;
        this._hintUntil=this._time+2400;
        this.speak('陆伯',open>=0?'先取篮里的湿泥，放到敞开的缺口。':
            soft>=0?'松土仍会渗水，取木夯压实。':'三处都压实了，可以开水口看看。');
    };

    Scene_HeshengBund.prototype.checkWater=function(){
        if(this._checking||this._strike||this._done) return;
        this._tool=null;
        this._hintUntil=0;
        this._checking={time:this._time,leakPlayed:false};
        this._gateSound=sound('Hesheng_BundGateWater',28,100);
        this.refresh();
    };

    Scene_HeshengBund.prototype.animateCheck=function(){
        var elapsed=this._time-this._checking.time;
        var gateAlpha=Math.min(1,elapsed/260,(2550-elapsed)/250);
        this._openGate.opacity=Math.max(0,Math.round(255*gateAlpha));
        var held=this._state.filter(function(s){return s==='packed';}).length;
        this._pool.opacity=Math.min(235,35+held*57)*Math.min(1,elapsed/1370);
        if(elapsed>=510&&!this._checking.leakPlayed){
            this._checking.leakPlayed=true;
            if(held<3){
                var firstLeak=this._state.findIndex(function(s){return s!=='packed';});
                var hasEmpty=this._state.indexOf('empty')>=0;
                var leakVol=hasEmpty?24:15;
                var leakPan=Math.max(-25,Math.min(25,Math.round((breaks[firstLeak].x-W/2)/(W/2)*45)));
                this._leakSound=sound('Hesheng_BundLeak',leakVol,100,leakPan);
            }
        }
        for(var i=0;i<breaks.length;i++){
            var f=this._flows[i], state=this._state[i], view=breaks[i].out;
            if(state==='packed'||elapsed<510){
                f.opacity=0;
                continue;
            }
            var visible=Math.min(1,(elapsed-510)/380,(2550-elapsed)/390);
            var pulse=Math.sin(elapsed*.013+i);
            var strong=state==='empty';
            fit(f,(strong?82:40)+pulse*5,strong?23:12);
            f.position.set(view[0]+pulse*2,view[1]+pulse*2);
            f.opacity=Math.max(0,Math.round((strong?206:115)*(0.86+.14*pulse)*visible));
        }
        if(elapsed<2550) return;
        this._checking=null;
        this._openGate.opacity=0;
        this._flows.forEach(function(f){f.opacity=0;});
        if(held===3){
            this._pool.opacity=226;
            this._done=true;
            this._armed=false;
            AudioManager.playBgs({name:'Hesheng_RiverAmbience',volume:23,pitch:100,pan:0});
            this.refresh();
        } else {
            this._pool.opacity=0;
            var first=this._state.findIndex(function(s){return s!=='packed';});
            this._hintIndex=first;
            this._hintUntil=this._time+1900;
            this.speak('陆伯',this._state[first]==='empty'?'未先填土的缺口正在漏水使水位偏低，请先取湿泥补埂。':'只填虚土未按提示夯实，蓄水后仍在渗水，请再用木夯压实。');
        }
    };

    Scene_HeshengBund.prototype.openScroll=function(){
        if(this._leaving) return;
        this._leaving=true;
        this.restoreBgm();
        this.startFadeOut(17,false);
        SceneManager.clearStack();
        SceneManager.goto(window.Scene_HeshengPanorama);
        SceneManager.prepareNextScene({chapter:1,note:false});
    };

    Scene_HeshengBund.prototype.restoreBgm=function(){
        if(this._bgmRestored) return;
        this._bgmRestored=true;
        if(this._savedBgm&&this._savedBgm.name){
            if(AudioManager.isCurrentBgm(this._savedBgm)){
                AudioManager.updateBgmParameters(this._savedBgm);
            } else {
                AudioManager.replayBgm(this._savedBgm);
            }
        }
    };

    Scene_HeshengBund.prototype.leave=function(){
        if(this._leaving) return;
        if(this._done&&this._story&&!this._knowledgeShown&&window.HeshengKnowledge){
            this._knowledgeShown=true;
            var self=this;
            window.HeshengKnowledge.open(1,function(){self.leave();},this);
            return;
        }
        this._leaving=true;
        this.restoreBgm();
        var returnPoint=this._story&&$gameTemp._heshengFirstReturn;
        if(returnPoint) returnPoint.repaired=!!this._done;
        this.startFadeOut(17,false);
        SceneManager.pop();
    };

    Scene_HeshengBund.prototype.terminate=function(){
        this.restoreBgm();
        if(this._gateSound) this._gateSound.stop();
        if(this._leakSound) this._leakSound.stop();
        AudioManager.stopBgs();
        Scene_Base.prototype.terminate.call(this);
    };

    var nativeCommand=Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand=function(command,args){
        nativeCommand.call(this,command,args);
        if(command==='HeshengStartBundPuzzle'&&Number($gameSystem._heshengSelectedChapter)===1){
            SceneManager.push(Scene_HeshengBund);
        }
    };
    window.Scene_HeshengBund=Scene_HeshengBund;
}());
