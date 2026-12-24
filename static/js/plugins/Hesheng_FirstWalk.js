/*:
 * @plugindesc 第一章「观候寻春」：场景、修埂往返、时令与章结算。
 * @author 禾生四时
 * @requiredAssets img/pictures/Hesheng_SeedHouse
 * @requiredAssets img/pictures/Hesheng_EarlyVillage
 * @requiredAssets img/pictures/Hesheng_Xiaohe_Gait
 * @requiredAssets img/pictures/Hesheng_Lubo_Stand
 * @requiredAssets img/pictures/Hesheng_ToolFarmer
 * @requiredAssets img/pictures/Hesheng_SeedMeasure
 * @requiredAssets img/pictures/Hesheng_Village_Mended
 * @requiredAssets img/pictures/Hesheng_Village_SpringLeaves
 * @requiredAssets audio/bgm/Hesheng_OrientalSpring
 * @requiredAssets audio/bgs/Hesheng_RiverAmbience
 * @requiredAssets audio/se/Hesheng_MudStep
 * @requiredAssets audio/se/Hesheng_SpringBird
 * @requiredAssets audio/se/Hesheng_AwakeningThunder
 * @requiredAssets audio/se/Hesheng_AwakeningBird
 * @requiredAssets audio/se/Hesheng_SeedThemeSpring
 * @requiredAssets audio/se/Hesheng_WoodMallet
 */
(function() {
    'use strict';

    var W = 960, H = 720;
    var visual = window.HeshengVisual;
    var roomFloor = [[64,455],[164,446],[425,441],[477,420],[592,416],[627,405],
        [720,398],[898,427],[915,450],[929,683],[51,683],[51,540]];
    var villageLane = [[75,456],[128,431],[244,416],[347,423],[546,442],[657,458],
        [759,459],[854,446],[926,403],[943,431],[939,601],[899,630],[102,625],[48,564]];
    var roomDoor = [620, 149, 289, 286];
    var villageDoor = [101, 238, 109, 172];
    var springField = [653, 305, 271, 154];
    var fieldEntrance = [670,345,198,66];
    var repairedTalk=[['小禾','原来，还未下种，也有这么多事要做。'],['陆伯','趁现在备好田，天暖起来才不慌。']];
    var nextFarmTalk=[
        ['小禾','日头暖些了，种谷也该准备了吧？'],
        ['陆伯','惊蛰前后，柳芽吐绿，春水也渐暖。再过些日子，咱们去看看秧田。']
    ];
    var willow = [245, 159, 135, 237];
    var water = [372, 326, 155, 97];
    var houseTalk = [
        ['小禾', '陆伯，有了这些种谷，我今日便能下种了吧？', 'seed'],
        ['陆伯', '哈哈，莫急。你家那块田，可还记得去年被水冲成什么模样？', 'door'],
        ['小禾', '可今日不是立春了吗？'],
        ['陆伯', '春是来了，地却未必备好了。种田不仅要看日子，还得看天、看地。'],
        ['小禾', '陆伯，您这本书里，怎么有这么多人的字？'],
        ['陆伯', '这行是你阿婆记的。那年水冲了田埂，她挨家挨户问，哪家的埂没塌，怎么筑的。'],
        ['小禾', '这儿还有个泥手印！'],
        ['陆伯', '这本《节气农时笺》，是村里一辈辈传下来的。瞧，连页边都写满了。', 'door'],
        ['陆伯', '你也去试一试。回来把管用的法子写上，明年就有人能照着做了。', 'door']
    ];
    var fieldSpots = [
        { id: 'slope', x: 642, y: 392, title: '田面泥纹',
          cue: '泥面还留着去年水退后的干湿痕迹。' },
        { id: 'seep', x: 714, y: 355, title: '田埂渗水',
          cue: '裂口边有一道细水，正顺着田埂往外漏。' },
        { id: 'gate', x: 752, y: 422, title: '水口水路',
          cue: '木板挡着的是水口，抬起它便能通水。' }
    ];

    function between(x, y, rect) {
        return x >= rect[0] && x <= rect[0] + rect[2] &&
            y >= rect[1] && y <= rect[1] + rect[3];
    }

    function inPolygon(points, x, y) {
        var inside = false;
        for (var i = 0, j = points.length - 1; i < points.length; j = i++) {
            var a = points[i], b = points[j];
            if ((a[1] > y) !== (b[1] > y) &&
                x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        return inside;
    }

    function distance(x, y, u, v) {
        return Math.sqrt((x - u) * (x - u) + (y - v) * (y - v));
    }

    function videoSeen(key) {
        return !!(window.$gameTemp && $gameTemp._heshengVideoSeen && $gameTemp._heshengVideoSeen[key]);
    }

    function markVideoSeen(key) {
        if (!window.$gameTemp) return;
        if (!$gameTemp._heshengVideoSeen) $gameTemp._heshengVideoSeen = {};
        $gameTemp._heshengVideoSeen[key] = true;
    }

    function label(bitmap, value, x, y, w, h, options) {
        options = options || {};
        bitmap.fontFace = options.font || visual.font.text;
        bitmap.fontSize = options.size || 22;
        bitmap.textColor = options.color || '#4a3728';
        bitmap.outlineWidth = options.outline ? 4 : 0;
        bitmap.outlineColor = 'rgba(249,229,188,.94)';
        bitmap.drawText(value, x, y, w, h, options.align || 'left');
    }

    function playSe(name, volume, pitch) {
        AudioManager.playSe({ name: name, volume: volume, pitch: pitch || 100, pan: 0 });
    }

    function Scene_HeshengFirstWalk() { this.initialize.apply(this, arguments); }
    Scene_HeshengFirstWalk.prototype = Object.create(Scene_Base.prototype);
    Scene_HeshengFirstWalk.prototype.constructor = Scene_HeshengFirstWalk;

    Scene_HeshengFirstWalk.prototype.prepare = function(options) {
        this._entry = options || {};
    };

    Scene_HeshengFirstWalk.prototype.create = function() {
        Scene_Base.prototype.create.call(this);
        this._art = {};
        var self = this;
        ['SeedHouse','EarlyVillage','Xiaohe_Gait','Lubo_Stand','ToolFarmer','SeedMeasure','Village_Mended','Village_SpringLeaves'].forEach(function(name) {
            self._art[name] = ImageManager.loadPicture('Hesheng_' + name);
        });
        this._dialogueArt = visual.dialogueArt();
        if(window.HeshengSpringCam)HeshengSpringCam.preload();
        this._land = new PIXI.Container();
        this.addChild(this._land);
        this._background = new Sprite();
        this._feetLayer = new PIXI.Container();
        this._actorLayer = new PIXI.Container();
        this._pillar = new Sprite();
        this._mendedArt=new Sprite(this._art.Village_Mended);
        this._leafArt=new Sprite(this._art.Village_SpringLeaves);
        var warmth=new Bitmap(W,H);
        warmth.gradientFillRect(0,0,W,H,'rgba(255,219,157,.34)','rgba(255,230,190,.06)',true);
        this._morning=new Sprite(warmth);
        this._ambientCanvas=new Bitmap(W,H);
        this._ambient=new Sprite(this._ambientCanvas);
        this._land.addChild(this._background,this._mendedArt,this._leafArt,this._morning,this._ambient,this._feetLayer,this._actorLayer,this._pillar);

        this._seedBox = new Sprite(this._art.SeedMeasure);
        this._seedBox.anchor.set(0.5,1);
        this._land.addChildAt(this._seedBox,1);
        this._hero = this.actor(this._art.Xiaohe_Gait, true);
        this._lubo = this.actor(this._art.Lubo_Stand, false);
        this._farmer = this.actor(this._art.ToolFarmer, false);
        this._farmer.sprite.visible = false;
        this._farmer.shadow.visible = false;
        this._hud = new Bitmap(W,H);
        this.addChild(new Sprite(this._hud));
        this._fxCanvas = new Bitmap(W,H);
        this.addChild(new Sprite(this._fxCanvas));
        this._sealCanvas = new Bitmap(180,120);
        label(this._sealCanvas, '立春', 0, 0, 180, 100, {
            font: visual.font.display, size: 59, color: '#7b432e', align: 'center', outline: true
        });
        this._seal = new Sprite(this._sealCanvas);
        this._seal.anchor.set(0.5,0.5);
        this.addChild(this._seal);

        this._hasMoved = false;
        this._talked = false;
        this._fieldSeen = false;
        this._mended = false;
        this._hoverX = null;
        this._hoverY = null;
        this._onMouseMove = function(e) {
            if (!Graphics || !Graphics.pageToCanvasX) return;
            self._hoverX = Graphics.pageToCanvasX(e.pageX);
            self._hoverY = Graphics.pageToCanvasY(e.pageY);
        };
        document.addEventListener('mousemove', this._onMouseMove);
        this._later = false;
        this._thundered = false;
        this._awakeningBirded = false;
        this._seedThemed = false;
        this._seasonAudioDuck = false;
        this._seasonRestoreAt = null;
        this._lastSeasonAudioTick = -1000;
        this._seasonAt = null;
        this._seasonVideoActive = false;
        this._ended = false;
        this._endAt = 0;
        this._turnAt = null;
        this._turnTarget = null;
        this._lastAmbientAt = -1000;
        this._lastHudTickAt = -1000;
        this._dialog = null;
        this._target = null;
        this._route = [];
        this._entryTime = 0;
        this._clock = 0;
        this._walkSpeed = 0;
        this._birdQuietUntil = 0;
        this._lastStepAt = -1000;
        this._armed = false;
        this._guideText = null;
        this._guideAt = 0;
    };

    Scene_HeshengFirstWalk.prototype.actor = function(bitmap, walk) {
        var shadowImage = new Bitmap(64,26);
        var c = shadowImage._context;
        c.save();
        c.translate(32,13);
        c.scale(1,.32);
        var soft = c.createRadialGradient(0,0,3,0,0,31);
        soft.addColorStop(0,'rgba(49,31,20,.32)');
        soft.addColorStop(1,'rgba(49,31,20,0)');
        c.fillStyle = soft;
        c.fillRect(-32,-40,64,80);
        c.restore();
        shadowImage._setDirty();
        var shadow = new Sprite(shadowImage);
        shadow.anchor.set(.5,.5);
        this._feetLayer.addChild(shadow);
        var sprite = new Sprite(bitmap);
        sprite.anchor.set(.5,1);
        this._actorLayer.addChild(sprite);
        return { sprite: sprite, shadow: shadow, x: 0, y: 0, height: 0, facing: 1, frame: -1, walk: walk };
    };

    Scene_HeshengFirstWalk.prototype.start = function() {
        Scene_Base.prototype.start.call(this);
        var keepBgm = AudioManager.isCurrentBgm({ name: 'Hesheng_OrientalSpring' });
        AudioManager.playBgm({ name: 'Hesheng_OrientalSpring', volume: 24, pitch: 100, pan: 0 });
        if (!keepBgm) AudioManager.fadeInBgm(1);
        this._lastTime = performance.now();
        var entry=this._entry||{};
        var back=$gameTemp._heshengFirstReturn;
        $gameTemp._heshengFirstReturn=null;
        var saved=entry.resume&&$gameSystem._heshengSpringCheckpoint;
        this._replay=!!(entry.replay||(back&&back.replay));
        if(back || saved) {
            var point=back||saved;
            this._clock=2350;
            this._hasMoved=this._talked=this._fieldSeen=true;
            this._mended=!!point.repaired;
            this._later=!!saved;
            this._ended=!!saved;
            this._endingChoice=0;
            this.placeLocation('village',true);
            if(this.canWalk(point.x,point.y)) {this._hero.x=point.x;this._hero.y=point.y;}
            else {this._hero.x=748;this._hero.y=490;}
            this._hero.facing=point.facing<0?-1:1;
            this.positionActors(false);
            this.seasonLabel(this._later);
            this._seal.position.set(67,35);
            this._seal.scale.set(.43);
            if(back&&this._mended) this.beginDialogue(repairedTalk,'repaired');
            else if(back) { this._fieldSeen=false; }
            this.refreshHud();
            this.startFadeIn(20,false);
            return;
        }
        this.placeLocation('room',false);
        this.startFadeIn(32,false);
        AudioManager.playBgs({name:'Hesheng_RiverAmbience',volume:9,pitch:100,pan:0});
        AudioManager.fadeInBgs(.7);
    };

    Scene_HeshengFirstWalk.prototype.placeLocation = function(location, returning) {
        this._location = location;
        this._walkSpeed = 0;
        this._doorWarned = false;
        this._target = null;
        this._route = [];
        this._uiKey = '';
        var room = location === 'room';
        var art = room ? this._art.SeedHouse : this._art.EarlyVillage;
        var scale = W / art.width;
        this._background.bitmap = art;
        this._background.setFrame(0,0,art.width,art.height);
        this._background.scale.set(scale);
        this._mendedArt.visible = !room && this._mended;
        this._leafArt.visible=this._morning.visible=!room&&this._later;
        this._leafArt.opacity=this._later?255:0;
        this._morning.opacity=this._later?47:0;
        this._seedBox.visible = room;
        if (room) {
            this._seedBox.position.set(441, 332);
            this._seedBox.scale.set(58 / this._art.SeedMeasure.width);
        }
        this._pillar.visible = room;
        if (room) {
            var rightEdge = Math.round(914 / scale);
            this._pillar.bitmap = art;
            this._pillar.setFrame(rightEdge, 0, art.width - rightEdge, Math.round(474 / scale));
            this._pillar.x = rightEdge * scale;
            this._pillar.scale.set(scale);
        }
        this._hero.x = room ? (returning ? 753 : 552) : 165;
        this._hero.y = room ? (returning ? 470 : 515) : 458;
        this._hero.facing = room ? -1 : 1;
        this._lubo.x = room ? 377 : 811;
        this._lubo.y = room ? 463 : 476;
        this._lubo.facing = room ? 1 : -1;
        this._lubo.sprite.visible = !(room && returning && this._talked);
        this._lubo.shadow.visible = this._lubo.sprite.visible;
        this._farmer.sprite.visible = false;
        this._farmer.shadow.visible = false;
        this._ambient.visible = !room;
        if (this._ambientCanvas) this._ambientCanvas.clear();
        this.positionActors(false);
        this._guideText = null;
        this._guideAt = 0;
        if (room && !this._talked) {
            this._guideText = '走到陆伯身边与他谈话';
            this._guideAt = Math.max(this._clock, 2270);
        } else if (!room && !this._mended && !this._ended && !this._later) {
            this._guideText = '走到春田边，查看并修补田埂';
            this._guideAt = Math.max(this._clock, 2270);
        }
        this.refreshHud();
        if (!room) {
            AudioManager.playBgs({ name:'Hesheng_RiverAmbience', volume:24, pitch:100, pan:0 });
            this._birdQuietUntil = this._clock + 400;
        } else if (returning) {
            AudioManager.playBgs({ name:'Hesheng_RiverAmbience', volume:9, pitch:100, pan:0 });
        }
    };

    Scene_HeshengFirstWalk.prototype.positionActors = function(moving) {
        if (!moving) visual.gait(this._hero,0);
        this._hero.height = visual.characterHeight(this._location,this._hero.y);
        this._lubo.height = visual.characterHeight(this._location,this._lubo.y,1.19);
        var actors = [this._hero,this._lubo].sort(function(a,b) { return a.y-b.y; });
        for (var i=0; i<actors.length; i++) {
            visual.applyActorPose(actors[i]);
            this._actorLayer.setChildIndex(actors[i].sprite,i);
        }
    };

    Scene_HeshengFirstWalk.prototype.canWalk = function(x, y) {
        var room = this._location === 'room';
        if (!inPolygon(room ? roomFloor : villageLane, x, y)) return false;
        var crowd = [this._lubo];
        for (var i = 0; i < crowd.length; i++) {
            var actor = crowd[i];
            if (!actor.sprite.visible) continue;
            var dx = (x - actor.x) / 21, dy = (y - actor.y) / 14;
            if (dx*dx + dy*dy < 1) return false;
        }
        return true;
    };

    Scene_HeshengFirstWalk.prototype.clearLine = function(x, y, nx, ny) {
        var n = Math.max(1, Math.ceil(distance(x,y,nx,ny)/6));
        for (var i = 1; i <= n; i++) {
            if (!this.canWalk(x + (nx-x)*i/n, y + (ny-y)*i/n)) return false;
        }
        return true;
    };

    Scene_HeshengFirstWalk.prototype.walkTo = function(x, y, action) {
        var h = this._hero;
        if (!this.canWalk(x,y)) {
            this._target = null;
            this._route = [];
            return false;
        }
        if (this.clearLine(h.x,h.y,x,y)) {
            this._route = [{x:x,y:y,action:action}];
        } else {
            var turns = this._location === 'room' ? [[524,506],[645,487],[748,471]] :
                [[289,492],[490,502],[662,503],[813,518]];
            var best = null, bestCost = Infinity;
            for (var i = 0; i < turns.length; i++) {
                var p = turns[i];
                if (this.clearLine(h.x,h.y,p[0],p[1]) && this.clearLine(p[0],p[1],x,y)) {
                    var cost = distance(h.x,h.y,p[0],p[1]) + distance(p[0],p[1],x,y);
                    if (cost < bestCost) {
                        bestCost = cost;
                        best = p;
                    }
                }
            }
            if (!best) {
                this._target = null;
                this._route = [];
                return false;
            }
            this._route = [{x:best[0],y:best[1]},{x:x,y:y,action:action}];
        }
        this._target = this._route.shift();
        return true;
    };

    Scene_HeshengFirstWalk.prototype.hitActor = function(actor, x, y) {
        return actor.sprite.visible && Math.abs(x-actor.x) < Math.max(38, actor.sprite.width*.58) &&
            y >= actor.y-actor.height && y <= actor.y+17;
    };

    Scene_HeshengFirstWalk.prototype.nearLubo = function() {
        return this._lubo.sprite.visible && distance(this._hero.x,this._hero.y,this._lubo.x,this._lubo.y) <= 118;
    };

    Scene_HeshengFirstWalk.prototype.byRoomDoor = function() {
        return this._hero.x >= 661 && this._hero.x <= 892 && this._hero.y <= 434;
    };

    Scene_HeshengFirstWalk.prototype.byVillageDoor = function() {
        return this._hero.x >= 112 && this._hero.x <= 209 && this._hero.y <= 445;
    };

    Scene_HeshengFirstWalk.prototype.handleClick = function(x,y) {
        var room = this._location === 'room';
        if (room) {
            if (this.hitActor(this._lubo,x,y)) {
                if (this.nearLubo()) this.talkInRoom();
                else this.walkTo(429,476,'talk');
                return;
            }
            if (between(x,y,roomDoor)) {
                if (this._talked) this.walkTo(754,420,'outside');
                else this.beginDialogue([['陆伯', '莫急，先过来听我说两句。']], 'warn');
                return;
            }
        } else {
            if (between(x,y,villageDoor)) {
                this.walkTo(162,435,'inside');
                return;
            }
            if (this.hitActor(this._lubo,x,y) || between(x,y,springField)) {
                if(this._mended) this.beginDialogue([['陆伯', '田埂已经补好，水口也留着。']], 'info');
                else this.walkTo(738,484,'field');
                return;
            }
            if (between(x,y,willow)) {
                this.walkTo(324,463,'willow'); return;
            }
            if (between(x,y,water)) {
                this.walkTo(486,464,'water'); return;
            }
        }
        this.walkTo(x,y);
    };

    Scene_HeshengFirstWalk.prototype.talkInRoom = function() {
        if (this._talked) {
            this.beginDialogue([['陆伯', '我在门外等你。']], 'info');
            return;
        }
        this.beginDialogue(houseTalk,'room');
    };

    Scene_HeshengFirstWalk.prototype.arrive = function(action) {
        switch (action) {
        case 'talk': this.talkInRoom(); break;
        case 'outside': if (this._talked) this.changeLocation('village'); break;
        case 'inside': this.changeLocation('room'); break;
        case 'field': this.atSpringField(); break;
        case 'willow':
            playSe('Hesheng_SpringBird',20);
            this.beginDialogue([['小禾', '柳树也开始长新芽了。']], 'info');
            break;
        case 'water':
            this.beginDialogue([['小禾', '溪水从石桥底下流过去。']], 'info');
            break;
        }
    };

    Scene_HeshengFirstWalk.prototype.beginDialogue = function(lines, kind) {
        this._target = null;
        this._route = [];
        this._dialog = { lines:lines, index:0, kind:kind };
        this.faceDialogue();
        this.positionActors(false);
        this.refreshHud();
    };

    Scene_HeshengFirstWalk.prototype.faceDialogue = function() {
        var axis = this._lubo.x - this._hero.x;
        var line = this._dialog.lines[this._dialog.index];
        this._hero.facing = axis >= 0 ? 1 : -1;
        this._lubo.facing = -this._hero.facing;
        if (line[2] === 'door' && line[0] === '陆伯' && this._dialog.index === this._dialog.lines.length - 1) this._lubo.facing = 1;
        if (line[2] === 'field') {
            if (line[0] === '小禾') this._hero.facing = this._hero.x < 730 ? 1 : -1;
            else this._lubo.facing = this._lubo.x > 730 ? -1 : 1;
        }
    };

    Scene_HeshengFirstWalk.prototype.advanceDialogue = function() {
        var entry=this._dialog;
        entry.index++;
        if(entry.index<entry.lines.length){
            this.faceDialogue();
            this.positionActors(false);
        }else{
            this._dialog=null;
            if(entry.kind==='room'){
                this._talked=true;
                if(window.$gameSystem&&!$gameSystem._heshengHasJournal){
                    $gameSystem._heshengHasJournal=true;
                    this._toolPulseAt=this._clock;
                    this._guideText='已获赠《节气农时笺》——右上角可开启手札与设置';
                    this._guideAt=this._clock;
                    playSe('Hesheng_UiOpen',16);
                }else{
                    this._guideText=null;
                }
            }else if(entry.kind==='field'){
                this._fieldSeen=true;
                this.enterBund();
            }else if(entry.kind==='repaired') this.advanceSeason();
            else if(entry.kind==='nextFarm') this.settleChapter();
        }
        this._armed=false;
        this.refreshHud();
    };

    Scene_HeshengFirstWalk.prototype.atSpringField = function() {
        if(this._mended||this._dialog) return;
        this._fieldSeen=true;
        this.enterBund();
    };

    Scene_HeshengFirstWalk.prototype.enterBund = function() {
        if (this._leaving || this._mended) return;
        var h=this._hero;
        $gameTemp._heshengFirstReturn={x:h.x,y:h.y,facing:h.facing,replay:this._replay,repaired:false};
        this._leaving=true;
        this.positionActors(false);
        var self=this, go=function(){
            SceneManager.push(window.Scene_HeshengBund);
            SceneManager.prepareNextScene({story:true});
        };
        if(!this._replay&&!$gameSystem._heshengCamBund&&window.HeshengSpringCam&&HeshengSpringCam.bund(this,go)){
            $gameSystem._heshengCamBund=true;
            return;
        }
        this._bundGo=go;
        this.startFadeOut(18,false);
    };

    Scene_HeshengFirstWalk.prototype.updateAmbient = function() {
        if (this._location !== 'village' || !this._ambientCanvas) return;
        if (this._clock - this._lastAmbientAt < 55) return;
        this._lastAmbientAt = this._clock;
        var b = this._ambientCanvas;
        var c = b._context;
        var t = this._clock * 0.001;
        b.clear();
        c.save();
        var cloudX = ((t * 14) % 1260) - 180;
        var cloudGrad = c.createRadialGradient(cloudX, 130, 20, cloudX, 130, 190);
        cloudGrad.addColorStop(0, 'rgba(72, 82, 76, 0.055)');
        cloudGrad.addColorStop(1, 'rgba(72, 82, 76, 0)');
        c.fillStyle = cloudGrad;
        c.fillRect(Math.max(0, cloudX - 200), 0, 400, 280);

        for (var i = 0; i < 4; i++) {
            var rx = 402 + i * 28 + Math.sin(t * 0.9 + i * 1.6) * 2.5;
            var ry = 350 + (i % 3) * 18 + Math.cos(t * 0.7 + i) * 0.8;
            var alpha = 0.14 + 0.08 * Math.sin(t * 1.1 + i * 1.9);
            c.strokeStyle = 'rgba(244, 240, 224, ' + alpha.toFixed(2) + ')';
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(rx - 14, ry);
            c.quadraticCurveTo(rx, ry - 1.5, rx + 14, ry);
            c.stroke();
        }

        for (var j = 0; j < 5; j++) {
            var wx = 264 + (j % 3) * 34 + Math.sin(t * 0.85 + j * 1.3) * 1.8;
            var wy = 198 + j * 30;
            c.strokeStyle = this._later ? 'rgba(116, 152, 82, 0.20)' : 'rgba(128, 136, 98, 0.14)';
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(wx, wy);
            c.quadraticCurveTo(wx + Math.sin(t * 0.85 + j) * 2.2, wy + 13, wx + 1, wy + 24);
            c.stroke();
        }
        c.restore();
        b._setDirty();
    };

    Scene_HeshengFirstWalk.prototype.seasonLabel = function(later) {
        var b=this._sealCanvas;
        b.clear();
        label(b,later?'惊蛰前后':'立春',0,0,b.width,100,{
            font:visual.font.display,size:later?41:59,color:'#7b432e',align:'center',outline:true
        });
    };

    Scene_HeshengFirstWalk.prototype.advanceSeason = function() {
        this._seasonAt=this._clock;
        this._thundered=false;
        this._awakeningBirded=false;
        this._seedThemed=false;
        this._seasonRestoreAt=null;
        this._seasonAudioDuck=true;
        if (AudioManager.isCurrentBgm({ name: 'Hesheng_OrientalSpring' })) {
            AudioManager.updateBgmParameters({ name: 'Hesheng_OrientalSpring', volume: 2, pitch: 100, pan: 0 });
        }
        if (AudioManager.isCurrentBgs({ name: 'Hesheng_RiverAmbience' })) {
            AudioManager.updateBgsParameters({ name: 'Hesheng_RiverAmbience', volume: 5, pitch: 100, pan: 0 });
        }
        this._hasMoved=true;
        this._target=null;
        this._route=[];
        this._armed=false;
        this.refreshHud();
        if (this._replay || !window.HeshengVideo || videoSeen('springThunder')) return;
        this._seasonVideoActive = true;
        var self = this;
        var started = window.HeshengVideo.play('Hesheng_SpringThunder', {
            cues: [
                { at: 0.9, name: 'Hesheng_AwakeningThunder', volume: 22 },
                { at: 2.35, name: 'Hesheng_SeedThemeSpring', volume: 22 },
                { at: 3.3, name: 'Hesheng_AwakeningBird', volume: 18 }
            ]
        }, function() {
            self.finishSeasonVideo();
        });
        if (started) {
            markVideoSeen('springThunder');
            return;
        }
        this._seasonVideoActive = false;
    };

    Scene_HeshengFirstWalk.prototype.finishSeasonVideo = function() {
        this._seasonVideoActive = false;
        this._thundered = true;
        this._awakeningBirded = true;
        this._seedThemed = true;
        this._seasonAt = this._clock - 4000;
        this.paintSeason();
    };

    Scene_HeshengFirstWalk.prototype.updateSeasonAudio = function() {
        if (!this._seasonAudioDuck || this._seasonRestoreAt === null) return;
        if (this._clock < this._seasonRestoreAt) return;
        var p = Math.min(1, (this._clock - this._seasonRestoreAt) / 900);
        if (p < 1 && this._clock - this._lastSeasonAudioTick < 80) return;
        this._lastSeasonAudioTick = this._clock;
        var bgmVol = Math.round(2 + 22 * p);
        var bgsVol = Math.round(5 + 19 * p);
        if (AudioManager.isCurrentBgm({ name: 'Hesheng_OrientalSpring' })) {
            AudioManager.updateBgmParameters({ name: 'Hesheng_OrientalSpring', volume: bgmVol, pitch: 100, pan: 0 });
        }
        if (AudioManager.isCurrentBgs({ name: 'Hesheng_RiverAmbience' })) {
            AudioManager.updateBgsParameters({ name: 'Hesheng_RiverAmbience', volume: bgsVol, pitch: 100, pan: 0 });
        }
        if (p >= 1) {
            this._seasonAudioDuck = false;
            this._seasonRestoreAt = null;
        }
    };

    Scene_HeshengFirstWalk.prototype.paintSeason = function() {
        if (this._seasonVideoActive) return;
        var t=(this._clock-this._seasonAt)/4000;
        var blush=Math.min(1,Math.max(0,(t-.16)/.7));
        var cross=Math.min(1,Math.max(0,(t-.24)/.60));
        this._leafArt.visible=true;
        this._leafArt.opacity=Math.round(cross*255);
        this._morning.visible=true;
        this._morning.opacity=Math.round(blush*68);
        if (t >= 0.16 && !this._thundered) {
            this._thundered = true;
            playSe('Hesheng_AwakeningThunder', 22);
        }
        if (this._fxCanvas) {
            this._fxCanvas.clear();
            var fc = this._fxCanvas._context;
            // 1) 云层渐聚与退散 (0.04..0.56)
            var cloudAlpha = t < 0.04 ? 0 : (t < 0.56 ? Math.sin(Math.min(1, (t - 0.04) / 0.52) * Math.PI) : 0);
            if (cloudAlpha > 0.02) {
                fc.save();
                var skyGrad = fc.createLinearGradient(0, 0, 0, 260);
                skyGrad.addColorStop(0, 'rgba(64, 76, 94, ' + (0.36 * cloudAlpha).toFixed(3) + ')');
                skyGrad.addColorStop(0.6, 'rgba(84, 96, 112, ' + (0.18 * cloudAlpha).toFixed(3) + ')');
                skyGrad.addColorStop(1, 'rgba(84, 96, 112, 0)');
                fc.fillStyle = skyGrad;
                fc.fillRect(0, 0, W, 260);
                fc.fillStyle = 'rgba(72, 82, 98, ' + (0.24 * cloudAlpha).toFixed(3) + ')';
                for (var ci = 0; ci < 5; ci++) {
                    var cx = 90 + ci * 195 - t * 40 + (ci % 2) * 18, cy = 42 + (ci % 2) * 24;
                    fc.beginPath(); fc.ellipse(cx, cy, 130, 38, 0, 0, Math.PI * 2); fc.fill();
                }
                fc.restore();
            }
            // 2) 惊蛰电光微闪 (0.16..0.24)
            var flash = (t >= 0.16 && t <= 0.24) ? Math.max(0, Math.sin(((t - 0.16) / 0.08) * Math.PI * 2)) : 0;
            if (flash > 0.05) {
                fc.save();
                fc.fillStyle = 'rgba(255, 250, 232, ' + (0.38 * flash).toFixed(3) + ')';
                fc.fillRect(0, 0, W, H);
                fc.strokeStyle = 'rgba(255, 248, 214, ' + (0.85 * flash).toFixed(3) + ')';
                fc.lineWidth = 2.4; fc.lineCap = 'round';
                fc.beginPath(); fc.moveTo(640, 12); fc.lineTo(618, 62); fc.lineTo(638, 94); fc.lineTo(610, 152); fc.stroke();
                fc.restore();
            }
            // 3) 江南春雨细丝与水面涟漪 (0.17..0.60)
            if (t >= 0.17 && t <= 0.60) {
                var rainA = Math.sin(((t - 0.17) / 0.43) * Math.PI);
                fc.save();
                fc.strokeStyle = 'rgba(226, 236, 245, ' + (0.46 * rainA).toFixed(3) + ')';
                fc.lineWidth = 1.2;
                for (var ri = 0; ri < 44; ri++) {
                    var rx = ((ri * 97 + Math.floor(t * 2400) * 3) % (W + 80)) - 40;
                    var ry = ((ri * 137 + Math.floor(t * 4200)) % (H - 80));
                    fc.beginPath(); fc.moveTo(rx, ry); fc.lineTo(rx - 10, ry + 26); fc.stroke();
                }
                fc.strokeStyle = 'rgba(236, 244, 248, ' + (0.40 * rainA).toFixed(3) + ')';
                for (var wi = 0; wi < 6; wi++) {
                    var wp = ((t * 5 + wi * 0.17) % 1);
                    var wx = 340 + (wi % 3) * 115, wy = 358 + Math.floor(wi / 3) * 44;
                    fc.globalAlpha = (1 - wp) * 0.55 * rainA;
                    fc.beginPath(); fc.ellipse(wx, wy, 6 + wp * 22, 2 + wp * 8, 0, 0, Math.PI * 2); fc.stroke();
                }
                fc.restore();
            }
            // 4) 雨歇云开：暖阳斜照、飞燕掠过与柳叶飘飞 (0.43..0.98)
            if (t >= 0.43) {
                var sunA = Math.sin(Math.min(1, (t - 0.43) / 0.55) * Math.PI);
                fc.save();
                var beam = fc.createLinearGradient(120, 0, 560, 480);
                beam.addColorStop(0, 'rgba(255, 232, 168, ' + (0.30 * sunA).toFixed(3) + ')');
                beam.addColorStop(1, 'rgba(255, 232, 168, 0)');
                fc.fillStyle = beam;
                fc.beginPath();
                fc.moveTo(0, 0); fc.lineTo(380, 0); fc.lineTo(780, H); fc.lineTo(180, H); fc.closePath();
                fc.fill();
                // 飞燕剪影
                fc.strokeStyle = 'rgba(72, 54, 40, ' + (0.68 * sunA).toFixed(3) + ')';
                fc.lineWidth = 2;
                for (var bi = 0; bi < 3; bi++) {
                    var bt = Math.max(0, t - 0.45 - bi * 0.04);
                    if (bt > 0) {
                        var bx = 180 + bt * 1350 - bi * 36, by = 185 - bt * 190 + bi * 22;
                        var flap = Math.sin(t * 42 + bi * 2) * 5;
                        fc.beginPath();
                        fc.moveTo(bx - 11, by + flap); fc.quadraticCurveTo(bx - 4, by - 4, bx, by);
                        fc.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
                        fc.stroke();
                    }
                }
                // 飘飞嫩柳叶与春尘
                for (var li = 0; li < 12; li++) {
                    var lx = (120 + li * 76 + t * 240 + Math.sin(t * 14 + li) * 28) % W;
                    var ly = (110 + li * 42 + t * 180 + Math.cos(t * 11 + li) * 16) % (H - 120);
                    fc.save();
                    fc.translate(lx, ly); fc.rotate(t * 6 + li);
                    fc.fillStyle = li % 3 === 0 ? 'rgba(255, 232, 152, ' + (0.55 * sunA).toFixed(3) + ')' : 'rgba(138, 178, 96, ' + (0.65 * sunA).toFixed(3) + ')';
                    fc.beginPath(); fc.ellipse(0, 0, 6, 2.2, 0, 0, Math.PI * 2); fc.fill();
                    fc.restore();
                }
                fc.restore();
            }
            this._fxCanvas._setDirty();
        }
        if(t>.42&&!this._later){
            this._later=true;
            this.seasonLabel(true);
            this._uiKey='';
            this.refreshHud();
        }
        if (t >= 0.47 && !this._awakeningBirded) {
            this._awakeningBirded = true;
            playSe('Hesheng_AwakeningBird', 18);
        }
        if (t >= 0.6 && !this._seedThemed) {
            this._seedThemed = true;
            playSe('Hesheng_SeedThemeSpring', 22);
        }
        var rise=t<.52?Math.max(0,Math.min(1,(t-.23)/.22)):Math.max(0,(1-t)/.48);
        this._seal.position.set(67+360*rise,35+226*rise);
        this._seal.scale.set(.43+.61*rise);
        this._seal.opacity=t<.33?Math.round(Math.max(.35,1-t*1.8)*255):255;
        if(t>=1){
            this._seasonAt=null;
            this._seasonRestoreAt=this._clock+1100;
            if (this._fxCanvas) this._fxCanvas.clear();
            this._seal.position.set(67,35);
            this._seal.scale.set(.43);
            this._armed=false;
            this.beginDialogue(nextFarmTalk,'nextFarm');
        }
    };

    Scene_HeshengFirstWalk.prototype.settleChapter = function() {
        this._ended=true;
        this._endAt=this._clock;
        playSe('Hesheng_SealStamp', 24);
        this._turnAt=null;
        this._endingChoice=0;
        var completed=$gameSystem._heshengCompleted||[];
        var wasDone=!!completed[1];
        this._newSeal=!wasDone;
        if(!wasDone) {
            completed[1]=true;
            $gameSystem._heshengCompleted=completed;
        }
        if(!wasDone||!$gameSystem._heshengSpringCheckpoint) {
            var h=this._hero;
            $gameSystem._heshengLastChapter=1;
            $gameSystem._heshengSelectedChapter=1;
            $gameSystem._heshengSpringCheckpoint={version:1,x:Math.round(h.x),y:Math.round(h.y),facing:h.facing,repaired:true};
            this._saveFailed=!this.saveCheckpoint();
        }
        this._uiKey='';
        this._lastHudTickAt=-1000;
        this.refreshHud();
    };

    Scene_HeshengFirstWalk.prototype.saveCheckpoint = function() {
        // Keep existing checkpoints and manual saves. A new story uses an empty MV slot.
        var slot=Number($gameSystem._heshengSpringSlot||0);
        if(!(slot>=1&&slot<=DataManager.maxSavefiles())) {
            for(var i=1;i<=DataManager.maxSavefiles();i++){
                if(!StorageManager.exists(i)) {slot=i;break;}
            }
            if(!slot) slot=1;
        }
        if(!slot) return false;
        $gameSystem._heshengSpringSlot=slot;
        $gameSystem.onBeforeSave();
        var saved=DataManager.saveGame(slot);
        if(saved) StorageManager.cleanBackup(slot);
        return !!saved;
    };

    Scene_HeshengFirstWalk.prototype.beginTurn = function(chapter, note) {
        if (this._turnAt !== null || this._leaving) return;
        this._turnAt = this._clock;
        this._turnTarget = { chapter: chapter, note: !!note };
        playSe('Hesheng_WoodMallet', 9, 126);
    };

    Scene_HeshengFirstWalk.prototype.openPanorama = function(chapter,note) {
        if(this._leaving) return;
        this._leaving=true;
        this.startFadeOut(17,false);
        SceneManager.clearStack();
        SceneManager.goto(window.Scene_HeshengPanorama);
        SceneManager.prepareNextScene({chapter:chapter,note:!!note});
    };

    Scene_HeshengFirstWalk.prototype.endingInput = function() {
        if (this._turnAt !== null) return true;
        if(Input.isTriggered('pageup')){this.openPanorama(1,true);return true;}
        if(Input.isTriggered('pagedown')){this.openPanorama(1,false);return true;}
        if(Input.isTriggered('ok')){
            this.beginTurn(2,false);
            return true;
        }
        if(!TouchInput.isTriggered()) return false;
        var x=TouchInput.x,y=TouchInput.y;
        if(distance(x,y,910,42)<=24){if(window.HeshengJournal)window.HeshengJournal.open(0,this);else this.openPanorama(1,true);}
        else if(distance(x,y,858,42)<=24) this.openPanorama(1,false);
        else this.beginTurn(2,false);
        return true;
    };

    Scene_HeshengFirstWalk.prototype.changeLocation = function(next) {
        if (this._nextLocation) return;
        this._nextLocation = next;
        this.startFadeOut(19,false);
    };

    Scene_HeshengFirstWalk.prototype.updateMovement = function(dt) {
        var hero = this._hero;
        var dx = (Input.isPressed('right')?1:0) - (Input.isPressed('left')?1:0);
        var dy = (Input.isPressed('down')?1:0) - (Input.isPressed('up')?1:0);
        var desired = this._target;
        if (dx || dy) {
            this._target = null;
            this._route = [];
            desired = null;
        } else if (desired) {
            dx = desired.x - hero.x;
            dy = desired.y - hero.y;
        }
        var length = Math.sqrt(dx*dx+dy*dy);
        var moved = 0, blocked = false;
        if (length > .001 && dt > 0) {
            var goal = visual.walkSpeed(this._location,hero.height);
            if (desired && !this._route.length) goal *= Math.min(1,.30+length/72);
            this._walkSpeed += (goal-this._walkSpeed)*(1-Math.exp(-dt*13));
            var speed = this._walkSpeed * dt;
            if (desired) speed = Math.min(length,speed);
            var ux = dx / length, uy = dy / length;
            var oldX = hero.x, oldY = hero.y;
            var samples = Math.max(1, Math.ceil(speed / 6)), sub = speed / samples;
            for (var i = 0; i < samples; i++) {
                var sx = hero.x + ux * sub, sy = hero.y + uy * sub;
                if (this.canWalk(sx,sy)) {
                    hero.x = sx; hero.y = sy;
                } else {
                    var slid = false;
                    if (Math.abs(ux) > 1e-6 && this.canWalk(sx,hero.y)) { hero.x = sx; slid = true; }
                    if (Math.abs(uy) > 1e-6 && this.canWalk(hero.x,sy)) { hero.y = sy; slid = true; }
                    if (!slid) { blocked = true; break; }
                }
            }
            moved = distance(oldX,oldY,hero.x,hero.y);
            if (moved > .015) {
                if (Math.abs(dx) > Math.max(.25,Math.abs(dy)*.34)) hero.facing = dx < 0 ? -1 : 1;
                this._hasMoved = true;
                var self = this;
                var room = this._location === "room";
                var wet = !room && !this._mended && distance(hero.x,hero.y,751,480) < 130;
                var surface = room ? "Hesheng_Footfall" : (wet ? "Hesheng_BundMud" : "Hesheng_MudStep");
                var volume = room ? 24 : (wet ? 22 : 20);
                // 步频由 gait 自己带着走（它按位移推进，跑快时落脚点自然变密），
                // 这里只留 130ms 下限，防止同一帧/相邻帧重复触发。
                visual.gait(hero,moved,function() {
                    if (self._clock - self._lastStepAt >= 130) {
                        self._lastStepAt = self._clock;
                        playSe(surface,volume,94+Math.floor(Math.random()*11));
                    }
                });
            } else if (desired && blocked) {
                this._target = null;
                this._route = [];
            }
        }
        if (length <= .001 || (blocked && moved <= .015) || (!desired && moved <= .015)) this._walkSpeed = 0;
        this.positionActors(moved > .015);
        if (desired && this._target && distance(hero.x,hero.y,desired.x,desired.y) < 2) {
            this._target = this._route.shift() || null;
            this.arrive(desired.action);
        }
    };

    Scene_HeshengFirstWalk.prototype.update = function() {
        Scene_Base.prototype.update.call(this);
        if (this._leaving) {
            if (this._bundGo && !this.isFading()) {
                var fire = this._bundGo;
                this._bundGo = null;
                fire();
            }
            return;
        }
        var now = performance.now();
        var dt = Math.min(Math.max(now-this._lastTime,0),50);
        this._lastTime = now;
        this._clock += dt;
        if (this._nextLocation && !this.isBusy()) {
            var next = this._nextLocation;
            this._nextLocation = null;
            this.placeLocation(next,true);
            this._armed = false;
            this.startFadeIn(19,false);
            return;
        }
        if (!this._target && !this._nextLocation && !Input.dir8) this.positionActors(false);
        if (this.isBusy()) return;
        if (this._location === 'village' && !this._dialog && this._clock >= this._birdQuietUntil) {
            playSe('Hesheng_SpringBird',16, 96 + Math.floor(Math.random()*9));
            this._birdQuietUntil = this._clock + 9000 + Math.random()*5000;
        }
        this.updateAmbient();

        if (this._turnAt !== null) {
            var turnP = Math.min(1, (this._clock - this._turnAt) / 420);
            if (this._fxCanvas) {
                this._fxCanvas.clear();
                visual.drawCloudWipe(this._fxCanvas, turnP);
            }
            if (turnP >= 1) {
                var target = this._turnTarget || { chapter: 2, note: false };
                this._turnAt = null;
                this.openPanorama(target.chapter, target.note);
            }
            return;
        }
        if(this._seasonAt!==null) {this.paintSeason();return;}
        this.updateSeasonAudio();
        var intro=!this._later&&this._clock<2270;
        var t = Math.max(0,Math.min(1,(this._clock-1210)/940));
        this._seal.position.set(480 - 413*t,302 - 267*t);
        this._seal.scale.set(this._later?.43:1-.60*t);
        this._seal.opacity = Math.min(255,Math.round((this._clock-300)*.75));
        if (intro) return;
        if (!this._armed) {
            this._armed = !TouchInput.isPressed() && !Input.isPressed('ok');
            this.refreshHud();
            return;
        }
        this.updateFieldOverlays();
        if (this._dialog) {
            if (Input.isTriggered('ok') || TouchInput.isTriggered()) this.advanceDialogue();
            return;
        }
        if (this._ended && this.endingInput()) return;
        if (Input.isTriggered('cancel') || TouchInput.isCancelled()) {
            if(this._replay||this._ended){this.openPanorama(1,false);return;}
            this._leaving=true;
            SceneManager.goto(window.Scene_HeshengTitle);
            return;
        }
        if (TouchInput.isTriggered()) {
            var tx = TouchInput.x, ty = TouchInput.y;
            if (this._clock >= 2270 && (this._talked || (window.$gameSystem && $gameSystem._heshengHasJournal))) {
                if (distance(tx, ty, 910, 42) <= 24) {
                    if (window.HeshengJournal) window.HeshengJournal.open(0, this);
                    else this.openPanorama(1, true);
                    return;
                }
            }
            this.handleClick(tx, ty);
        }
        if (!this._dialog && Input.isTriggered('ok')) {
            if (this._location === 'room' && this.nearLubo()) this.talkInRoom();
            else if (this._location === 'room' && this.byRoomDoor()) {
                if (this._talked) this.changeLocation('village');
                else this.beginDialogue([['陆伯', '莫急，先过来听我说两句。']], 'warn');
            } else if (this._location === 'village' && this.byVillageDoor()) this.changeLocation('room');
            else if(this._location==='village'&&!this._mended&&distance(this._hero.x,this._hero.y,751,480)<111) this.atSpringField();
        }
        if (this._dialog || this._nextLocation) return;
        this.updateMovement(dt/1000);
        if (this._location === 'room' && this.byRoomDoor()) {
            if (this._talked) this.changeLocation('village');
            else if (!this._doorWarned) {
                this._doorWarned = true;
                this._target = null;
                this._route = [];
                this.beginDialogue([['陆伯', '莫急，先过来听我说两句。']], 'warn');
            }
        } else if (this._location === 'village' && !this._fieldSeen && this._hero.x >= 690 &&
            distance(this._hero.x,this._hero.y,751,480) < 103) {
            this.atSpringField();
        } else {
            this._doorWarned = false;
        }
        this.refreshHud();
    };

    Scene_HeshengFirstWalk.prototype.updateFieldOverlays = function() {
        if (!this._fxCanvas || this._seasonAt !== null || this._turnAt !== null) return;
        if (this._clock - this._lastHudTickAt < 50) return;
        this._lastHudTickAt = this._clock;
        var b = this._fxCanvas;
        b.clear();
        if (this._location === 'village' && !this._dialog && !this._ended && !this._mended && this._clock >= 2270) {
            var mx = this._hoverX != null ? this._hoverX : TouchInput.x;
            var my = this._hoverY != null ? this._hoverY : TouchInput.y;
            var hover = null;
            for (var si = 0; si < fieldSpots.length; si++) {
                var sp = fieldSpots[si];
                if (distance(mx, my, sp.x, sp.y) <= 34) { hover = sp; break; }
            }
            if (hover) {
                var tagW = 360, tagH = 42;
                var tagX = Math.max(24, Math.min(W - tagW - 24, Math.round(hover.x - tagW / 2)));
                var tagY = Math.max(88, Math.min(H - tagH - 24, Math.round(hover.y - 78)));
                visual.drawTag(b, this._dialogueArt, hover.cue, tagX, tagY, tagW, tagH, 18);
            }
        } else if (this._ended) {
            var sealAge = Math.min(1, (this._clock - this._endAt) / 420);
            var eased = 1 - Math.pow(1 - sealAge, 3);
            var fc = b._context;
            fc.save();
            fc.fillStyle = 'rgba(246, 236, 214, ' + (0.28 * eased).toFixed(3) + ')';
            fc.fillRect(0, 0, W, H);
            fc.restore();
            b._setDirty();
            visual.drawAchievementBanner(b, 1, '备耕', eased, this._dialogueArt.next);
            visual.drawCircleIcon(b, 910, 42, 20, 'journal');
        }
    };

    Scene_HeshengFirstWalk.prototype.refreshHud = function() {
        var stamp = this._clock >= 2270;
        var hasTools = stamp && (this._talked || (window.$gameSystem && $gameSystem._heshengHasJournal));
        var pulseOn = hasTools && this._toolPulseAt && (this._clock - this._toolPulseAt < 2400);
        var pulseStep = pulseOn ? Math.floor((this._clock - this._toolPulseAt) / 50) : '';
        var guideAge = this._guideText ? (this._clock - this._guideAt) : -1;
        if (this._guideText && guideAge >= 3600) {
            this._guideText = null;
        }
        var guideActive = !!(this._guideText && !this._dialog && !this._ended && this._seasonAt === null && guideAge >= 0 && guideAge < 3600);
        var guideStep = guideActive ? Math.floor(guideAge / 33) : '';
        var key = [this._location,hasTools,pulseStep,this._ended,this._later,this._seasonAt!==null,
            this._dialog ? this._dialog.kind + this._dialog.index : '', guideStep].join('|');
        if (key === this._uiKey) return;
        this._uiKey = key;

        var b = this._hud;
        b.clear();
        if (this._dialog) {
            var line = this._dialog.lines[this._dialog.index];
            visual.drawSpeech(b,this._dialogueArt,line[0],line[1]);
            return;
        }
        if (this._seasonAt !== null || this._ended) return;
        if (hasTools) {
            var pOpt = pulseOn ? { pulse: 0.5 + 0.5 * Math.sin((this._clock - this._toolPulseAt) / 140) } : {};
            visual.drawCircleIcon(b, 910, 42, 20, 'journal', pOpt);
        }
        if (guideActive) {
            visual.drawCloudGuide(b, this._guideText, guideAge, 3600);
        }
    };

    Scene_HeshengFirstWalk.prototype.terminate = function() {
        if(window.HeshengSpringCam)HeshengSpringCam.abort(this);
        if (this._onMouseMove) {
            document.removeEventListener('mousemove', this._onMouseMove);
            this._onMouseMove = null;
        }
        if (this._seasonAudioDuck && AudioManager.isCurrentBgm({ name: 'Hesheng_OrientalSpring' })) {
            AudioManager.updateBgmParameters({ name: 'Hesheng_OrientalSpring', volume: 24, pitch: 100, pan: 0 });
        }
        this._seasonAudioDuck = false;
        this._seasonRestoreAt = null;
        AudioManager.stopBgs();
        Scene_Base.prototype.terminate.call(this);
    };

    window.Scene_HeshengFirstWalk = Scene_HeshengFirstWalk;
}());
