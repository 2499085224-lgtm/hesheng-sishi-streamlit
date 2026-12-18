/*:
 * @requiredAssets img/pictures/Hesheng_UI_Icon_journal
 * @requiredAssets img/pictures/Hesheng_UI_Icon_scroll
 * @requiredAssets img/pictures/Hesheng_UI_Icon_home
 * @requiredAssets img/pictures/Hesheng_UI_Icon_back
 * @requiredAssets img/pictures/Hesheng_UI_Icon_settings
 * @requiredAssets img/pictures/Hesheng_UI_Icon_trophy
 * @requiredAssets img/pictures/Hesheng_UI_Icon_gallery
 * @requiredAssets img/pictures/Hesheng_Achievement_bund
 * @requiredAssets img/pictures/Hesheng_Achievement_plow
 * @requiredAssets img/pictures/Hesheng_Achievement_plant
 * @requiredAssets img/pictures/Hesheng_Achievement_water
 * @requiredAssets img/pictures/Hesheng_Achievement_seed
 * @requiredAssets img/pictures/Hesheng_Achievement_dou
 * @plugindesc 禾生四时：设置、成就和四时画廊。
 */
(function(){
'use strict';
var W=960,H=720,V=window.HeshengVisual,inside=null,overlay=null,saveState=null;
var baseMake=ConfigManager.makeData,baseApply=ConfigManager.applyData;
ConfigManager.makeData=function(){var c=baseMake.call(this);c.heshengGallery=!!this.heshengGallery;c.heshengAwards=this.heshengAwards||{};c.heshengChapters=this.heshengChapters||[];c.heshengFullscreen=!!this.heshengFullscreen;return c;};
ConfigManager.applyData=function(c){baseApply.call(this,c);this.heshengGallery=!!c.heshengGallery;this.heshengAwards=c.heshengAwards||{};this.heshengChapters=c.heshengChapters||[];this.heshengFullscreen=!!c.heshengFullscreen;};
window.HeshengAwards={unlock:function(key){if(saveState)return;if(!ConfigManager.heshengAwards)ConfigManager.heshengAwards={};if(!ConfigManager.heshengAwards[key]){ConfigManager.heshengAwards[key]=true;ConfigManager.save();}if(window.$gameSystem){$gameSystem._heshengAwards=$gameSystem._heshengAwards||{};$gameSystem._heshengAwards[key]=true;}}};
function markGallery(){if(saveState||!window.$gameSystem)return;var changed=false,done=$gameSystem._heshengCompleted||[];ConfigManager.heshengChapters=ConfigManager.heshengChapters||[];for(var i=1;i<=6;i++)if(done[i]&&!ConfigManager.heshengChapters[i]){ConfigManager.heshengChapters[i]=true;changed=true;}if(window.HeshengYear&&HeshengYear.all()&&$gameSystem._heshengEndingSeen&&!ConfigManager.heshengGallery){ConfigManager.heshengGallery=true;changed=true;}if(changed)ConfigManager.save();}
var oldComplete=window.Scene_HeshengYear.prototype.complete;
window.Scene_HeshengYear.prototype.complete=function(){if(saveState){endPractice();return;}oldComplete.call(this);markGallery();};
function paper(b,x,y,w,h){
 var c=b._context;
 if(!c)return;
 c.save();
 c.shadowColor='rgba(36,24,14,0.34)';c.shadowBlur=18;c.shadowOffsetY=6;
 var g=c.createLinearGradient(x,y,x,y+h);
 g.addColorStop(0,'#FAF4E5');g.addColorStop(0.5,'#F5EAD3');g.addColorStop(1,'#EDE0C4');
 c.fillStyle=g;c.fillRect(x,y,w,h);
 c.restore();
 c.save();
 c.fillStyle='#7D5B3E';c.fillRect(x-10,y-4,w+20,10);c.fillRect(x-10,y+h-6,w+20,10);
 c.fillStyle='#B99768';c.fillRect(x-10,y-1,w+20,2);c.fillRect(x-10,y+h-3,w+20,2);
 c.strokeStyle='#8E6C4B';c.lineWidth=1.5;c.strokeRect(x+16,y+18,w-32,h-36);
 c.strokeStyle='rgba(158,51,35,0.36)';c.lineWidth=1;c.strokeRect(x+22,y+24,w-44,h-48);
 c.restore();
}
function words(b,s,x,y,w,h,size,align,color){b.fontFace=V.font.text;b.fontSize=size;b.textColor=color||'#4b3526';b.outlineWidth=0;b.drawText(s,x,y,w,h,align||'left');}
function tag(b,s,x,y,w,h,action,active){var image=ImageManager.loadPicture('Hesheng_UI_TitleBtn');if(image.isReady()){var c=b._context;c.save();c.globalAlpha=active===false?0.68:1;c.drawImage(image._canvas||image._image,x,y,w,h);c.restore();}words(b,s,x,y,w,h,24,'center',active?'#9e3323':'#4b3526');if(action)overlay.hits.push({r:[x,y,w,h],f:action});}
function playSe(name,vol){AudioManager.playSe({name:name,volume:vol,pitch:100,pan:0});}
function ishit(x,y,r){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];}
var SOLAR_CARDS=[null,
 {sub:'小禾掩卷印证 · 立春篇',term:'立春 · 修埂保水',title:'节气总结：春耕先固埂',img:'Hesheng_Diagram_Ch1',points:['立春地气初动，先察土色、草芽与积水，顺地势筑土夯实田埂。','埂高而不渗、留出可控水口，方能蓄住春雨，待后春浸田耕犁。'],source:'出处：《便民图纂》卷二、《王祯农书》卷十一'},
 {sub:'小禾掩卷印证 · 谷雨篇',term:'谷雨 · 浸种晴播',title:'节气总结：昼浸夜收，晴明下种',img:'Hesheng_Diagram_Ch2',points:['明代江南早稻清明前、晚稻谷雨前下种，温水昼浸夜收以催芽。','撒种必择晴明无风之日，使芽谷入泥即稳，秧根易坚。'],source:'出处：《便民图纂》卷二「浸种」「撒时必晴明，苗易坚」'},
 {sub:'小禾掩卷印证 · 芒种篇',term:'芒种 · 浅水成行',title:'节气总结：趁时插秧，浅水定根',img:'Hesheng_Diagram_Ch3',points:['插秧在芒种前后，田水宜浅不宜深，既护嫩根又免漂浮。','秧丛成行、留出株距，夏风得以穿行，亦便日后行间耘草。'],source:'出处：《便民图纂》卷二「插秧」· 浅水定根、行距透气'},
 {sub:'小禾掩卷印证 · 大暑篇',term:'大暑 · 翻车调水',title:'节气总结：旱引涝排，看天调水',img:'Hesheng_Diagram_Ch4',points:['大暑稻盛需水骤增，又逢暴雨易涝：旱则引溪入田，涝则急排。','脚踏翻车以木槽、轮轴带动循环木叶板提水，顺天时调理水位。'],source:'出处：《王祯农书》卷十八「翻车」· 木槽叶板提水之制'},
 {sub:'小禾掩卷印证 · 秋分篇',term:'秋分 · 辨穗留种',title:'节气总结：候熟再刈，择优留种',img:'Hesheng_Diagram_Ch5',points:['稻谷未熟即刈则米青而不坚，当观穗色转黄、垂头饱满再收。','良穗须单割单脱，留作来年种谷，不可与寻常食米混杂。'],source:'出处：《便民图纂》卷二「刈早则米青而不坚」与留种法'},
 {sub:'小禾掩卷印证 · 立冬篇',term:'立冬 · 晒干量斗',title:'节气总结：晒干入仓，一斗传春',img:'Hesheng_Diagram_Ch6',points:['收谷遇晴摊晒、见雨即收，干透方不致霉变，来年发芽有力。','古农书载「每亩计谷一斗」作种；一斗传邻，岁岁生生不息。'],source:'出处：《便民图纂》卷二「每亩计谷一斗」（传种为剧情设定）'}
];
function wrapText(b,text,x,y,maxW,lh,size,color){
 b.fontFace=V.font.text;b.fontSize=size;b.textColor=color||'#4b3526';b.outlineWidth=0;
 var lines=(V&&V.wrapLines)?V.wrapLines(b,text,maxW):[String(text)];
 lines.forEach(function(ln){
  b.drawText(ln,x,y,maxW+28,lh,'left');
  y+=lh;
 });
 return y;
}
var JOURNAL_NOTES=[
 ['看地、看天，再安排春耕。','修好田埂，为往后用水做准备。'],
 ['育秧先择地整地。','饱满的种谷浸润、催芽，再看天气撒种。'],
 ['水层适宜再栽插。','秧苗成行，往后好走行间、好耘草。'],
 ['翻车靠人力转轴、带动叶板提水。','旱时引水，雨水多时及时排水。'],
 ['看稻穗与谷粒的成熟程度，分批收割。','优良饱满的好穗留种，并分开脱粒。'],
 ['看晴雨摊晒或收谷，食谷种谷分储。','冬天留好一斗种，明年借给缺种的人。']
];
var JOURNAL_REFS=[
 ['明·《便民图纂》卷二：春耕察地况。','元·王祯《农书》卷十一：围田与水利。'],
 ['明·《便民图纂》卷二，耕获类。','不同稻种、地势和天气，育秧时序有别。'],
 ['明·《便民图纂》卷二，耕获类。','现代参照：广州农业农村局水稻栽培指引。'],
 ['元·王祯《农书》卷十八，灌溉门·翻车。','槽、轴、循环叶板是本幕表现的主要部件。'],
 ['明·《便民图纂》卷二：择优留种。','清·《御制耕织图》仅供收割、脱粒图像参考。'],
 ['明·《便民图纂》卷二：干燥、留种。','木斗计容量；传种和勺数是游戏设定。']
];
var JOURNAL_META=[
 {seal:'备耕',name:'观候寻春',label:'立春 · 木夯',img:'Hesheng_Diagram_Ch1'},
 {seal:'耕育',name:'耕育播春',label:'谷雨 · 芽谷',img:'Hesheng_Diagram_Ch2'},
 {seal:'栽秧',name:'栽秧入夏',label:'芒种 · 秧篮',img:'Hesheng_Diagram_Ch3'},
 {seal:'护禾',name:'引水护禾',label:'大暑 · 翻车',img:'Hesheng_Diagram_Ch4'},
 {seal:'收秋',name:'候熟收秋',label:'秋分 · 稻穗',img:'Hesheng_Diagram_Ch5'},
 {seal:'留春',name:'藏谷留春',label:'立冬 · 木斗',img:'Hesheng_Diagram_Ch6'}
];
function open(which,scene,opts){opts=opts||{};playSe('Hesheng_UiOpen',18);var fadeIn=(which==='knowledge'||which==='journal');overlay={which:which,scene:scene,hits:[],selected:opts.selected||0,confirm:false,page:0,chapter:opts.chapter||1,sources:false,fade:fadeIn?0:1,fadeAt:Date.now(),onDone:opts.onDone||null,fromTitle:!!(scene&&scene.constructor===window.Scene_HeshengTitle)};overlay.bitmap=new Bitmap(W,H);overlay.sprite=new Sprite(overlay.bitmap);overlay.sprite.opacity=fadeIn?0:255;scene.addChild(overlay.sprite);drawOverlay();var current=overlay;['Hesheng_UI_Journal','Hesheng_UI_TitleBtn','Hesheng_UI_Plaque'].concat(['bund','plow','plant','water','seed','dou'].map(function(k){return 'Hesheng_Achievement_'+k;})).concat(which==='knowledge'&&SOLAR_CARDS[overlay.chapter]?[SOLAR_CARDS[overlay.chapter].img]:[]).concat(which==='journal'?JOURNAL_META.map(function(m){return m.img;}):[]).forEach(function(n){var pic=ImageManager.loadPicture(n);if(!pic.isReady())pic.addLoadListener(function(){if(overlay===current)drawOverlay();});});var bs=V.badges();for(var bi=1;bi<=6;bi++){var bp=bs[bi]&&bs[bi].pic;if(bp&&!bp.isReady())bp.addLoadListener(function(){if(overlay===current)drawOverlay();});}}
function close(){if(!overlay)return;var cb=overlay.onDone;playSe('Hesheng_UiClose',18);overlay.scene.removeChild(overlay.sprite);overlay=null;Input.clear();TouchInput.clear();if(cb)cb();}
function setFullscreen(on){if(on&&!Graphics._isFullScreen())Graphics._requestFullScreen();else if(!on&&Graphics._isFullScreen())Graphics._cancelFullScreen();ConfigManager.heshengFullscreen=on;ConfigManager.save();}
function drawOverlay(){
 var b=overlay.bitmap;b.clear();b.fillRect(0,0,W,H,'rgba(38,30,21,.56)');overlay.hits=[];
 if(overlay.which==='settings'){
  paper(b,180,104,600,504);
  words(b,'游戏设置',280,136,400,44,32,'center','#3d2a1d');
  var rows=[['背景音乐',ConfigManager.bgmVolume],['音效与环境',ConfigManager.seVolume],['画面模式',Graphics._isFullScreen()?'全屏':'窗口']];
  rows.forEach(function(row,i){var y=218+i*78;words(b,row[0],238,y,180,46,24);words(b,i<2?String(row[1])+'%':row[1],420,y,130,46,24,'center');
   tag(b,'−',576,y,54,44,function(){changeSetting(i,-1);});tag(b,'＋',644,y,54,44,function(){changeSetting(i,1);});});
  if(overlay.confirm){words(b,'恢复默认音量与窗口模式？',230,466,500,38,22,'center');tag(b,'确认重置',300,520,160,46,function(){ConfigManager.bgmVolume=100;ConfigManager.bgsVolume=100;ConfigManager.seVolume=100;ConfigManager.meVolume=100;setFullscreen(false);overlay.confirm=false;ConfigManager.save();drawOverlay();});tag(b,'取消',500,520,140,46,function(){overlay.confirm=false;drawOverlay();});}
  else if(!overlay.fromTitle&&overlay.scene&&overlay.scene.constructor!==window.Scene_HeshengPanorama){tag(b,'重置设置',210,516,164,48,function(){overlay.confirm=true;drawOverlay();});tag(b,'返回主页',398,516,164,48,function(){close();if(saveState){endPractice();}else{SceneManager.goto(window.Scene_HeshengTitle);}});tag(b,'返回',586,516,164,48,close);}
  else {tag(b,'重置设置',270,516,180,48,function(){overlay.confirm=true;drawOverlay();});tag(b,'返回',510,516,180,48,close);}
 }else if(overlay.which==='awards'){
  paper(b,82,62,796,596);
  var tab=overlay.tab||0;
  words(b,'四时成就',280,88,400,42,32,'center','#3d2a1d');
  tag(b,'节气印记',260,136,184,42,function(){overlay.tab=0;overlay.selected=0;drawOverlay();},tab===0);
  tag(b,'农耕巧思',516,136,184,42,function(){overlay.tab=1;overlay.selected=0;drawOverlay();},tab===1);
  var bs=V.badges(),chNames=['观候寻春','耕育播春','栽秧入夏','引水护禾','候熟收秋','藏谷留春'];
  var chConds=['修补田埂并验水通过','择地牛犁并育秧撒种','调好浅水并栽插三十苗','耘草装翻车并调好灌排','辨熟留种并分开脱粒','晴雨晒谷并量满一斗'];
  var awNames=['初春察漏','一笔连耕','浅水成行','旱涝皆安','好穗留种','平斗守约'];
  var awKeys=['bund','plow','plant','water','seed','dou'];
  var awConds=['一次补实田埂并验水通过','牛犁一笔连耕全部二十八格','调好浅水并整齐栽秧成行','两阶段旱灌雨排均获适宜','收获时择取饱满好穗留种','量满六格斗口并刮平留种'];
  for(var idx=0;idx<6;idx++)(function(k){
   var col=k%3,row=Math.floor(k/3),cx=130+col*240,cy=194+row*136,cw=216,ch=122;
   var isReady=tab===0?!!((ConfigManager.heshengChapters||[])[k+1]||(window.$gameSystem&&($gameSystem._heshengCompleted||[])[k+1])):!!((ConfigManager.heshengAwards||{})[awKeys[k]]||(window.$gameSystem&&($gameSystem._heshengAwards||{})[awKeys[k]]));
   var pic=tab===0?(bs[k+1]&&bs[k+1].pic):ImageManager.loadPicture('Hesheng_Achievement_'+awKeys[k]);
   var title=tab===0?chNames[k]:awNames[k],c=b._context;
   c.save();c.fillStyle=overlay.selected===k?'rgba(255,248,232,0.98)':'rgba(250,242,224,0.88)';
   c.strokeStyle=overlay.selected===k?'#9e3323':'rgba(142,108,75,0.45)';c.lineWidth=overlay.selected===k?2:1.2;
   c.fillRect(cx,cy,cw,ch);c.strokeRect(cx,cy,cw,ch);c.restore();
   if(pic&&pic.isReady()&&pic.width>0){
    var fit=Math.min(72/pic.width,72/pic.height),pw=pic.width*fit,ph=pic.height*fit;
    c.save();if(!isReady){c.globalAlpha=.26;c.filter='grayscale(1)';}
    c.drawImage(pic._canvas||pic._image,cx+cw/2-pw/2,cy+10+(74-ph)/2,pw,ph);c.restore();
   }
   words(b,title,cx+8,cy+86,cw-16,30,20,'center',isReady?'#9e3323':'#7a6754');
   overlay.hits.push({r:[cx,cy,cw,ch],f:function(){overlay.selected=k;drawOverlay();}});
  }(idx));
  var cond=(tab===0?chConds:awConds)[overlay.selected]||chConds[0];
  var ctx=b._context;if(ctx){ctx.save();ctx.fillStyle='rgba(239,226,198,0.7)';ctx.fillRect(140,476,680,40);ctx.restore();}
  words(b,cond,150,478,660,36,20,'center','#5a3d28');
  tag(b,'返回',390,542,180,48,close);
 }else if(overlay.which==='gallery'){
  paper(b,80,58,800,604);
  words(b,'四时画廊 · 农事重温',180,82,600,42,32,'center','#3d2a1d');
  words(b,'通关后可在此自由重温任意农事片段',210,126,540,28,19,'center','#7d5b3e');
  var list=[['结局漫画','comic'],['四时插画','art'],['修埂','bund'],['择地','2:land'],['牛犁','2:plow'],['育秧','2:seed'],['晴时撒种','2:sow'],['调水栽秧','3:planting'],['拔草','4:weed'],['踩翻车','4:pedal'],['灌排','4:irrigate'],['割稻','5:harvest'],['脱粒','5:thresh'],['晒谷','6:dry'],['量斗','6:measure']];
  list.forEach(function(item,i){var col=i%3,row=Math.floor(i/3);tag(b,item[0],142+col*236,168+row*68,204,48,function(){var fromTitle=!!(overlay&&overlay.fromTitle);if(item[1]==='comic'){startPractice(7,'comic',fromTitle);}else if(item[1]==='art'){overlay.which='art';overlay.page=0;drawOverlay();}else if(item[1]==='bund'){startPractice(1,'bund',fromTitle);}else{var v=item[1].split(':');startPractice(Number(v[0]),v[1],fromTitle);}});});
  tag(b,'返回',390,546,180,48,close);
 }else if(overlay.which==='art'){
  paper(b,80,58,800,604);
  var images=['HeshengY_Land','HeshengY_Plow','HeshengY_Plant','HeshengY_Irrigate','HeshengY_Harvest','HeshengY_Yard','HeshengY_EndPage1','HeshengY_EndPage2'];var img2=ImageManager.loadPicture(images[overlay.page]);
  if(img2.isReady())b.blt(img2,0,0,img2.width,img2.height,222,98,516,387);else{var current=overlay;img2.addLoadListener(function(){if(overlay===current&&overlay.which==='art')drawOverlay();});}words(b,(overlay.page+1)+' / '+images.length,405,496,150,34,22,'center','#5a3d28');
  tag(b,'上一幅',170,546,160,46,function(){overlay.page=(overlay.page+images.length-1)%images.length;drawOverlay();});tag(b,'下一幅',630,546,160,46,function(){overlay.page=(overlay.page+1)%images.length;drawOverlay();});tag(b,'返回',400,546,160,46,function(){overlay.which='gallery';drawOverlay();});
 }else if(overlay.which==='knowledge'){
  paper(b,82,64,796,592);
  var card=SOLAR_CARDS[overlay.chapter]||SOLAR_CARDS[1];
  var c=b._context;
  if(c){
   c.save();
   c.strokeStyle='rgba(158,51,35,0.42)';
   c.lineWidth=1;c.beginPath();c.moveTo(436,168);c.lineTo(436,520);c.stroke();
   c.fillStyle='#FBF6EA';c.strokeStyle='rgba(142,108,75,0.45)';c.lineWidth=1.2;
   c.fillRect(140,184,264,220);c.strokeRect(140,184,264,220);
   c.restore();
  }
  words(b,'陆伯手书 · 节气农时笺',190,88,580,40,30,'center','#3d2a1d');
  words(b,card.sub,230,128,500,28,19,'center','#7d5b3e');
  var diag=ImageManager.loadPicture(card.img);
  if(diag&&diag.isReady()&&diag.width&&diag.height){
   var sc=Math.min(228/diag.width,186/diag.height),dw=diag.width*sc,dh=diag.height*sc;
   b.blt(diag,0,0,diag.width,diag.height,272-dw/2,294-dh/2,dw,dh);
  }
  words(b,card.term,140,420,264,38,24,'center','#3e2b1d');
  words(b,card.title,462,182,364,38,23,'left','#9e3323');
  var ty=234;
  card.points.forEach(function(pt){ty=wrapText(b,pt,462,ty,352,31,20,'#4b3526')+10;});
  var ruleY=Math.max(ty+4,434);
  if(c){c.save();c.strokeStyle='rgba(142,108,75,0.35)';c.lineWidth=1;c.beginPath();c.moveTo(462,ruleY);c.lineTo(818,ruleY);c.stroke();c.restore();}
  wrapText(b,card.source,462,ruleY+10,352,28,18,'#7d5338');
  tag(b,'收好农笺',390,546,180,48,close);
 }else if(overlay.which==='journal'){
  paper(b,82,66,796,588);
  var ji=((overlay.selected%6)+6)%6,meta=JOURNAL_META[ji],c2=b._context;
  var jDone=(window.$gameSystem&&$gameSystem._heshengCompleted)||[];
  var jUnl=!!saveState||(ji===0&&!!(window.$gameSystem&&$gameSystem._heshengHasJournal))||!!jDone[ji+1]||!!jDone[ji];
  if(c2){
   c2.save();
   c2.strokeStyle='rgba(158,51,35,0.42)';c2.lineWidth=1;
   c2.beginPath();c2.moveTo(436,168);c2.lineTo(436,532);c2.stroke();
   c2.fillStyle='#FBF6EA';c2.strokeStyle='rgba(142,108,75,0.45)';c2.lineWidth=1.2;
   c2.fillRect(140,184,264,220);c2.strokeRect(140,184,264,220);
   c2.restore();
  }
  words(b,'陆伯手书 · 农事手札',190,104,580,42,32,'center','#3d2a1d');
  words(b,'‹',94,328,36,48,34,'center','#7d5b3e');
  overlay.hits.push({r:[88,250,58,200],f:function(){overlay.selected=(overlay.selected+5)%6;overlay.sources=false;drawOverlay();}});
  words(b,'›',830,328,36,48,34,'center','#7d5b3e');
  overlay.hits.push({r:[814,250,58,200],f:function(){overlay.selected=(overlay.selected+1)%6;overlay.sources=false;drawOverlay();}});
  var jpic=ImageManager.loadPicture(meta.img);
  if(jpic&&jpic.isReady()&&jpic.width&&jpic.height){
   var jsc=Math.min(228/jpic.width,186/jpic.height),jpw=jpic.width*jsc,jph=jpic.height*jsc;
   if(!jUnl&&c2){c2.save();c2.globalAlpha=0.18;c2.filter='grayscale(1)';}
   b.blt(jpic,0,0,jpic.width,jpic.height,272-jpw/2,294-jph/2,jpw,jph);
   if(!jUnl&&c2){c2.restore();}
  }
  if(!jUnl)words(b,'未至此节气',150,278,244,34,20,'center','#7a6754');
  words(b,jUnl?meta.label:(meta.label.split(' · ')[0]+' · 农时待启'),140,420,264,38,24,'center',jUnl?'#3e2b1d':'#7a6754');
  words(b,!jUnl?(meta.seal+' · 未至此时令'):(overlay.sources?'史料与农艺参考':(meta.seal+' · '+meta.name)),462,184,364,38,25,'left',jUnl?'#9e3323':'#7a6754');
  var jlines=!jUnl?['当前游历尚未至此时令。','待顺时推进至此节气并完成农事后，陆伯手书便会补记于此。']:(overlay.sources?JOURNAL_REFS[ji]:JOURNAL_NOTES[ji]),jy=238;
  jlines.forEach(function(ln){jy=wrapText(b,ln,462,jy,352,31,20,jUnl?'#4b3526':'#7a6754')+12;});
  if(jUnl)tag(b,overlay.sources?'农事要诀':'史料出处',186,554,188,46,function(){overlay.sources=!overlay.sources;drawOverlay();});
  tag(b,'返回',jUnl?586:392,554,176,46,close);
 }
 b._setDirty();
}
function changeSetting(i,d){if(i===0)ConfigManager.bgmVolume=Math.max(0,Math.min(100,ConfigManager.bgmVolume+d*10));else if(i===1){var v=Math.max(0,Math.min(100,ConfigManager.seVolume+d*10));ConfigManager.seVolume=v;ConfigManager.bgsVolume=v;}else setFullscreen(!Graphics._isFullScreen());ConfigManager.save();drawOverlay();}
function endPractice(){if(!saveState)return;var was=saveState;saveState=null;$gameSystem=was.system;$gameVariables=was.variables;$gameSwitches=was.switches;$gameTemp=was.temp;if(was.fromTitle){SceneManager.goto(window.Scene_HeshengTitle);}else{SceneManager.goto(window.Scene_HeshengPanorama);SceneManager.prepareNextScene({chapter:1});}inside='gallery';}
var originalSave=DataManager.saveGame;DataManager.saveGame=function(id){if(saveState)return true;var ok=originalSave.call(this,id);if(ok)markGallery();return ok;};
var originalExtract=DataManager.extractSaveContents;DataManager.extractSaveContents=function(contents){originalExtract.call(this,contents);markGallery();};
function startPractice(chapter,stage,fromTitle){
 if(!window.$gameSystem)DataManager.createGameObjects();
 var cur=SceneManager._scene;
 var inTitle=fromTitle!==undefined?!!fromTitle:!!(cur&&cur.constructor===window.Scene_HeshengTitle);
 if(overlay){overlay=null;Input.clear();TouchInput.clear();}
 playSe('Hesheng_UiClick',18);
 saveState={system:$gameSystem,variables:$gameVariables,switches:$gameSwitches,temp:$gameTemp,fromTitle:inTitle};
 $gameSystem=JsonEx.makeDeepCopy($gameSystem);$gameVariables=JsonEx.makeDeepCopy($gameVariables);$gameSwitches=JsonEx.makeDeepCopy($gameSwitches);$gameTemp=new Game_Temp();
 if(chapter===7){$gameSystem._heshengCompleted=[false,true,true,true,true,true,true];}
 SceneManager.clearStack();
 if(chapter===1){SceneManager.goto(window.Scene_HeshengBund);SceneManager.prepareNextScene({fromScroll:true});}
 else{SceneManager.goto(window.Scene_HeshengYear);SceneManager.prepareNextScene(chapter,{practice:stage,review:chapter===7});}
}
var oldStart=window.Scene_HeshengYear.prototype.start;
window.Scene_HeshengYear.prototype.start=function(){
 var stage=this._opts&&this._opts.practice;
 if(saveState&&stage&&this._id!==7){
  var d=this.data;
  if(this._id===2&&stage==='seed')d.plowComplete=true;
  if(this._id===2&&stage==='sow'){d.plowComplete=true;d.seedPhase='sprouted';d.ready=true;}
  if(this._id===4&&stage==='pedal')d.parts=[true,true,true];
  if(this._id===5&&stage==='thresh'){d.food=4;d.seed=1;}
  this._practiceStage=stage;
 }
 oldStart.call(this);
};
var oldShow=window.Scene_HeshengYear.prototype.show;
window.Scene_HeshengYear.prototype.show=function(stage){if(saveState&&this._practiceStage&&stage!==this._practiceStage){endPractice();return;}oldShow.call(this,stage);};
if(window.Scene_HeshengPanorama){
 var oldPanStart=window.Scene_HeshengPanorama.prototype.start;
 window.Scene_HeshengPanorama.prototype.start=function(){oldPanStart.call(this);if(inside==='gallery'){inside=null;open('gallery',this);}};
}
if(window.Scene_HeshengTitle){
 var oldTitleStart=window.Scene_HeshengTitle.prototype.start;
 window.Scene_HeshengTitle.prototype.start=function(){oldTitleStart.call(this);if(inside==='gallery'){inside=null;open('gallery',this);}};
}
var oldBack=window.Scene_HeshengYear.prototype.back;
window.Scene_HeshengYear.prototype.back=function(force){if(saveState){endPractice();return;}oldBack.call(this,force);};
var oldPanorama=window.Scene_HeshengYear.prototype.panorama;
window.Scene_HeshengYear.prototype.panorama=function(id,note){if(saveState){endPractice();return;}oldPanorama.call(this,id,note);};
var oldCheck=window.Scene_HeshengBund.prototype.animateCheck;window.Scene_HeshengBund.prototype.animateCheck=function(){var was=this._done;oldCheck.call(this);if(!was&&this._done)window.HeshengAwards.unlock('bund');};
var oldLeave=window.Scene_HeshengBund.prototype.leave;window.Scene_HeshengBund.prototype.leave=function(){if(saveState){endPractice();return;}oldLeave.call(this);};
var oldBundScroll=window.Scene_HeshengBund.prototype.openScroll;window.Scene_HeshengBund.prototype.openScroll=function(){if(saveState){endPractice();return;}oldBundScroll.call(this);};
function toolsVisible(s,name){
 if(name==='Scene_HeshengPrologue')return false;
 if(name==='Scene_HeshengPanorama'&&s._noteOpen===true)return false;
 if(name==='Scene_HeshengYear'&&(s._phase==='comic'||s._phase==='settled'||!!s.dialog))return false;
 if(name==='Scene_HeshengFirstWalk'&&(!!s._ended||!!s._dialog||s._clock<2270||!(s._talked||(window.$gameSystem&&$gameSystem._heshengHasJournal))))return false;
 return true;
}
function drawToolButtons(s,name){
 if(!s||!s._heshengTools||SceneManager._scene!==s||!s._heshengToolSprite||s._heshengToolSprite.parent!==s)return;
 s._heshengTools.clear();
 if(name==='Scene_HeshengPrologue')return;
 var redraw=function(){drawToolButtons(s,name);};
 if(name!=='Scene_HeshengTitle'){
  var sx=(name==='Scene_HeshengFirstWalk'||name==='Scene_HeshengYear'||name==='Scene_HeshengBund')?858:(name==='Scene_HeshengPanorama'?806:754);
  V.drawCircleIcon(s._heshengTools,sx,42,20,'settings',{onReady:redraw});
 }
 if(name==='Scene_HeshengTitle'||name==='Scene_HeshengPanorama'){
  V.drawCircleIcon(s._heshengTools,name==='Scene_HeshengTitle'?910:754,42,20,'trophy',{onReady:redraw});
  if(ConfigManager.heshengGallery)V.drawCircleIcon(s._heshengTools,name==='Scene_HeshengTitle'?858:702,42,20,'gallery',{onReady:redraw});
 }
}
var oldUpdate=SceneManager.updateScene;
SceneManager.updateScene=function(){var s=this._scene;if(!s||!this._sceneStarted||!s.constructor)return oldUpdate.call(this);
 var videoPlaying=!!(window.HeshengVideo&&window.HeshengVideo.isPlaying&&window.HeshengVideo.isPlaying());
 var name=s.constructor.name||'',eligible=name.indexOf('Scene_Hesheng')===0,showTools=eligible&&toolsVisible(s,name)&&!videoPlaying;
 if(name==='Scene_HeshengTitle'&&!s._heshengFullRestore&&(TouchInput.isTriggered()||Input.isTriggered('ok'))){s._heshengFullRestore=true;if(ConfigManager.heshengFullscreen&&!Graphics._isFullScreen())Graphics._requestFullScreen();}
 if(overlay&&overlay.scene!==s){overlay=null;}
 if(overlay){if(overlay.fade<1){overlay.fade=Math.min(1,(Date.now()-overlay.fadeAt)/280);overlay.sprite.opacity=Math.round((1-Math.pow(1-overlay.fade,2))*255);}if(Input.isTriggered('cancel')||((overlay.which==='knowledge'||overlay.which==='journal')&&Input.isTriggered('ok'))){close();return;}if(overlay.which==='journal'){if(Input.isTriggered('left')){overlay.selected=(overlay.selected+5)%6;overlay.sources=false;playSe('Hesheng_UiClick',16);drawOverlay();return;}if(Input.isTriggered('right')){overlay.selected=(overlay.selected+1)%6;overlay.sources=false;playSe('Hesheng_UiClick',16);drawOverlay();return;}}if(TouchInput.isTriggered()){var x=TouchInput.x,y=TouchInput.y;for(var i=overlay.hits.length-1;i>=0;i--){if(ishit(x,y,overlay.hits[i].r)){var wasOpen=overlay;overlay.hits[i].f();if(overlay===wasOpen)playSe('Hesheng_UiClick',16);break;}}}return;}
 if(eligible&&showTools&&!s._heshengTools){s._heshengTools=new Bitmap(W,H);s._heshengToolSprite=new Sprite(s._heshengTools);s.addChild(s._heshengToolSprite);drawToolButtons(s,name);}
 if(eligible&&s._heshengToolSprite){
  s._heshengToolSprite.visible=showTools;
  if(showTools&&s.children[s.children.length-1]!==s._heshengToolSprite)s.setChildIndex(s._heshengToolSprite,s.children.length-1);
 }
 if(eligible&&inside==='gallery'&&(name==='Scene_HeshengPanorama'||name==='Scene_HeshengTitle')){inside=null;open('gallery',s);return;}
 if(showTools&&TouchInput.isTriggered()&&TouchInput.y>=18&&TouchInput.y<=66){var x=TouchInput.x;
  var sx=(name==='Scene_HeshengFirstWalk'||name==='Scene_HeshengYear'||name==='Scene_HeshengBund')?858:(name==='Scene_HeshengPanorama'?806:754);
  if(name!=='Scene_HeshengTitle'&&x>=sx-24&&x<=sx+24){open('settings',s);return;}
  if(name==='Scene_HeshengTitle'&&x>=886&&x<=934){open('awards',s);return;}
  if(name==='Scene_HeshengTitle'&&ConfigManager.heshengGallery&&x>=834&&x<=882){open('gallery',s);return;}
  if(name==='Scene_HeshengPanorama'&&x>=730&&x<=778){open('awards',s);return;}
  if(name==='Scene_HeshengPanorama'&&ConfigManager.heshengGallery&&x>=678&&x<=726){open('gallery',s);return;}
 }
 return oldUpdate.call(this);
};
window.HeshengExtras={openSettings:function(s){open('settings',s||SceneManager._scene);}};
window.HeshengJournal={open:function(idx,s){open('journal',s||SceneManager._scene,{selected:idx||0});}};
window.HeshengKnowledge={open:function(ch,onDone,s){open('knowledge',s||SceneManager._scene,{chapter:ch,onDone:onDone});}};
}());
