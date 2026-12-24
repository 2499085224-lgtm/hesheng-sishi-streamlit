/*:
 * @plugindesc Hesheng Six Seasons Chapter Scroll
 * @author Hesheng
 * @help New Game opens the chapter scroll. Select a chapter and choose Enter.
 * Use plugin command OpenHeshengScroll to return to the scroll from an event.
 */
(function() {
    'use strict';

    var chapters = [
        { name: '观候·寻春', season: '立春—惊蛰', note: '看草木、土壤与春水，修补田埂。' },
        { name: '耕育·播春', season: '清明—谷雨', note: '因地势选秧田，循着合适的路线耕作。' },
        { name: '栽秧·入夏', season: '小满—芒种', note: '看田里水势，安排秧苗的位置。' },
        { name: '引水·护禾', season: '夏至—大暑', note: '旱时引水，雨多时开沟排水。' },
        { name: '候熟·收秋', season: '秋分—霜降', note: '辨认稻穗成熟的先后，再收割脱粒。' },
        { name: '藏谷·留春', season: '霜降—立冬', note: '晾晒、分储谷物，量出一斗留种。' }
    ];
    // 选读手札：每页聚焦一件农事，页脚以简短标签标识来源。
    var journalPages = [
        [
            ['察地备春耕', '春气渐回，田面干湿不同。先看地势、土壤和水路，再修埂整田，春耕才有着落。', '时令｜立春至惊蛰 · 江南春耕时节'],
            ['小田埂与圩田', '田埂守住一块田，圩堤围护整片田畴。看清水从哪里来、往哪里去，再决定怎样补修。', '古籍｜元·王祯《农书》卷十一·围田、圩田'],
            ['先查漏，再夯实', '沿裂口查渗水，湿泥填实，再用木夯压紧，最后开水口验一验。', '本关｜水位与修埂状态反馈操作结果']
        ],
        [
            ['清明至谷雨·育秧', '春雨渐多，找一块便于引水、排水又好照看的田作秧田，再犁松整平。', '时令｜清明至谷雨 · 江南育秧时节'],
            ['选地、翻田、浸种', '先挑饱满谷粒，浸润吸水再催芽。芽口初露，秧苗才更容易长得整齐。', '古籍｜明·邝璠《便民图纂》卷二（施工稿概述浸种）'],
            ['看天再下种', '谷芽细嫩，骤冷暴雨不利出苗。看天色平稳，再把芽谷播入秧田。', '今识｜播种时留意当地气温与天气']
        ],
        [
            ['小满至芒种·栽秧', '移栽前调好浅水，让泥田湿润又露出田面；秧苗落泥后更容易站稳。', '时令｜小满至芒种 · 江南插秧时节'],
            ['成行留出耘道', '秧苗按行栽下，行间留出落脚的路，耘草、查看苗情都方便。', '古籍｜《便民图纂》卷二（栽插、耘草内容据施工稿概述）'],
            ['行间留距', '沿行留出空处，让禾苗舒展。三十个落点，是本关田面的排布图。', '本关｜栽点数量与间距为关卡设计']
        ],
        [
            ['夏至至大暑·护禾', '禾苗渐旺，杂草也冒头。顺行间除草，再看田水，旱时引、涝时排。', '时令｜夏至至大暑 · 江南护禾时节'],
            ['脚踏翻车怎样提水', '脚蹬转轴，木叶板绕轴循环，沿倾斜木槽把低处的水逐段送上田。', '古籍｜元·王祯《农书》卷十八·灌溉门·翻车'],
            ['耘草与水分管理', '晴久看田水，连雨察水口。旱时引水、涝时开闸，翻车和水闸各有用处。', '今识｜顺着田间水情调整']
        ],
        [
            ['秋分至霜降·收秋', '谷色渐黄、穗头下垂、谷粒转硬，便可收割。熟一片，先收一片。', '时令｜秋分至霜降 · 江南候熟时节'],
            ['收割时选好穗留种', '挑穗大粒满、长势健壮的稻穗另收作种，明年育秧便有好种源。', '古籍｜《便民图纂》卷二收获与留种（施工稿概述）'],
            ['从割稻到脱粒', '连枷打下谷粒，稻草留在一旁。留种束先单放，脱粒后再晾晒。', '本关｜挥打节奏与谷粒动效为操作反馈']
        ],
        [
            ['霜降至立冬·晒谷', '新谷摊薄晒开，翻动使谷粒散湿均匀；阴雨来时，及时收拢遮护。', '时令｜霜降至立冬 · 江南晒谷备藏'],
            ['分储并留住种源', '食谷和种谷分开放，收在干燥通风处，少受潮、不混杂，来年取用也方便。', '今识｜储粮防潮；古籍留种内容据《便民图纂》施工稿概述'],
            ['一斗种谷与分储', '晒干后食谷入陶仓，满斗新种倾进布袋系紧麻绳。“一斗”是本关留种的样式。', '本关｜一斗倾袋与系绳为剧情和操作设计']
        ]
    ];
    var W = 960;
    var H = 720;
    var cardW = 278;
    var cardH = 205;
    var left = 47;
    var gap = 18;
    var topY = 112;
    var rowGap = 225;

    function context(bitmap) {
        var c = bitmap._context;
        c.save();
        c.imageSmoothingEnabled = true;
        return c;
    }

    function ink(c, color, width) {
        c.strokeStyle = color;
        c.lineWidth = width || 2;
        c.lineCap = 'round';
        c.lineJoin = 'round';
    }

    function line(c, x1, y1, x2, y2, color, width) {
        ink(c, color, width);
        c.beginPath();
        c.moveTo(x1, y1);
        c.lineTo(x2, y2);
        c.stroke();
    }

    function softEllipse(c, x, y, rx, ry, fill, stroke) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        c.fillStyle = fill;
        c.fill();
        if (stroke) {
            ink(c, stroke, 1.5);
            c.stroke();
        }
    }

    function drawPaper(bitmap) {
        var c = context(bitmap);
        c.fillStyle = '#efe4c9';
        c.fillRect(0, 0, W, H);
        for (var i = 0; i < 1200; i++) {
            var x = ((i * 137) % 997) % W;
            var y = ((i * 251) % 751) % H;
            c.fillStyle = i % 3 ? 'rgba(109,91,59,0.035)' : 'rgba(255,255,255,0.10)';
            c.fillRect(x, y, 1 + (i % 2), 1);
        }
        c.fillStyle = 'rgba(112,143,105,0.11)';
        c.beginPath();
        c.ellipse(170, 315, 205, 125, -0.35, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(114,157,166,0.10)';
        c.beginPath();
        c.ellipse(800, 360, 210, 170, 0.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#c89e68';
        c.beginPath();
        c.roundRect ? c.roundRect(52, 75, 856, 566, 26) : c.rect(52, 75, 856, 566);
        c.fill();
        c.fillStyle = '#f7edda';
        c.beginPath();
        c.roundRect ? c.roundRect(62, 82, 836, 548, 23) : c.rect(62, 82, 836, 548);
        c.fill();
        c.fillStyle = 'rgba(112,143,105,0.08)';
        c.beginPath();
        c.ellipse(470, 110, 390, 55, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
        bitmap._setDirty();
    }

    function drawLandscape(c, x, y, w, h, id) {
        var sky = ['#d7e0c2','#d7e5cf','#c9dfcf','#c9ddd0','#d8dfb4','#e5d9b4'][id - 1];
        var field = ['#c5d1a2','#aebe87','#90b88a','#84b789','#c5b56f','#c9aa74'][id - 1];
        c.fillStyle = sky;
        c.fillRect(x, y, w, h);
        c.fillStyle = 'rgba(88,123,105,0.24)';
        c.beginPath();
        c.moveTo(x, y + h * 0.55);
        c.quadraticCurveTo(x + w * 0.23, y + h * 0.12, x + w * 0.48, y + h * 0.50);
        c.quadraticCurveTo(x + w * 0.73, y + h * 0.18, x + w, y + h * 0.46);
        c.lineTo(x + w, y + h);
        c.lineTo(x, y + h);
        c.closePath();
        c.fill();
        c.fillStyle = field;
        c.beginPath();
        c.moveTo(x, y + h * 0.70);
        c.quadraticCurveTo(x + w * 0.47, y + h * 0.47, x + w, y + h * 0.69);
        c.lineTo(x + w, y + h);
        c.lineTo(x, y + h);
        c.closePath();
        c.fill();
        if (id === 1) {
            line(c, x + 8, y + h * .78, x + w - 8, y + h * .77, '#8f7959', 3);
            line(c, x + 18, y + h * .90, x + w - 18, y + h * .87, '#8f7959', 4);
            softEllipse(c, x + w * .2, y + h * .68, 22, 8, '#79936b');
            for (var s = 0; s < 3; s++) {
                line(c, x + w * .2, y + h * .72, x + w * .2 + (s - 1) * 11, y + h * .56, '#557b52', 2);
            }
        } else if (id === 2) {
            for (var p = 0; p < 4; p++) {
                c.beginPath();
                c.ellipse(x + w * .30, y + h * .70 + p * 3, 25 + p * 8, 4, -.1, 0, Math.PI * 2);
                ink(c, p % 2 ? '#9b8a67' : '#796b53', 2);
                c.stroke();
            }
            softEllipse(c, x + w * .68, y + h * .58, 18, 12, '#aa875c');
            line(c, x + w * .66, y + h * .68, x + w * .58, y + h * .91, '#715d47', 3);
            line(c, x + w * .69, y + h * .68, x + w * .76, y + h * .90, '#715d47', 3);
            line(c, x + w * .67, y + h * .61, x + w * .86, y + h * .53, '#715d47', 3);
        } else if (id === 3) {
            c.fillStyle = 'rgba(120,174,173,0.62)';
            c.fillRect(x + 7, y + h * .71, w - 14, h * .23);
            for (var r = 0; r < 4; r++) {
                var rx = x + 28 + r * 48;
                line(c, rx, y + h * .87, rx - 5, y + h * .66, '#587b4c', 2);
                line(c, rx, y + h * .87, rx + 8, y + h * .63, '#587b4c', 2);
                line(c, rx, y + h * .87, rx + 18, y + h * .68, '#587b4c', 2);
            }
        } else if (id === 4) {
            c.fillStyle = 'rgba(106,162,164,0.55)';
            c.fillRect(x, y + h * .79, w, h * .17);
            softEllipse(c, x + w * .52, y + h * .60, 31, 31, '#b58c58', '#695d49');
            softEllipse(c, x + w * .52, y + h * .60, 8, 8, '#756247');
            for (var a = 0; a < 8; a++) {
                var ang = a * Math.PI / 4;
                line(c, x + w * .52, y + h * .60,
                     x + w * .52 + Math.cos(ang) * 28, y + h * .60 + Math.sin(ang) * 28, '#695d49', 2);
            }
            line(c, x + w * .70, y + h * .34, x + w * .70, y + h * .81, '#785f3f', 5);
        } else if (id === 5) {
            for (var g = 0; g < 6; g++) {
                var gx = x + 22 + g * 39;
                line(c, gx, y + h * .91, gx + (g - 2) * 2, y + h * .42, '#7b7346', 2);
                for (var q = 0; q < 4; q++) {
                    softEllipse(c, gx + (q % 2 ? 5 : -5), y + h * .47 + q * 6, 4, 7, '#caa74d');
                }
            }
        } else {
            softEllipse(c, x + w * .50, y + h * .77, 45, 17, '#aa8255', '#756046');
            c.beginPath();
            c.ellipse(x + w * .50, y + h * .74, 40, 13, 0, Math.PI, Math.PI * 2);
            c.strokeStyle = '#756046';
            c.lineWidth = 3;
            c.stroke();
            for (var k = 0; k < 15; k++) {
                softEllipse(c, x + 27 + (k * 17) % 90, y + h * .70 + (k % 4) * 3, 2, 2, '#d2b35e');
            }
            line(c, x + w * .22, y + h * .86, x + w * .80, y + h * .86, '#756046', 2);
        }
        for (var j = 0; j < 8; j++) {
            var tx = x + 11 + j * (w - 22) / 7;
            line(c, tx, y + h * .97, tx + 5, y + h * (.92 + (j % 2) * .03), 'rgba(83,105,66,0.38)', 1);
        }
    }

    function completed(chapterId) {
        var a = $gameSystem._heshengCompleted || [];
        return !!a[chapterId];
    }

    function Scene_HeshengScroll() {
        this.initialize.apply(this, arguments);
    }
    Scene_HeshengScroll.prototype = Object.create(Scene_Base.prototype);
    Scene_HeshengScroll.prototype.constructor = Scene_HeshengScroll;

    Scene_HeshengScroll.prototype.initialize = function() {
        Scene_Base.prototype.initialize.call(this);
        this._selected = 0;
        this._returnToMap = !!($gameMap && $gameMap.mapId && $gameMap.mapId() > 0);
        this._journalOpen = false;
        this._journalPage = 0;
        this._lastTapTime = 0;
        this._bitmap = new Bitmap(W, H);
        this._sprite = new Sprite(this._bitmap);
        this.addChild(this._sprite);
        this.redraw();
    };

    Scene_HeshengScroll.prototype.redraw = function() {
        var b = this._bitmap;
        b.clear();
        drawPaper(b);
        var c = context(b);
        b.fontFace = 'GameFont';
        b.fontSize = 36;
        b.textColor = '#3e5544';
        b.drawText('农事长卷', 0, 20, W, 48, 'center');
        b.fontSize = 16;
        b.textColor = '#8c8069';
        var seals = 0;
        for (var i = 1; i <= 6; i++) if (completed(i)) seals++;
        for (var n = 0; n < chapters.length; n++) {
            var col = n % 3;
            var row = Math.floor(n / 3);
            var x = left + col * (cardW + gap);
            var y = topY + row * rowGap;
            var info = chapters[n];
            c.fillStyle = n === this._selected ? 'rgba(178,147,99,0.16)' : 'rgba(255,255,255,0.18)';
            c.fillRect(x, y, cardW, cardH);
            // soft paper layout without rigid card border
            // no rigid rect border
            drawLandscape(c, x + 10, y + 9, cardW - 20, 111, n + 1);
            b.fontFace = 'GameFont';
            b.fontSize = 23;
            b.textColor = '#463f32';
            b.drawText(info.name, x + 9, y + 124, cardW - 18, 32, 'center');
            b.fontSize = 15;
            b.textColor = '#786b55';
            b.drawText(info.season, x + 8, y + 159, cardW - 16, 24, 'center');
            if (completed(n + 1)) {
                c.fillStyle = 'rgba(165,77,54,0.9)';
                c.beginPath();
                c.arc(x + cardW - 19, y + 19, 13, 0, Math.PI * 2);
                c.fill();
                b.fontSize = 15;
                b.textColor = '#fff5df';
                b.drawText('印', x + cardW - 32, y + 7, 26, 24, 'center');
            }
            if (n === this._selected) {
                line(c, x + 42, y + cardH - 5, x + cardW - 42, y + cardH - 5, '#956f3e', 3);
            }
        }
        line(c, 98, 585, 862, 585, 'rgba(137,116,82,0.43)', 1);
        b.fontSize = 19;
        b.textColor = '#53644a';
        b.drawText('收获印章  ' + seals + ' / 6', 105, 596, 225, 31, 'left');
        b.fontSize = 16; b.textColor = '#8a7c65'; if (window.HeshengVisual && window.HeshengVisual.drawCircleIcon) { window.HeshengVisual.drawCircleIcon(b, 858, 42, 20, 'journal'); if ($gameSystem._heshengLastChapter) window.HeshengVisual.drawCircleIcon(b, 912, 42, 20, 'retry'); }
        b.textColor = '#725c3e';
        b.drawText('', 283, 596, 1, 1, 'center');
        b.textColor = $gameSystem._heshengLastChapter ? '#725c3e' : '#a99c86';
        b.drawText('', 447, 596, 1, 1, 'center');
        b.textColor = '#725c3e';
        b.drawText('', 620, 596, 1, 1, 'center');
        ink(c, '#a28a61', 1.4);
        // bottom button strokes removed
        // bottom button strokes removed
        // bottom button strokes removed
        c.restore();
        if (this._journalOpen) this.drawJournal();
        b._setDirty();
    };

    Scene_HeshengScroll.prototype.drawJournal = function() {
        var c = context(this._bitmap);
        c.fillStyle = 'rgba(45,52,42,0.34)';
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#f5ead3';
        c.fillRect(112, 92, 736, 536);
        ink(c, '#a48a5d', 2);
        c.strokeRect(112, 92, 736, 536);
        ink(c, 'rgba(164,138,93,0.42)', 1);
        c.strokeRect(126, 106, 708, 508);
        this._bitmap.fontFace = 'GameFont';
        this._bitmap.fontSize = 30;
        this._bitmap.textColor = '#4c6047';
        this._bitmap.drawText('农事手札', 156, 122, 648, 42, 'center');
        this._bitmap.fontSize = 19;
        this._bitmap.textColor = '#8a7657';
        this._bitmap.drawText(chapters[this._selected].season + ' · ' + chapters[this._selected].name, 160, 171, 640, 30, 'center');
        var entry = journalPages[this._selected][this._journalPage];
        this._bitmap.fontSize = 25;
        this._bitmap.textColor = '#514938';
        this._bitmap.drawText(entry[0], 170, 222, 620, 38, 'center');
        this._bitmap.fontSize = 22;
        this._bitmap.textColor = '#514938';
        var lines = wrapJournalText(this._bitmap, entry[1], 624);
        for (var i = 0; i < lines.length && i < 7; i++) {
            this._bitmap.drawText(lines[i], 168, 282 + i * 34, 624, 31, 'center');
        }
        this._bitmap.fontSize = 18;
        this._bitmap.textColor = '#796b54';
        var refs = wrapJournalText(this._bitmap, entry[2], 624);
        for (var j = 0; j < refs.length && j < 2; j++) {
            this._bitmap.drawText(refs[j], 168, 526 + j * 25, 624, 24, 'center');
        }
        var pageNo = (this._journalPage + 1) + ' / ' + journalPages[this._selected].length;
        this._bitmap.fontSize = 19;
        this._bitmap.textColor = '#53644a';
        this._bitmap.drawText('‹ 上一页', 164, 576, 180, 32, 'center');
        this._bitmap.drawText(pageNo, 390, 576, 180, 32, 'center');
        this._bitmap.drawText('下一页 ›', 616, 576, 180, 32, 'center');
        ink(c, '#a48a5d', 1.4);
        c.beginPath(); c.moveTo(176, 570); c.lineTo(332, 570); c.stroke();
        c.beginPath(); c.moveTo(628, 570); c.lineTo(784, 570); c.stroke();
        this._bitmap.fontSize = 18;
        this._bitmap.textColor = '#514938';
        this._bitmap.textColor = '#8a7c65';
        c.restore();
    };

    function wrapJournalText(bitmap, text, maxWidth) {
        var lines = [], lineText = '';
        for (var i = 0; i < text.length; i++) {
            var ch = text.charAt(i);
            if (ch === '\n') { lines.push(lineText); lineText = ''; continue; }
            if (lineText && bitmap.measureTextWidth(lineText + ch) > maxWidth) {
                lines.push(lineText);
                lineText = ch;
            } else lineText += ch;
        }
        if (lineText) lines.push(lineText);
        return lines;
    }

    Scene_HeshengScroll.prototype.update = function() {
        Scene_Base.prototype.update.call(this);
        if (this._journalOpen) {
            if (Input.isTriggered('left')) {
                this._journalPage = (this._journalPage + journalPages[this._selected].length - 1) % journalPages[this._selected].length;
                this.redraw();
            } else if (Input.isTriggered('right')) {
                this._journalPage = (this._journalPage + 1) % journalPages[this._selected].length;
                this.redraw();
            } else if (Input.isTriggered('cancel')) {
                this._journalOpen = false;
                this.redraw();
            } else if (TouchInput.isTriggered()) {
                var tx = TouchInput.x, ty = TouchInput.y;
                if (ty >= 565 && tx >= 120 && tx <= 376) {
                    this._journalPage = (this._journalPage + journalPages[this._selected].length - 1) % journalPages[this._selected].length;
                    this.redraw();
                } else if (ty >= 565 && tx >= 584 && tx <= 840) {
                    this._journalPage = (this._journalPage + 1) % journalPages[this._selected].length;
                    this.redraw();
                } else if (tx < 112 || tx > 848 || ty < 92 || ty > 628) {
                    this._journalOpen = false;
                    this.redraw();
                }
            }
            return;
        }
        if (Input.isTriggered('left')) this.moveSelection(-1, 0);
        if (Input.isTriggered('right')) this.moveSelection(1, 0);
        if (Input.isTriggered('up')) this.moveSelection(0, -1);
        if (Input.isTriggered('down')) this.moveSelection(0, 1);
        if (Input.isTriggered('cancel')) {
            if (this._returnToMap) SceneManager.pop();
            else SceneManager.goto(Scene_Title);
            return;
        }
        if (TouchInput.isTriggered()) this.onTouch(TouchInput.x, TouchInput.y);
        if (Input.isTriggered('ok')) this.enterChapter();
    };

    Scene_HeshengScroll.prototype.moveSelection = function(dx, dy) {
        var col = this._selected % 3;
        var row = Math.floor(this._selected / 3);
        col = (col + dx + 3) % 3;
        row = (row + dy + 2) % 2;
        this._selected = row * 3 + col;
        this.redraw();
    };

    Scene_HeshengScroll.prototype.onTouch = function(x, y) {
        if ((x - 858) * (x - 858) + (y - 42) * (y - 42) <= 24 * 24) { this._journalOpen = true; this._journalPage = 0; this.redraw(); return; } if ($gameSystem._heshengLastChapter && (x - 912) * (x - 912) + (y - 42) * (y - 42) <= 24 * 24) { this.continueChapter(); return; } if (false && x >= 282 && x <= 424 && y >= 595 && y <= 629) {
            this._journalOpen = true;
            this._journalPage = 0;
            this.redraw();
            return;
        }
        if (false && x >= 446 && x <= 590 && y >= 595 && y <= 629) {
            this.continueChapter();
            return;
        }
        if (false && x >= 619 && x <= 791 && y >= 595 && y <= 629) {
            this.enterChapter();
            return;
        }
        for (var i = 0; i < 6; i++) {
            var col = i % 3;
            var row = Math.floor(i / 3);
            var rx = left + col * (cardW + gap);
            var ry = topY + row * rowGap;
            if (x >= rx && x <= rx + cardW && y >= ry && y <= ry + cardH) { if (this._selected === i) { this.enterChapter(); return; } this._selected = i; this.redraw(); return; } if (false) {
                this._selected = i;
                this.redraw();
                return;
            }
        }
    };

    Scene_HeshengScroll.prototype.continueChapter = function() {
        var last = Number($gameSystem._heshengLastChapter || 0);
        if (last >= 1 && last <= 6) {
            this._selected = last - 1;
            this.enterChapter();
        }
    };

    Scene_HeshengScroll.prototype.enterChapter = function() {
        var chapterId = this._selected + 1;
        $gameSystem._heshengLastChapter = chapterId;
        $gameSystem._heshengSelectedChapter = chapterId;
        if ($gameVariables) $gameVariables.setValue(1, chapterId);
        if (chapterId >= 2 && chapterId <= 6 && window.HeshengVillageWalk && window.HeshengVillageWalk.beginChapter) {
            window.HeshengVillageWalk.beginChapter(chapterId, { from: 'scroll' });
            return;
        }
        $gamePlayer.reserveTransfer(2, 10, 12, 8, 0);
        SceneManager.push(Scene_Map);
    };

    var _commandNewGame = Scene_Title.prototype.commandNewGame;
    Scene_Title.prototype.commandNewGame = function() {
        DataManager.setupNewGame();
        this._commandWindow.close();
        this.fadeOutAll();
        SceneManager.goto(Scene_HeshengScroll);
    };

    var _setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        _setupNewGame.call(this);
        $gameSystem._heshengCompleted = [];
        $gameSystem._heshengLastChapter = 0;
    };

    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _pluginCommand.call(this, command, args);
        if (command === 'OpenHeshengScroll') {
            SceneManager.push(Scene_HeshengScroll);
        } else if (command === 'HeshengCompleteChapter') {
            var id = Number(args[0] || $gameSystem._heshengSelectedChapter || 0);
            if (id >= 1 && id <= 6) {
                var done = $gameSystem._heshengCompleted || [];
                done[id] = true;
                $gameSystem._heshengCompleted = done;
            }
        }
    };


    var _createUpperLayer = Spriteset_Map.prototype.createUpperLayer;
    Spriteset_Map.prototype.createUpperLayer = function() {
        _createUpperLayer.call(this);
        var b = new Bitmap(132, 48);
        b.fillRect(0, 0, 132, 48, 'rgba(247,237,218,0.92)');
        b.fontFace = 'GameFont';
        b.fontSize = 19;
        b.textColor = '#53644a';
        b.drawText('回到长卷', 4, 5, 124, 36, 'center');
        this._heshengRibbon = new Sprite(b);
        this._heshengRibbon.x = 814;
        this._heshengRibbon.y = 12;
        this.addChild(this._heshengRibbon);
    };

    var _isMenuCalled = Scene_Map.prototype.isMenuCalled;
    Scene_Map.prototype.isMenuCalled = function() {
        if ($gameMap && $gameMap.mapId() === 2) return false;
        return _isMenuCalled.call(this);
    };

    var _sceneMapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _sceneMapUpdate.call(this);
        if ($gameMap && $gameMap.mapId() === 2) {
            if (Input.isTriggered('cancel') ||
                (TouchInput.isTriggered() && TouchInput.x >= 814 && TouchInput.x <= 946 && TouchInput.y >= 12 && TouchInput.y <= 60)) {
                SceneManager.push(Scene_HeshengScroll);
            }
        }
    };

    var _spritesetMapUpdate = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function() {
        _spritesetMapUpdate.call(this);
        if (this._heshengRibbon) this._heshengRibbon.visible = !!($gameMap && $gameMap.mapId() === 2);
    };

    var _mapPassable = Game_Map.prototype.isPassable;
    Game_Map.prototype.isPassable = function(x, y, d) {
        if (this.mapId() === 2 && this.regionId(x, y) === 1) return false;
        return _mapPassable.call(this, x, y, d);
    };

    Scene_HeshengScroll.chapters = chapters;
    window.Scene_HeshengScroll = Scene_HeshengScroll;
}());
