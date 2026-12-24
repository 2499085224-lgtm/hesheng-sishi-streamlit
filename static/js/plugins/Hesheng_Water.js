/*:
 * @plugindesc Chapter 4 waterwheel and irrigation gameplay for Hesheng Sishi.
 * @author Hesheng
 * @help Plugin command: HeshengStartWaterPuzzle
 */
(function() {
    'use strict';
    var W=960,H=720;
    function playSe(name,volume,pitch){AudioManager.playSe({name:name,volume:volume||20,pitch:pitch||100,pan:0});}
    var tips=['',''];
    window.HeshengWaterRules = {
        next: function(levels, inlet, outlet, rain) {
            return levels.map(function(v,i) {
                return Math.max(0,Math.min(4,v+(!rain&&inlet[i]?1:0)-(outlet[i]?1:0)));
            });
        }
    };
    function Scene_HeshengWater() { this.initialize.apply(this,arguments); }
    Scene_HeshengWater.prototype=Object.create(Scene_Base.prototype);
    Scene_HeshengWater.prototype.constructor=Scene_HeshengWater;
    Scene_HeshengWater.prototype.initialize=function(){
        Scene_Base.prototype.initialize.call(this);
        this._stage=0;this._placed=[false,false,false];this._part=-1;
        this._levels=[0,1,1];this._inlet=[false,false,false];this._drain=[false,false,false];
        this._rain=false;this._ready=false;this._done=false;this._round=0;
        this._beats=0;this._tick=0;this._speed=1.8;this._plot=0;
        this._message='先把翻车部件安好。';
        this._bitmap=new Bitmap(W,H);this._sprite=new Sprite(this._bitmap);this.addChild(this._sprite);this.redraw();
    };
    Scene_HeshengWater.prototype.prepare = function(fromScroll) {
        this._fromScroll = fromScroll;
        this._acceptInput = false;
        this.redraw();
    };
    Scene_HeshengWater.prototype.update=function(){
        Scene_Base.prototype.update.call(this);
        if (this._fromScroll && !this._acceptInput) {
            this._acceptInput = !TouchInput.isPressed() && !Input.isPressed('ok');
            return;
        }
        if (this._fromScroll && TouchInput.isTriggered() && TouchInput.x >= 782 &&
            TouchInput.y >= 13 && TouchInput.y <= 60) {
            SceneManager.pop();
            return;
        }
        if(this._stage===1){this._tick++;if(this._tick%3===0)this.redraw();if(Input.isTriggered('ok'))this.pedal();}
        if(Input.isTriggered('cancel')){SceneManager.pop();return;}
        if(this._stage===2){
            if(Input.isTriggered('left'))this._plot=(this._plot+2)%3;
            if(Input.isTriggered('right'))this._plot=(this._plot+1)%3;
            if(Input.isTriggered('pageup')){this._inlet[this._plot]=!this._inlet[this._plot];this.redraw();}
            if(Input.isTriggered('pagedown')){this._drain[this._plot]=!this._drain[this._plot];this.redraw();}
            if(Input.isTriggered('ok'))this.advance();
        }
        if(TouchInput.isTriggered())this.touch(TouchInput.x,TouchInput.y);
    };
    Scene_HeshengWater.prototype.redraw=function(){
        var b=this._bitmap,c=b._context;b.clear();c.save();c.fillStyle='#efe4c9';c.fillRect(0,0,W,H);
        for(var i=0;i<380;i++){var x=(i*137)%W,y=(i*251)%H;c.fillStyle=i%3?'rgba(109,91,59,.035)':'rgba(255,255,255,.1)';c.fillRect(x,y,1,1);}
        c.fillStyle='#c89e68';c.fillRect(52,74,856,566);c.fillStyle='#f7edda';c.fillRect(62,81,836,548);
        c.fillStyle='rgba(112,143,105,.10)';c.beginPath();c.ellipse(470,112,390,55,0,0,Math.PI*2);c.fill();
        b.fontFace=HeshengVisual.font.display;b.fontSize=34;b.textColor='#3e5544';b.drawText('引水·护禾',0,14,W,44,'center');b.fontFace=HeshengVisual.font.text;
        if(this._stage===0)this.drawAssembly(c);
        else if(this._stage===1)this.drawRhythm(c);
        else this.drawPaddies(c);
        if (this._fromScroll) {
            b.fontSize = 19;
            b.textColor = '#53644a';
            b.drawText('回长卷  ›', 782, 13, 145, 47, 'right');
        }
        c.restore();b._setDirty();
    };
    Scene_HeshengWater.prototype.drawAssembly=function(c){
        var b=this._bitmap;b.fontSize=18;b.textColor='#786b55';b.drawText('把槽体、轮轴和链式叶板放到翻车上',0,60,W,28,'center');
        c.fillStyle='rgba(99,153,158,.48)';c.fillRect(80,356,800,38);
        var x=480,y=274,r=76;c.strokeStyle='#725d42';c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
        for(var i=0;i<10;i++){var a=i*Math.PI/5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke();}
        c.fillStyle='#816b4b';c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.fill();
        if(this._placed[0]){c.fillStyle='#b48d5a';c.fillRect(365,177,230,18);c.strokeStyle='#705b40';c.lineWidth=2;c.strokeRect(365,177,230,18);}
        else{c.setLineDash([5,5]);c.strokeStyle='#a38456';c.strokeRect(365,165,230,40);c.setLineDash([]);}
        if(this._placed[1]){c.strokeStyle='#715d42';c.lineWidth=8;c.beginPath();c.moveTo(380,y);c.lineTo(580,y);c.stroke();}
        else{c.setLineDash([5,5]);c.strokeStyle='#a38456';c.beginPath();c.arc(x,y,25,0,Math.PI*2);c.stroke();c.setLineDash([]);}
        if(this._placed[2]){c.strokeStyle='#967744';c.lineWidth=4;c.beginPath();c.arc(x,y,92,0,Math.PI*2);c.stroke();for(var j=0;j<12;j++){var aa=j*Math.PI/6,px=x+Math.cos(aa)*92,py=y+Math.sin(aa)*92;c.beginPath();c.moveTo(px,py);c.lineTo(px-Math.sin(aa)*14,py+Math.cos(aa)*14);c.stroke();}}
        else{c.setLineDash([5,6]);c.strokeStyle='#a38456';c.beginPath();c.arc(x,y,96,0,Math.PI*2);c.stroke();c.setLineDash([]);}
        var names=['槽体','轮轴','链式叶板'];
        for(var k=0;k<3;k++){var bx=123+k*265;c.fillStyle=this._part===k?'rgba(178,147,99,.24)':'rgba(255,255,255,.45)';c.fillRect(bx,462,190,86);c.strokeStyle=this._placed[k]?'#72916c':'#a28a61';c.lineWidth=1.4;c.strokeRect(bx,462,190,86);b.fontSize=21;b.textColor=this._placed[k]?'#536b4b':'#514938';b.drawText(names[k]+(this._placed[k]?' ✓':''),bx+4,471,182,30,'center');}
        b.fontSize=17;b.textColor='#786b55';b.drawText(this._message,80,564,530,30,'left');
        var ready=this._placed[0]&&this._placed[1]&&this._placed[2];b.fontSize=20;b.textColor=ready?'#53644a':'#a99c86';b.drawText(ready?'开始踩踏':'选好部件后继续',700,564,170,34,'center');c.strokeStyle=ready?'#8b784f':'#b6aa95';c.lineWidth=1.4;c.strokeRect(700,563,170,36);
    };
    Scene_HeshengWater.prototype.drawRhythm=function(c){
        var b=this._bitmap;b.fontSize=18;b.textColor='#786b55';b.drawText('踩准节奏，把河水送上田埂',0,60,W,28,'center');
        var x=480,y=258,r=76;c.strokeStyle='#725d42';c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();for(var i=0;i<10;i++){var a=i*Math.PI/5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke();}c.fillStyle='#816b4b';c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.fill();
        c.fillStyle='rgba(99,153,158,.44)';c.fillRect(150,354,660,26);c.fillStyle='rgba(117,145,91,.70)';c.fillRect(440,354,80,26);
        var mx=480+Math.sin(this._tick*.055*this._speed)*285;c.fillStyle='#8d533d';c.beginPath();c.moveTo(mx,340);c.lineTo(mx-10,328);c.lineTo(mx+10,328);c.closePath();c.fill();
        b.fontSize=19;b.textColor='#536b4b';b.drawText('有效踩踏  '+this._beats+' / 6',0,407,W,28,'center');b.fontSize=18;b.textColor='#786b55';b.drawText(this._message,100,451,760,30,'center');b.fontSize=22;b.textColor='#53644a';b.drawText('踩一下',388,521,184,42,'center');c.strokeStyle='#8b784f';c.strokeRect(387,520,186,44);b.fontSize=15;b.textColor='#8a7c65';b.drawText('按确认键或点击',0,579,W,24,'center');
    };
    Scene_HeshengWater.prototype.drawPaddies=function(c){
        var b=this._bitmap;b.fontSize=18;b.textColor='#786b55';b.drawText((this._rain?'雨后':'晴旱')+' · 看水势调进排',0,60,W,28,'center');
        var xs=[58,352,646];
        for(var i=0;i<3;i++){var x=xs[i],y=126,lv=this._levels[i];c.fillStyle=this._plot===i?'rgba(178,147,99,.18)':'rgba(255,255,255,.27)';c.fillRect(x,y,256,350);c.strokeStyle=this._plot===i?'#917343':'rgba(122,106,79,.44)';c.lineWidth=this._plot===i?2:1;c.strokeRect(x+.5,y+.5,255,349);b.fontSize=21;b.textColor='#4a5140';b.drawText(String.fromCharCode(65+i)+' 田',x+8,y+8,240,28,'center');
            c.beginPath();c.moveTo(x+23,y+58);c.quadraticCurveTo(x+128,y+32,x+232,y+60);c.lineTo(x+222,y+195);c.quadraticCurveTo(x+128,y+220,x+34,y+195);c.closePath();c.fillStyle=lv===0?'#b8a071':'#92a36b';c.fill();c.save();c.clip();
            if(lv>0){var wy=y+205-lv*30;c.fillStyle=lv===4?'rgba(89,150,166,.78)':'rgba(112,167,166,.63)';c.fillRect(x+15,wy,230,y+230-wy);for(var w=0;w<3;w++){c.strokeStyle='rgba(245,240,214,.62)';c.lineWidth=1;c.beginPath();c.moveTo(x+45,wy+8+w*13);c.lineTo(x+100,wy+8+w*13);c.stroke();}}c.restore();
            if(lv===0){c.strokeStyle='#80694a';c.lineWidth=2;c.beginPath();c.moveTo(x+89,y+116);c.lineTo(x+108,y+129);c.lineTo(x+100,y+146);c.stroke();}else if(lv<4){for(var q=0;q<4;q++){var rx=x+56+q*43;c.strokeStyle='#587b4c';c.lineWidth=2;c.beginPath();c.moveTo(rx,y+184);c.lineTo(rx-4,y+151);c.moveTo(rx,y+184);c.lineTo(rx+7,y+145);c.stroke();}}else{c.strokeStyle='#586e4d';c.lineWidth=3;c.beginPath();c.moveTo(x+86,y+127);c.lineTo(x+104,y+146);c.lineTo(x+118,y+124);c.stroke();}
            b.fontSize=17;b.textColor=lv<=1?'#99654c':(lv===4?'#4d7480':'#536b4b');b.drawText(lv<=1?'偏干':(lv===4?'偏涝':'适宜'),x+8,y+218,240,26,'center');b.fontSize=15;b.textColor=this._inlet[i]?'#4e7180':'#81735d';b.drawText('进水阀 '+(this._inlet[i]?'开':'关'),x+8,y+260,116,32,'center');b.textColor=this._drain[i]?'#4e7180':'#81735d';b.drawText('排水阀 '+(this._drain[i]?'开':'关'),x+132,y+260,116,32,'center');c.strokeStyle=this._inlet[i]?'#70939a':'#ad9d82';c.strokeRect(x+7,y+258,118,36);c.strokeStyle=this._drain[i]?'#70939a':'#ad9d82';c.strokeRect(x+131,y+258,118,36);
        }
        c.strokeStyle='rgba(137,116,82,.43)';c.beginPath();c.moveTo(90,518);c.lineTo(870,518);c.stroke();b.fontSize=17;b.textColor='#786b55';b.drawText('第 '+(this._round+1)+' 回合',92,536,200,30,'left');b.fontSize=19;b.textColor='#725c3e';b.drawText('重置本段',309,540,147,34,'center');b.drawText(this._ready?'迎雨':(this._done?'护禾完成':'下一回合'),481,540,170,34,'center');b.drawText(this._fromScroll?'返回长卷':'返回田边',674,540,157,34,'center');c.strokeStyle='#a28a61';c.lineWidth=1.4;c.strokeRect(309,539,147,36);c.strokeRect(481,539,170,36);c.strokeRect(674,539,157,36);b.fontSize=17;b.textColor=this._done?'#536b4b':'#786b55';b.drawText(this._message,90,589,780,30,'center');b.fontSize=14;b.textColor='#91836e';b.drawText('方向键选田，Q切换进水，W切换排水，确认推进',0,631,W,22,'center');
    };
    Scene_HeshengWater.prototype.touch=function(x,y){
        if(this._stage===0){if(y>=462&&y<=548&&x>=123&&x<=853){this._part=x<388?0:(x<653?1:2);this._message='部件已选，再点翻车上的对应位置。';this.redraw();return;}if(this._part>=0){var ok=false;if(this._part===0)ok=x>=350&&x<=610&&y>=155&&y<=215;if(this._part===1)ok=x>=445&&x<=515&&y>=245&&y<=320;if(this._part===2){var dx=x-480,dy=y-274,r=Math.sqrt(dx*dx+dy*dy);ok=r>=65&&r<=108;}if(ok){this._placed[this._part]=true;this._part=-1;this._message='放好了，继续装下一个部件。';playSe('Hesheng_UiClick',16);}else{playSe('Hesheng_SoftDeny',14);this._message='位置不合，再看看翻车的形状。';}this.redraw();return;}if(x>=700&&x<=870&&y>=563&&y<=600&&this._placed[0]&&this._placed[1]&&this._placed[2]){this._stage=1;this._tick=0;this._message='踩在标记区，连续成功六次。';playSe('Hesheng_UiOpen',18);this.redraw();}return;}
        if(this._stage===1){if(y>=515&&y<=575)this.pedal();return;}
        var xs=[58,352,646];for(var i=0;i<3;i++){if(x>=xs[i]&&x<=xs[i]+256&&y>=384&&y<=424){this._plot=i;if(x<xs[i]+128)this._inlet[i]=!this._inlet[i];else this._drain[i]=!this._drain[i];this.redraw();return;}}
        if(y>=539&&y<=575){if(x>=309&&x<=456)this.resetStage();else if(x>=481&&x<=651)this.advance();else if(x>=674&&x<=831)SceneManager.pop();}
    };
    Scene_HeshengWater.prototype.pedal=function(){if(this._stage!==1)return;var m=480+Math.sin(this._tick*.055*this._speed)*285;if(m>=440&&m<=520){this._beats++;playSe('Hesheng_WaterLift',17,97+Math.floor(Math.random()*7));this._message='踩准了，水已上槽。';if(this._beats>=6){this._stage=2;this._rain=false;this._levels=[0,1,1];this._inlet=[false,false,false];this._drain=[false,false,false];this._round=0;this._ready=false;this._message='旱时先引水，让三块田都到适宜状态。';playSe('Hesheng_TroughFlow',20);}}else{this._speed=Math.max(.52,this._speed*.86);playSe('Hesheng_SoftDeny',12);this._message='慢一点再踩，翻车转慢了。';}this.redraw();};
    Scene_HeshengWater.prototype.resetStage=function(){this._round=0;this._ready=false;this._done=false;this._inlet=[false,false,false];this._drain=[false,false,false];this._levels=this._rain?[4,4,3]:[0,1,1];this._message=this._rain?'雨后水满，关进水口，再看哪里要排。':'旱时先引水，让三块田都到适宜状态。';this.redraw();};
    Scene_HeshengWater.prototype.advance=function(){if(this._done)return;playSe('Hesheng_UiClick',13);if(this._ready){this._rain=true;this._ready=false;this._round=0;this._levels=[4,4,3];this._inlet=[false,false,false];this._drain=[false,false,false];this._message='雨后水满，关进水口，再看哪里要排。';this.redraw();return;}this._round++;this._levels=window.HeshengWaterRules.next(this._levels,this._inlet,this._drain,this._rain);var ready=this._levels.every(function(v){return v>=2&&v<=3;});if(ready&&!this._rain){this._ready=true;this._message='三块田水势合适了。雨来了，看看要不要排水。';}else if(ready&&this._rain){this._done=true;var a=$gameSystem._heshengCompleted||[];a[4]=true;$gameSystem._heshengCompleted=a;this._message='三块田都回到适宜水势。护禾印章已得。';playSe('Hesheng_SealStamp',22);}else{var low=this._levels.some(function(v){return v<2;}),high=this._levels.some(function(v){return v>3;});this._message=low&&high?'有的田偏干，有的田偏涝，分开调水。':(low?'还有田偏干，检查进水阀。':'还有田水多，检查排水阀。');}this.redraw();};
    var _pluginCommand=Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand=function(command,args){_pluginCommand.call(this,command,args);if(command==='HeshengStartWaterPuzzle'&&Number($gameSystem._heshengSelectedChapter)===4)SceneManager.push(Scene_HeshengWater);};
    window.Scene_HeshengWater=Scene_HeshengWater;
}());
