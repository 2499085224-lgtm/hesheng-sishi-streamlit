/*:
 * @plugindesc 禾生四时：古农书本地检索与因地制宜农时点拨（离线优先）。
 * @author 禾生四时
 * @help
 * 古籍原文与明代江南农理分开保存，只取本地语料作依据。
 * 可选在线配置（不写入工程）：
 *   window.HESHENG_AI_CONFIG = {endpoint:'...', apiKey:'...', model:'...'};
 *   或 localStorage.setItem('hesheng_ai_config', JSON.stringify({...}));
 *   endpoint 为 OpenAI 兼容接口；未配置、断网或 1500ms 内无回应即走本地分支。
 */
(function(){
'use strict';

var W=960,H=720;
var V=window.HeshengVisual||{};
var TIMEOUT_MS=1500;
var ADVISOR_MAX=52;
var EPILOGUE_TITLE='岁时耕获跋';
var MODERN_TERMS=[
 String.fromCharCode(21270,32933),
 String.fromCharCode(20892,33647),
 String.fromCharCode(22320,33180),
 String.fromCharCode(21270,23416,32933,26009),
 String.fromCharCode(38500,33609,21058),
 String.fromCharCode(38500,33609,21137),
 String.fromCharCode(26432,34411,21058),
 String.fromCharCode(27578,34802,21137),
 String.fromCharCode(22797,21512,32933),
 String.fromCharCode(22609,26009),
 String.fromCharCode(36786,34277)
];
var configFileLoaded=null;
var configFileTried=false;

/* 古籍结构化切片。原文、出处、时令与江南农理解释分列，避免把后世农法混作原典。 */
var CORPUS=[
 {"id":"hs-01","book":"王祯农书","chapter":"卷十一·围田","quote":"築土作堤環而不斷","chapterId":1,"stages":["bund"],"tags":["bund-empty","修埂","田埂"],"keywords":["修埂","田埂"],"vernacular":"围田的堤要连成一圈。小田也得先堵住漏水的缺口。"},
 {"id":"hs-02","book":"王祯农书","chapter":"卷十一·围田","quote":"度視地形","chapterId":1,"stages":["bund"],"tags":["bund-filled","水口","夯实"],"keywords":["水口","夯实"],"vernacular":"先看地势。低处容易跑水，填泥后尤其要压实。"},
 {"id":"hs-03","book":"便民图纂","chapter":"卷二·耕获类","quote":"春凍漸解，地氣始通","chapterId":1,"stages":["bund","trail"],"tags":["立春","春耕","备耕"],"keywords":["春耕","备耕"],"vernacular":"春回土解，地才慢慢好耕。先看脚下的泥。"},
 {"id":"hs-04","book":"齐民要术","chapter":"卷二·水稻第十一","quote":"選地欲近上流","chapterId":2,"stages":["land"],"tags":["land-none","坡地","取水"],"keywords":["坡地","取水"],"vernacular":"秧田要有水可引，还得留出排水的去路。"},
 {"id":"hs-05","book":"齐民要术","chapter":"卷二·水稻第十一","quote":"須量地宜，取水均而已","chapterId":2,"stages":["land","irrigate"],"tags":["land-low","低田","水路"],"keywords":["低田","水路"],"vernacular":"地势不同，引水排水都得因地安排。"},
 {"id":"hs-06","book":"便民图纂","chapter":"卷二·耕获类","quote":"治秧田須殘年開墾，待冰凍過則土酥，來春易平","chapterId":2,"stages":["plow"],"tags":["plow-incomplete","整地"],"keywords":["整地"],"vernacular":"年前开垦，土经冬冻，来春容易耙平。"},
 {"id":"hs-07","book":"齐民要术","chapter":"卷二·水稻第十一","quote":"地既熟，淨淘種子","chapterId":2,"stages":["seed","plow"],"tags":["seed-sort","选种","整地"],"keywords":["选种","整地"],"vernacular":"整好地，接着淘洗、挑选种谷。"},
 {"id":"hs-08","book":"便民图纂","chapter":"卷二·耕获类","quote":"晝浸夜收，其芽易出","chapterId":2,"stages":["seed"],"tags":["seed-dry","seed-soaked","浸种"],"keywords":["seed-soaked","浸种"],"vernacular":"白天浸种，夜里收起，催出嫩芽。"},
 {"id":"hs-09","book":"便民图纂","chapter":"卷二·耕获类","quote":"撒時必晴明，則苗易竪","chapterId":2,"stages":["sow","seed"],"tags":["seed-sprouted","sow-ready","晴明"],"keywords":["sow-ready","晴明"],"vernacular":"看天放晴再撒，芽苗易立。"},
 {"id":"hs-10","book":"四民月令","chapter":"三月","quote":"時雨降，可種秔稻","chapterId":2,"stages":["sow","seed"],"tags":["候雨","雨水","时令"],"keywords":["雨水","时令"],"vernacular":"古人也看时雨安排农事，各地稻作时节有别。"},
 {"id":"hs-11","book":"便民图纂","chapter":"卷二·耕获类","quote":"插秧在芒種前後","chapterId":3,"stages":["planting"],"tags":["water-good","芒种","栽秧"],"keywords":["芒种","栽秧"],"vernacular":"芒种前后留心秧苗长势，准备移栽。"},
 {"id":"hs-12","book":"便民图纂","chapter":"卷二·耕获类","quote":"低田宜早，以防水澇","chapterId":3,"stages":["planting"],"tags":["water-high","积水"],"keywords":["积水"],"vernacular":"低田怕涝。先看地势和水深，再定下田时机。"},
 {"id":"hs-13","book":"便民图纂","chapter":"卷二·耕获类","quote":"稞行宜直，以利耘摥","chapterId":3,"stages":["planting","weed"],"tags":["planted-some","行距","除草"],"keywords":["行距","除草"],"vernacular":"一行行栽直，往后才好下田除草。"},
 {"id":"hs-14","book":"齐民要术","chapter":"卷二·水稻第十一","quote":"稻苗漸長，復須薅","chapterId":4,"stages":["weed"],"tags":["weeds-left","杂草"],"keywords":["杂草"],"vernacular":"稻苗长高，杂草也会再长，要继续拔草。"},
 {"id":"hs-15","book":"便民图纂","chapter":"卷二·耕获类","quote":"用手耘去草淨","chapterId":4,"stages":["weed"],"tags":["weed","拔草"],"keywords":["拔草"],"vernacular":"看清禾苗与杂草，再动手拔。"},
 {"id":"hs-16","book":"王祯农书","chapter":"卷十八·翻车","quote":"車身用板作槽","chapterId":4,"stages":["pedal"],"tags":["木槽","提水"],"keywords":["提水"],"vernacular":"木槽一头入水，一头搭上田岸。"},
 {"id":"hs-17","book":"王祯农书","chapter":"卷十八·翻车","quote":"人憑架上踏動拐木則龍骨板隨轉","chapterId":4,"stages":["pedal"],"tags":["pedal","踏板","翻车"],"keywords":["踏板","翻车"],"vernacular":"踩动拐木，木叶板跟着转，带水上岸。"},
 {"id":"hs-18","book":"齐民要术","chapter":"卷二·水稻第十一","quote":"量時水旱而溉之","chapterId":4,"stages":["irrigate"],"tags":["water-high","water-low","旱","涝"],"keywords":["water-low","旱","涝"],"vernacular":"看田里水多水少，再定开哪头的闸。"},
 {"id":"hs-19","book":"齐民要术","chapter":"卷二·水稻第十一","quote":"早刈米青而不堅，晚刈零落而損收","chapterId":5,"stages":["harvest"],"tags":["harvest-start","green-cut","青穗"],"keywords":["green-cut","青穗"],"vernacular":"早割米青，迟割落粒。看穗色和饱满程度决定下镰。"},
 {"id":"hs-20","book":"便民图纂","chapter":"卷二·耕获类","quote":"選好穗純色者","chapterId":5,"stages":["pick","harvest"],"tags":["pick","留种","选穗"],"keywords":["留种","选穗"],"vernacular":"先挑出饱满、颜色齐整的好穗作种。"},
 {"id":"hs-21","book":"王祯农书","chapter":"卷十四·连耞","quote":"其制用木條四莖以生革編之","chapterId":5,"stages":["thresh"],"tags":["thresh","连枷","脱粒"],"keywords":["连枷","脱粒"],"vernacular":"连枷的击打部件由木条编成，扬起落下便能脱粒。"},
 {"id":"hs-22","book":"四民月令","chapter":"十月","quote":"趣納禾稼，毋或在野","chapterId":6,"stages":["dry"],"tags":["rain","收晒","阴云"],"keywords":["收晒","阴云"],"vernacular":"趁早把庄稼收回，别留在外头受潮。"},
 {"id":"hs-23","book":"便民图纂","chapter":"卷二·耕获类","quote":"曬乾，揀去荑稗","chapterId":6,"stages":["dry","store"],"tags":["need-turn","晒谷","翻谷"],"keywords":["晒谷","翻谷"],"vernacular":"晒干稻种，还得去掉夹杂的草籽。"},
 {"id":"hs-24","book":"便民图纂","chapter":"卷二·耕获类","quote":"每畝計榖一斗。然種必多留，以備闕用","chapterId":6,"stages":["store"],"tags":["dou-needed","tie-needed","留种"],"keywords":["tie-needed","留种"],"vernacular":"种谷多留一点，来春缺种时就有余地。"}
];

/* 本地精细分支。没有网络时也按章节、阶段与田面状态给出可执行的话。 */
var BRANCHES=[
 {id:'bund-partial',chapter:1,stages:['bund'],match:['bund-partial'],speaker:'陆伯',text:'已夯的那几处平了。沿埂再看一圈，还有缺口没补上。'},
 {id:'plow-stuck',chapter:2,stages:['plow'],match:['plow-stuck'],speaker:'陆伯',text:'牛走进死角了。沿来路退几步，给没耕的地留个入口。'},
 {id:'plow-first',chapter:2,stages:['plow'],match:['plow-first'],speaker:'陆伯',text:'从牛脚下起犁，贴着田边往前走，绕开石块，别重压耕过的土。'},
 {id:'weed-pulling',chapter:4,stages:['weed'],match:['weed-pulling'],speaker:'阿婶',text:'这棵草的根还咬着泥。再拔几下，莫连着秧根一起带出来。'},
 {id:'pedal-start',chapter:4,stages:['pedal'],match:['pedal-start'],speaker:'阿婶',text:'先看木轴。游标进了青色那一段，再踩下去，河水就能上槽。'},
 {id:'harvest-last',chapter:5,stages:['harvest'],match:['harvest-last'],speaker:'阿婶',text:'只剩一丛黄穗了，贴着秆脚横割。青穗等它再熟几日。'},
 {id:'thresh-last',chapter:5,stages:['thresh'],match:['thresh-last'],speaker:'阿婶',text:'席上已铺了一层谷。再扬起连枷，把穗梢剩下的几粒打净。'},
 {"id": "land-low", "chapter": 2, "stages": ["land"], "match": ["land-low"], "speaker": "陆伯", "text": "河滩这块积着水。再看看别处，雨多时水能不能出去？"},
 {"id": "land-high", "chapter": 2, "stages": ["land"], "match": ["land-high"], "speaker": "陆伯", "text": "坡地高，水上不来。找块挨着沟、又不积水的田。"},
 {"id": "land-none", "chapter": 2, "stages": ["land"], "match": ["land-none"], "speaker": "陆伯", "text": "先看河滩和坡地。哪块田旱时引得来，雨后又排得出？"},
 {"id": "seed-sort", "chapter": 2, "stages": ["seed"], "match": ["seed-sort"], "speaker": "陆伯", "text": "白瘪的空壳轻，长不出壮苗。把它们从竹匾里拣出来。"},
 {"id": "seed-soaked", "chapter": 2, "stages": ["seed"], "match": ["seed-soaked"], "speaker": "陆伯", "text": "谷子还在吃水，等盆里浮起一圈水纹再捞。"},
 {"id": "seed-drain", "chapter": 2, "stages": ["seed"], "match": ["seed-drain"], "speaker": "陆伯", "text": "谷子吸足水了。捞进右边竹篮，盖块布催芽。"},
 {"id": "seed-germinating", "chapter": 2, "stages": ["seed"], "match": ["seed-germinating"], "speaker": "陆伯", "text": "篮里捂着谷种。等谷壳裂开一道白口，就好下田了。"},
 {"id": "sow-gap", "chapter": 2, "stages": ["sow"], "match": ["sow-gap"], "speaker": "陆伯", "text": "先别往密处再撒。看哪一角还露着泥，横着补一把。"},
 {"id": "easy-pedal", "chapter": 4, "stages": ["pedal"], "match": ["easy-pedal"], "speaker": "阿婶", "text": "这会儿慢慢踩也成。看板叶带水往高处走，别让槽里的水断了。"},
 {"id": "mixed", "chapter": 4, "stages": ["irrigate"], "match": ["mixed"], "speaker": "阿婶", "text": "同一场雨，三块田深浅不同。干田开左闸，积水田开右闸。"},
 {"id": "advance", "chapter": 4, "stages": ["irrigate"], "match": ["advance"], "speaker": "阿婶", "text": "闸已经开对了，等水走一阵。往下一回合看看，水够了便关闸。"},
 {"id": "cutting", "chapter": 5, "stages": ["harvest"], "match": ["cutting"], "speaker": "阿婶", "text": "镰口贴近稻秆下头，横着一带，留点茬。旁边的青穗先别碰。"},
 {"id": "lay-out", "chapter": 6, "stages": ["dry"], "match": ["lay-out"], "speaker": "陆伯", "text": "檐下晒不到日头。把还潮的谷席拖到院里，再翻一翻。"},
 {"id": "dry-wait", "chapter": 6, "stages": ["dry"], "match": ["dry-wait"], "speaker": "陆伯", "text": "这一面刚翻过，让它再晒一阵。等天色变了，再看要不要收。"},
 {"id": "dry-collect", "chapter": 6, "stages": ["dry"], "match": ["dry-collect"], "speaker": "陆伯", "text": "谷子都干透了。先收回檐下，再入仓。"},
 {"id": "sheltered", "chapter": 6, "stages": ["dry"], "match": ["sheltered"], "speaker": "陆伯", "text": "两席都在檐下，雨淋不着。等云散了，再搬到日头底下。"},
 {id:'c1-trail',chapter:1,stages:['trail'],match:['trail'],speaker:'陆伯',text:'先去田边看裂口与水路，再回院里取泥筐、木夯。'},
 {id:'c1-checking',chapter:1,stages:['bund'],match:['checking'],speaker:'陆伯',text:'水正在试口，稍候看它留不留得住，也看水口放不放得出。'},
 {id:'c1-leak',chapter:1,stages:['bund'],match:['leak','washed'],speaker:'陆伯',text:'水从缺口跑了，莫慌。湿泥填回，沿边夯实，再试一遍水口。'},
 {id:'c1-wrong',chapter:1,stages:['bund'],match:['tool-wrong'],speaker:'陆伯',text:'土未填实便夯，只是空响。先补湿泥，再落木夯。'},
 {id:'c1-filled',chapter:1,stages:['bund'],match:['bund-filled'],speaker:'陆伯',text:'泥已填上，若不夯实，水一冲便松。取木夯顺缺口边沿压实。'},
 {id:'c1-packed',chapter:1,stages:['bund'],match:['bund-packed','packed'],speaker:'陆伯',text:'三处都实了，可以开水口验水。看水留住，也看水口能否放出去。'},
 {id:'c1-done',chapter:1,stages:['bund','settled'],match:['done'],speaker:'陆伯',text:'水留得住，口也放得出，这道埂便算备好了。春雨来时田里不慌。'},
 {id:'c1-empty',chapter:1,stages:['bund'],match:['bund-empty','empty'],speaker:'陆伯',text:'埂上还敞着口子，先取湿泥填实，再用木夯层层压紧。'},
 {id:'c2-trail',chapter:2,stages:['trail'],match:['trail'],speaker:'陆伯',text:'先去秧田边看水土，再与陆伯商议择地。'},
 {id:'c2-land',chapter:2,stages:['land'],match:['land-selected'],speaker:'陆伯',text:'地看准了，便先犁松整平，秧床要平，水才铺得匀。'},
 {id:'c2-plow-half',chapter:2,stages:['plow'],match:['plow-incomplete'],speaker:'陆伯',text:'牛犁走到边角，莫留硬块。耕得匀，秧根才扎得稳。'},
 {id:'c2-seed-dry',chapter:2,stages:['seed','sow'],match:['seed-dry'],speaker:'陆伯',text:'种谷先浸。昼浸夜收，等芽口微露，再摊开晾一晾。'},
 {id:'c2-seed-sprout',chapter:2,stages:['seed','sow'],match:['seed-sprouted','sprouted'],speaker:'陆伯',text:'芽已露白，别捂得太久。看天色晴明无风，便可撒种。'},
 {id:'c2-sow-rain',chapter:2,stages:['sow'],match:['rainy','rain'],speaker:'陆伯',text:'雨脚密时莫撒种。芽谷细嫩，等云开日暖再下田。'},
 {id:'c2-sow-ready',chapter:2,stages:['sow'],match:['sow-ready','ready'],speaker:'陆伯',text:'天晴了。顺着光圈横扫过去，撒开些，别挤在一团。'},
 {id:'c2-plow-done',chapter:2,stages:['land','plow','seed','sow'],match:['plow-done'],speaker:'陆伯',text:'田已犁松，接着挑饱满种谷，浸水催芽。'},
 {id:'c3-trail',chapter:3,stages:['trail'],match:['trail'],speaker:'陆伯',text:'先看田水浅深，再决定进水还是排水。'},
 {id:'c3-low',chapter:3,stages:['planting'],match:['water-low'],speaker:'陆伯',text:'田面见了泥，根难站稳。先引浅水，淹过泥面便止。'},
 {id:'c3-high',chapter:3,stages:['planting'],match:['water-high'],speaker:'陆伯',text:'水太深会漂苗。先排去一层，留浅水护根。'},
 {id:'c3-plant',chapter:3,stages:['planting'],match:['water-good'],speaker:'陆伯',text:'浅水正好。顺着行距栽，株间留出落脚与耘草的路。'},
 {id:'c3-done',chapter:3,stages:['planting','settled'],match:['done'],speaker:'陆伯',text:'秧已成行。往后看水、耘草，都比密插时省力。'},
 {id:'c3-spare',chapter:3,stages:['planting'],match:['planted-some'],speaker:'陆伯',text:'已栽的苗莫再挪，空处按行补齐。行间留白，日后好走。'},
 {id:'c4-trail',chapter:4,stages:['trail'],match:['trail'],speaker:'阿婶',text:'沿田走一圈，先看草，后看水。田里的草和水都会说话。'},
 {id:'c4-weed',chapter:4,stages:['weed'],match:['weeds-left'],speaker:'阿婶',text:'草根盘着禾根，先拣行间杂草，连根拔起，莫伤秧苗。'},
 {id:'c4-weed-done',chapter:4,stages:['weed'],match:['weeds-clean'],speaker:'阿婶',text:'草净了，接着看田水。旱时踩翻车，雨多则开沟。'},
 {id:'c4-pedal',chapter:4,stages:['pedal'],match:['pedal'],speaker:'阿婶',text:'踩翻车要匀，不要猛冲。木叶板连着水，匀转才提得上来。'},
 {id:'c4-water-low',chapter:4,stages:['irrigate'],match:['water-low','levels-low'],speaker:'阿婶',text:'只给偏干的田开左闸。水已经够的，记得关上。'},
 {id:'c4-water-high',chapter:4,stages:['irrigate'],match:['water-high','levels-high'],speaker:'阿婶',text:'积水的田开右闸，水浅下来就关。下田若水正好，别跟着排。'},
 {id:'c4-water-good',chapter:4,stages:['irrigate'],match:['water-good','levels-good'],speaker:'阿婶',text:'水势匀了便收手。晴久再看，雨来先查排水沟。'},
 {id:'c4-rain',chapter:4,stages:['weed','pedal','irrigate'],match:['rain','raining'],speaker:'阿婶',text:'雨来了，先看田缺不缺口。水多就排，莫让禾苗久浸。'},
 {id:'c5-trail',chapter:5,stages:['trail'],match:['trail'],speaker:'阿婶',text:'先去田里看稻穗成熟先后，青黄不齐时更不能急。'},
 {id:'c5-green',chapter:5,stages:['harvest'],match:['green-cut'],speaker:'阿婶',text:'青穗还在长。先收金黄那片，熟的先收，青的留着。'},
 {id:'c5-unripe',chapter:5,stages:['harvest'],match:['harvest-start'],speaker:'阿婶',text:'穗青谷软，先别下镰。等谷色转黄、穗头低垂，再收熟透的。'},
 {id:'c5-harvest',chapter:5,stages:['harvest'],match:['cutting'],speaker:'阿婶',text:'看准金黄稻丛，一丛一丛割。留种穗另放，莫与食谷混。'},
 {id:'c5-pick',chapter:5,stages:['pick'],match:['pick'],speaker:'阿婶',text:'挑穗大、粒满、无虫伤的好穗，单束留作种。'},
 {id:'c5-pick-done',chapter:5,stages:['pick','thresh'],match:['pick-done'],speaker:'阿婶',text:'好穗已拣出，余下的才脱粒。种谷与食谷分开晒。'},
 {id:'c5-thresh',chapter:5,stages:['thresh'],match:['thresh'],speaker:'阿婶',text:'连枷要举稳，落下才有力。打净一束，再翻另一面。'},
 {id:'c5-done',chapter:5,stages:['thresh','settled'],match:['done'],speaker:'阿婶',text:'谷粒落席，稻草归垛。留种束仍单放，等晒干再藏。'},
 {id:'c6-trail',chapter:6,stages:['trail'],match:['trail'],speaker:'陆伯',text:'先看天色再晒谷，晴翻雨收。院里的谷席，也要看风向。'},
 {id:'c6-wet',chapter:6,stages:['dry'],match:['grain-wet'],speaker:'陆伯',text:'谷沾了雨，先摊在檐下通风处，勿立刻堆进仓。'},
 {id:'c6-rain',chapter:6,stages:['dry'],match:['rain','day2'],speaker:'陆伯',text:'阴雨将至，露天的谷先收回檐下。湿谷堆着，容易发热霉变。'},
 {id:'c6-dry-turn',chapter:6,stages:['dry'],match:['need-turn'],speaker:'陆伯',text:'趁晴把谷摊薄，木耙来回翻，让湿气散匀。'},
 {id:'c6-dry-done',chapter:6,stages:['dry','store'],match:['dry-done'],speaker:'陆伯',text:'谷已干爽，接下来食谷入陶仓，种谷另装一袋。'},
 {id:'c6-food',chapter:6,stages:['store'],match:['food-needed'],speaker:'陆伯',text:'先把吃的谷收进陶仓。木斗里那份要留给明年，另装布袋。'},
 {id:'c6-dou',chapter:6,stages:['store'],match:['dou-needed'],speaker:'陆伯',text:'种谷已经量好了。把这一斗倒进留种袋，别和食谷混在一起。'},
 {id:'c6-tie',chapter:6,stages:['store'],match:['tie-needed'],speaker:'陆伯',text:'袋口系紧麻绳，写个记号。来春取种，才不会混。'},
 {id:'c6-done',chapter:6,stages:['store','settled'],match:['done'],speaker:'陆伯',text:'食谷在仓，种谷在袋。一斗留春，今年的事便有了着落。'},
 {id:'g-seed',chapter:0,stages:['seed','sow'],match:['seed'],speaker:'陆伯',text:'选种要饱满、无伤。浸种催芽看天气，晴暖再下田。'},
 {id:'g-water',chapter:0,stages:['irrigate','pedal'],match:['water'],speaker:'陆伯',text:'水要浅而活。旱引涝排，莫让田面久干或久淹。'},
 {id:'g-tool',chapter:0,stages:['bund'],match:['tool'],speaker:'陆伯',text:'器具先备齐，用完归位。泥筐、木夯、翻车，各有各的用法。'},
 {id:'g-season',chapter:0,stages:[],match:[],speaker:'陆伯',text:'节气是提醒，不是死令。看本地水土与天色，再定早晚。'},
 {id:'g-rest',chapter:0,stages:[],match:['rest','settled'],speaker:'陆伯',text:'今日歇一歇也好。田里的活，看清了再做，比抢着做省力。'}
];

function speakerFor(chapter){return chapter===4||chapter===5?'阿婶':'陆伯';}
function asArray(value){return Object.prototype.toString.call(value)==='[object Array]'?value:[];}
function firstLine(text,max){
 var s=String(text==null?'':text).replace(/\s+/g,' ').trim();
 if(s.length>max)s=s.slice(0,max);
 return s;
}
function countChars(text){return Array.from(String(text||'')).length;}
function flatten(value,key,out,depth){
 out=out||[];depth=depth||0;
 if(depth>3||out.length>160)return out;
 if(value===null||value===undefined)return out;
 if(value===true){out.push(String(key||'true'));return out;}
 if(value===false)return out;
 if(typeof value==='number'){out.push(String(key||'')+':'+value);return out;}
 if(typeof value==='string'){out.push(String(key||'')+':'+value);out.push(value);return out;}
 if(Object.prototype.toString.call(value)==='[object Array]'){
  for(var i=0;i<value.length&&i<48;i++)flatten(value[i],key,out,depth+1);
  return out;
 }
 if(typeof value==='object'){
  for(var k in value){
   if(!Object.prototype.hasOwnProperty.call(value,k))continue;
   if(k.charAt(0)==='_')continue;
   flatten(value[k],k,out,depth+1);
  }
 }
 return out;
}
function normalizeTelemetry(telemetry){
 telemetry=telemetry||{};
 if(telemetry.constructor&&String(telemetry.constructor.name||'').indexOf('Scene_Hesheng')===0){
  telemetry=collectTelemetry(telemetry);
 }
 var chapter=Number(telemetry.chapterId||telemetry.chapter||0)||0;
 var stage=String(telemetry.stage||telemetry.phase||'');
 var tokens=[];
 var raw=telemetry.tags||telemetry.flags||[];asArray(raw).forEach(function(v){tokens.push(String(v));});
 flatten(telemetry,'',tokens,0);
 var lower=tokens.join(' ').toLowerCase();
 return {chapter:chapter,stage:stage,tokens:tokens,tags:Array.from(new Set(tokens)),haystack:lower,raw:telemetry};
}
function corpusScore(entry,t){
 var score=0;
 if(entry.chapterId===t.chapter)score+=32;
 else if(entry.chapterId===0)score+=1;
 else score-=9;
 if(t.stage&&asArray(entry.stages).indexOf(t.stage)>=0)score+=52;
 var tagHits=0;
 asArray(entry.tags).forEach(function(tag){
  if(t.haystack.indexOf(String(tag).toLowerCase())>=0)tagHits++;
 });
 score+=Math.min(18,tagHits*5);
 var keyHits=0;
 asArray(entry.keywords).forEach(function(word){
  if(t.haystack.indexOf(String(word).toLowerCase())>=0)keyHits++;
 });
 score+=Math.min(20,keyHits*4);
 return score;
}
function retrieveCorpus(telemetry){
 var t=normalizeTelemetry(telemetry);
 var ranked=CORPUS.map(function(entry,index){return {entry:entry,index:index,score:corpusScore(entry,t)};});
 ranked.sort(function(a,b){
  if(b.score!==a.score)return b.score-a.score;
  if(a.entry.chapterId===t.chapter&&b.entry.chapterId!==t.chapter)return -1;
  if(b.entry.chapterId===t.chapter&&a.entry.chapterId!==t.chapter)return 1;
  return a.index-b.index;
 });
 return ranked.slice(0,2).map(function(item){return item.entry;});
}
function branchScore(branch,t){
 if(branch.chapter&&branch.chapter!==t.chapter)return -1000;
 if(branch.chapter&&branch.stages.indexOf(t.stage)<0)return -500;
 var at=-1;
 branch.match.forEach(function(tag){var ix=t.tags.indexOf(tag);if(ix>=0&&(at<0||ix<at))at=ix;});
 // 具体田况优先于关卡通用提示。
 return (branch.chapter?50:0)+(at<0?0:100/(1+at));
}
function pickBranch(t){
 var best=null,bestScore=-9999;
 for(var i=0;i<BRANCHES.length;i++){
  var b=BRANCHES[i],score=branchScore(b,t);
  if(score>bestScore){best=b;bestScore=score;}
 }
 if(!best)best=BRANCHES[BRANCHES.length-1];
 return best;
}
function quoteFor(hits){
 if(!hits||!hits.length)return null;
 return hits[0];
}
function citationText(hit){
 if(!hit)return '';
 return '农书印证 ·《'+hit.book+'》'+hit.chapter+'「'+hit.quote+'」';
}
function resultFromOffline(t,telemetry,reason){
 var hits=retrieveCorpus(telemetry);
 var branch=pickBranch(t);
 var speaker=speakerFor(t.chapter);
 var text=firstLine(branch.text,ADVISOR_MAX);
 var hit=quoteFor(hits);
 return {
  speaker:speaker,text:text,citation:hit?citationText(hit):'',
  citations:hits,source:hit?{book:hit.book,chapter:hit.chapter,quote:hit.quote,id:hit.id}:null,
  offline:true,reason:reason||'offline',branch:branch.id
 };
}
function configFromValue(value){
 var raw=value;
 if(typeof raw==='string'){
  try{raw=JSON.parse(raw);}catch(e){return null;}
 }
 if(!raw||typeof raw!=='object')return null;
 var endpoint=String(raw.endpoint||raw.baseURL||raw.url||'').trim();
 var key=String(raw.apiKey||raw.key||'').trim();
 var model=String(raw.model||'').trim();
 if(!/^https?:\/\//i.test(endpoint)||!key||!model)return null;
 if(endpoint.length>600||key.length>600||model.length>160)return null;
 return {endpoint:endpoint,apiKey:key,model:model};
}
function readConfig(){
 if(window.HESHENG_AI_CONFIG){
  var direct=configFromValue(window.HESHENG_AI_CONFIG);
  if(direct)return direct;
 }
 try{
  var stored=window.localStorage&&window.localStorage.getItem('hesheng_ai_config');
  if(stored)return configFromValue(stored);
 }catch(e){}
 return configFileLoaded?configFromValue(configFileLoaded):null;
}
function readConfigFile(url){
 url=url||'data/ai_config.json';
 if(configFileTried||typeof fetch!=='function')return Promise.resolve(null);
 configFileTried=true;
 var controller=typeof AbortController==='function'?new AbortController():null;
 var timer=controller?setTimeout(function(){try{controller.abort();}catch(e){}},TIMEOUT_MS):null;
 return fetch(url,{method:'GET',cache:'no-store',signal:controller?controller.signal:undefined}).then(function(response){
  if(!response||!response.ok)return null;
  return response.json();
 }).then(function(data){
  if(timer)clearTimeout(timer);
  var cfg=configFromValue(data);
  if(cfg)configFileLoaded=cfg;
  return cfg;
 }).catch(function(){
  if(timer)clearTimeout(timer);
  return null;
 });
}
function primeConfigFile(){
 // Optional local file is private to NW.js. HTTP users opt in via a runtime object or local storage.
 if(readConfig()||!window.Utils||!Utils.isNwjs()||typeof require!=='function')return;
 try{
  var path=require('path'),fs=require('fs');
  var file=path.join(path.dirname(process.mainModule.filename),'data','ai_config.json');
  if(fs.existsSync(file))configFileLoaded=configFromValue(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 }catch(e){}
}
function canOnline(){
 var nav=window.navigator;
 return !!(readConfig()&&(!nav||nav.onLine!==false)&&typeof fetch==='function');
}
function endpoints(endpoint){
 var base=String(endpoint||'').replace(/\/+$/,'');
 if(/\/chat\/completions$/i.test(base))return base;
 return base+'/chat/completions';
}
function systemPrompt(speaker,telemetry,citations){
 var source=(citations||[]).map(function(c){return '《'+c.book+'》'+c.chapter+'：'+c.quote;}).join('\n');
 var brief={chapter:telemetry&&telemetry.chapter,stage:telemetry&&telemetry.stage,tags:asArray(telemetry&&telemetry.tags).slice(0,48),values:telemetry&&telemetry.values||{}};
 return '你是明代江南水乡的'+speaker+'，正在田头对晚辈小禾说话。'+
  '依据所给古农书原文与当前田面情况，说一条可立即照做的农时点拨。'+
  '只谈传统耕获、水土、秧田、耘草、翻车、收割、晒储。'+
  '不得出现任何现代农资、工业制品或网络用语。'+
  '用'+speaker+'的口吻，白话为主，不超过'+ADVISOR_MAX+'个汉字，不用标题，不加引号。'+
  '\n【当前田面遥测】'+JSON.stringify(brief)+
  '\n【本地检索古农书原文】\n'+source;
}
function onlinePrompt(context,speaker){
 var citations=context.citations.map(function(c){return '《'+c.book+'》'+c.chapter+'：'+c.quote;}).join('\n');
 var telemetry=context.telemetry||{};
 var brief={chapter:telemetry.chapter,stage:telemetry.stage,tags:asArray(telemetry.tags).slice(0,48),values:telemetry.values||{}};
 return '当前时令与田面：'+JSON.stringify(brief)+
  '\n本地检索到的古农书依据：\n'+citations+
  '\n请以'+speaker+'口吻给出不超过'+ADVISOR_MAX+'字的农时点拨。';
}
function chooseOnlineText(raw){
 if(raw&&typeof raw==='object')raw=raw.text||raw.content||'';
 var text=String(raw||'').replace(/^['"“”]+|['"“”]+$/g,'').replace(/\s+/g,'').trim();
 if(!text)return '';
 if(countChars(text)>ADVISOR_MAX)return '';
 if(/[<>]|https?:|www\.|\*\*|```/i.test(text))return '';
 if(hasModernTerm(text)||!/[\u3400-\u9fff]/.test(text))return '';
 return text;
}
function hasModernTerm(text){
 for(var i=0;i<MODERN_TERMS.length;i++)if(String(text).replace(/[^\u3400-\u9fff]/g,'').indexOf(MODERN_TERMS[i])>=0)return true;
 return false;
}
function parseOnlineResponse(data){
 try{
  if(!data||!data.choices||!data.choices.length)return '';
  var choice=data.choices[0];
  var content=choice.message&&choice.message.content;
  if(Object.prototype.toString.call(content)==='[object Array]'){
   content=content.map(function(part){return part&&part.text||'';}).join('');
  }
  return chooseOnlineText(content);
 }catch(e){return '';}
}
function onlineAnswer(config,telemetry,hits,speaker){
 var controller=typeof AbortController==='function'?new AbortController():null;
 var timer=null;
 var context={telemetry:telemetry,citations:hits.map(function(c){return {book:c.book,chapter:c.chapter,quote:c.quote};})};
 var request=null;
 try{
  request=fetch(endpoints(config.endpoint),{
   method:'POST',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+config.apiKey},
   body:JSON.stringify({
    model:config.model,
    temperature:0.55,
    max_tokens:120,
    messages:[
     {role:'system',content:systemPrompt(speaker,telemetry,hits)},
     {role:'user',content:onlinePrompt(context,speaker)}
    ]
   }),
   signal:controller?controller.signal:undefined
  }).then(function(response){
   if(!response||!response.ok)return null;
   return response.json();
  }).then(function(data){return parseOnlineResponse(data);}).catch(function(){return '';});
 }catch(e){request=Promise.resolve('');}
 var timeout=new Promise(function(resolve){
  timer=setTimeout(function(){
   if(controller){try{controller.abort();}catch(e){}}
   resolve('');
  },TIMEOUT_MS);
 });
 return Promise.race([request,timeout]).then(function(text){
  if(timer)clearTimeout(timer);
  return text||null;
 }).catch(function(){return null;});
}
function makeOnlineResult(text,t,telemetry,hits){
 var hit=hits[0];
 return {
  speaker:speakerFor(t.chapter),text:firstLine(text,ADVISOR_MAX),citation:citationText(hit),
  citations:hits,source:hit?{book:hit.book,chapter:hit.chapter,quote:hit.quote,id:hit.id}:null,
  offline:false,reason:'online',branch:null
 };
}
function ask(telemetry,options){
 options=options||{};
 var t=normalizeTelemetry(telemetry);
 var flat=telemetry&&telemetry.constructor&&String(telemetry.constructor.name||'').indexOf('Scene_Hesheng')===0?collectTelemetry(telemetry):telemetry;
 var hits=retrieveCorpus(flat||telemetry);
 var speaker=speakerFor(t.chapter);
 var config=readConfig();
 if(!config||!canOnline()||options.offline){
  return Promise.resolve(resultFromOffline(t,flat||telemetry,'offline'));
 }
 return onlineAnswer(config,flat||telemetry,hits,speaker).then(function(text){
  if(!text)return resultFromOffline(t,flat||telemetry,'timeout');
  return makeOnlineResult(text,t,flat||telemetry,hits);
 }).catch(function(){return resultFromOffline(t,flat||telemetry,'error');});
}
function summaryHas(summary,key){
 if(!summary)return false;
 if(Object.prototype.toString.call(summary)==='[object Array]')return !!summary[key];
 return !!(summary[key]||summary['ch'+key]||summary['chapter'+key]);
}
function epilogueOffline(summary){
 summary=summary||{};
 var done=summary.completed||summary.done||summary.chapters||summary;
 var all=!!summary.all;
 var ch1=all||summaryHas(done,1),ch2=all||summaryHas(done,2),ch3=all||summaryHas(done,3);
 var ch4=all||summaryHas(done,4),ch5=all||summaryHas(done,5),ch6=all||summaryHas(done,6);
 var spring=ch1?'春修田埂引溪清':(ch2?'春来选地近溪声':'春田待雨劝加埂');
 var summer=ch3?'夏雨初晴秧满畦':(ch4?'夏引溪车过野塍':'夏水初调看浅深');
 var autumn=ch5?'秋收细拣低头穗':'秋熟先收向阳田';
 var winter=ch6?'冬尽还春种又生':'冬藏种谷待来春';
 var lines=[spring+'，',summer+'。',autumn+'，',winter+'。'];
 if(summary.seedReserved||summary.seed)lines[3]='冬藏一斗赠邻儿。';
 return lines;
}
function askEpilogue(summary){
 summary=summary||{};
 var hits=retrieveCorpus(summary.telemetry||{chapterId:6,stage:'store',tags:['留种','一斗']});
 var hit=hits[0];
 var config=readConfig();
 if(!config||!canOnline()){
  return Promise.resolve({title:EPILOGUE_TITLE,lines:epilogueOffline(summary),text:epilogueOffline(summary).join('\n'),citation:citationText(hit),citations:hits,offline:true,reason:'offline'});
 }
 var controller=typeof AbortController==='function'?new AbortController():null;
 var payload=JSON.stringify(summary);
 var request=null;
 try{
  request=fetch(endpoints(config.endpoint),{
   method:'POST',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+config.apiKey},
   body:JSON.stringify({
    model:config.model,
    temperature:0.7,
    max_tokens:120,
    messages:[
     {role:'system',content:'你以明代江南老农陆伯的口吻，为晚辈小禾的一年农事题四句跋。每句七至九字，四句成篇，只谈耕获、水土、留种与传承，不得出现现代农资、工业制品或网络用语。不要标题，不要解释。古书所记：'+hits.map(function(h){return h.quote;}).join('、')},
     {role:'user',content:'本年农事摘要：'+payload+'\n请题四句《岁时耕获跋》，每句一行。'}
    ]
   }),
   signal:controller?controller.signal:undefined
  }).then(function(response){
   if(!response||!response.ok)return null;
   return response.json();
  }).then(function(data){
   var raw='';
   try{
    raw=data.choices[0].message.content;
    if(Object.prototype.toString.call(raw)==='[object Array]')raw=raw.map(function(p){return p&&p.text||'';}).join('');
   }catch(e){raw='';}
   var lines=String(raw||'').replace(/\r/g,'').split(/\n+/).map(function(s){return s.replace(/^[\s'"“”]+|[\s'"“”]+$/g,'').trim();}).filter(Boolean);
   if(lines.length!==4)return null;
   lines=lines.slice(0,4);
   for(var i=0;i<lines.length;i++){
    if(!/^[\u3400-\u9fff]{7,9}[，。！？、]?$/u.test(lines[i]))return null;
    if(hasModernTerm(lines[i]))return null;
   }
   return lines;
  }).catch(function(){return null;});
 }catch(e){request=Promise.resolve(null);}
 var timer=null;
 var timeout=new Promise(function(resolve){
  timer=setTimeout(function(){
   if(controller){try{controller.abort();}catch(e){}}
   resolve(null);
  },TIMEOUT_MS);
 });
 return Promise.race([request,timeout]).then(function(lines){
  if(timer)clearTimeout(timer);
  if(lines&&lines.length===4){
   return {title:EPILOGUE_TITLE,lines:lines,text:lines.join('\n'),citation:citationText(hit),citations:hits,offline:false,reason:'online'};
  }
  var off=epilogueOffline(summary);
  return {title:EPILOGUE_TITLE,lines:off,text:off.join('\n'),citation:citationText(hit),citations:hits,offline:true,reason:'timeout'};
 }).catch(function(){
  if(timer)clearTimeout(timer);
  var off=epilogueOffline(summary);
  return {title:EPILOGUE_TITLE,lines:off,text:off.join('\n'),citation:citationText(hit),citations:hits,offline:true,reason:'error'};
 });
}

/* 场景遥测：只读取现有数据的只读字段，不改动原有玩法。 */
function addTag(tags,value){if(value!==undefined&&value!==null&&tags.indexOf(value)<0)tags.push(value);}
function collectTelemetry(scene){
 var tags=[],values={};
 if(!scene)return {chapter:0,stage:'',tags:tags,values:values};
 var bund=scene.constructor&&scene.constructor.name==='Scene_HeshengBund';
 var chapter=bund?1:Number(scene._id||0),stage=bund?'bund':String(scene._phase||'');
 var d=scene.data||{};
 function tag(t){addTag(tags,t);}
 function count(a){return (a||[]).filter(Boolean).length;}
 if(bund){
  var z=scene._state||[];
  ['empty','filled','packed'].forEach(function(k){values[k]=z.filter(function(x){return x===k;}).length;});
  if(scene._done)tag('done');
  if(scene._checking)tag('checking');
  if(values.packed===3)tag('bund-packed');
  else if(values.filled)tag('bund-filled');
  else if(values.packed)tag('bund-partial');
  else if(scene._washed)tag('washed');
  else if(scene._tool==='wood')tag('tool-wrong');
  else tag('bund-empty');
 }else if(stage==='land'){
  values.field=d.land;tag(['land-low','land-high','land-selected'][d.land]||'land-none');
 }else if(stage==='plow'){
  values.plowed=(d.plowTrail||[]).length;values.current=d.ox;values.blocked=!!d.plowFail;tag(d.plowComplete?'plow-done':d.plowFail?'plow-stuck':values.plowed<=1?'plow-first':'plow-incomplete');
 }else if(stage==='seed'){
  values.phase=d.seedPhase;values.removed=count(d.removed);values.soakReady=!!d.soakReady;
  tag(!d.sorted?'seed-sort':d.seedPhase==='soaked'&&d.soakReady?'seed-drain':'seed-'+d.seedPhase);
 }else if(stage==='sow'){
  values.coverage=d.cover?d.cover.pct:0;tag(values.coverage?'sow-gap':'sow-ready');
 }else if(stage==='planting'){
  values.level=d.level;values.planted=count(d.planted);
  if(d.level===1&&values.planted)tag(values.planted===30?'done':'planted-some');
  tag(['water-low','water-good','water-high'][d.level]);
 }else if(stage==='weed'){
  values.weedsLeft=6-count(d.weeds);tag(d.weedSelected>=0?'weed-pulling':values.weedsLeft?'weeds-left':'weeds-clean');
 }else if(stage==='pedal'){
  values.beats=d.beats;values.easy=!!d.easy;tag(d.easy?'easy-pedal':d.beats?'pedal':'pedal-start');
 }else if(stage==='irrigate'){
  values.levels=d.levels.slice();values.inlet=d.inlet.slice();values.outlet=d.outlet.slice();values.rain=!!d.rain;
  var need=d.levels.map(function(v,i){return v<2?1:v>3?-1:0;});
  var low=need.indexOf(1)>=0,high=need.indexOf(-1)>=0;
  if(need.every(function(v,i){return (!!d.inlet[i]===(v===1))&&(!!d.outlet[i]===(v===-1));}))tag('advance');
  if(low&&high)tag('mixed');
  if(low)tag('water-low');if(high)tag('water-high');
  if(!low&&!high)tag('water-good');
 }else if(stage==='harvest'){
  values.cut=d.cutStage?d.cutStage.done:0;values.green=!!(d.cutStage&&d.cutStage.greenWigAt||count(d.wiggle));
  tag(values.cut===2?'harvest-last':values.green?'green-cut':d.cutStage?'cutting':'harvest-start');
 }else if(stage==='pick'){
  values.picked=count(d.pick);tag(d.pickDone?'pick-done':'pick');
 }else if(stage==='thresh'){
  values.hits=d.hits||0;tag(d.done?'done':values.hits===4?'thresh-last':'thresh');
 }else if(stage==='dry'){
  values.wet=d.wet.slice();values.inside=d.inside.slice();values.turned=d.turned.slice();values.day=d.day;
  if(d.wet.every(function(n){return n===0;}))tag(d.inside.every(Boolean)?'dry-done':'dry-collect');
  else if(d.day===1||d.day===2)tag(d.inside.every(Boolean)?'sheltered':d.day===2?'grain-wet':'rain');
  else if(d.inside.some(function(v,i){return v&&d.wet[i]>0;}))tag('lay-out');
  else tag(d.turned.every(function(v,i){return v||!d.wet[i];})?'dry-wait':'need-turn');
 }else if(stage==='store'){
  values.foodStored=!!d.foodStored;values.douPoured=!!d.douPoured;values.bagTied=!!d.bagTied;
  tag(!d.foodStored?'food-needed':!d.douPoured?'dou-needed':!d.bagTied?'tie-needed':'done');
 }
 tag(stage);
 return {chapter:chapter,stage:stage,tags:tags,values:values};
}

/* 自然绘本入口与宣纸对话层。 */
var askRect=[780,18,52,58];
var dialogScene=null;
function playSe(name,volume){if(window.AudioManager&&AudioManager.playSe)AudioManager.playSe({name:name,volume:volume||16,pitch:100,pan:0});}
function drawAskButton(bitmap,cx,cy,r){
 if(!bitmap||!bitmap._context)return;
 var c=bitmap._context;
 c.save();
 c.shadowColor='rgba(36,24,14,0.24)';
 c.shadowBlur=6;c.shadowOffsetY=2;
 c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);
 c.fillStyle='rgba(250,242,224,0.96)';c.fill();
 c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
 c.lineWidth=1.6;c.strokeStyle='#5a3d28';c.stroke();
 c.beginPath();c.arc(cx,cy,r-3.4,0,Math.PI*2);c.lineWidth=.8;c.strokeStyle='rgba(138,102,70,0.42)';c.stroke();
 c.strokeStyle='#5a3d28';c.fillStyle='#5a3d28';c.lineWidth=1.3;
 for(var i=-1;i<=1;i++){
  var sx=cx+i*5.2;
  c.beginPath();c.moveTo(sx,cy-8);c.lineTo(sx,cy+7);c.stroke();
  c.beginPath();c.arc(sx,cy-8,1.35,0,Math.PI*2);c.fill();
 }
 c.lineWidth=1;
 for(var j=0;j<3;j++){
  var y=cy-3+j*4.2;
  c.beginPath();c.moveTo(cx-8,y);c.lineTo(cx+8,y);c.stroke();
 }
 c.restore();
 var label='问农';
 var lw=44,lh=17,lx=Math.round(cx-lw/2),ly=Math.round(cy+r+2);
 c.save();
 c.fillStyle='rgba(248,239,217,0.94)';
 c.strokeStyle='rgba(122,87,59,0.52)';c.lineWidth=1;
 c.beginPath();if(c.roundRect)c.roundRect(lx,ly,lw,lh,4);else c.rect(lx,ly,lw,lh);c.fill();c.stroke();
 c.fillStyle='#4b3526';c.font='12px '+(V.font&&V.font.text||'GameFont');
 c.textAlign='center';c.textBaseline='middle';c.fillText(label,cx,ly+lh/2+1);
 c.restore();
 bitmap._setDirty();
}
function sceneBusyForAsk(s){
 if(window.HeshengExtras&&HeshengExtras.isOpen&&HeshengExtras.isOpen())return true;
 if(s._autoWalk)return true;
 if(!s||s._heshengAiDialog)return true;
 if(s.leaving||s._leaving)return true;
 if(window.HeshengVideo&&HeshengVideo.isPlaying&&window.HeshengVideo.isPlaying())return true;
 var name=s.constructor&&s.constructor.name||'';
 if(name==='Scene_HeshengYear'){
  if(s.dialog||s.pending||s._sundial||s._turn||s._stageFadeAt!==null||s._cameraLock)return true;
  if(s._id===7||s.data&&(s.data.swing||s.data.pour||s.data.bloom!=null&&s._phase==='sow')||!s.stage||s._phase==='trail'||s._phase==='winter'||s._phase==='settled'||s.gesture||s.data&&s.data.raining)return true;
  if(s.stage&&s.stage.clean)return true;
  return false;
 }
 if(name==='Scene_HeshengBund'){
  return !!(s._done||s._checking||s._strike||s._speech||s._hsCamCover||s._drag);
 }
 return false;
}
function ensureDialog(scene){
 if(!scene||!scene.addChild)return null;
 if(scene._heshengAiDialog)return scene._heshengAiDialog;
 var bitmap=new Bitmap(W,H);
 var sprite=new Sprite(bitmap);
 scene.addChild(sprite);
 scene._heshengAiDialog={scene:scene,bitmap:bitmap,sprite:sprite,openedAt:Date.now(),ready:false,result:null,mode:'ask',lines:[],title:'',closed:false};
 return scene._heshengAiDialog;
}
function closeDialog(scene){
 scene=scene||dialogScene;
 if(!scene||!scene._heshengAiDialog)return;
 var dlg=scene._heshengAiDialog;
 dlg.closed=true;
 if(dlg.sprite&&dlg.sprite.parent===scene)scene.removeChild(dlg.sprite);
 scene._heshengAiDialog=null;
 dialogScene=null;
 scene._armed=false;scene.armed=false;
 if(window.Input&&Input.clear)Input.clear();
 if(window.TouchInput&&TouchInput.clear)TouchInput.clear();
}
function wrapPaper(b,text,maxWidth){
 if(V.wrapLines)return V.wrapLines(b,text,maxWidth);
 var lines=[],cur='';
 for(var i=0;i<text.length;i++){
  var ch=text.charAt(i);
  if(cur&&b.measureTextWidth(cur+ch)>maxWidth){lines.push(cur);cur=ch;}
  else cur+=ch;
 }
 if(cur)lines.push(cur);
 return lines;
}
function drawDialog(scene){
 var dlg=scene&&scene._heshengAiDialog;
 if(!dlg)return;
 var b=dlg.bitmap,c=b._context;
 b.clear();
 if(!c)return;
 c.save();c.fillStyle='rgba(37,28,19,0.20)';c.fillRect(0,0,W,H);c.restore();
 var x=108,y=dlg.mode==='epilogue'?380:430,w=744,h=dlg.mode==='epilogue'?296:246;
 var art=V.dialogueArt?V.dialogueArt():null;
 var panel=art&&art.panel;
 if(panel&&panel.isReady()){
  b.blt(panel,0,0,panel.width,panel.height,x,y,w,h);
 }else{
  c.save();
  c.fillStyle='rgba(248,240,222,0.98)';c.strokeStyle='#8e6c4b';c.lineWidth=1.5;
  c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,12);else c.rect(x,y,w,h);c.fill();c.stroke();
  c.restore();
 }
 var speaker=dlg.speaker||'陆伯';
 if(art&&V.drawTag)V.drawTag(b,art,speaker,x+32,y-18,116,40,24);
 else{
  b.fontFace=V.font&&V.font.display||'HeshengTitle';b.fontSize=24;b.textColor='#4d3625';
  b.drawText(speaker,x+32,y-18,116,40,'center');
 }
 b.fontFace=V.font&&V.font.text||'GameFont';
 if(dlg.mode==='epilogue'){
  b.fontSize=29;b.textColor='#7e2f24';b.outlineWidth=0;
  b.drawText(dlg.title||EPILOGUE_TITLE,x+58,y+32,w-116,40,'center');
  b.fontSize=23;b.textColor='#4b3526';
  var startY=y+78;
  (dlg.lines||[]).forEach(function(line,i){b.drawText(line,x+80,startY+i*33,w-160,32,'center');});
  b.fontSize=15;b.textColor='#8a7657';
  b.drawText(dlg.citation||'',x+40,y+h-79,w-80,24,'left');
  b.fontSize=14;b.textColor='#9b896e';
 }else{
  b.fontSize=25;b.textColor='#4b3526';b.outlineWidth=0;
  var lines=wrapPaper(b,dlg.text||'',w-120);
  for(var i=0;i<lines.length&&i<4;i++)b.drawText(lines[i],x+60,y+36+i*35,w-120,34,'left');
  b.fontSize=15;b.textColor='#8a7657';
  b.drawText((dlg.citation||''),x+52,y+h-82,w-104,24,'left');
  b.fontSize=14;b.textColor='#9b896e';
 }
 b._setDirty();
}
function openDialog(scene,options){
 options=options||{};
 scene=scene||SceneManager._scene;
 if(!scene)return Promise.resolve(null);
 if(scene._heshengAiDialog)closeDialog(scene);
 var dlg=ensureDialog(scene);
 if(!dlg)return Promise.resolve(null);
 dialogScene=scene;
 dlg.mode=options.mode==='epilogue'?'epilogue':'ask';
 dlg.speaker=options.speaker||'陆伯';
 dlg.result=null;dlg.ready=false;
 playSe('Hesheng_UiOpen',14);
 var summary=options.summary||(scene.epilogueSummary?scene.epilogueSummary():{});
 var promise;
 // 先给出本地依据，再由及时、有效的回复替换点拨，不锁住玩家。
 if(dlg.mode==='epilogue'){
  dlg.ready=true;dlg.lines=epilogueOffline(summary);dlg.title=EPILOGUE_TITLE;
  dlg.citation=citationText(retrieveCorpus({chapter:6,stage:'store',tags:['留种']})[0]);
  promise=askEpilogue(summary);
 }else{
  var telemetry=options.telemetry||collectTelemetry(scene);
  if(telemetry&&telemetry.constructor&&String(telemetry.constructor.name||'').indexOf('Scene_Hesheng')===0)telemetry=collectTelemetry(telemetry);
  dlg.speaker=options.speaker||speakerFor(Number(telemetry.chapter||0));
  var local=resultFromOffline(normalizeTelemetry(telemetry),telemetry);
  dlg.ready=true;dlg.text=local.text;dlg.citation=local.citation;dlg.offline=true;
  promise=ask(telemetry);
 }
 drawDialog(scene);
 dlg._promise=promise.then(function(result){
  if(!scene._heshengAiDialog||scene._heshengAiDialog!==dlg||dlg.closed)return result;
  dlg.ready=true;dlg.result=result;
  if(dlg.mode==='epilogue'){
   dlg.lines=result.lines||epilogueOffline(summary);
   dlg.title=result.title||EPILOGUE_TITLE;
   dlg.citation=result.citation||'';
  }else{
   dlg.speaker=result.speaker||dlg.speaker;
   dlg.text=result.text||'';
   dlg.citation=result.citation||'';
   dlg.offline=!!result.offline;
  }
  drawDialog(scene);
  return result;
 }).catch(function(){
  if(!scene._heshengAiDialog||scene._heshengAiDialog!==dlg)return null;
  dlg.ready=true;
  if(dlg.mode==='epilogue'){
   dlg.lines=epilogueOffline(summary);dlg.title=EPILOGUE_TITLE;
  }else{
   dlg.text='田里的事，看清了再动手。';
  }
  drawDialog(scene);
  return null;
 });
 return promise;
}
function updateAiDialog(scene){
 var dlg=scene._heshengAiDialog;
 if(!dlg)return;
 var now=Date.now();
 if(now-dlg.openedAt<120)return;
 var close=!!(window.TouchInput&&(TouchInput.isTriggered()||TouchInput.isCancelled()))||
  !!(window.Input&&(Input.isTriggered('ok')||Input.isTriggered('cancel')));
 if(close)closeDialog(scene);
}
function installHooks(){
 [window.Scene_HeshengYear,window.Scene_HeshengBund].forEach(function(ctor){
  if(!ctor)return;
  var update=ctor.prototype.update;
  ctor.prototype.update=function(){
   if(this._heshengAiDialog){this.last=this._last=performance.now();updateAiDialog(this);return;}
   if(!sceneBusyForAsk(this)&&TouchInput.isTriggered()&&Math.abs(TouchInput.x-806)<=23&&TouchInput.y>=18&&TouchInput.y<=82){
    if(this._askSeal)this._askSeal.visible=false;
    openDialog(this);return;
   }
   update.apply(this,arguments);
   if(!this._askSeal){
    var icon=new Bitmap(52,76);
    drawAskButton(icon,26,24,20);
    this._askSeal=new Sprite(icon);this._askSeal.position.set(780,18);this.addChild(this._askSeal);
   }
   this._askSeal.visible=!sceneBusyForAsk(this);
  };
 });
 var gallery=window.Scene_HeshengGalleryWalk;
 if(gallery&&gallery.prototype){
  var gUpdate=gallery.prototype.update;
  gallery.prototype.update=function(){
   if(this._heshengAiDialog){this.last=this._last=performance.now();updateAiDialog(this);return;}
   gUpdate.apply(this,arguments);
  };
 }
}

window.HeshengAiAdvisor={
 retrieveCorpus:retrieveCorpus,
 ask:ask,
 askEpilogue:askEpilogue,
 openDialog:openDialog,
 closeDialog:closeDialog,
 collectTelemetry:collectTelemetry,
 loadConfigFile:readConfigFile,
 corpus:CORPUS,
 branches:BRANCHES,
 timeoutMs:TIMEOUT_MS,
 citationText:citationText,
 drawAskButton:drawAskButton,
 askRect:askRect.slice(),
 sceneBusyForAsk:sceneBusyForAsk
};

installHooks();
if(typeof fetch==='function')setTimeout(primeConfigFile,0);
}());
