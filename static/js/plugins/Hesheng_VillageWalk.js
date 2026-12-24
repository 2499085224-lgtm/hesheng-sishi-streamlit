/*:
 * @plugindesc 禾生四时：村路漫步与通关后画卷漫步画廊。
 * @author 禾生四时
 * @requiredAssets img/pictures/Hesheng_Xiaohe_Walk
 * @requiredAssets img/pictures/Hesheng_Xiaohe_Gait
 * @requiredAssets img/pictures/Hesheng_Lubo_Stand
 * @requiredAssets img/pictures/HeshengY_Aunt
 * @requiredAssets audio/bgm/Hesheng_OrientalSpring
 * @requiredAssets img/pictures/HeshengY_SpringRoute
 * @requiredAssets img/pictures/HeshengY_SummerRoute
 * @requiredAssets img/pictures/HeshengY_AutumnRoute
 * @requiredAssets img/pictures/HeshengY_WinterRoute
 * @requiredAssets img/pictures/Hesheng_Seasons_Panorama
 * @requiredAssets audio/bgs/Hesheng_FieldWind
 * @requiredAssets audio/bgs/Hesheng_RiverAmbience
 * @requiredAssets audio/se/Hesheng_MudStep
 * @requiredAssets audio/se/Hesheng_UiClick
 * @help 主线首次进入二至六章时，先沿村路走近田头；终章后进入画卷画廊。
 */
(function(){
'use strict';

var W=960,H=720;
var V=window.HeshengVisual||{};
var ROUTE_IMAGES={2:'HeshengY_SpringRoute',3:'HeshengY_SummerRoute',4:'HeshengY_SummerRoute',5:'HeshengY_AutumnRoute',6:'HeshengY_WinterRoute'};
var GALLERY_IMAGE='Hesheng_Seasons_Panorama';
var ROUTE_ZOOM=1.18;
var GALLERY_ZOOM=1.32;
var ROUTE_BASE_W=1672,ROUTE_BASE_H=941;
var GALLERY_BASE_W=1448,GALLERY_BASE_H=1086;
// 所有节点都以原图脚底坐标记录。支路首点必须是已存在的路口。
var WALK_CORRIDOR=13;
var ROUTE_POINTS=[
 [382,416],[416,435],[443,454],[477,467],[524,462],[553,479],[570,497],
 [615,480],[665,456],[727,448],[781,434],[843,430],[900,443],[975,482],[1035,506],
 [1128,523],[1190,517],[1320,498],[1440,501],[1500,495],[1580,469],[1630,461]
];
var ROUTE_SPURS=[
 [[1500,495],[1515,461],[1544,410],[1520,379],[1560,328],[1588,280],[1558,254],[1460,239]],
 [[1520,379],[1410,372],[1290,365],[1204,365],[1178,395],[1148,431]],
 [[1588,280],[1495,303],[1360,299],[1272,308],[1200,340]],
 [[1128,523],[1092,576],[1048,661],[1015,751],[987,814]],
 [[570,497],[495,541],[413,579],[341,610]],
 [[615,480],[649,435],[634,393],[672,349],[726,316]]
];
var GALLERY_POINTS=[
 [414,775],[443,820],[424,838],[500,858],[629,866],[710,863],[827,855],[939,843],[1006,815],
 [1090,775],[1117,755],[1095,725],[1110,701],[1159,677],[1118,661],[1052,642],[950,619],[875,609],
 [998,582],[1160,548],[1240,527],[1241,511],[1185,488],[1060,475],[963,460],[790,463],
 [580,454],[492,440],[459,420],[475,402],[512,383],[544,374],[605,363],[661,356]
];
var GALLERY_SPURS=[
 [[424,838],[364,851],[293,850],[219,835],[166,813]],
 [[414,775],[439,746],[490,706]],
 [[1060,475],[1022,469],[1040,448],[991,405]],
 [[512,383],[515,367],[467,340],[394,321]]
];
var ROUTE_NPC={
 2:{base:[1410,372],who:'Lu',name:'陆伯',season:'谷雨',sign:'谷雨 · 往秧田',start:[382,416],facing:1},
 3:{base:[1515,461],who:'Lu',name:'陆伯',season:'芒种',sign:'芒种 · 看水田',start:[665,456],facing:1},
 4:{base:[1035,506],who:'Aunt',name:'阿婶',season:'大暑',sign:'大暑 · 往溪岸',start:[615,480],facing:1},
 5:{base:[1048,661],who:'Aunt',name:'阿婶',season:'秋分',sign:'秋分 · 往稻场',start:[382,416],facing:1},
 6:{base:[382,416],who:'Lu',name:'陆伯',season:'立冬',sign:'立冬 · 回晒院',start:[727,448],facing:-1}
};
var WEATHER={
 2:{tint:'rgba(105,132,122,0.055)',kind:'rain'},
 3:{tint:'rgba(203,218,180,0.05)',kind:'vapor'},
 4:{tint:'rgba(235,194,112,0.055)',kind:'sun'},
 5:{tint:'rgba(210,150,80,0.07)',kind:'leaves'},
 6:{tint:'rgba(188,205,205,0.055)',kind:'frost'}
};
var GALLERY_LANDMARKS=[
 {id:'court',name:'草堂院门',note:'旧卷与种谷',base:[404,751],items:[
  {label:'序章画卷',kind:'prologue'},
  {label:'结局漫画',kind:'practice',chapter:7,stage:'comic'},
  {label:'节气农时笺',kind:'knowledge'}
 ]},
 {id:'field',name:'初春田埂',note:'修埂蓄水',base:[435,405],items:[
  {label:'修埂验水',kind:'practice',chapter:1,stage:'bund'}
 ]},
 {id:'nursery',name:'育秧草棚',note:'选地育秧',base:[662,356],items:[
  {label:'秧田择地',kind:'practice',chapter:2,stage:'land'},
  {label:'牛犁整地',kind:'practice',chapter:2,stage:'plow'},
  {label:'挑种催芽',kind:'practice',chapter:2,stage:'seed'},
  {label:'晴时撒种',kind:'practice',chapter:2,stage:'sow'}
 ]},
 {id:'green',name:'青苗水田',note:'浅水栽秧',base:[1150,469],items:[
  {label:'调水栽秧',kind:'practice',chapter:3,stage:'planting'},
  {label:'行间耘草',kind:'practice',chapter:4,stage:'weed'}
 ]},
 {id:'pump',name:'溪岸翻车',note:'脚踏提水',base:[1117,755],items:[
  {label:'踏翻车提水',kind:'practice',chapter:4,stage:'pedal'},
  {label:'三田调水',kind:'practice',chapter:4,stage:'irrigate'}
 ]},
 {id:'rice',name:'秋熟稻场',note:'收割脱粒',base:[819,818],items:[
  {label:'秋分割稻挑种',kind:'practice',chapter:5,stage:'harvest'},
  {label:'连枷脱粒',kind:'practice',chapter:5,stage:'thresh'}
 ]},
 {id:'tray',name:'晒匾与粮仓',note:'晒谷分储',base:[292,799],items:[
  {label:'看天晒谷',kind:'practice',chapter:6,stage:'dry'},
  {label:'一斗分储',kind:'practice',chapter:6,stage:'store'}
 ]}
];
var GALLERY_NPCS={
 lu:{name:'陆伯',base:[562,365],facing:1,lines:[
  ['陆伯','又见春水漫过桥洞了。你留下的那斗种，去年冬天没受潮。'],
  ['小禾','托您的福，今春又分给三家了。'],
  ['陆伯','好啊。田里的路，走的人多了，才不荒。']
 ]},
 aunt:{name:'阿婶',base:[201,822],facing:1,lines:[
  ['阿婶','晒匾里的谷子翻过三遍了，日头再暖些就能收。'],
  ['小禾','我把新种另装了一袋。'],
  ['阿婶','留种这事，你做得比我们都细。']
 ]}
};
var GALLERY_GUIDE='翌春晴好，可在村中漫步，走近田头器物重温四时农事';

function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function near(x,y,u,v){var dx=x-u,dy=y-v;return Math.sqrt(dx*dx+dy*dy);}
function easeOut(u){u=clamp(u,0,1);return 1-Math.pow(1-u,3);}
function copyPoint(p){return [p[0],p[1]];}
function scalePoints(points,zoom,spurs){
 var path=[],ids={},edges=path.edges=[];
 [points].concat(spurs).forEach(function(line){
  var prev=-1;
  line.forEach(function(p){
   var key=p.join(','),id=ids[key];
   if(id===undefined){id=path.length;ids[key]=id;path.push([p[0]*zoom,p[1]*zoom]);}
   if(prev>=0){
    var narrow=points===ROUTE_POINTS&&((p[0]>=690&&p[0]<1036)||line!==points||p[0]<570);
    edges.push({a:prev,b:id,r:narrow?8:points===GALLERY_POINTS?10:WALK_CORRIDOR});
   }
   prev=id;
  });
 });
 return path;
}
function projectToPolyline(path,x,y){
 var best={dist:Infinity};
 path.edges.forEach(function(e){
  var a=path[e.a],b=path[e.b],dx=b[0]-a[0],dy=b[1]-a[1];
  var t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1);
  var px=a[0]+dx*t,py=a[1]+dy*t,d=near(x,y,px,py);
  if(d<best.dist)best={x:px,y:py,edge:e,dist:d};
 });
 return best;
}
// 起点和终点临时接入各自的路段，按实际步行距离求最短路。
function routeAlongPath(path,from,to){
 var cur=projectToPolyline(path,from[0],from[1]),dst=projectToPolyline(path,to[0],to[1]);
 var dest=[dst.x,dst.y];
 if(cur.edge===dst.edge)return [dest];
 var start=path.length,end=start+1,nodes=path.concat([[cur.x,cur.y],dest]);
 var graph=nodes.map(function(){return [];});
 function link(a,b){graph[a].push(b);graph[b].push(a);}
 path.edges.forEach(function(e){link(e.a,e.b);});
 link(start,cur.edge.a);link(start,cur.edge.b);link(end,dst.edge.a);link(end,dst.edge.b);
 var prev=[],visited=[],dist=nodes.map(function(){return Infinity;});
 dist[start]=0;
 while(true){
  var u=-1;
  for(var i=0;i<dist.length;i++)if(!visited[i]&&(u<0||dist[i]<dist[u]))u=i;
  if(u<0||dist[u]===Infinity)return [];
  if(u===end)break;
  visited[u]=true;
  graph[u].forEach(function(v){
   var d=dist[u]+near(nodes[u][0],nodes[u][1],nodes[v][0],nodes[v][1]);
   if(d<dist[v]){prev[v]=u;dist[v]=d;}
  });
 }
 var out=[dest];
 for(var k=prev[end];k!==undefined;k=prev[k]){
  var a=nodes[k];
  if(near(a[0],a[1],out[0][0],out[0][1])>1)out.unshift(a);
 }
 return out;
}
function canStand(path,x,y){var p=projectToPolyline(path,x,y);return p.dist<=p.edge.r;}
function pose(scene,a){
 var moving=a.walk&&a.stepping&&scene._art.Walk.isReady();
 if(!moving){
  if(a.walk&&a.sprite.bitmap!==scene._art.Hero){a.sprite.bitmap=scene._art.Hero;a.frame=-1;}
  if(a.sprite.bitmap.height>0)V.applyActorPose(a);
  return;
 }
 var sp=a.sprite,frame=a.gaitFrame%6;
 if(sp.bitmap!==scene._art.Walk){sp.bitmap=scene._art.Walk;a.frame=-1;}
 if(frame!==a.frame){sp.setFrame(frame*112,0,112,174);a.frame=frame;}
 sp.anchor.set(.5,173/174);sp.position.set(a.x,a.y);
 sp.scale.set(a.facing*a.height/166,a.height/166);
 a.shadow.position.set(a.x,a.y+1);a.shadow.scale.set(a.height/173,.66);
}
function drawPaper(b,x,y,w,h,alpha,round){
 if(!b||!b._context)return;
 var c=b._context;
 c.save();
 c.globalAlpha=alpha===undefined?1:alpha;
 c.shadowColor='rgba(46,28,16,0.22)';
 c.shadowBlur=8;
 c.shadowOffsetY=3;
 var g=c.createLinearGradient(x,y,x,y+h);
 g.addColorStop(0,'rgba(251,246,232,0.98)');
 g.addColorStop(1,'rgba(239,226,199,0.97)');
 c.fillStyle=g;
 c.beginPath();
 if(c.roundRect)c.roundRect(x,y,w,h,round||9);else c.rect(x,y,w,h);
 c.fill();
 c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
 c.strokeStyle='rgba(123,86,56,0.60)';c.lineWidth=1.2;
 c.beginPath();
 if(c.roundRect)c.roundRect(x+3,y+3,w-6,h-6,(round||9)-2);else c.rect(x+3,y+3,w-6,h-6);
 c.stroke();
 c.strokeStyle='rgba(158,51,35,0.20)';c.lineWidth=1;
 c.beginPath();c.moveTo(x+12,y+h-10);c.lineTo(x+w-12,y+h-10);c.stroke();
 c.restore();
}
function drawText(b,text,x,y,w,h,size,color,align,display){
 if(!b)return;
 b.fontFace=display?(V.font&&V.font.display||'HeshengTitle'):(V.font&&V.font.text||'GameFont');
 b.fontSize=size||20;
 b.textColor=color||'#4b3526';
 b.outlineWidth=0;
 b.drawText(text,x,y,w,h,align||'left');
}
function drawCirclePaper(b,cx,cy,r,kind,label,onReady){
 if(V.drawCircleIcon){
  V.drawCircleIcon(b,cx,cy,r,kind,{label:label,onReady:onReady});
 }else{
  var c=b._context;
  c.save();c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);
  c.fillStyle='rgba(248,238,215,0.94)';c.fill();
  c.strokeStyle='#7a573b';c.lineWidth=1.5;c.stroke();c.restore();
 }
}
function inCircle(x,y,cx,cy,r){return near(x,y,cx,cy)<=r;}
function inRect(x,y,r){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];}
function playSe(name,volume,pitch){try{AudioManager.playSe({name:name,volume:volume||18,pitch:pitch||100,pan:0});}catch(e){}}
function actorMethod(){
 return window.Scene_HeshengFirstWalk&&Scene_HeshengFirstWalk.prototype.actor;
}
function makeActor(scene,image,walk){
 var method=actorMethod();
 if(method)return method.call(scene,image,walk);
 var sprite=new Sprite(image);sprite.anchor.set(.5,1);
 scene._actorLayer.addChild(sprite);
 var shadow=new Sprite(new Bitmap(32,14));shadow.anchor.set(.5,.5);
 scene._feetLayer.addChild(shadow);
 return {sprite:sprite,shadow:shadow,x:0,y:0,height:94,facing:1,frame:-1,walk:walk};
}
function guideText(b,text,age,dur,cx,cy){
 if(!text||age<0||age>=dur)return;
 if(V.drawCloudGuide){V.drawCloudGuide(b,text,age,dur);return;}
 var alpha=age<300?age/300:Math.min(1,(dur-age)/500);
 drawPaper(b,180,cy||90,600,62,alpha,22);
 drawText(b,text,210,(cy||90)+8,540,46,21,'#4b3526','center',true);
}
function installWasd(scene){
 scene._wasdKeys={};
 scene._wasdDown=function(event){
  var key=String(event&&event.key||'').toLowerCase();
  if(key==='w'||key==='a'||key==='s'||key==='d'){
   scene._wasdKeys[key]=true;
   if(event&&typeof event.preventDefault==='function')event.preventDefault();
  }
 };
 scene._wasdUp=function(event){
  var key=String(event&&event.key||'').toLowerCase();
  if(key==='w'||key==='a'||key==='s'||key==='d')scene._wasdKeys[key]=false;
 };
 scene._wasdBlur=function(){scene._wasdKeys={};};
 if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('keydown',scene._wasdDown);
  document.addEventListener('keyup',scene._wasdUp);
  window.addEventListener&&window.addEventListener('blur',scene._wasdBlur);
 }
}
function removeWasd(scene){
 if(typeof document!=='undefined'&&document.removeEventListener){
  document.removeEventListener('keydown',scene._wasdDown);
  document.removeEventListener('keyup',scene._wasdUp);
  window.removeEventListener&&window.removeEventListener('blur',scene._wasdBlur);
 }
 scene._wasdKeys={};
}

/* ---------------- 主线宽幅村路漫步 ---------------- */
function Scene_HeshengRouteWalk(){this.initialize.apply(this,arguments);}
Scene_HeshengRouteWalk.prototype=Object.create(Scene_Base.prototype);
Scene_HeshengRouteWalk.prototype.constructor=Scene_HeshengRouteWalk;

Scene_HeshengRouteWalk.prototype.prepare=function(options){this._entry=options||{};};
Scene_HeshengRouteWalk.prototype.create=function(){
 Scene_Base.prototype.create.call(this);
 this._chapter=clamp(Number(this._entry.chapter||2),2,6);
 this._from=this._entry.from||'scroll';
 this._zoom=ROUTE_ZOOM;
 this._baseW=ROUTE_BASE_W;this._baseH=ROUTE_BASE_H;
 this._worldW=Math.round(ROUTE_BASE_W*ROUTE_ZOOM);
 this._worldH=Math.round(ROUTE_BASE_H*ROUTE_ZOOM);
 this._path=scalePoints(ROUTE_POINTS,ROUTE_ZOOM,ROUTE_SPURS);
 this._weather=WEATHER[this._chapter]||WEATHER[2];
 this._routeImage=ROUTE_IMAGES[this._chapter]||ROUTE_IMAGES[2];
 this._world=new PIXI.Container();
 this.addChild(this._world);
 this._bg=new Sprite(ImageManager.loadPicture(this._routeImage));
 this._bg.scale.set(ROUTE_ZOOM);
 this._world.addChild(this._bg);
 this._feetLayer=new PIXI.Container();
 this._actorLayer=new PIXI.Container();
 this._world.addChild(this._feetLayer,this._actorLayer);
 this._art={Walk:ImageManager.loadPicture('Hesheng_Xiaohe_Walk'),Hero:ImageManager.loadPicture('Hesheng_Xiaohe_Gait'),Lu:ImageManager.loadPicture('Hesheng_Lubo_Stand'),Aunt:ImageManager.loadPicture('HeshengY_Aunt')};
 this._hero=makeActor(this,this._art.Hero,true);
 this._npc=makeActor(this,this._art[ROUTE_NPC[this._chapter].who],false);
 var info=ROUTE_NPC[this._chapter];
 var start=info.start;
 this._hero.x=start[0]*ROUTE_ZOOM;
 this._hero.y=start[1]*ROUTE_ZOOM;
 this._hero.facing=info.facing;
 this._npc.x=info.base[0]*ROUTE_ZOOM;
 this._npc.y=info.base[1]*ROUTE_ZOOM;
 this._npc.facing=info.facing<0?1:-1;
 this._npcInfo=info;
 this._camera={x:0,y:0};
 this._cameraInit=false;
 this._route=[];this._routeCallback=null;this._walkSpeed=0;
 this._time=0;this._last=performance.now();this._lastStepAt=-1000;
 this._armed=false;this._leaving=false;this._fade=1;this._fadeDir=-1;
 this._pendingEnterAt=0;
 this._hud=new Bitmap(W,H);
 this.addChild(new Sprite(this._hud));
 this._fadeBitmap=new Bitmap(W,H);
 this._fadeBitmap.fillAll('#f4ead3');
 this._fadeSprite=new Sprite(this._fadeBitmap);
 this._fadeSprite.opacity=255;
 this.addChild(this._fadeSprite);
 this._tagRect=[812,24,124,36];
 this._particles=[];
 installWasd(this);
 this.initParticles();
 this.updateCamera(1);
 this.positionActors();
 this.drawHud();
};
Scene_HeshengRouteWalk.prototype.start=function(){
 Scene_Base.prototype.start.call(this);
 this._last=performance.now();
 this._armed=false;
 try{
  AudioManager.playBgs({name:this._chapter===4||this._chapter===5?'Hesheng_FieldWind':'Hesheng_RiverAmbience',volume:15,pitch:100,pan:0});
  AudioManager.fadeInBgs(.6);
 }catch(e){}
};
Scene_HeshengRouteWalk.prototype.heightFor=function(actor){
 var baseY=actor.y/ROUTE_ZOOM;
 return clamp(88+(baseY-405)*.09,84,104);
};
Scene_HeshengRouteWalk.prototype.positionActors=function(){
 var self=this;
 [this._hero,this._npc].forEach(function(a){
  a.height=self.heightFor(a);
  pose(self,a);
 });
 var order=[this._hero,this._npc].sort(function(a,b){return a.y-b.y;});
 order.forEach(function(a,index){if(a.sprite.parent===self._actorLayer)self._actorLayer.setChildIndex(a.sprite,index);});
};
Scene_HeshengRouteWalk.prototype.initParticles=function(){
 this._particles=[];
 var kind=this._weather.kind,count=kind==='rain'?72:kind==='leaves'?30:kind==='frost'?52:kind==='vapor'?20:28;
 for(var i=0;i<count;i++){
  this._particles.push({
   x:Math.random()*W,y:Math.random()*H,
   speed:.35+Math.random()*.9,
   drift:(Math.random()-.5)*14,
   size:2+Math.random()*6,
   phase:Math.random()*Math.PI*2,
   alpha:.15+Math.random()*.35
  });
 }
};
Scene_HeshengRouteWalk.prototype.updateParticles=function(dt){
 var kind=this._weather.kind,i,p;
 for(i=0;i<this._particles.length;i++){
  p=this._particles[i];
  if(kind==='rain'){
   p.y+=520*dt; p.x-=70*dt;
   if(p.y>H+30){p.y=-30;p.x=Math.random()*W;}
  }else if(kind==='leaves'){
   p.y+=24*p.speed*dt;
   p.x+=Math.sin(this._time*.001+p.phase)*14*dt+p.drift*dt;
   p.phase+=dt*1.1;
   if(p.y>H+20||p.x<-30||p.x>W+30){p.y=-20;p.x=Math.random()*W;}
  }else if(kind==='vapor'){
   p.y-=5*p.speed*dt;
   p.x+=Math.sin(this._time*.0007+p.phase)*6*dt;
   if(p.y<-30){p.y=H+30;p.x=Math.random()*W;}
  }else{
   p.y+=2.2*p.speed*dt;
   p.x+=p.drift*.2*dt;
   if(p.y>H+10){p.y=-10;p.x=Math.random()*W;}
  }
 }
};
Scene_HeshengRouteWalk.prototype.drawWeather=function(){
 var b=this._hud,c=b._context;
 if(!c)return;
 c.save();
 c.fillStyle=this._weather.tint;
 c.fillRect(0,0,W,H);
 c.restore();
 var kind=this._weather.kind;
 c.save();
 for(var i=0;i<this._particles.length;i++){
  var p=this._particles[i];
  if(kind==='rain'){
   c.globalAlpha=p.alpha*.38;
   c.strokeStyle='#95aaa5';
   c.lineWidth=1;
   c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-2,p.y-14-p.size);c.stroke();
  }else if(kind==='vapor'){
   var g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,22+p.size*3);
   g.addColorStop(0,'rgba(255,252,228,'+(p.alpha*.20).toFixed(3)+')');
   g.addColorStop(1,'rgba(255,252,228,0)');
   c.fillStyle=g;
   c.beginPath();c.arc(p.x,p.y,24+p.size*3,0,Math.PI*2);c.fill();
  }else if(kind==='sun'){
   c.globalAlpha=p.alpha*.32;
   c.fillStyle='#fff3c9';
   c.beginPath();c.arc(p.x,p.y,1+p.size*.32,0,Math.PI*2);c.fill();
  }else if(kind==='leaves'){
   c.save();c.translate(p.x,p.y);c.rotate(p.phase);
   c.globalAlpha=p.alpha*.55;
   c.fillStyle=i%3?'#bf8b3d':'#a96d35';
   c.beginPath();c.ellipse(0,0,p.size,p.size*.38,0,0,Math.PI*2);c.fill();
   c.restore();
  }else{
   c.globalAlpha=p.alpha*(.45+.35*Math.sin(this._time*.001+p.phase));
   c.fillStyle='#f7fbf6';
   c.beginPath();c.arc(p.x,p.y,.8+p.size*.18,0,Math.PI*2);c.fill();
  }
 }
 c.restore();
 if(kind==='sun'){
  c.save();
  // 柳荫落在桥东岔口；避开人物眼高与题签。
  c.translate(1208-this._camera.x,608-this._camera.y);
  c.fillStyle='#595630';
  for(var s=0;s<32;s++){
   var sway=Math.sin(this._time*.0011+s)*4;
   c.globalAlpha=.045+.016*Math.sin(s+this._time*.002);
   c.beginPath();c.ellipse((s*67)%156-70+sway,((s*37)%30)-13,14+s%13,3+s%5,-.27,0,Math.PI*2);c.fill();
  }
  c.restore();
  c.save();c.lineCap='round';c.strokeStyle='rgba(92,71,53,.52)';c.lineWidth=1.4;
  for(var n=0;n<3;n++){
   var x=(this._time*.052)%1450-160-n*38,y=112-n*14+14*Math.sin(x*.009+n);
   var wing=Math.sin(this._time*.008+n)*4;
   c.beginPath();c.moveTo(x-9,y+wing);c.quadraticCurveTo(x-5,y-4,x,y+1);c.quadraticCurveTo(x+4,y-4,x+9,y+wing);c.stroke();
  }
  c.restore();
 }else if(kind==='frost'){
  var mist=c.createLinearGradient(0,0,0,210);
  mist.addColorStop(0,'rgba(227,233,224,.22)');mist.addColorStop(1,'rgba(227,233,224,0)');
  c.save();c.fillStyle=mist;c.fillRect(0,0,W,210);c.restore();
 }
};
Scene_HeshengRouteWalk.prototype.drawHud=function(){
 var b=this._hud;
 if(!b)return;
 b.clear();
 this.drawWeather();
 var npc=this._npc,info=this._npcInfo;
 var sx=npc.x-this._camera.x,sy=npc.y-this._camera.y;
 if(sx>-120&&sx<W+120&&sy>-100&&sy<H+120){
  var c=b._context;
  c.save();
  var pulse=.5+.5*Math.sin(this._time*.0022);
  c.globalAlpha=.28+.10*pulse;
  c.strokeStyle='#fff4d8';c.lineWidth=1.4;
  for(var i=0;i<3;i++){
   var p=(this._time*.00036+i/3)%1;
   c.beginPath();c.ellipse(sx,sy+2,32+p*38,9+p*11,0,0,Math.PI*2);c.stroke();
  }
  c.globalAlpha=.18+.08*pulse;
  c.fillStyle='#e8af66';
  c.beginPath();c.ellipse(sx,sy+1,58,19,0,0,Math.PI*2);c.fill();
  c.restore();
  var signY=sy-npc.height-52;
  sx=clamp(sx,79,W-79);
  drawPaper(b,sx-74,signY,148,32,.94,8);
  drawText(b,info.sign,sx-68,signY+4,136,25,17,'#5a402b','center',true);
 }
 var a=this._hero.x-this._camera.x,ay=this._hero.y-this._camera.y;
 if(a>-60&&a<W+60&&ay>-80&&ay<H+80){
  var c2=b._context;
  c2.save();c2.globalAlpha=.17;
  c2.fillStyle='#fff2cf';
  c2.beginPath();c2.ellipse(a,ay+2,24,7,0,0,Math.PI*2);c2.fill();c2.restore();
 }
 drawPaper(b,this._tagRect[0],this._tagRect[1],this._tagRect[2],this._tagRect[3],.94,9);
 drawText(b,this._chapter===6?'直达晒院  ›':'直达田头  ›',this._tagRect[0]+7,this._tagRect[1]+6,this._tagRect[2]-14,26,17,'#6b4b31','center',true);
 b._setDirty();
};
Scene_HeshengRouteWalk.prototype.updateCamera=function(dt){
 var tx=clamp(this._hero.x-W/2,0,Math.max(0,this._worldW-W));
 var ty=clamp(this._hero.y-H*.55,0,Math.max(0,this._worldH-H));
 if(!this._cameraInit){
  this._camera.x=tx;this._camera.y=ty;this._cameraInit=true;
 }else{
  var k=1-Math.exp(-Math.max(0,dt)*5.4);
  this._camera.x+=(tx-this._camera.x)*k;
  this._camera.y+=(ty-this._camera.y)*k;
 }
 this._world.position.set(-this._camera.x,-this._camera.y);
};
Scene_HeshengRouteWalk.prototype.startWalkTo=function(x,y,callback){
 var target=projectToPolyline(this._path,x,y);
 this._route=routeAlongPath(this._path,[this._hero.x,this._hero.y],[target.x,target.y]);
 this._routeCallback=callback||null;
 this._walkSpeed=0;
 if(!this._route.length&&callback)callback.call(this);
};
Scene_HeshengRouteWalk.prototype.walkToNpc=function(){
 var npc=this._npcInfo;
 this.startWalkTo(npc.base[0]*ROUTE_ZOOM,npc.base[1]*ROUTE_ZOOM,this._enterChapter);
};
Scene_HeshengRouteWalk.prototype.updateKeyboard=function(dt){
 var pressed=function(names){
  for(var i=0;i<names.length;i++){
   if(Input.isPressed(names[i]))return true;
   if(this._wasdKeys&&this._wasdKeys[names[i]])return true;
  }
  return false;
 }.bind(this);
 var dx=(pressed(['right','d'])?1:0)-(pressed(['left','a'])?1:0);
 var dy=(pressed(['down','s'])?1:0)-(pressed(['up','w'])?1:0);
 if(!dx&&!dy)return false;
 this._route=[];this._routeCallback=null;
 var len=Math.sqrt(dx*dx+dy*dy);dx/=len;dy/=len;
 var speed=Math.max(108,V.walkSpeed?V.walkSpeed('village',this._hero.height):122);
 var step=speed*dt;
 var nx=this._hero.x+dx*step,ny=this._hero.y+dy*step;
 var edge=projectToPolyline(this._path,nx,ny);
 if(edge.dist>edge.edge.r){
  var ratio=edge.edge.r/edge.dist;
  nx=edge.x+(nx-edge.x)*ratio;ny=edge.y+(ny-edge.y)*ratio;
 }
 step=near(nx,ny,this._hero.x,this._hero.y);
 var moved=step>.025;
 if(moved){this._hero.x=nx;this._hero.y=ny;}
 if(moved){
  if(dx)this._hero.facing=dx<0?-1:1;
  if(V.gait)V.gait(this._hero,step);
  if(this._time-this._lastStepAt>340){
   this._lastStepAt=this._time;
   playSe('Hesheng_MudStep',18,94+Math.floor(Math.random()*10));
  }
 }
 return moved;
};
Scene_HeshengRouteWalk.prototype.updateWalk=function(dt){
 if(this.updateKeyboard(dt))return;
 if(!this._route.length){this._walkSpeed=0;V.gait(this._hero,0);return;}
 var target=this._route[0];
 var dx=target[0]-this._hero.x,dy=target[1]-this._hero.y;
 var dist=Math.sqrt(dx*dx+dy*dy);
 if(dist<2.5){
  this._hero.x=target[0];this._hero.y=target[1];this._route.shift();if(!this._route.length)V.gait(this._hero,0);
  if(!this._route.length){
   this._walkSpeed=0;
   var cb=this._routeCallback;this._routeCallback=null;
   if(cb)cb.call(this);
  }
  return;
 }
 var goal=Math.max(108,V.walkSpeed?V.walkSpeed('village',this._hero.height):122);
 this._walkSpeed+=(goal-this._walkSpeed)*(1-Math.exp(-dt*11));
 var step=Math.min(this._walkSpeed*dt,dist);
 var mx=dx/dist*step,my=dy/dist*step;
 var nx=this._hero.x+mx,ny=this._hero.y+my;
 if(canStand(this._path,nx,ny)){this._hero.x=nx;this._hero.y=ny;}
 else{
  var proj=projectToPolyline(this._path,nx,ny);
  if(proj.dist<=WALK_CORRIDOR+8){
   this._hero.x=proj.x;this._hero.y=proj.y;
  }else{
   this._route=[];this._routeCallback=null;this._walkSpeed=0;return;
  }
 }
 if(Math.abs(dx)>Math.max(.2,Math.abs(dy)*.30))this._hero.facing=dx<0?-1:1;
 if(V.gait)V.gait(this._hero,step);
 if(this._time-this._lastStepAt>340){
  this._lastStepAt=this._time;
  playSe('Hesheng_MudStep',18,94+Math.floor(Math.random()*10));
 }
};
Scene_HeshengRouteWalk.prototype.nearNpc=function(){return near(this._hero.x,this._hero.y,this._npc.x,this._npc.y)<54;};
Scene_HeshengRouteWalk.prototype.beginLeave=function(){
 if(this._leaving)return;
 this._leaving=true;
 this._fadeDir=1;
 this._fade=0;
 playSe('Hesheng_UiClick',18);
};
Scene_HeshengRouteWalk.prototype.directToField=function(){this.beginLeave();};
Scene_HeshengRouteWalk.prototype._enterChapter=function(){this.beginLeave();};
Scene_HeshengRouteWalk.prototype.gotoChapter=function(){
 var id=this._chapter;
 if(window.$gameSystem){
  var seen=$gameSystem._heshengRouteSeen||{};
  seen[id]=true;
  $gameSystem._heshengRouteSeen=seen;
  $gameSystem._heshengSelectedChapter=id;
 }
 if(!window.Scene_HeshengYear){this._leaving=false;this._fade=0;return;}
 SceneManager.clearStack();
 SceneManager.goto(window.Scene_HeshengYear);
 SceneManager.prepareNextScene(id,{story:true,walked:true,replay:false});
};
Scene_HeshengRouteWalk.prototype.onTouch=function(x,y){
 if(inRect(x,y,this._tagRect)){this.directToField();return;}
 var nsx=this._npc.x-this._camera.x,nsy=this._npc.y-this._camera.y;
 if(near(x,y,nsx,nsy-this._npc.height*.45)<Math.max(58,this._npc.height*.72)||nsx>-120&&nsx<W+120&&inRect(x,y,[clamp(nsx,79,W-79)-74,nsy-this._npc.height-52,148,32])){
  if(this.nearNpc())this.beginLeave();
  else this.startWalkTo(this._npc.x,this._npc.y,this._enterChapter);
  return;
 }
 var wx=x+this._camera.x,wy=y+this._camera.y;
 this.startWalkTo(wx,wy);
};
Scene_HeshengRouteWalk.prototype.update=function(){
 Scene_Base.prototype.update.call(this);
 var now=performance.now();
 var dt=Math.min(.07,Math.max(0,(now-this._last)/1000));
 this._last=now;this._time+=dt*1000;
 if(this._fadeDir<0){this._fade=Math.max(0,this._fade+this._fadeDir*dt*2.6);this._fadeSprite.opacity=Math.round(this._fade*255);if(this._fade<=0)this._fadeDir=0;}
 if(this._leaving){
  this._fade=Math.min(1,this._fade+dt*3.1);
  this._fadeSprite.opacity=Math.round(this._fade*255);
  if(this._fade>=1){
   if(this._cancelExit){
    if(window.Scene_HeshengPanorama){SceneManager.goto(window.Scene_HeshengPanorama);SceneManager.prepareNextScene({chapter:this._chapter});}
    else{SceneManager.goto(window.Scene_HeshengTitle||window.Scene_Title);}
   }else this.gotoChapter();
   return;
  }
 }
 if(!this._leaving){
  this.updateWalk(dt);
  this.updateCamera(dt);
  this.positionActors();
  this.updateParticles(dt);
  if(!this._armed){
   this._armed=!TouchInput.isPressed()&&!Input.isPressed('ok');
  }else{
   if(Input.isTriggered('cancel')){this._leaving=true;this._fadeDir=1;this._fade=0;this._cancelExit=true;return;}
   if(TouchInput.isTriggered())this.onTouch(TouchInput.x,TouchInput.y);
  }
  if(this.nearNpc()){
   if(this._routeCallback&&near(this._hero.x,this._hero.y,this._npc.x,this._npc.y)<40){this._route=[];this._routeCallback=null;V.gait(this._hero,0);}
   if(!this._pendingEnterAt)this._pendingEnterAt=this._time+320;
   else if(this._time>=this._pendingEnterAt)this.beginLeave();
  }else{
   this._pendingEnterAt=0;
  }
 }
 this.drawHud();
};
Scene_HeshengRouteWalk.prototype.terminate=function(){
 removeWasd(this);
 try{AudioManager.stopBgs();}catch(e){}
 Scene_Base.prototype.terminate.call(this);
};

/* ---------------- 通关后画卷漫步画廊 ---------------- */
function Scene_HeshengGalleryWalk(){this.initialize.apply(this,arguments);}
Scene_HeshengGalleryWalk.prototype=Object.create(Scene_Base.prototype);
Scene_HeshengGalleryWalk.prototype.constructor=Scene_HeshengGalleryWalk;

Scene_HeshengGalleryWalk.prototype.prepare=function(options){this._entry=options||{};};
Scene_HeshengGalleryWalk.prototype.create=function(){
 Scene_Base.prototype.create.call(this);
 var opts=this._entry||{};
 this._fromTitle=!!opts.fromTitle;
 this._zoom=GALLERY_ZOOM;
 this._worldW=Math.floor(GALLERY_BASE_W*GALLERY_ZOOM);
 this._worldH=Math.floor(GALLERY_BASE_H*GALLERY_ZOOM);
 this._path=scalePoints(GALLERY_POINTS,GALLERY_ZOOM,GALLERY_SPURS);
 this._landmarks=GALLERY_LANDMARKS.map(function(item,index){
  return {
   id:item.id,name:item.name,note:item.note,index:index,
   x:item.base[0]*GALLERY_ZOOM,y:item.base[1]*GALLERY_ZOOM,
   baseX:item.base[0],baseY:item.base[1],
   radius:74*GALLERY_ZOOM,items:item.items.map(function(entry){return Object.assign({},entry,{landmark:item.id});})
  };
 },this);
 this._world=new PIXI.Container();
 this.addChild(this._world);
 this._bg=new Sprite(ImageManager.loadPicture(GALLERY_IMAGE));
 this._bg.scale.set(GALLERY_ZOOM);
 this._world.addChild(this._bg);
 // 风物暖光只照在底图上，人物和题签保持原色。
 this._glowPaper=new Bitmap(W,H);
 this._glowSprite=new Sprite(this._glowPaper);
 this._world.addChild(this._glowSprite);
 this._feetLayer=new PIXI.Container();
 this._actorLayer=new PIXI.Container();
 this._world.addChild(this._feetLayer,this._actorLayer);
 this._art={Walk:ImageManager.loadPicture('Hesheng_Xiaohe_Walk'),Hero:ImageManager.loadPicture('Hesheng_Xiaohe_Gait'),Lu:ImageManager.loadPicture('Hesheng_Lubo_Stand'),Aunt:ImageManager.loadPicture('HeshengY_Aunt')};
 this._hero=makeActor(this,this._art.Hero,true);
 this._hero.x=opts.x!==undefined?Number(opts.x):GALLERY_POINTS[0][0]*GALLERY_ZOOM;
 this._hero.y=opts.y!==undefined?Number(opts.y):GALLERY_POINTS[0][1]*GALLERY_ZOOM;
 if(!isFinite(this._hero.x)||!isFinite(this._hero.y)){this._hero.x=GALLERY_POINTS[0][0]*GALLERY_ZOOM;this._hero.y=GALLERY_POINTS[0][1]*GALLERY_ZOOM;}
 this._hero.facing=opts.facing===-1?-1:1;
 this._npcs=[];
 this._pushIn=opts.from==='ending';
 var self=this;
 Object.keys(GALLERY_NPCS).forEach(function(key){
  var def=GALLERY_NPCS[key];
  var npc=makeActor(self,self._art[def.name==='陆伯'?'Lu':'Aunt'],false);
  npc.x=def.base[0]*GALLERY_ZOOM;
  npc.y=def.base[1]*GALLERY_ZOOM;
  npc.facing=def.facing;
  npc.key=key;npc.name=def.name;npc.lines=def.lines;
  self._npcs.push(npc);
 });
 this._camera={x:0,y:0};this._cameraInit=false;
 this._route=[];this._routeCallback=null;this._walkSpeed=0;
 this._time=0;this._last=performance.now();this._lastStepAt=-1000;
 this._armed=false;this._leaving=false;this._fade=1;this._fadeDir=-1;
 this._catalogOpen=false;this._catalogHits=[];
 this._dialog=null;this._activeLandmark=-1;this._activeAlpha=0;this._signLandmark=null;
 this._guideUntil=0;
 if(opts.guide){this._guideUntil=this._time+3200;this._guideStart=0;}
 this._hud=new Bitmap(W,H);
 this.addChild(new Sprite(this._hud));
 this._fadeBitmap=new Bitmap(W,H);
 this._fadeBitmap.fillAll('#f4ead3');
 this._fadeSprite=new Sprite(this._fadeBitmap);
 this._fadeSprite.opacity=255;
 this.addChild(this._fadeSprite);
 this._top={home:[754,42,20],settings:[806,42,20],catalog:[858,42,20]};
 this._iconHits=[];
 installWasd(this);
 this.updateCamera(1);
 this.positionActors();
 this.drawHud();
};
Scene_HeshengGalleryWalk.prototype.start=function(){
 Scene_Base.prototype.start.call(this);
 this._last=performance.now();this._armed=false;
 try{
  AudioManager.playBgm({name:'Hesheng_OrientalSpring',volume:19,pitch:100,pan:0});
  AudioManager.playBgs({name:'Hesheng_FieldWind',volume:13,pitch:100,pan:0});
  AudioManager.fadeInBgs(.7);
 }catch(e){}
};
Scene_HeshengGalleryWalk.prototype.heightFor=function(actor){
 var baseY=actor.y/GALLERY_ZOOM;
 return clamp(87+(baseY-300)*.018,87,102);
};
Scene_HeshengGalleryWalk.prototype.positionActors=function(){
 var self=this;
 var actors=[this._hero].concat(this._npcs);
 actors.forEach(function(a){
  a.height=a===self._hero?self.heightFor(a):clamp(self.heightFor(a)*1.02,88,104);
  pose(self,a);
 });
 actors.sort(function(a,b){return a.y-b.y;});
 actors.forEach(function(a,index){if(a.sprite.parent===self._actorLayer)self._actorLayer.setChildIndex(a.sprite,index);});
};
Scene_HeshengGalleryWalk.prototype.updateCamera=function(dt){
 var tx=clamp(this._hero.x-W/2,0,Math.max(0,this._worldW-W));
 var ty=clamp(this._hero.y-H*.56,0,Math.max(0,this._worldH-H));
 if(!this._cameraInit){this._camera.x=tx;this._camera.y=ty;this._cameraInit=true;}
 else{
  var k=1-Math.exp(-Math.max(0,dt)*4.8);
  this._camera.x+=(tx-this._camera.x)*k;
  this._camera.y+=(ty-this._camera.y)*k;
 }
 var push=this._pushIn?1-easeOut(this._time/1180):0;
 var zoom=1+.16*push;
 this._world.scale.set(zoom);
 this._world.position.set(-this._camera.x*zoom-W*.5*(zoom-1),-this._camera.y*zoom-H*.55*(zoom-1));
};
Scene_HeshengGalleryWalk.prototype.startWalkTo=function(x,y,callback){
 var target=projectToPolyline(this._path,x,y);
 this._route=routeAlongPath(this._path,[this._hero.x,this._hero.y],[target.x,target.y]);
 this._routeCallback=callback||null;this._walkSpeed=0;
 if(!this._route.length&&callback)callback.call(this);
};
Scene_HeshengGalleryWalk.prototype.walkToLandmark=function(landmark){
 if(!landmark)return;
 var target=projectToPolyline(this._path,landmark.x,landmark.y);
 this.startWalkTo(target.x,target.y);
};
Scene_HeshengGalleryWalk.prototype.updateKeyboard=Scene_HeshengRouteWalk.prototype.updateKeyboard;
Scene_HeshengGalleryWalk.prototype.updateWalk=Scene_HeshengRouteWalk.prototype.updateWalk;
Scene_HeshengGalleryWalk.prototype.nearestLandmark=function(){
 var best=-1,bestDist=1e9;
 for(var i=0;i<this._landmarks.length;i++){
  var d=near(this._hero.x,this._hero.y,this._landmarks[i].x,this._landmarks[i].y);
  if(d<bestDist){bestDist=d;best=i;}
 }
 this._nearestLandmarkDistance=bestDist;
 return best;
};
Scene_HeshengGalleryWalk.prototype.nearLandmark=function(){var i=this.nearestLandmark();return i>=0&&this._nearestLandmarkDistance<96*GALLERY_ZOOM?i:-1;};
Scene_HeshengGalleryWalk.prototype.drawLandmarkGlow=function(b,landmark,alpha){
 var sx=landmark.x-this._camera.x,sy=landmark.y-this._camera.y;
 if(sx<-140||sx>W+140||sy<-120||sy>H+120)return;
 var c=b._context;
 c.save();
 c.globalAlpha=alpha;
 var g=c.createRadialGradient(sx,sy-22,8,sx,sy-22,100);
 g.addColorStop(0,'rgba(255,226,157,0.34)');
 g.addColorStop(1,'rgba(255,226,157,0)');
 c.fillStyle=g;c.beginPath();c.arc(sx,sy-22,100,0,Math.PI*2);c.fill();
 c.globalAlpha=alpha*.46;
 c.fillStyle='#efbd73';
 c.beginPath();c.ellipse(sx,sy+2,54,16,0,0,Math.PI*2);c.fill();
 c.globalAlpha=alpha*.30;
 c.strokeStyle='#fff4d8';c.lineWidth=1.2;
 for(var i=0;i<2;i++){
  var p=(this._time*.00045+i*.5)%1;
  c.beginPath();c.ellipse(sx,sy+1,28+p*40,8+p*11,0,0,Math.PI*2);c.stroke();
 }
 c.restore();
};
Scene_HeshengGalleryWalk.prototype.drawLandmarkSign=function(b,landmark,alpha){
 if(alpha<=.02)return;
 var entries=landmark.items,cols=entries.length===4?2:Math.min(entries.length,3);
 var rows=Math.ceil(entries.length/cols);
 var chipW=entries.length===1?136:119,chipH=34,gap=6;
 var signW=Math.max(202,cols*chipW+(cols-1)*gap+28);
 var signH=54+rows*(chipH+gap)+4;
 var sx=landmark.x-this._camera.x,signX=Math.round(sx-signW/2);
 var sy=landmark.y-this._camera.y;
 var signY=Math.round(sy-120-signH);
 if(signY<72)signY=Math.round(sy+28);
 signX=clamp(signX,14,W-signW-14);
 b.paintOpacity=Math.round(255*alpha);
 drawPaper(b,signX,signY,signW,signH,alpha*.97,10);
 drawText(b,landmark.name,signX+10,signY+5,signW-20,25,20,'#5c3e28','center',true);
 var items=[];
 for(var i=0;i<entries.length;i++){
  var col=i%cols,row=Math.floor(i/cols);
  var bx=signX+(signW-cols*chipW-(cols-1)*gap)/2+col*(chipW+gap),by=signY+33+row*(chipH+gap);
  var c=b._context;
  c.save();
  c.globalAlpha=alpha;c.fillStyle='rgba(183,142,90,0.12)';
  c.strokeStyle='rgba(132,96,62,0.44)';c.lineWidth=1;
  c.beginPath();
  if(c.roundRect)c.roundRect(bx,by,chipW,chipH,5);else c.rect(bx,by,chipW,chipH);
  c.fill();c.stroke();c.restore();
  drawText(b,entries[i].label,bx,by+4,chipW,chipH-7,16,'#5b402b','center');
  items.push({r:[bx,by,chipW,chipH],entry:entries[i],landmark:landmark});
 }
 b.paintOpacity=255;
 this._signHits={landmark:landmark,items:items,rect:[signX,signY,signW,signH],alpha:alpha};
};
Scene_HeshengGalleryWalk.prototype.drawTopIcons=function(b){
 var home=this._top.home,settings=this._top.settings,catalog=this._top.catalog;
 this._iconHits=[];
 var self=this;
 drawCirclePaper(b,home[0],home[1],home[2],this._fromTitle?'home':'scroll',this._fromTitle?'主页':'长卷',function(){self.drawHud();});
 drawCirclePaper(b,settings[0],settings[1],settings[2],'settings','设置',function(){self.drawHud();});
 drawCirclePaper(b,catalog[0],catalog[1],catalog[2],'gallery','目录',function(){self.drawHud();});
 this._iconHits.push({id:'home',x:home[0],y:home[1],r:home[2]+3});
 this._iconHits.push({id:'settings',x:settings[0],y:settings[1],r:settings[2]+3});
 this._iconHits.push({id:'catalog',x:catalog[0],y:catalog[1],r:catalog[2]+3});
};
Scene_HeshengGalleryWalk.prototype.drawNpcHud=function(b){
 for(var i=0;i<this._npcs.length;i++){
  var npc=this._npcs[i],sx=npc.x-this._camera.x,sy=npc.y-this._camera.y;
  if(sx<-80||sx>W+80||sy<-80||sy>H+80)continue;
  var nearNpc=near(this._hero.x,this._hero.y,npc.x,npc.y)<94*GALLERY_ZOOM;
  var c=b._context;
  c.save();c.globalAlpha=nearNpc?.22:.10;
  c.fillStyle='#f0c276';
  c.beginPath();c.ellipse(sx,sy+1,nearNpc?46:32,nearNpc?14:10,0,0,Math.PI*2);c.fill();
  c.restore();
  if(nearNpc){
   c.save();c.globalAlpha=.20+.10*Math.sin(this._time*.004);c.strokeStyle='#f7d894';c.lineWidth=1.4;
   c.beginPath();c.ellipse(sx,sy+1,52,17,0,0,Math.PI*2);c.stroke();c.restore();
   }
 }
};
Scene_HeshengGalleryWalk.prototype.drawGuide=function(b){
 if(!this._guideUntil)return;
 var age=this._time-this._guideStart;
 if(age<0||age>=3200){this._guideUntil=0;return;}
 var c=b._context;c.save();c.translate(0,325);
 guideText(b,GALLERY_GUIDE,age,3200,480,80);c.restore();
};
Scene_HeshengGalleryWalk.prototype.drawDialog=function(b){
 var dlg=this._dialog;
 if(!dlg)return;
 var c=b._context;
 c.save();c.fillStyle='rgba(36,27,18,0.22)';c.fillRect(0,0,W,H);c.restore();
 drawPaper(b,112,466,736,212,.98,12);
 drawPaper(b,134,448,116,36,.98,8);
 drawText(b,dlg.lines[dlg.index][0],140,451,102,28,21,'#5b3b26','center',true);
 var line=dlg.lines[dlg.index];
 drawText(b,line[1],160,504,640,72,23,'#493324');
 if(dlg.index<dlg.lines.length-1){
  dlg.actions=[];
 }else{
  if(dlg.npc.key==='lu'){
   var hit=[520,612,168,38];
   drawPaper(b,hit[0],hit[1],hit[2],hit[3],.98,8);
   drawText(b,'请陆伯题跋',hit[0]+4,hit[1]+7,hit[2]-8,25,17,'#7e2f24','center',true);
   var ask=[696,612,86,38];
   drawPaper(b,ask[0],ask[1],ask[2],ask[3],.94,8);
   drawText(b,'问农',ask[0]+3,ask[1]+7,ask[2]-6,25,16,'#5b402b','center');
   dlg.actions=[{r:hit,kind:'epilogue'},{r:ask,kind:'ask'}];
   var close=[790,612,46,38];
   drawPaper(b,close[0],close[1],close[2],close[3],.94,8);
   drawText(b,'合上',close[0]+2,close[1]+7,close[2]-4,25,14,'#6d563f','center');
   dlg.actions.push({r:close,kind:'close'});
  }else{
   dlg.actions=[];
  }
 }
};
Scene_HeshengGalleryWalk.prototype.drawCatalog=function(b){
 var entries=this.galleryEntries();
 var c=b._context;
 c.save();c.fillStyle='rgba(35,27,19,0.42)';c.fillRect(0,0,W,H);c.restore();
 drawPaper(b,74,50,812,620,.99,16);
 drawText(b,'四时农事速查',170,64,620,42,30,'#7e2f24','center',true);
 var ref=this.galleryReferenceEntry();
 this._catalogReferenceHit=null;
 if(ref){
  var refRect=[676,109,157,30];
  var rc=b._context;
  rc.save();rc.fillStyle='rgba(158,51,35,0.07)';
  rc.strokeStyle='rgba(158,51,35,0.34)';rc.lineWidth=1;
  rc.beginPath();if(rc.roundRect)rc.roundRect(refRect[0],refRect[1],refRect[2],refRect[3],5);else rc.rect(refRect[0],refRect[1],refRect[2],refRect[3]);
  rc.fill();rc.stroke();rc.restore();
  drawText(b,'节气农时笺 · 全册',refRect[0],refRect[1]+4,refRect[2],23,15,'#8c3a2a','center');
  this._catalogReferenceHit={r:refRect,entry:ref};
 }
 var hits=[];
 var cols=3,cellW=228,cellH=76,gapX=22,gapY=17;
 var startX=116,startY=158;
 entries.forEach(function(item,i){
  var col=i%cols,row=Math.floor(i/cols);
  var x=startX+col*(cellW+gapX),y=startY+row*(cellH+gapY);
  var ch=c;
  ch.save();
  ch.fillStyle='rgba(255,248,232,0.74)';
  ch.strokeStyle='rgba(139,103,69,0.42)';ch.lineWidth=1;
  ch.beginPath();if(ch.roundRect)ch.roundRect(x,y,cellW,cellH,8);else ch.rect(x,y,cellW,cellH);
  ch.fill();ch.stroke();ch.restore();
  drawText(b,item.label,x+5,y+14,cellW-10,30,20,'#4b3526','center');
  hits.push({r:[x,y,cellW,cellH],entry:item});
 });
 var close=[796,68,26,26];
 var cc=b._context;
 cc.save();cc.beginPath();cc.arc(809,81,15,0,Math.PI*2);cc.fillStyle='rgba(249,239,218,0.96)';cc.fill();cc.strokeStyle='#765638';cc.lineWidth=1.5;cc.stroke();cc.restore();
 drawText(b,'×',797,72,24,20,17,'#5b402b','center',true);
 hits.push({r:[794,66,30,30],entry:null,close:true});
 this._catalogHits=hits;
};
Scene_HeshengGalleryWalk.prototype.drawSpringAir=function(c){
 var t=this._time*.001,x=this._camera.x,y=this._camera.y;
 c.save();
 // 微光限定在两处明水，随镜头移动。
 c.fillStyle='#fff9db';
 for(var i=0;i<38;i++){
  var u=(i*37%47)/47,v=(i*67%43)/43;
  var wx=i<18?540+u*330:954+u*336,wy=i<18?508+v*32:910-u*57+v*32;
  var k=Math.max(0,Math.sin(t*1.68+i*3.43));
  c.globalAlpha=.65*k;c.beginPath();
  c.ellipse(wx*GALLERY_ZOOM-x+Math.cos(t+i)*4,wy*GALLERY_ZOOM-y,1+7*k,1.2,0,0,Math.PI*2);c.fill();
 }
 for(var j=0;j<23;j++){
  var age=(t*(.048+.004*(j%4))+j*.731)%1;
  var px=(j*347%1960)-x+age*127+Math.sin(t*.81+j)*23;
  var py=(j*461%1010)-y+age*442;
  c.globalAlpha=.72*Math.sin(age*Math.PI);
  c.fillStyle=j%3?'#edb09b':'#fff5dc';c.beginPath();
  c.ellipse(px,py,3.6,1.7,t*.93+j,0,Math.PI*2);c.fill();
 }
 c.restore();
};
Scene_HeshengGalleryWalk.prototype.drawHud=function(){
 var b=this._hud;
 if(!b)return;
 b.clear();
 var c=b._context;
 if(c){
  c.save();c.globalAlpha=.04;c.fillStyle='#f4d49c';c.fillRect(0,0,W,H);c.restore();
 }
 this._glowPaper.clear();this._glowSprite.position.set(this._camera.x,this._camera.y);
 this.drawSpringAir(c);
 if(this._pushIn&&this._time<960){this.drawGuide(b);b._setDirty();return;}
 var nearIndex=this.nearLandmark();
 this._activeLandmark=nearIndex;
 if(nearIndex>=0)this._signLandmark=this._landmarks[nearIndex];
 var targetAlpha=nearIndex>=0?1:0;
 this._activeAlpha+=(targetAlpha-this._activeAlpha)*(1-Math.exp(-.18));
 if(this._activeAlpha<.015){
  this._activeAlpha=0;
  if(nearIndex<0)this._signLandmark=null;
 }
 for(var i=0;i<this._landmarks.length;i++){
  var lm=this._landmarks[i];
  var dist=near(this._hero.x,this._hero.y,lm.x,lm.y);
  var glow=clamp(1-(dist-38*GALLERY_ZOOM)/(82*GALLERY_ZOOM),0,1);
  if(glow>0)this.drawLandmarkGlow(this._glowPaper,lm,glow);
 }
 this._glowPaper._setDirty();
 this._signHits=null;
 if(this._signLandmark&&this._activeAlpha>0)this.drawLandmarkSign(b,this._signLandmark,this._activeAlpha);
 this.drawNpcHud(b);
 this.drawTopIcons(b);
 this.drawGuide(b);
 if(this._dialog)this.drawDialog(b);
 if(this._catalogOpen)this.drawCatalog(b);
 b._setDirty();
};
Scene_HeshengGalleryWalk.prototype.galleryEntries=function(){
 var out=[];
 this._landmarks.forEach(function(lm){
  lm.items.forEach(function(item){
   if(item.kind==='knowledge')return;
   out.push({label:item.label,kind:item.kind,chapter:item.chapter,stage:item.stage,landmarkId:lm.id,landmarkName:lm.name});
  });
 });
 return out;
};
Scene_HeshengGalleryWalk.prototype.galleryReferenceEntry=function(){
 var found=null;
 this._landmarks.forEach(function(lm){
  lm.items.forEach(function(item){
   if(item.kind==='knowledge'&&!found){
    found={label:item.label,kind:item.kind,landmarkId:lm.id,landmarkName:lm.name};
   }
  });
 });
 return found;
};
Scene_HeshengGalleryWalk.prototype.openNpc=function(key){
 var npc=null;
 for(var i=0;i<this._npcs.length;i++)if(this._npcs[i].key===key)npc=this._npcs[i];
 if(!npc)return;
 this._catalogOpen=false;
 this._dialog={npc:npc,lines:npc.lines,index:0,actions:[]};
 this._route=[];this._routeCallback=null;V.gait(this._hero,0);this.positionActors();this._armed=false;this.drawHud();
};
Scene_HeshengGalleryWalk.prototype.advanceNpc=function(){
 if(!this._dialog)return;
 if(this._dialog.index<this._dialog.lines.length-1){
  this._dialog.index++;this._armed=false;this.drawHud();return;
 }
 this._dialog=null;this.drawHud();
};
Scene_HeshengGalleryWalk.prototype.epilogueSummary=function(){
 var done=this._fromTitle?(ConfigManager.heshengChapters||[]):(window.$gameSystem&&$gameSystem._heshengCompleted||[]);
 var completed={};
 for(var i=1;i<=6;i++)completed[i]=!!done[i];
 return {
  completed:completed,all:[1,2,3,4,5,6].every(function(n){return completed[n];}),
  seedReserved:this._fromTitle?!!done[6]:!!(window.$gameSystem&&$gameSystem._heshengSeedReserved),
  endingSeen:this._fromTitle?!!ConfigManager.heshengGallery:!!(window.$gameSystem&&$gameSystem._heshengEndingSeen),
  fromTitle:this._fromTitle,chapters:completed
 };
};
Scene_HeshengGalleryWalk.prototype.showEpilogue=function(){
 this._dialog=null;this.drawHud();
 if(window.HeshengAiAdvisor&&HeshengAiAdvisor.openDialog){
  HeshengAiAdvisor.openDialog(this,{mode:'epilogue',summary:this.epilogueSummary()});
 }else{
  this._dialog={npc:this._npcs[0],lines:[['陆伯','跋文待春风。']],index:0,actions:[]};
  this.drawHud();
 }
};
Scene_HeshengGalleryWalk.prototype.askFromGallery=function(){
 this._dialog=null;this.drawHud();
 if(window.HeshengAiAdvisor&&HeshengAiAdvisor.openDialog){
  HeshengAiAdvisor.openDialog(this,{mode:'ask',telemetry:{
   chapter:6,stage:'store',tags:['gallery','settled','留种','一斗','done'],
   values:{seedReserved:!!(window.$gameSystem&&$gameSystem._heshengSeedReserved)}
  }});
 }else{
  this._dialog={npc:this._npcs[0],lines:[['陆伯','田里的路，慢慢走，慢慢看。']],index:0,actions:[]};
  this.drawHud();
 }
};
Scene_HeshengGalleryWalk.prototype.startEntry=function(item){
 if(!item)return;
 this._catalogOpen=false;this._route=[];this._routeCallback=null;this.drawHud();
 if(item.kind==='prologue'){
  startPrologueFromGallery(this);
  return;
 }
 if(item.kind==='knowledge'){
  if(window.HeshengJournal)HeshengJournal.open(0,this);
  return;
 }
 if(item.kind==='practice'){
  if(window.HeshengExtras&&HeshengExtras.startPractice){
   HeshengExtras.startPractice(Number(item.chapter),item.stage,this._fromTitle);
  }
 }
};
Scene_HeshengGalleryWalk.prototype.openCatalog=function(){
 this._catalogOpen=!this._catalogOpen;this._dialog=null;this._armed=false;this.drawHud();
};
Scene_HeshengGalleryWalk.prototype.goHome=function(){
 if(this._leaving)return;
 this._leaving=true;this._fadeDir=1;this._fade=0;
};
Scene_HeshengGalleryWalk.prototype.finishLeave=function(){
 var fromTitle=this._fromTitle;
 SceneManager.clearStack();
 if(fromTitle&&window.Scene_HeshengTitle){SceneManager.goto(window.Scene_HeshengTitle);return;}
 if(window.Scene_HeshengPanorama){SceneManager.goto(window.Scene_HeshengPanorama);SceneManager.prepareNextScene({chapter:1});return;}
 if(window.Scene_HeshengTitle){SceneManager.goto(window.Scene_HeshengTitle);}
};
Scene_HeshengGalleryWalk.prototype.onTouch=function(x,y){
 if(!this._catalogOpen&&!this._dialog)for(var ih=0;ih<this._iconHits.length;ih++){
  var hit=this._iconHits[ih];
  if(inCircle(x,y,hit.x,hit.y,hit.r)){
   if(hit.id==='home'){this.goHome();return;}
   if(hit.id==='settings'){if(window.HeshengExtras&&HeshengExtras.openSettings)HeshengExtras.openSettings(this);return;}
   if(hit.id==='catalog'){this.openCatalog();return;}
  }
 }
 if(this._catalogOpen){
  if(this._catalogReferenceHit&&inRect(x,y,this._catalogReferenceHit.r)){
   this.startEntry(this._catalogReferenceHit.entry);return;
  }
  for(var i=0;i<this._catalogHits.length;i++){
   var c=this._catalogHits[i];
   if(inRect(x,y,c.r)){
    if(c.close||!c.entry){this._catalogOpen=false;this._armed=false;this.drawHud();return;}
    this.startEntry(c.entry);return;
   }
  }
  this._catalogOpen=false;this._armed=false;this.drawHud();return;
 }
 if(this._dialog){
  if(this._dialog.actions){
   for(var a=0;a<this._dialog.actions.length;a++){
    var ac=this._dialog.actions[a];
    if(inRect(x,y,ac.r)){
     if(ac.kind==='epilogue'){this.showEpilogue();return;}
     if(ac.kind==='ask'){this.askFromGallery();return;}
     if(ac.kind==='close'){this._dialog=null;this._armed=false;this.drawHud();return;}
    }
   }
  }
  this.advanceNpc();return;
 }
 if(this._signHits&&this._activeLandmark>=0){
  for(var s=0;s<this._signHits.items.length;s++){
   var itemHit=this._signHits.items[s];
   if(inRect(x,y,itemHit.r)){this.startEntry(itemHit.entry);return;}
  }
 }
 for(var n=0;n<this._npcs.length;n++){
  var npc=this._npcs[n];
  var nsx=npc.x-this._camera.x,nsy=npc.y-this._camera.y;
  if(near(x,y,nsx,nsy-npc.height*.45)<Math.max(42,npc.height*.52)||inRect(x,y,[nsx-42,nsy-npc.height-38,84,26])){
   if(near(this._hero.x,this._hero.y,npc.x,npc.y)<112*GALLERY_ZOOM)this.openNpc(npc.key);
   else{
    var self=this;
    this.startWalkTo(npc.x,npc.y,function(){
     if(near(self._hero.x,self._hero.y,npc.x,npc.y)<112*GALLERY_ZOOM)self.openNpc(npc.key);
    });
   }
   return;
  }
 }
 for(var lm=0;lm<this._landmarks.length;lm++){
  var mark=this._landmarks[lm];
  var sx=mark.x-this._camera.x,sy=mark.y-this._camera.y;
  if(near(x,y,sx,sy)<72){
   this.walkToLandmark(mark);
   return;
  }
 }
 var wx=x+this._camera.x,wy=y+this._camera.y;
 this.startWalkTo(wx,wy);
};
Scene_HeshengGalleryWalk.prototype.update=function(){
 Scene_Base.prototype.update.call(this);
 var now=performance.now();
 var dt=Math.min(.07,Math.max(0,(now-this._last)/1000));
 this._last=now;this._time+=dt*1000;
 if(this._fadeDir<0){this._fade=Math.max(0,this._fade+this._fadeDir*dt*2.6);this._fadeSprite.opacity=Math.round(this._fade*255);if(this._fade<=0)this._fadeDir=0;}
 if(this._leaving){
  this._fade=Math.min(1,this._fade+dt*3.0);this._fadeSprite.opacity=Math.round(this._fade*255);
  if(this._fade>=1){this.finishLeave();return;}
 }
 if(!this._leaving){
  if(this._pushIn&&this._time<960){this.updateCamera(dt);this.drawHud();return;}
  if(!this._dialog&&!this._catalogOpen){
   this.updateWalk(dt);this.updateCamera(dt);this.positionActors();
  }
  if(!this._armed)this._armed=!TouchInput.isPressed()&&!Input.isPressed('ok');
  else{
   if(Input.isTriggered('cancel')){
    if(this._catalogOpen){this._catalogOpen=false;this._armed=false;}
    else if(this._dialog){this._dialog=null;this._armed=false;}
    else this.goHome();
    this.drawHud();return;
   }
   if(TouchInput.isTriggered())this.onTouch(TouchInput.x,TouchInput.y);
   else if(Input.isTriggered('ok')){
    if(this._dialog)this.advanceNpc();
    else if(this._catalogOpen)this._catalogOpen=false;
   }
  }
  this.drawHud();
 }
};
Scene_HeshengGalleryWalk.prototype.terminate=function(){
 removeWasd(this);
 if(window.HeshengAiAdvisor&&this._heshengAiDialog)HeshengAiAdvisor.closeDialog(this);
 try{AudioManager.stopBgs();}catch(e){}
 Scene_Base.prototype.terminate.call(this);
};

function startPrologueFromGallery(scene){
 if(!scene||!window.Scene_HeshengPrologue)return;
 if(!window.$gameTemp)DataManager.createGameObjects();
 if(window.$gameTemp)$gameTemp._heshengGalleryPrologueReturn={x:scene._hero.x,y:scene._hero.y,facing:scene._hero.facing,fromTitle:scene._fromTitle};
 SceneManager.goto(window.Scene_HeshengPrologue);
}
if(window.Scene_HeshengPrologue){
 var oldPrologueFinish=Scene_HeshengPrologue.prototype.finish;
 Scene_HeshengPrologue.prototype.finish=function(){
  var ret=window.$gameTemp&&$gameTemp._heshengGalleryPrologueReturn;
  if(ret&&window.Scene_HeshengGalleryWalk){
   $gameTemp._heshengGalleryPrologueReturn=null;
   this._leaving=true;this.startFadeOut(17,false);
   SceneManager.clearStack();
   SceneManager.goto(window.Scene_HeshengGalleryWalk);
   SceneManager.prepareNextScene({x:ret.x,y:ret.y,facing:ret.facing,fromTitle:ret.fromTitle});
   return;
  }
  oldPrologueFinish.call(this);
 };
}

function beginChapter(chapter,options){
 options=options||{};
 var id=clamp(Number(chapter||0),0,7);
 if(window.$gameSystem){
  $gameSystem._heshengSelectedChapter=id;
  if($gameVariables)$gameVariables.setValue(1,id);
 }
 var seen=window.$gameSystem&&$gameSystem._heshengRouteSeen||{};
 var direct=!!(options.practice||options.review||options.replay||options.skipWalk||options.stage||seen[id]);
 if(!direct&&id>=2&&id<=6&&window.Scene_HeshengRouteWalk){
  SceneManager.goto(window.Scene_HeshengRouteWalk);
  SceneManager.prepareNextScene({chapter:id,from:options.from||'scroll'});
  return;
 }
 if(window.Scene_HeshengYear){
  var yearOptions={story:true,walked:!!seen[id]};
  if(options.from==='panorama')yearOptions.replay=true;
  SceneManager.goto(window.Scene_HeshengYear);
  SceneManager.prepareNextScene(id,yearOptions);
 }
}

Scene_HeshengRouteWalk.routePoints=ROUTE_POINTS;
Scene_HeshengRouteWalk.npcTable=ROUTE_NPC;
Scene_HeshengGalleryWalk.landmarks=GALLERY_LANDMARKS;
Scene_HeshengGalleryWalk.npcs=GALLERY_NPCS;
window.Scene_HeshengRouteWalk=Scene_HeshengRouteWalk;
window.Scene_HeshengGalleryWalk=Scene_HeshengGalleryWalk;
window.HeshengVillageWalk={
 routeScene:Scene_HeshengRouteWalk,
 galleryScene:Scene_HeshengGalleryWalk,
 beginChapter:beginChapter,
 startPrologueFromGallery:startPrologueFromGallery,
 galleryEntries:function(){
  var out=[];
  GALLERY_LANDMARKS.forEach(function(lm){
   lm.items.forEach(function(item){
    if(item.kind==='knowledge')return;
    out.push(Object.assign({landmark:lm.id,landmarkName:lm.name},item));
   });
  });
  return out;
 },
 galleryReferenceEntries:function(){
  var out=[];
  GALLERY_LANDMARKS.forEach(function(lm){
   lm.items.forEach(function(item){
    if(item.kind==='knowledge')out.push(Object.assign({landmark:lm.id,landmarkName:lm.name},item));
   });
  });
  return out;
 },
 routeWaypoints:ROUTE_POINTS.map(copyPoint),
 galleryWaypoints:GALLERY_POINTS.map(copyPoint),
 guide:GALLERY_GUIDE
};
}());
