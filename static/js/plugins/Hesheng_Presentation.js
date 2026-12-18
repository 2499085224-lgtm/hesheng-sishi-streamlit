/*:
 * @requiredAssets img/pictures/Hesheng_UI_Journal
 * @requiredAssets img/pictures/Hesheng_UI_TitleBtn
 * @plugindesc 禾生四时：自绘标题、农事长卷与手札入口。
 * @author 禾生四时
 * @requiredAssets img/pictures/Hesheng_Title_Seed
 * @requiredAssets img/pictures/Hesheng_Seasons_Panorama
 * @requiredAssets img/pictures/Hesheng_Seasons_FoldScreen
 * @requiredAssets img/pictures/Hesheng_Prologue_Atlas1
 * @requiredAssets img/pictures/Hesheng_Prologue_Atlas2
 * @requiredAssets img/pictures/Hesheng_Prologue_Atlas3
 */
(function() {
    'use strict';

    var W = 960;
    var H = 720;
    var ink = '#354534';
    var seal = '#943f2f';
    var moves = [
        { id: 1, area: [43, 184, 121, 430], label: [49, 200, 109, 65], term: '立春', sub: '观候寻春', seal: [144, 588] },
        { id: 2, area: [193, 184, 122, 430], label: [199, 200, 110, 65], term: '谷雨', sub: '耕育播春', seal: [295, 588] },
        { id: 3, area: [343, 184, 122, 430], label: [349, 200, 110, 65], term: '芒种', sub: '栽秧入夏', seal: [445, 588] },
        { id: 4, area: [494, 184, 121, 430], label: [500, 200, 109, 65], term: '大暑', sub: '引水护禾', seal: [595, 588] },
        { id: 5, area: [644, 184, 122, 430], label: [650, 200, 110, 65], term: '秋分', sub: '候熟收秋', seal: [746, 588] },
        { id: 6, area: [795, 184, 122, 430], label: [801, 200, 110, 65], term: '立冬', sub: '藏谷留春', seal: [897, 588] }
    ];
    var titleStart = [112, 330, 280, 62];
    var titleContinue = [112, 408, 280, 62];
    var titleSettings = [112, 486, 280, 62];
    var journal = [858, 42, 20];
    var toTitle = [910, 42, 20];
    var endSpot = [480, 666, 30], reviewSpot = [542, 666, 20];
    var seals=['备耕','耕育','栽秧','护禾','收秋','留春'];
    var notes=[
        ['看地、看天，再安排春耕。','修好田埂，为往后用水做准备。'],
        ['育秧先择地整地。','饱满的种谷浸润、催芽，再看天气撒种。'],
        ['水层适宜再栽插。','秧苗成行，往后好走行间、好耘草。'],
        ['翻车靠人力转轴、带动叶板提水。','旱时引水，雨水多时及时排水。'],
        ['看稻穗与谷粒的成熟程度，分批收割。','优良饱满的好穗留种，并分开脱粒。'],
        ['看晴雨摊晒或收谷，食谷种谷分储。','冬天留好一斗种，明年借给缺种的人。']
    ];
    var noteRefs=[
        ['明·《便民图纂》卷二：春耕察地况。','元·王祯《农书》卷十一：围田与水利。'],
        ['明·《便民图纂》卷二，耕获类。','不同稻种、地势和天气，育秧时序有别。'],
        ['明·《便民图纂》卷二，耕获类。','现代参照：广州农业农村局水稻栽培指引。'],
        ['元·王祯《农书》卷十八，灌溉门·翻车。','槽、轴、循环叶板是本幕表现的主要部件。'],
        ['明·《便民图纂》卷二：择优留种。','清·《御制耕织图》仅供收割、脱粒图像参考。'],
        ['明·《便民图纂》卷二：干燥、留种。','木斗计容量；传种和勺数是游戏设定。']
    ];
    var chapters = window.Scene_HeshengScroll.chapters;

    var prologueCues = {
        0: ['Hesheng_PrologueRainFlood', 22],
        35: ['Hesheng_PrologueWindRoom', 20],
        85: ['Hesheng_ProloguePourDou', 24],
        122: ['Hesheng_ProloguePromise', 24]
    };

    function playSe(name, volume) {
        AudioManager.playSe({ name: name, volume: volume, pitch: 100, pan: 0 });
    }

    function hitCircle(circle, x, y) {
        var dx = x - circle[0], dy = y - circle[1];
        return dx * dx + dy * dy <= circle[2] * circle[2];
    }

    function art(scene, name) {
        scene._plate = new Sprite(ImageManager.loadPicture(name));
        scene._plate.anchor.set(0.5, 0.5);
        scene._plate.x = W / 2;
        scene._plate.y = H / 2;
        scene.addChild(scene._plate);
        scene._page = new Bitmap(W, H);
        scene.addChild(new Sprite(scene._page));
    }

    function openArt(scene) {
        var bitmap = scene._plate.bitmap;
        var scale = Math.max(W / bitmap.width, H / bitmap.height);
        scene._plate.scale.set(scale, scale);
        scene._armed = false;
        scene._leaving = false;
        scene.startFadeIn(12, false);
    }

    function acceptsInput(scene) {
        if (scene._leaving || scene.isBusy()) return false;
        if (!scene._armed) {
            scene._armed = !TouchInput.isPressed() && !Input.isPressed('ok');
            return false;
        }
        return true;
    }

    function letter(bitmap, value, area, size, options) {
        options = options || {};
        bitmap.fontFace = options.display ? HeshengVisual.font.display : HeshengVisual.font.text;
        bitmap.fontSize = size;
        bitmap.textColor = options.color || ink;
        bitmap.outlineWidth = options.paper ? 5 : 0;
        bitmap.outlineColor = 'rgba(250,234,199,.91)';
        bitmap.drawText(value, area[0], area[1], area[2], area[3], options.align || 'left');
    }

    function underline(bitmap, x, y, length) {
        bitmap.gradientFillRect(x, y, length, 2, '#9b5d42', 'rgba(155,93,66,0)');
    }

    function drawFocusFrame(bitmap, panel) {
        var c = bitmap._context;
        var rx = panel[0] - 4, ry = panel[1] - 4, rw = panel[2] + 8, rh = panel[3] + 8;
        c.save();
        c.strokeStyle = 'rgba(196, 128, 52, 0.92)';
        c.lineWidth = 3;
        c.beginPath();
        if (c.roundRect) c.roundRect(rx, ry, rw, rh, 8);
        else c.rect(rx, ry, rw, rh);
        c.stroke();
        c.restore();
        bitmap._setDirty();
    }

    function completed(id) {
        return !!(($gameSystem._heshengCompleted || [])[id]);
    }
    function unlocked(id) {
        return id === 1 || completed(id) || completed(id - 1);
    }

    function Scene_HeshengTitle() { this.initialize.apply(this, arguments); }
    Scene_HeshengTitle.prototype = Object.create(Scene_Base.prototype);
    Scene_HeshengTitle.prototype.constructor = Scene_HeshengTitle;

    Scene_HeshengTitle.prototype.create = function() {
        Scene_Base.prototype.create.call(this);
        art(this, 'Hesheng_Title_Seed');
        this._titleButtonArt=ImageManager.loadPicture('Hesheng_UI_TitleBtn');
        var titleScene=this;this._titleButtonArt.addLoadListener(function(){if(titleScene._page)titleScene.drawPage();});
        this._hasSave = DataManager.isAnySavefileExists();
        this._titleIndex = 0;
        this._message = '';
    };

    Scene_HeshengTitle.prototype.start = function() {
        Scene_Base.prototype.start.call(this);
        SceneManager.clearStack();
        var keepBgm = AudioManager.isCurrentBgm({ name: 'Hesheng_TitleTheme' });
        AudioManager.playBgm({ name: 'Hesheng_TitleTheme', volume: 24, pitch: 100, pan: 0 });
        if (!keepBgm) AudioManager.fadeInBgm(1);
        openArt(this);
        this.drawPage();
    };

    Scene_HeshengTitle.prototype.drawPage = function() {
        var b = this._page;
        b.clear();
        letter(b, '禾生四时', [101, 148, 455, 116], 90, { display: true, color: '#354431' });
        var button = this._titleButtonArt;
        var items = [
            { label: '开始游戏', rect: titleStart, enabled: true },
            { label: '继续游戏', rect: titleContinue, enabled: this._hasSave },
            { label: '游戏设置', rect: titleSettings, enabled: true }
        ];
        items.forEach(function(it, idx) {
            var r = it.rect;
            if (button && button.isReady()) {
                var c = b._context;
                c.save();
                c.globalAlpha = it.enabled ? (this._titleIndex === idx ? 1 : 0.88) : 0.48;
                c.drawImage(button._canvas || button._image, r[0], r[1], r[2], r[3]);
                c.restore();
                b._setDirty();
            }
            var col = !it.enabled ? 'rgba(98,82,66,0.48)' : (this._titleIndex === idx ? '#2f3e2b' : '#5e4a38');
            letter(b, it.label, r, 29, { display: true, align: 'center', color: col });
        }, this);
        if (this._message) letter(b, this._message, [112, 562, 345, 40], 22, { color: seal });
    };

    Scene_HeshengTitle.prototype.update = function() {
        Scene_Base.prototype.update.call(this);
        if (!acceptsInput(this)) return;
        var step = Input.isTriggered('up') ? -1 : (Input.isTriggered('down') ? 1 : 0);
        if (step) {
            do {
                this._titleIndex = (this._titleIndex + step + 3) % 3;
            } while (this._titleIndex === 1 && !this._hasSave);
            playSe('Hesheng_UiClick', 18);
            this.drawPage();
        }
        if (TouchInput.isTriggered()) {
            var x = TouchInput.x;
            var y = TouchInput.y;
            if (x >= titleStart[0] && x <= titleStart[0] + titleStart[2] &&
                y >= titleStart[1] && y <= titleStart[1] + titleStart[3]) { this._titleIndex = 0; this.openScroll(false); }
            else if (this._hasSave && x >= titleContinue[0] && x <= titleContinue[0] + titleContinue[2] &&
                y >= titleContinue[1] && y <= titleContinue[1] + titleContinue[3]) { this._titleIndex = 1; this.openScroll(true); }
            else if (x >= titleSettings[0] && x <= titleSettings[0] + titleSettings[2] &&
                y >= titleSettings[1] && y <= titleSettings[1] + titleSettings[3]) {
                this._titleIndex = 2;
                this.drawPage();
                if (window.HeshengExtras && window.HeshengExtras.openSettings) window.HeshengExtras.openSettings(this);
            }
            return;
        }
        if (Input.isTriggered('ok')) {
            if (this._titleIndex === 0) this.openScroll(false);
            else if (this._titleIndex === 1 && this._hasSave) this.openScroll(true);
            else if (this._titleIndex === 2 && window.HeshengExtras && window.HeshengExtras.openSettings) window.HeshengExtras.openSettings(this);
        }
    };

    Scene_HeshengTitle.prototype.openScroll = function(resume) {
        playSe('Hesheng_UiClick', 18);
        if (resume) {
            if (!DataManager.loadGame(DataManager.latestSavefileId())) {
                this._message = '这份存档没能读出。';
                this.drawPage();
                return;
            }
            $gameSystem.onAfterLoad();
        } else {
            DataManager.setupNewGame();
            $gameSystem._heshengCompleted = [];
            $gameSystem._heshengHasJournal = false;
            $gameSystem._heshengLastChapter = 0;
            $gameSystem._heshengSelectedChapter = 1;
            $gameSystem._heshengEndingSeen = false;
            $gameSystem._heshengSeedReserved = false;
            $gameSystem._heshengSpringSlot = 0;
            $gameSystem._heshengSpringCheckpoint = null;
            if (window.$gameTemp) {
                $gameTemp._heshengFirstReturn = null;
                $gameTemp._heshengEndingGuide = false;
                $gameTemp._heshengVideoSeen = null;
            }
        }
        this._leaving = true;
        if (!resume && window.HeshengVideo) {
            // 新档开场：洪灾过场播完（或跳过后）才进入序章。
            var started = window.HeshengVideo.play('Hesheng_OpeningFlood', {
                cues: [
                    { at: 0, name: 'Hesheng_PrologueRainFlood', volume: 22 },
                    { at: 2.55, name: 'Hesheng_PrologueRainFlood', volume: 16 }
                ]
            }, function() {
                SceneManager.goto(Scene_HeshengPrologue);
            });
            if (started) {
                AudioManager.fadeOutBgm(1);
                return;
            }
        }
        SceneManager.goto(resume ? Scene_HeshengPanorama : Scene_HeshengPrologue);
    };


    var prologueArt = ["Hesheng_Prologue_Atlas1","Hesheng_Prologue_Atlas2","Hesheng_Prologue_Atlas3"];
    // [帧号, 图集页, 源左, 源上, 宽, 高, 画面左, 画面上]
    var prologuePatches = [
        [0,0,0,0,960,720,0,0],
        [3,0,961,0,409,211,40,50],
        [4,0,1371,0,409,211,40,50],
        [5,0,0,721,409,211,40,50],
        [6,0,410,721,409,211,40,50],
        [7,0,820,721,409,211,40,50],
        [11,0,1230,721,167,114,228,104],
        [12,0,1398,721,168,114,227,104],
        [13,0,1567,721,225,157,223,104],
        [14,0,1793,721,224,157,224,104],
        [15,0,0,933,78,78,369,183],
        [16,0,79,933,126,79,321,182],
        [18,0,206,933,7,7,213,55],
        [26,0,214,933,241,317,38,313],
        [27,0,456,933,241,317,38,313],
        [28,0,698,933,241,317,38,313],
        [29,0,940,933,241,317,38,313],
        [30,0,1182,933,241,317,38,313],
        [31,0,1424,933,221,110,39,520],
        [32,0,1646,933,221,110,39,520],
        [33,0,1868,933,106,81,150,525],
        [34,0,0,1251,116,87,144,520],
        [35,0,117,1251,117,180,63,420],
        [36,0,235,1251,107,178,65,422],
        [37,0,343,1251,122,182,60,418],
        [38,0,466,1251,119,181,62,419],
        [39,0,586,1251,104,178,63,421],
        [40,0,691,1251,110,172,71,428],
        [47,0,802,1251,132,79,132,356],
        [48,0,935,1251,130,78,133,356],
        [49,0,1066,1251,132,80,132,355],
        [55,0,1199,1251,128,77,135,356],
        [56,0,1328,1251,128,77,135,356],
        [58,0,1457,1251,103,37,150,378],
        [59,0,1561,1251,103,37,150,378],
        [60,0,1665,1251,103,37,150,378],
        [61,0,1769,1251,103,37,150,378],
        [62,0,1873,1251,112,37,150,378],
        [64,0,1986,1251,7,7,131,389],
        [85,0,0,1434,623,561,301,122],
        [86,0,624,1434,623,561,301,122],
        [87,0,1248,1434,623,561,301,122],
        [88,1,0,0,623,561,301,122],
        [89,1,624,0,623,561,301,122],
        [90,1,1248,0,411,359,381,321],
        [91,1,0,562,413,305,380,320],
        [92,1,414,562,165,297,628,328],
        [93,1,580,562,164,295,629,329],
        [94,1,745,562,70,186,706,333],
        [98,1,816,562,780,620,0,0],
        [99,1,1597,562,20,37,0,0],
        [100,1,0,1183,791,680,0,0],
        [101,1,792,1183,30,37,0,0],
        [102,1,823,1183,33,37,0,0],
        [103,1,857,1183,38,37,0,0],
        [104,1,896,1183,666,501,0,0],
        [113,1,1563,1183,310,186,494,168],
        [114,1,0,1864,308,180,495,173],
        [115,2,0,0,310,188,494,168],
        [116,2,311,0,310,188,494,168],
        [117,2,622,0,310,181,494,172],
        [118,2,933,0,309,184,495,168],
        [119,2,1243,0,231,49,526,223],
        [120,2,1475,0,228,49,527,223],
        [122,2,0,189,770,275,153,122],
        [123,2,771,189,770,275,153,122],
        [150,2,1542,189,451,287,444,214],
        [151,2,0,477,144,12,561,255],
        [152,2,145,477,144,12,561,255]
    ];
    var prologueRate = 18;
    var prologueLength = 171;

    function Scene_HeshengPrologue() { this.initialize.apply(this, arguments); }
    Scene_HeshengPrologue.prototype = Object.create(Scene_Base.prototype);
    Scene_HeshengPrologue.prototype.constructor = Scene_HeshengPrologue;

    Scene_HeshengPrologue.prototype.create = function() {
        Scene_Base.prototype.create.call(this);
        this._atlases = prologueArt.map(function(name) { return ImageManager.loadPicture(name); });
        this._comic = new Bitmap(W, H);
        this._comic.fillAll('#eddcc0');
        this.addChild(new Sprite(this._comic));

        var controls = new Bitmap(W, H);
        letter(controls, '跳过  ›', [822, 16, 109, 42], 18, { align: 'right', paper: true });
        this.addChild(new Sprite(controls));
    };

    Scene_HeshengPrologue.prototype.start = function() {
        Scene_Base.prototype.start.call(this);
        AudioManager.fadeOutBgm(1);
        this._armed = false;
        this._leaving = false;
        this._nextPatch = 0;
        this._playedCues = {};
        this._elapsed = 0;
        this._lastTime = performance.now();
        this.drawThrough(0);
        this.startFadeIn(12, false);
    };

    Scene_HeshengPrologue.prototype.drawThrough = function(frame) {
        this._playedCues = this._playedCues || {};
        while (this._nextPatch < prologuePatches.length &&
            prologuePatches[this._nextPatch][0] <= frame) {
            var p = prologuePatches[this._nextPatch++];
            var cue = prologueCues[p[0]];
            if (cue && !this._playedCues[p[0]]) {
                this._playedCues[p[0]] = true;
                playSe(cue[0], cue[1]);
            }
            this._comic.blt(this._atlases[p[1]], p[2], p[3], p[4], p[5], p[6], p[7]);
        }
    };

    Scene_HeshengPrologue.prototype.update = function() {
        Scene_Base.prototype.update.call(this);
        if (this._leaving) return;

        var now = performance.now();
        this._elapsed += Math.min(now - this._lastTime, 100);
        this._lastTime = now;
        var frame = Math.floor(this._elapsed * prologueRate / 1000);
        this.drawThrough(frame);

        if (frame >= prologueLength) { this.finish(); return; }
        if (!acceptsInput(this)) return;
        var skip = TouchInput.isTriggered() && TouchInput.x >= 810 && TouchInput.x <= 960 && TouchInput.y >= 10 && TouchInput.y <= 66;
        if (skip || Input.isTriggered('cancel')) this.finish();
    };

    Scene_HeshengPrologue.prototype.finish = function() {
        if (this._leaving) return;
        this._leaving = true;
        this.startFadeOut(25, false);
        SceneManager.goto(window.Scene_HeshengFirstWalk);
    };

    function Scene_HeshengPanorama() { this.initialize.apply(this, arguments); }
    Scene_HeshengPanorama.prototype = Object.create(Scene_Base.prototype);
    Scene_HeshengPanorama.prototype.constructor = Scene_HeshengPanorama;

    Scene_HeshengPanorama.prototype.prepare = function(options) {
        this._entry=options||{};
    };

    Scene_HeshengPanorama.prototype.create = function() {
        Scene_Base.prototype.create.call(this);
        art(this, 'Hesheng_Seasons_FoldScreen');
        this._noteArt=HeshengVisual.dialogueArt();
        this._journalArt=ImageManager.loadPicture('Hesheng_UI_Journal');
        var noteScene=this;this._journalArt.addLoadListener(function(){if(noteScene._page&&noteScene._noteOpen)noteScene.drawPage();});
        this._noteImages=['Hesheng_Diagram_Ch1','Hesheng_Diagram_Ch2','Hesheng_Diagram_Ch3','Hesheng_Diagram_Ch4','Hesheng_Diagram_Ch5','Hesheng_Diagram_Ch6'].map(function(name){return ImageManager.loadPicture(name);});
        var options=this._entry||{};
        var last=Number(options.chapter||$gameSystem._heshengLastChapter);
        this._selected=last>=1&&last<=6?last-1:0;
        this._noteOpen=!!options.note;
        this._noteSources=false;
        this._onMouseMove = this.handleHover.bind(this);
        document.addEventListener('mousemove', this._onMouseMove);
    };

    Scene_HeshengPanorama.prototype.terminate = function() {
        if (this._onMouseMove) {
            document.removeEventListener('mousemove', this._onMouseMove);
            this._onMouseMove = null;
        }
        Scene_Base.prototype.terminate.call(this);
    };

    Scene_HeshengPanorama.prototype.handleHover = function(event) {
        if (!this._armed || this._noteOpen || this._leaving || this.isBusy()) return;
        var x = Graphics.pageToCanvasX(event.pageX);
        var y = Graphics.pageToCanvasY(event.pageY);
        this.hoverAt(x, y);
    };

    Scene_HeshengPanorama.prototype.hoverAt = function(x, y) {
        for (var i = 0; i < moves.length; i++) {
            var a = moves[i].area;
            if (x >= a[0] && x <= a[0] + a[2] && y >= a[1] && y <= a[1] + a[3]) {
                if (this._selected !== i) {
                    this._selected = i;
                    this.drawPage();
                }
                return;
            }
        }
    };

    Scene_HeshengPanorama.prototype.start = function() {
        Scene_Base.prototype.start.call(this);
        this._endingGuide = !!(window.$gameTemp && $gameTemp._heshengEndingGuide);
        if (window.$gameTemp) $gameTemp._heshengEndingGuide = false;
        var keepBgm = AudioManager.isCurrentBgm({ name: 'Hesheng_TitleTheme' });
        AudioManager.playBgm({ name: 'Hesheng_TitleTheme', volume: 24, pitch: 100, pan: 0 });
        if (!keepBgm) AudioManager.fadeInBgm(1);
        openArt(this);
        this.drawPage();
    };

    Scene_HeshengPanorama.prototype.drawPage = function() {
        var b = this._page;
        b.clear();
        letter(b, '禾 生 四 时', [250, 74, 460, 56], 38, { display: true, align: 'center', paper: false, color: '#38281c' });
        HeshengVisual.drawCircleIcon(b, 858, 42, 20, 'journal', this._endingGuide ? { pulse: 0.7 } : {});
        HeshengVisual.drawCircleIcon(b, 910, 42, 20, 'home');
        if (this._endingGuide) {
            letter(b, '四时已周 · 可前往右上角【画廊】重温农事，或翻阅【手札】典籍', [150, 134, 660, 34], 18, { align: 'center', color: '#9e3323' });
        }
        moves.forEach(function(move, i) {
            var box = move.label, isUnl = unlocked(move.id), isDone = completed(move.id);
            if (!isUnl) {
                var c = b._context;
                if (c) {
                    c.save();
                    c.fillStyle = 'rgba(232, 223, 203, 0.68)';
                    c.fillRect(move.area[0] + 2, move.area[1] + 2, move.area[2] - 4, move.area[3] - 4);
                    c.restore();
                    b._setDirty();
                }
            }
            letter(b, move.term, [box[0], 201, box[2], 24], 19,
                { display: true, align: 'center', paper: false, color: isUnl ? '#58422f' : '#8a7a68' });
            letter(b, move.sub, [box[0] + 10, 224, box[2] - 20, 25], 20,
                { display: true, align: 'center', paper: false, color: isUnl ? '#302216' : '#8a7a68' });
            if (isDone) {
                HeshengVisual.drawSeal(b, seals[i], move.seal[0], move.seal[1], 36, 0.92, 1);
            } else if (!isUnl) {
                letter(b, '未解锁', [move.area[0] + 18, 560, move.area[2] - 36, 30], 17,
                    { display: true, align: 'center', color: '#7a6855' });
            } else {
                letter(b, '待启', [move.area[0] + 24, 560, move.area[2] - 48, 30], 17,
                    { display: true, align: 'center', color: '#9e3323' });
            }
            if (i === this._selected && isUnl) drawFocusFrame(b, move.area);
        }, this);
        if (HeshengYear.all()) {
            HeshengVisual.drawSeal(b, '还春', 480, 666, 52, 0.95, 1);
            letter(b, '六时印已齐 · 轻触【还春】开启终章', [260, 616, 440, 24], 17, { align: 'center', paper: false, color: '#9e3323' });
            if ($gameSystem._heshengEndingSeen) {
                HeshengVisual.drawCircleIcon(b, 542, 666, 20, 'retry');
            }
        }
        if (this._noteOpen) this.drawNote();
    };

    Scene_HeshengPanorama.prototype.drawNote = function() {
        var b=this._page,i=this._selected,pic=this._noteImages[i];
        var btn=ImageManager.loadPicture('Hesheng_UI_TitleBtn');
        var labels=['立春 · 木夯','谷雨 · 芽谷','芒种 · 秧篮','大暑 · 翻车','秋分 · 稻穗','立冬 · 木斗'];
        var noteUnl=(i===0&&!!($gameSystem&&$gameSystem._heshengHasJournal))||completed(i+1)||completed(i);
        b.fillRect(0,0,W,H,'rgba(42,33,22,.56)');
        var ctx=b._context;
        if(ctx){
            ctx.save();
            ctx.shadowColor='rgba(36,24,14,0.34)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;
            var g=ctx.createLinearGradient(82,66,82,654);
            g.addColorStop(0,'#FAF4E5');g.addColorStop(0.5,'#F5EAD3');g.addColorStop(1,'#EDE0C4');
            ctx.fillStyle=g;ctx.fillRect(82,66,796,588);
            ctx.restore();
            ctx.save();
            ctx.fillStyle='#7D5B3E';ctx.fillRect(72,62,816,10);ctx.fillRect(72,648,816,10);
            ctx.fillStyle='#B99768';ctx.fillRect(72,65,816,2);ctx.fillRect(72,651,816,2);
            ctx.strokeStyle='#8E6C4B';ctx.lineWidth=1.5;ctx.strokeRect(102,88,756,544);
            ctx.strokeStyle='rgba(158,51,35,0.42)';ctx.lineWidth=1;ctx.strokeRect(108,94,744,532);
            ctx.beginPath();ctx.moveTo(436,168);ctx.lineTo(436,532);ctx.stroke();
            ctx.fillStyle='#FBF6EA';ctx.strokeStyle='rgba(142,108,75,0.45)';ctx.lineWidth=1.2;
            ctx.fillRect(140,184,264,220);ctx.strokeRect(140,184,264,220);
            ctx.restore();
            b._setDirty();
        }
        letter(b,'陆伯手书 · 农事手札',[190,104,580,42],32,{display:true,align:'center',color:'#3d2a1d'});
        letter(b,'‹',[94,328,36,48],34,{display:true,align:'center',color:'#7d5b3e'});
        letter(b,'›',[830,328,36,48],34,{display:true,align:'center',color:'#7d5b3e'});
        if(pic&&pic.isReady()&&pic.width&&pic.height){
            var scale=Math.min(228/pic.width,186/pic.height),pw=pic.width*scale,ph=pic.height*scale;
            if(!noteUnl&&ctx){ctx.save();ctx.globalAlpha=0.18;ctx.filter='grayscale(1)';}
            b.blt(pic,0,0,pic.width,pic.height,272-pw/2,294-ph/2,pw,ph);
            if(!noteUnl&&ctx){ctx.restore();}
        }
        if(!noteUnl){letter(b,'未至此节气',[150,278,244,34],20,{display:true,align:'center',color:'#7a6754'});}
        letter(b,noteUnl?labels[i]:(chapters[i].term+' · 农时待启'),[140,420,264,38],24,{display:true,align:'center',color:noteUnl?'#3e2b1d':'#7a6754'});
        letter(b,!noteUnl?(seals[i]+' · 未至此时令'):(this._noteSources?'史料与农艺参考':seals[i]+' · '+chapters[i].name),[462,184,364,38],25,{display:true,color:noteUnl?'#9e3323':'#7a6754'});
        var lines=!noteUnl?['当前游历尚未至此时令。','待顺时推进至此节气并完成农事后，陆伯手书便会补记于此。']:(this._noteSources?noteRefs[i]:notes[i]),y=238;
        b.fontFace=HeshengVisual.font.text;b.fontSize=20;
        lines.forEach(function(line){
            var wrapped=(HeshengVisual&&HeshengVisual.wrapLines)?HeshengVisual.wrapLines(b,line,352):[line];
            wrapped.forEach(function(ln){letter(b,ln,[462,y,380,31],20,{color:noteUnl?'#4b3526':'#7a6754'});y+=31;});
            y+=12;
        });
        if(btn&&btn.isReady()){
            if(noteUnl)b.blt(btn,0,0,btn.width,btn.height,186,554,188,46);
            b.blt(btn,0,0,btn.width,btn.height,noteUnl?586:392,554,176,46);
        }
        if(noteUnl)letter(b,this._noteSources?'农事要诀':'史料出处',[186,554,188,46],22,{display:true,align:'center',color:'#4b3526'});
        letter(b,'返回',[noteUnl?586:392,554,176,46],22,{display:true,align:'center',color:'#4b3526'});
    };

    Scene_HeshengPanorama.prototype.update = function() {
        Scene_Base.prototype.update.call(this);
        if (!acceptsInput(this)) return;
        if(this._noteOpen){
            var noteUnl=(this._selected===0&&!!($gameSystem&&$gameSystem._heshengHasJournal))||completed(this._selected+1)||completed(this._selected);
            var canSources=noteUnl;
            var press=TouchInput.isTriggered(), x=TouchInput.x, y=TouchInput.y;
            var hitPrev = press && x >= 88 && x <= 146 && y >= 250 && y <= 450;
            var hitNext = press && x >= 814 && x <= 872 && y >= 250 && y <= 450;
            var hitSwitch = canSources && press && x >= 186 && x <= 374 && y >= 554 && y <= 600;
            var hitClose = press && ((noteUnl?(x >= 586 && x <= 762):(x >= 392 && x <= 568)) && y >= 554 && y <= 600 || x < 82 || x > 878 || y < 66 || y > 654);
            if (Input.isTriggered('left') || hitPrev) {
                this._selected = (this._selected + moves.length - 1) % moves.length;
                this._noteSources = false;
                playSe('Hesheng_UiClick', 18);
                this.drawPage();
            } else if (Input.isTriggered('right') || hitNext) {
                this._selected = (this._selected + 1) % moves.length;
                this._noteSources = false;
                playSe('Hesheng_UiClick', 18);
                this.drawPage();
            } else if (canSources && (hitSwitch || Input.isTriggered('up') || Input.isTriggered('down'))) {
                this._noteSources = !this._noteSources;
                playSe('Hesheng_UiClick', 18);
                this.drawPage();
            } else if (Input.isTriggered('cancel') || Input.isTriggered('ok') || hitClose) {
                this._noteOpen=false;
                this._noteSources=false;
                playSe('Hesheng_UiClose', 18);
                this.drawPage();
            }
            return;
        }
        if (Input.isTriggered('cancel')) { this.cover(); return; }
        if (TouchInput.isMoved()) {
            this.hoverAt(TouchInput.x, TouchInput.y);
        }
        if (TouchInput.isTriggered()) {
            var x = TouchInput.x;
            var y = TouchInput.y;
            if (hitCircle(toTitle, x, y)) { this.cover(); return; }
            if(HeshengYear.all()&&hitCircle(endSpot,x,y)){this.enterEnding(false);return;}
            if($gameSystem._heshengEndingSeen&&hitCircle(reviewSpot,x,y)){this.enterEnding(true);return;}
            if (hitCircle(journal, x, y)) { this._noteOpen = true; playSe('Hesheng_UiOpen', 18); this.drawPage(); return; }
            for (var i = 0; i < moves.length; i++) {
                var a = moves[i].area;
                if (x >= a[0] && x <= a[0] + a[2] && y >= a[1] && y <= a[1] + a[3]) {
                    this._selected = i;
                    this.enterChapter();
                    return;
                }
            }
            return;
        }
        var dx = Input.isTriggered('left') ? -1 : Input.isTriggered('right') ? 1 : 0;
        if (dx) {
            this._selected = (this._selected + dx + moves.length) % moves.length;
            playSe('Hesheng_UiClick', 18);
            this.drawPage();
        }
        if(Input.isTriggered('pagedown')&&HeshengYear.all()){this.enterEnding(false);return;}
        if(Input.isTriggered('ok')) this.enterChapter();
    };

    Scene_HeshengPanorama.prototype.cover = function() {
        playSe('Hesheng_UiClick', 18);
        this._leaving = true;
        SceneManager.goto(Scene_HeshengTitle);
    };

    Scene_HeshengPanorama.prototype.enterChapter = function() {
        var id=moves[this._selected].id;
        if (!unlocked(id)) {
            playSe('Hesheng_UiClick', 10);
            return;
        }
        playSe('Hesheng_UiClick', 18);
        $gameSystem._heshengSelectedChapter=id;
        if($gameVariables)$gameVariables.setValue(1,id);
        this._leaving=true;
        if(id===1){SceneManager.push(window.Scene_HeshengFirstWalk);SceneManager.prepareNextScene({replay:true});}
        else{SceneManager.push(window.Scene_HeshengYear);SceneManager.prepareNextScene(id,{replay:true});}
    };
    Scene_HeshengPanorama.prototype.enterEnding = function(review) {
        if(!HeshengYear.all())return;
        playSe('Hesheng_UiClick', 18);
        this._leaving=true;
        SceneManager.push(window.Scene_HeshengYear);
        SceneManager.prepareNextScene(7,{review:!!review});
    };

    window.Scene_Title = Scene_HeshengTitle;
    window.Scene_HeshengTitle = Scene_HeshengTitle;
    window.Scene_HeshengPanorama = Scene_HeshengPanorama;
}());
