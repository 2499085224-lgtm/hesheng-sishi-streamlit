/*:
 * @plugindesc 禾生四时共用字体、纸本对话与行走角色表现。
 * @author 禾生四时
 *
 * @requiredAssets img/pictures/Hesheng_Paper_Dialogue
 * @requiredAssets img/pictures/Hesheng_Paper_Speaker
 * @requiredAssets img/pictures/Hesheng_Paper_Advance
 * @requiredAssets img/pictures/Hesheng_Xiaohe_Gait
 * @requiredAssets img/pictures/Hesheng_Portrait_Xiaohe
 * @requiredAssets img/pictures/Hesheng_Portrait_Lubo
 * @requiredAssets img/pictures/Hesheng_Portrait_Aunt
 * @requiredAssets img/pictures/Hesheng_Portrait_Guest
 * @requiredAssets img/pictures/Hesheng_Badge_Ch1
 * @requiredAssets img/pictures/Hesheng_Badge_Ch2
 * @requiredAssets img/pictures/Hesheng_Badge_Ch3
 * @requiredAssets img/pictures/Hesheng_Badge_Ch4
 * @requiredAssets img/pictures/Hesheng_Badge_Ch5
 * @requiredAssets img/pictures/Hesheng_Badge_Dou
 * @requiredAssets img/pictures/Hesheng_UI_Banner
 * @requiredAssets img/pictures/Hesheng_UI_CircleBtn
 * @requiredAssets img/pictures/Hesheng_UI_Plaque
 * @requiredAssets img/pictures/Hesheng_UI_Icon_journal
 * @requiredAssets img/pictures/Hesheng_UI_Icon_scroll
 * @requiredAssets img/pictures/Hesheng_UI_Icon_home
 * @requiredAssets img/pictures/Hesheng_UI_Icon_back
 * @requiredAssets img/pictures/Hesheng_UI_Icon_settings
 * @requiredAssets img/pictures/Hesheng_UI_Icon_trophy
 * @requiredAssets img/pictures/Hesheng_UI_Icon_gallery
 * @requiredAssets img/pictures/HeshengY_Axle
 * @requiredAssets img/pictures/HeshengY_Mat
 */
(function() {
    'use strict';

    var font = { text: 'GameFont', display: 'HeshengTitle' };
    var palette = { ink: '#423328', name: '#4d3625' };
    var defaultBook = { x:40, y:552, width:880, height:145 };
    var gaitFrameWidth = 220;
    var gaitFrameHeight = 350;
    var silhouetteHeight = 323;
    var gaitCount = 6;
    var footAnchor = 343 / gaitFrameHeight;
    var depth = {
        room: { line:515, height:194, slope:.187, min:173, max:220, speed:221 },
        village: { line:500, height:182, slope:.232, min:156, max:212, speed:246 }
    };

    var portraitCache = null;
    var badgeCache = null;
    var uiCache = null;
    var iconCache = {};
    var uiIconKinds = ['journal','scroll','home','back','settings','trophy','gallery'];
    function iconArt(kind) {
        if (uiIconKinds.indexOf(kind)<0) return null;
        if (!Object.prototype.hasOwnProperty.call(iconCache,kind)) {
            var name='Hesheng_UI_Icon_'+kind, exists=true;
            if (typeof require==='function' && typeof process!=='undefined' && process.mainModule) {
                try { var path=require('path'),fs=require('fs');exists=fs.existsSync(path.join(path.dirname(process.mainModule.filename),'img','pictures',name+'.png')); } catch(e) { exists=false; }
            }
            iconCache[kind]=exists?ImageManager.loadPicture(name):null;
        }
        return iconCache[kind];
    }

    function uiArt() {
        if (!uiCache) {
            uiCache = {
                banner: ImageManager.loadPicture('Hesheng_UI_Banner'),
                circleBtn: ImageManager.loadPicture('Hesheng_UI_CircleBtn'),
                plaque: ImageManager.loadPicture('Hesheng_UI_Plaque')
            };
        }
        return uiCache;
    }

    function preloadUiIcons() {
        uiArt();
        for (var i = 0; i < uiIconKinds.length; i++) {
            iconArt(uiIconKinds[i]);
        }
    }

    function portraits() {
        if (!portraitCache) {
            portraitCache = {
                '小禾': ImageManager.loadPicture('Hesheng_Portrait_Xiaohe'),
                '陆伯': ImageManager.loadPicture('Hesheng_Portrait_Lubo'),
                '阿婶': ImageManager.loadPicture('Hesheng_Portrait_Aunt'),
                '孩子': ImageManager.loadPicture('Hesheng_Portrait_Guest')
            };
        }
        return portraitCache;
    }

    function portraitFor(who) {
        if (!who) return null;
        var map = portraits();
        return map[String(who).trim()] || null;
    }

    function badges() {
        if (!badgeCache) {
            badgeCache = {
                1: { pic: ImageManager.loadPicture('Hesheng_Badge_Ch1'), medallion: false, title: '备耕' },
                2: { pic: ImageManager.loadPicture('Hesheng_Badge_Ch2'), medallion: false, title: '耕育' },
                3: { pic: ImageManager.loadPicture('Hesheng_Badge_Ch3'), medallion: false, title: '栽秧' },
                4: { pic: ImageManager.loadPicture('Hesheng_Badge_Ch4'), medallion: false, title: '护禾' },
                5: { pic: ImageManager.loadPicture('Hesheng_Badge_Ch5'), medallion: false, title: '收秋' },
                6: { pic: ImageManager.loadPicture('Hesheng_Badge_Dou'), medallion: false, title: '一斗留春' },
                7: { pic: ImageManager.loadPicture('Hesheng_Badge_Dou'), medallion: false, title: '翌年还春' }
            };
        }
        return badgeCache;
    }

    function dialogueArt() {
        portraits();
        preloadUiIcons();
        return {
            panel: ImageManager.loadPicture('Hesheng_Paper_Dialogue'),
            speaker: ImageManager.loadPicture('Hesheng_Paper_Speaker'),
            next: ImageManager.loadPicture('Hesheng_Paper_Advance')
        };
    }

    function stamp(bitmap, image, x, y, width, height) {
        bitmap.blt(image, 0, 0, image.width, image.height, x, y, width, height);
    }

    function text(bitmap, content, x, y, w, h, face, size, color, align) {
        bitmap.fontFace = face;
        bitmap.fontSize = size;
        bitmap.textColor = color;
        bitmap.outlineWidth = 0;
        bitmap.drawText(content, x, y, w, h, align || 'left');
    }

    function lineWrap(bitmap, content, width) {
        var closing = /[，。？！；：、）】”’》…,.!?;:]/;
        var opening = /[（【“‘《]/;
        var safeW = Math.max(80, width - 14);
        var lines = [];
        String(content).split('\n').forEach(function(paragraph) {
            var units = [];
            var prefix = '';
            Array.from(paragraph).forEach(function(glyph) {
                if (opening.test(glyph)) {
                    prefix += glyph;
                } else if (!prefix && closing.test(glyph) && units.length) {
                    units[units.length-1] += glyph;
                } else {
                    units.push(prefix + glyph);
                    prefix = '';
                }
            });
            if (prefix) units.push(prefix);
            var pLines = [], line = '';
            units.forEach(function(unit) {
                if (line && bitmap.measureTextWidth(line + unit) > safeW) {
                    pLines.push(line);
                    line = '';
                }
                line += unit;
            });
            if (line) pLines.push(line);
            if (!pLines.length) pLines.push('');
            if (pLines.length === 2 && Array.from(pLines[1]).length <= 3) {
                var u = units, best = Math.ceil(u.length / 2);
                for (var bi = Math.max(2, best - 2); bi <= Math.min(u.length - 2, best + 2); bi++) {
                    if (/[，。、；：]$/.test(u[bi - 1])) { best = bi; break; }
                }
                var l1 = u.slice(0, best).join(''), l2 = u.slice(best).join('');
                if (bitmap.measureTextWidth(l1) <= safeW && bitmap.measureTextWidth(l2) <= safeW) {
                    pLines = [l1, l2];
                }
            }
            lines = lines.concat(pLines);
        });
        return lines;
    }

    function drawTag(bitmap, art, caption, x, y, w, h, size) {
        var ui = uiArt();
        var frame = (w >= 145 && ui.plaque && ui.plaque.isReady()) ? ui.plaque : art.speaker;
        stamp(bitmap, frame, x, y, w, h);
        text(bitmap, caption, x+2, y, w-4, h, font.display, size || 24, palette.name, 'center');
    }

    function drawSpeech(bitmap, art, who, message, rect) {
        var box = rect || defaultBook;
        var x = box.x, w = box.width, bottom = box.y + box.height;
        var bust = (w >= 620) ? portraitFor(who) : null;
        var hasBust = !!(bust && bust.isReady() && bust.height > 0);
        var padLeft = hasBust ? 204 : 56;
        var bodyWidth = w - padLeft - 54;
        var size = 26, leading = 40;
        bitmap.fontFace = font.text;
        bitmap.fontSize = size;
        var lines = lineWrap(bitmap, message, bodyWidth);
        if (lines.length * leading + 48 > box.height) {
            size = 24;
            leading = 33;
            bitmap.fontSize = size;
            lines = lineWrap(bitmap, message, bodyWidth);
        }
        var bodyHeight = lines.length * leading;
        var h = Math.max(box.height, bodyHeight + 48);
        var y = bottom - h;
        stamp(bitmap, art.panel, x, y, w, h);
        if (hasBust) {
            var targetH = Math.min(190, h + 28);
            var scale = targetH / bust.height;
            var targetW = Math.round(bust.width * scale);
            var bx = x + 20;
            var by = y - 30;
            var maxDrawH = (bottom - 11) - by;
            var srcH = Math.min(bust.height, Math.round(maxDrawH / scale));
            var dstH = Math.round(srcH * scale);
            if (srcH > 0 && dstH > 0) {
                bitmap.blt(bust, 0, 0, bust.width, srcH, bx, by, targetW, dstH);
            }
        }
        if (who) drawTag(bitmap, art, who, x + (hasBust ? 198 : 27), y - 20, 116, 39, 24);
        var start = y + 16 + Math.floor((h - 48 - bodyHeight) / 2);
        lines.forEach(function(line, i) {
            text(bitmap, line, x + padLeft, start + i * leading, bodyWidth + 24, leading, font.text, size, palette.ink);
        });
        if (art.next && art.next.isReady()) {
            stamp(bitmap, art.next, x + w - 54, bottom - 28, 18, 10);
        }
    }

    function characterHeight(location, footY, relative) {
        var d = depth[location] || depth.room;
        return Math.max(d.min, Math.min(d.max, d.height + (footY-d.line)*d.slope)) * (relative || 1);
    }

    function walkSpeed(location, height) {
        var d = depth[location] || depth.room;
        return d.speed * height / d.height;
    }

    function gait(actor, moved, onHeel) {
        if (moved <= .015) {
            actor.stepping = false;
            actor.gaitFrame = gaitCount;
            return;
        }
        if (!actor.stepping) {
            actor.stepping = true;
            actor.gait = 1.08;
            actor.gaitFrame = 1;
        }
        actor.gait += moved * gaitCount / (actor.height * .64);
        var next = Math.floor(actor.gait) % gaitCount;
        if (next !== actor.gaitFrame) {
            actor.gaitFrame = next;
            if ((next === 0 || next === 3) && onHeel) onHeel();
        }
    }

    function applyActorPose(actor) {
        var sprite = actor.sprite;
        if (actor.walk) {
            var frame = actor.gaitFrame;
            if (frame === undefined) frame = gaitCount;
            if (frame !== actor.frame) {
                sprite.setFrame(frame*gaitFrameWidth,0,gaitFrameWidth,gaitFrameHeight);
                actor.frame = frame;
            }
            sprite.anchor.set(.5,footAnchor);
        }
        var size = actor.height / (actor.walk ? silhouetteHeight : sprite.bitmap.height);
        if (actor.breathPhase === undefined) actor.breathPhase = ((actor.x || 0) * 0.017) + (actor.walk ? 0 : 1.7);
        var breath = Math.sin((window.performance ? performance.now() : Date.now()) * 0.0021 + actor.breathPhase);
        var sy = size * (1 + breath * 0.006);
        var sx = size * (1 - breath * 0.003);
        sprite.position.set(actor.x,actor.y);
        sprite.scale.set(actor.facing*sx,sy);
        actor.shadow.position.set(actor.x,actor.y+1);
        actor.shadow.scale.set(actor.height/173, .66);
    }

    var loadRequested = false;
    var fontsReady = false;
    var bootReady = Scene_Boot.prototype.isReady;
    Scene_Boot.prototype.isReady = function() {
        if (!loadRequested) {
            loadRequested = true;
            preloadUiIcons();
            if (!document.fonts || !document.fonts.load) {
                fontsReady = true;
            } else {
                Promise.all([
                    document.fonts.load('24px ' + font.text,'禾生四时'),
                    document.fonts.load('24px ' + font.display,'禾生四时')
                ]).then(function() { fontsReady = true; },function(error) {
                    console.warn('Hesheng font load failed:', error);
                    fontsReady = true;
                });
            }
        }
        return fontsReady && bootReady.call(this);
    };

    Window_Base.prototype.standardFontFace = function() {
        return font.text;
    };

    var nativePauseSign = Window_Message.prototype._updatePauseSign;
    Window_Message.prototype._updatePauseSign = function() {
        nativePauseSign.call(this);
        if (this._heshengContinue && this._heshengContinue.bitmap.isReady()) {
            this._windowPauseSignSprite.visible = false;
        }
    };

    // Native MV event dialogue keeps its normal pagination and choices.
    var updateMessage = Window_Message.prototype.update;
    Window_Message.prototype.update = function() {
        updateMessage.call(this);
        if (!this._heshengPaper && $gameMessage.hasText()) {
            var art = dialogueArt();
            this._heshengPaper = new Sprite(art.panel);
            this._windowSpriteContainer.addChildAt(this._heshengPaper,0);
            this._heshengContinue = new Sprite(art.next);
            this._heshengContinue.anchor.set(.5,.5);
            this.addChild(this._heshengContinue);
        }
        if (!this._heshengPaper) return;
        var panel = this._heshengPaper;
        var paperReady = this._background === 0 && panel.bitmap.isReady();
        panel.visible = paperReady;
        this._windowBackSprite.visible = !paperReady;
        this._windowFrameSprite.visible = !paperReady;
        if (paperReady) {
            panel.scale.set(this.width / panel.bitmap.width, this.height / panel.bitmap.height);
        }
        var cue = this._heshengContinue;
        cue.visible = cue.bitmap.isReady() && this.pause && this.isOpen();
        if (cue.visible) {
            this._windowPauseSignSprite.visible = false;
            var scale = 16 / cue.bitmap.width;
            cue.scale.set(scale);
            cue.position.set(this.width-31,this.height-18);
            cue.alpha = .77 + .19*Math.sin(Graphics.frameCount*.075);
        }
    };

    function copyIconOptions(options, flagKey) {
        var next = {};
        for (var k in options) {
            if (Object.prototype.hasOwnProperty.call(options, k)) next[k] = options[k];
        }
        next[flagKey] = true;
        return next;
    }

    var ICON_LABELS = {
        journal: '手札', trophy: '成就', gallery: '画廊', settings: '设置',
        scroll: '长卷', home: '主页', back: '返回', retry: '重温',
        inspect: '察看', magnifier: '察看'
    };

    function drawCircleBadgeLabel(bitmap, cx, cy, r, kind, options) {
        if (options && options.label === false) return;
        var lbl = (options && options.label) || ICON_LABELS[kind];
        if (!lbl) return;
        var c = bitmap._context;
        var lw = Math.max(38, lbl.length * 14 + 10), lh = 17;
        var lx = Math.round(cx - lw / 2), ly = Math.round(cy + r + 2);
        c.save();
        c.fillStyle = 'rgba(248, 239, 217, 0.94)';
        c.strokeStyle = 'rgba(122, 87, 59, 0.52)';
        c.lineWidth = 1;
        c.beginPath();
        c.roundRect ? c.roundRect(lx, ly, lw, lh, 4) : c.rect(lx, ly, lw, lh);
        c.fill();
        c.stroke();
        c.restore();
        text(bitmap, lbl, lx, ly + 1, lw, lh, font.text, 12, '#4b3526', 'center');
    }

    function drawCircleIcon(bitmap, cx, cy, r, kind, options) {
        options = options || {};
        var ui = uiArt();
        var c = bitmap._context;
        c.save();
        if (options.pulse) {
            var haloR = r + 4 + 4 * options.pulse;
            c.beginPath();
            c.arc(cx, cy, haloR, 0, Math.PI * 2);
            c.strokeStyle = 'rgba(148, 86, 48, ' + (0.42 - 0.24 * options.pulse).toFixed(2) + ')';
            c.lineWidth = 2;
            c.stroke();
        }
        if (ui.circleBtn && ui.circleBtn.isReady()) {
            c.save();
            c.shadowColor = 'rgba(42, 28, 16, 0.25)';
            c.shadowBlur = 4;
            c.shadowOffsetY = 2;
            c.drawImage(ui.circleBtn._canvas || ui.circleBtn._image, cx - r - 1, cy - r - 1, (r + 1) * 2, (r + 1) * 2);
            c.restore();
            if (options.active) {
                c.beginPath();
                c.arc(cx, cy, r - 3, 0, Math.PI * 2);
                c.fillStyle = 'rgba(225, 174, 96, 0.28)';
                c.fill();
            }
        } else {
            if (ui.circleBtn && !ui.circleBtn.isReady() && !options._fromListener) {
                ui.circleBtn.addLoadListener(function() {
                    if (typeof options.onReady === 'function') options.onReady();
                    else drawCircleIcon(bitmap, cx, cy, r, kind, copyIconOptions(options, '_fromListener'));
                });
            }
            c.beginPath();
            c.arc(cx, cy, r, 0, Math.PI * 2);
            c.fillStyle = options.active ? 'rgba(241, 219, 178, 0.96)' : 'rgba(248, 238, 215, 0.90)';
            c.fill();
            c.lineWidth = options.active ? 2 : 1.5;
            c.strokeStyle = options.accent || '#7a573b';
            c.stroke();
            c.beginPath();
            c.arc(cx, cy, r - 3, 0, Math.PI * 2);
            c.lineWidth = 0.8;
            c.strokeStyle = 'rgba(138, 102, 70, 0.35)';
            c.stroke();
        }
        var paintedIcon=iconArt(kind);
        if(paintedIcon&&!paintedIcon.isReady()&&!options._fromIconListener){
            paintedIcon.addLoadListener(function(){
                if(typeof options.onReady==='function')options.onReady();
                else drawCircleIcon(bitmap,cx,cy,r,kind,copyIconOptions(options,'_fromIconListener'));
            });
        }
        if(paintedIcon&&paintedIcon.isReady()&&paintedIcon.width>0){
            var fit=Math.min(r*1.30/paintedIcon.width,r*1.30/paintedIcon.height);
            var iw=paintedIcon.width*fit,ih=paintedIcon.height*fit;
            c.drawImage(paintedIcon._canvas||paintedIcon._image,cx-iw/2,cy-ih/2,iw,ih);
            c.restore();
            drawCircleBadgeLabel(bitmap, cx, cy, r, kind, options);
            bitmap._setDirty();return;
        }
        c.strokeStyle = options.ink || '#5a3d28';
        c.fillStyle = options.ink || '#5a3d28';
        c.lineWidth = 1.8;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        if (kind === 'magnifier' || kind === 'inspect') {
            var lr = r * 0.34;
            c.beginPath();
            c.arc(cx - r * 0.10, cy - r * 0.10, lr, 0, Math.PI * 2);
            c.stroke();
            c.beginPath();
            c.moveTo(cx + lr * 0.45, cy + lr * 0.45);
            c.lineTo(cx + r * 0.44, cy + r * 0.44);
            c.stroke();
        } else if (kind === 'journal') {
            var bw = r * 0.42, bh = r * 0.50;
            c.strokeRect(cx - bw, cy - bh, bw * 2, bh * 2);
            c.beginPath();
            c.moveTo(cx, cy - bh);
            c.lineTo(cx, cy + bh);
            c.moveTo(cx - bw * 0.55, cy - bh * 0.3);
            c.lineTo(cx - bw * 0.2, cy - bh * 0.3);
            c.moveTo(cx + bw * 0.2, cy - bh * 0.3);
            c.lineTo(cx + bw * 0.55, cy - bh * 0.3);
            c.stroke();
        } else if (kind === 'scroll') {
            var sw = r * 0.38, sh = r * 0.28;
            c.strokeRect(cx - sw, cy - sh, sw * 2, sh * 2);
            c.beginPath();
            c.moveTo(cx - sw, cy - r * 0.42);
            c.lineTo(cx - sw, cy + r * 0.42);
            c.moveTo(cx + sw, cy - r * 0.42);
            c.lineTo(cx + sw, cy + r * 0.42);
            c.stroke();
        } else if (kind === 'home') {
            c.beginPath();
            c.moveTo(cx - r * 0.46, cy - r * 0.02);
            c.lineTo(cx, cy - r * 0.42);
            c.lineTo(cx + r * 0.46, cy - r * 0.02);
            c.stroke();
            c.strokeRect(cx - r * 0.30, cy - r * 0.02, r * 0.60, r * 0.42);
        } else if (kind === 'back') {
            c.beginPath();
            c.moveTo(cx + r * 0.12, cy - r * 0.14);
            c.lineTo(cx - r * 0.34, cy - r * 0.14);
            c.moveTo(cx - r * 0.12, cy - r * 0.36);
            c.lineTo(cx - r * 0.36, cy - r * 0.14);
            c.lineTo(cx - r * 0.12, cy + r * 0.08);
            c.stroke();
            c.beginPath();
            c.arc(cx + r * 0.10, cy + r * 0.10, r * 0.24, -Math.PI * 0.5, Math.PI * 0.5, false);
            c.lineTo(cx - r * 0.22, cy + r * 0.34);
            c.stroke();
        } else if (kind === 'retry' || kind === 'undo') {
            var ccw = kind === 'undo';
            c.beginPath();
            c.arc(cx, cy, r * 0.38, ccw ? -0.3 : Math.PI * 0.2, ccw ? Math.PI * 1.15 : Math.PI * 1.75, ccw);
            c.stroke();
            var ax = ccw ? cx - r * 0.38 : cx + r * 0.38;
            var ay = cy - r * 0.06;
            c.beginPath();
            c.moveTo(ax - 4, ay - 3);
            c.lineTo(ax, ay + 3);
            c.lineTo(ax + 4, ay - 2);
            c.stroke();
        } else if (kind === 'settings') {
            var gr = r * 0.28;
            c.beginPath();
            c.arc(cx, cy, gr * 0.54, 0, Math.PI * 2);
            c.stroke();
            c.beginPath();
            c.arc(cx, cy, gr, 0, Math.PI * 2);
            c.stroke();
            for (var gi = 0; gi < 6; gi++) {
                var ga = gi * Math.PI / 3;
                c.beginPath();
                c.moveTo(cx + Math.cos(ga) * gr, cy + Math.sin(ga) * gr);
                c.lineTo(cx + Math.cos(ga) * (r * 0.44), cy + Math.sin(ga) * (r * 0.44));
                c.stroke();
            }
        } else if (kind === 'trophy') {
            c.beginPath();
            c.moveTo(cx - r * 0.28, cy - r * 0.34);
            c.lineTo(cx + r * 0.28, cy - r * 0.34);
            c.quadraticCurveTo(cx + r * 0.26, cy + r * 0.08, cx, cy + r * 0.14);
            c.quadraticCurveTo(cx - r * 0.26, cy + r * 0.08, cx - r * 0.28, cy - r * 0.34);
            c.stroke();
            c.beginPath();
            c.moveTo(cx - r * 0.28, cy - r * 0.24);
            c.quadraticCurveTo(cx - r * 0.44, cy - r * 0.22, cx - r * 0.30, cy - r * 0.04);
            c.moveTo(cx + r * 0.28, cy - r * 0.24);
            c.quadraticCurveTo(cx + r * 0.44, cy - r * 0.22, cx + r * 0.30, cy - r * 0.04);
            c.moveTo(cx, cy + r * 0.14);
            c.lineTo(cx, cy + r * 0.34);
            c.moveTo(cx - r * 0.22, cy + r * 0.34);
            c.lineTo(cx + r * 0.22, cy + r * 0.34);
            c.stroke();
        } else if (kind === 'gallery') {
            c.strokeRect(cx - r * 0.38, cy - r * 0.30, r * 0.76, r * 0.60);
            c.beginPath();
            c.moveTo(cx - r * 0.28, cy + r * 0.18);
            c.lineTo(cx - r * 0.06, cy - r * 0.06);
            c.lineTo(cx + r * 0.08, cy + r * 0.10);
            c.lineTo(cx + r * 0.22, cy - r * 0.02);
            c.lineTo(cx + r * 0.30, cy + r * 0.18);
            c.stroke();
        } else if (kind === 'help') {
            c.restore();
            text(bitmap, '？', cx - r, cy - r * 0.72, r * 2, r * 1.44, font.display, Math.round(r * 1.15), options.ink || '#5a3d28', 'center');
            return;
        } else if (options.glyph) {
            c.restore();
            text(bitmap, options.glyph, cx - r, cy - r * 0.72, r * 2, r * 1.44, font.display, Math.round(r * 0.96), options.ink || '#5a3d28', 'center');
            return;
        }
        c.restore();
        drawCircleBadgeLabel(bitmap, cx, cy, r, kind, options);
        bitmap._setDirty();
    }

    function drawSeal(bitmap, caption, cx, cy, size, alpha, scale) {
        var s = (size || 62) * (scale === undefined ? 1 : scale);
        var half = s / 2;
        var c = bitmap._context;
        c.save();
        c.globalAlpha = alpha === undefined ? 1 : alpha;
        c.translate(cx, cy);
        c.rotate(-0.04);
        c.fillStyle = 'rgba(148, 56, 41, 0.90)';
        c.beginPath();
        if (c.roundRect) c.roundRect(-half, -half, s, s, 8);
        else c.rect(-half, -half, s, s);
        c.fill();
        c.strokeStyle = 'rgba(249, 232, 200, 0.72)';
        c.lineWidth = 1.6;
        if (c.roundRect) {
            c.beginPath();
            c.roundRect(-half + 4, -half + 4, s - 8, s - 8, 5);
            c.stroke();
        } else {
            c.strokeRect(-half + 4, -half + 4, s - 8, s - 8);
        }
        c.fillStyle = '#fbf0d8';
        c.font = Math.round(s * 0.36) + 'px ' + font.display;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        if (caption.length >= 2) {
            c.fillText(caption.slice(0, 1), 0, -s * 0.17);
            c.fillText(caption.slice(1, 2), 0, s * 0.19);
        } else {
            c.fillText(caption, 0, 0);
        }
        c.restore();
        bitmap._setDirty();
    }

    function drawCloudWipe(bitmap, progress) {
        var p = Math.max(0, Math.min(1, progress));
        if (p <= 0) return;
        var c = bitmap._context;
        c.save();
        var coverX = -180 + 1320 * Math.min(1, p * 1.15);
        var grad = c.createLinearGradient(coverX - 240, 0, coverX + 180, 0);
        grad.addColorStop(0, 'rgba(241, 229, 202, 0.92)');
        grad.addColorStop(0.65, 'rgba(245, 235, 212, 0.84)');
        grad.addColorStop(1, 'rgba(245, 235, 212, 0)');
        c.fillStyle = grad;
        c.fillRect(0, 0, 960, 720);
        for (var i = 0; i < 5; i++) {
            c.fillStyle = 'rgba(248, 240, 221, ' + (0.34 * Math.sin(p * Math.PI)).toFixed(2) + ')';
            c.beginPath();
            c.ellipse(coverX - 110 + (i % 2) * 48, 90 + i * 135, 190, 82, 0, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
        bitmap._setDirty();
    }

    function drawAchievementBanner(bitmap, chapterId, customTitle, progress, nextCueImg) {
        var p = progress === undefined ? 1 : Math.max(0, Math.min(1, progress));
        var eased = 1 - Math.pow(1 - p, 3);
        var entry = badges()[chapterId] || badges()[6];
        var ui = uiArt();
        var label = customTitle || entry.title;
        var c = bitmap._context;
        var bx = 256, by = 224, bw = 480, bh = 82;
        c.save();
        c.globalAlpha = Math.min(1, p * 1.35);
        var cy = by + bh / 2;
        c.translate(480, cy);
        var sc = 0.94 + 0.06 * eased;
        c.scale(sc, sc);
        c.translate(-480, -cy);

        if (ui.banner && ui.banner.isReady()) {
            c.save();
            c.shadowColor = 'rgba(28, 20, 12, 0.30)';
            c.shadowBlur = 10;
            c.shadowOffsetX = 3;
            c.shadowOffsetY = 6;
            c.drawImage(ui.banner._canvas || ui.banner._image, bx - 14, by - 10, bw + 28, bh + 20);
            c.restore();
        } else {
            // Soft drop shadow
            c.fillStyle = 'rgba(28, 20, 12, 0.28)';
            c.beginPath();
            if (c.roundRect) c.roundRect(bx + 4, by + 6, bw, bh, 8);
            else c.rect(bx + 4, by + 6, bw, bh);
            c.fill();

            // Double-bordered cream rice-paper banner
            c.fillStyle = 'rgba(250, 241, 222, 0.97)';
            c.strokeStyle = '#78583a';
            c.lineWidth = 2.6;
            c.beginPath();
            if (c.roundRect) c.roundRect(bx, by, bw, bh, 8);
            else c.rect(bx, by, bw, bh);
            c.fill();
            c.stroke();

            c.strokeStyle = 'rgba(172, 138, 102, 0.68)';
            c.lineWidth = 1.1;
            c.beginPath();
            if (c.roundRect) c.roundRect(bx + 5, by + 5, bw - 10, bh - 10, 5);
            else c.rect(bx + 5, by + 5, bw - 10, bh - 10);
            c.stroke();
        }

        // Left overlapping emblem
        var ex = bx + 22, ey = cy;
        if (entry.medallion) {
            c.fillStyle = 'rgba(245, 231, 202, 0.98)';
            c.strokeStyle = '#8b6542';
            c.lineWidth = 2.4;
            c.beginPath();
            c.arc(ex, ey, 54, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.strokeStyle = 'rgba(168, 130, 92, 0.60)';
            c.lineWidth = 1.2;
            c.beginPath();
            c.arc(ex, ey, 48, 0, Math.PI * 2);
            c.stroke();
        }
        var pic = entry.pic;
        if (pic && pic.isReady() && pic.height > 0) {
            var maxDim = entry.medallion ? 84 : (chapterId >= 6 ? 144 : 124);
            var fit = Math.min(maxDim / pic.width, maxDim / pic.height);
            var pw = Math.round(pic.width * fit), ph = Math.round(pic.height * fit);
            c.save();
            c.shadowColor = 'rgba(38, 24, 12, 0.28)';
            c.shadowBlur = 6;
            c.shadowOffsetY = 3;
            c.drawImage(pic._canvas || pic._image, ex - pw / 2, ey - ph / 2 - (entry.medallion ? 2 : (chapterId >= 6 ? 4 : 0)), pw, ph);
            c.restore();
        }

        // Single clean line of bold calligraphy — ZERO subtitle or small text clutter
        c.fillStyle = '#3e2d20';
        c.font = '28px ' + font.display;
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('达成印记', bx + 104, cy + 1);

        c.fillStyle = '#9e3323';
        c.font = '34px ' + font.display;
        c.fillText(label, bx + 238, cy);

        if (nextCueImg && nextCueImg.isReady()) {
            var bob = Math.sin(Graphics.frameCount * 0.08) * 2.5;
            c.globalAlpha *= 0.85;
            c.drawImage(nextCueImg._canvas || nextCueImg._image, bx + bw - 34, by + bh - 20 + bob, 16, 9);
        }

        c.restore();
        bitmap._setDirty();
    }

    function drawGroundedMat(bitmap, matImg, x, y, w, h) {
        if (!matImg || !matImg.isReady()) return;
        var c = bitmap._context;
        c.save();
        c.shadowColor = 'rgba(36, 23, 12, 0.42)';
        c.shadowBlur = 10;
        c.shadowOffsetX = 3;
        c.shadowOffsetY = 7;
        c.drawImage(matImg._canvas || matImg._image, x, y, w, h);
        c.restore();
        bitmap._setDirty();
    }

    function drawGroundedItem(bitmap, itemImg, cx, cy, w, h, options) {
        if (!itemImg || !itemImg.isReady()) return;
        options = options || {};
        var c = bitmap._context;
        c.save();
        c.globalAlpha = options.alpha === undefined ? 1 : options.alpha;
        c.translate(cx, cy);
        if (options.rotate) c.rotate(options.rotate);
        if (options.flip) c.scale(-1, 1);
        if (options.shadow !== false) {
            c.shadowColor = 'rgba(38, 25, 12, 0.44)';
            c.shadowBlur = 7;
            c.shadowOffsetX = 3;
            c.shadowOffsetY = 6;
        }
        c.drawImage(itemImg._canvas || itemImg._image, -w / 2, -h / 2, w, h);
        c.restore();
        bitmap._setDirty();
    }

    function drawCloudGuide(bitmap, content, ageMs, maxAgeMs) {
        var dur = maxAgeMs || 3400;
        if (!content || ageMs < 0 || ageMs >= dur) return;
        var fadeOutStart = Math.max(400, dur - 650);
        var alpha = ageMs < 320 ? (ageMs / 320) : (ageMs > fadeOutStart ? Math.max(0, (dur - ageMs) / 650) : 1);
        var offsetY = (1 - Math.min(1, ageMs / 320)) * 10 - Math.max(0, (ageMs - fadeOutStart) / 650) * 8;
        var textStr = String(content);
        var c = bitmap._context;
        c.save();
        var fontSize = 25;
        c.font = fontSize + 'px ' + font.display;
        var measured = c.measureText(textStr).width;
        if (measured > 680) {
            fontSize = 21;
            c.font = fontSize + 'px ' + font.display;
            measured = c.measureText(textStr).width;
        }
        var lines = [textStr];
        if (measured > 680) {
            var splitIdx = textStr.indexOf('——');
            if (splitIdx > 0) lines = [textStr.slice(0, splitIdx), textStr.slice(splitIdx + 2)];
            else {
                var mid = Math.ceil(textStr.length / 2);
                lines = [textStr.slice(0, mid), textStr.slice(mid)];
            }
            measured = Math.max(c.measureText(lines[0]).width, c.measureText(lines[1]).width);
        }
        var w = Math.max(400, Math.min(820, Math.ceil(measured + 132)));
        var h = lines.length > 1 ? 94 : 74;
        var cx = 480;
        var cy = 232 + offsetY;
        var hw = w * 0.5;
        c.globalAlpha = alpha;
        c.save();
        c.shadowColor = 'rgba(255, 250, 238, 0.78)';
        c.shadowBlur = 18;
        c.fillStyle = 'rgba(255, 252, 245, 0.92)';
        var puffs = [
            [0, 0, hw * 0.88, h * 0.48],
            [-hw * 0.48, -2, hw * 0.44, h * 0.42],
            [hw * 0.48, -2, hw * 0.44, h * 0.42],
            [-hw * 0.22, -h * 0.14, hw * 0.36, h * 0.38],
            [hw * 0.22, -h * 0.14, hw * 0.36, h * 0.38],
            [-hw * 0.72, 2, hw * 0.28, h * 0.32],
            [hw * 0.72, 2, hw * 0.28, h * 0.32]
        ];
        c.beginPath();
        for (var i = 0; i < puffs.length; i++) {
            var pf = puffs[i];
            c.moveTo(cx + pf[0] + pf[2], cy + pf[1]);
            c.ellipse(cx + pf[0], cy + pf[1], pf[2], pf[3], 0, 0, Math.PI * 2);
        }
        c.fill();
        var grad = c.createRadialGradient(cx, cy, 12, cx, cy, hw * 0.85);
        grad.addColorStop(0, 'rgba(255, 248, 232, 0.95)');
        grad.addColorStop(0.65, 'rgba(255, 251, 242, 0.72)');
        grad.addColorStop(1, 'rgba(255, 252, 245, 0)');
        c.shadowBlur = 0;
        c.fillStyle = grad;
        c.beginPath();
        c.ellipse(cx, cy, hw * 0.86, h * 0.44, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
        c.fillStyle = '#3e2b1d';
        c.font = fontSize + 'px ' + font.display;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        if (lines.length === 1) {
            c.fillText(lines[0], cx, cy + 1);
        } else {
            c.fillText(lines[0], cx, cy - 13);
            c.fillText(lines[1], cx, cy + 15);
        }
        c.restore();
        bitmap._setDirty();
    }

    // ------------------------------------------------------------------
    // 轻量过场视频：隐藏 <video> 解码，逐帧绘入 960×720 的场景顶层 Sprite。
    // 无音轨；支持淡入淡出、宣纸「跳过」、按键跳过、起播超时兜底与时间轴音效。
    // ------------------------------------------------------------------
    var VIDEO_W = 960;
    var VIDEO_H = 720;
    var VIDEO_FADE_MS = 280;
    var VIDEO_START_LIMIT = 1800;
    var VIDEO_SKIP_RECT = [844, 18, 88, 36];
    var videoSession = null;
    var videoPaperCache = null;
    var videoSkipCache = null;

    function videoClock() {
        return (window.performance && performance.now) ? performance.now() : Date.now();
    }

    function videoEase(t) {
        return t * t * (3 - 2 * t);
    }

    function videoPaper() {
        if (videoPaperCache) return videoPaperCache;
        var bitmap = new Bitmap(VIDEO_W, VIDEO_H);
        var c = bitmap._context;
        var paper = c.createLinearGradient(0, 0, 0, VIDEO_H);
        paper.addColorStop(0, '#f8f1e2');
        paper.addColorStop(0.58, '#f2e8d3');
        paper.addColorStop(1, '#e6d9be');
        c.fillStyle = paper;
        c.fillRect(0, 0, VIDEO_W, VIDEO_H);
        var glow = c.createRadialGradient(VIDEO_W * 0.5, VIDEO_H * 0.44, 90, VIDEO_W * 0.5, VIDEO_H * 0.5, 640);
        glow.addColorStop(0, 'rgba(255,253,247,0.34)');
        glow.addColorStop(0.7, 'rgba(255,253,247,0)');
        glow.addColorStop(1, 'rgba(92,70,46,0.12)');
        c.fillStyle = glow;
        c.fillRect(0, 0, VIDEO_W, VIDEO_H);
        c.strokeStyle = 'rgba(120,96,64,0.16)';
        c.lineWidth = 2;
        c.strokeRect(12, 12, VIDEO_W - 24, VIDEO_H - 24);
        bitmap._setDirty();
        videoPaperCache = bitmap;
        return bitmap;
    }

    function videoSkipArt() {
        if (videoSkipCache) return videoSkipCache;
        var w = VIDEO_SKIP_RECT[2];
        var h = VIDEO_SKIP_RECT[3];
        var bitmap = new Bitmap(w, h);
        var c = bitmap._context;
        c.clearRect(0, 0, w, h);
        c.save();
        c.shadowColor = 'rgba(54,38,24,0.24)';
        c.shadowBlur = 7;
        c.shadowOffsetY = 1;
        c.fillStyle = 'rgba(252,246,233,0.95)';
        c.beginPath();
        if (c.roundRect) c.roundRect(1.5, 1.5, w - 3, h - 3, 7);
        else c.rect(1.5, 1.5, w - 3, h - 3);
        c.fill();
        c.restore();
        c.strokeStyle = 'rgba(124,92,58,0.55)';
        c.lineWidth = 1.2;
        c.beginPath();
        if (c.roundRect) c.roundRect(1.5, 1.5, w - 3, h - 3, 7);
        else c.rect(1.5, 1.5, w - 3, h - 3);
        c.stroke();
        c.strokeStyle = 'rgba(177,124,78,0.35)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(10, h - 7);
        c.lineTo(w - 10, h - 7);
        c.stroke();
        c.fillStyle = '#59422d';
        c.font = '16px ' + font.display;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('跳过', w * 0.5 - 4, h * 0.5 + 0.5);
        c.fillStyle = 'rgba(155,93,66,0.9)';
        c.font = '17px ' + font.display;
        c.fillText('›', w - 13, h * 0.5 - 1);
        bitmap._setDirty();
        videoSkipCache = bitmap;
        return bitmap;
    }

    function videoCueList(raw) {
        var list = [];
        if (!raw) return list;
        function push(at, value) {
            var name = '';
            var volume = 20;
            var kind = 'se';
            if (typeof value === 'string') {
                name = value;
            } else if (Object.prototype.toString.call(value) === '[object Array]') {
                name = value[0];
                if (value[1] !== undefined) volume = value[1];
                if (value[2] !== undefined) kind = value[2];
            } else if (value && typeof value === 'object') {
                name = value.name;
                if (value.volume !== undefined) volume = value.volume;
                kind = value.type || value.kind || 'se';
            }
            if (!name) return;
            at = Number(at);
            if (!isFinite(at) || at < 0) at = 0;
            volume = Number(volume);
            if (!isFinite(volume)) volume = 20;
            list.push({
                at: at,
                name: String(name),
                volume: Math.max(0, Math.min(100, Math.round(volume))),
                type: kind === 'bgs' ? 'bgs' : 'se'
            });
        }
        if (Object.prototype.toString.call(raw) === '[object Array]') {
            for (var i = 0; i < raw.length; i++) {
                var item = raw[i];
                if (Object.prototype.toString.call(item) === '[object Array]') {
                    push(item[0], [item[1], item[2], item[3]]);
                } else if (item && typeof item === 'object') {
                    push(item.at !== undefined ? item.at : (item.time !== undefined ? item.time : item.t), item);
                }
            }
        } else if (typeof raw === 'object') {
            Object.keys(raw).forEach(function(key) {
                push(key, raw[key]);
            });
        }
        list.sort(function(a, b) { return a.at - b.at; });
        return list;
    }

    function videoCue(cue) {
        if (!window.AudioManager) return;
        var params = { name: cue.name, volume: cue.volume, pitch: 100, pan: 0 };
        try {
            if (cue.type === 'bgs') AudioManager.playBgs(params);
            else AudioManager.playSe(params);
        } catch (e) {
            console.warn('HeshengVideo: cue failed', cue.name, e);
        }
    }

    function videoPatchInput(session) {
        if (!window.Input || !window.TouchInput || session._patched) return;
        session._input = {
            isTriggered: Input.isTriggered,
            isPressed: Input.isPressed,
            isCancelled: Input.isCancelled
        };
        session._touch = {
            isTriggered: TouchInput.isTriggered,
            isPressed: TouchInput.isPressed,
            isCancelled: TouchInput.isCancelled,
            isReleased: TouchInput.isReleased
        };
        Input.isTriggered = function() { return false; };
        Input.isPressed = function() { return false; };
        Input.isCancelled = function() { return false; };
        TouchInput.isTriggered = function() { return false; };
        TouchInput.isPressed = function() { return false; };
        TouchInput.isCancelled = function() { return false; };
        TouchInput.isReleased = function() { return false; };
        session._patched = true;
    }

    function videoRestoreInput(session) {
        if (!session._patched) return;
        if (window.Input && session._input) {
            Input.isTriggered = session._input.isTriggered;
            Input.isPressed = session._input.isPressed;
            Input.isCancelled = session._input.isCancelled;
        }
        if (window.TouchInput && session._touch) {
            TouchInput.isTriggered = session._touch.isTriggered;
            TouchInput.isPressed = session._touch.isPressed;
            TouchInput.isCancelled = session._touch.isCancelled;
            TouchInput.isReleased = session._touch.isReleased;
        }
        session._patched = false;
    }

    function videoSkipPressed(session) {
        if (session._input) {
            if (session._input.isTriggered.call(Input, 'ok')) return true;
            if (session._input.isTriggered.call(Input, 'cancel')) return true;
        }
        if (session._touch && session._touch.isTriggered.call(TouchInput)) {
            var x = TouchInput.x;
            var y = TouchInput.y;
            var r = VIDEO_SKIP_RECT;
            if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) return true;
        }
        return false;
    }

    function videoAttach(session) {
        var scene = window.SceneManager ? SceneManager._scene : null;
        if (!scene || !scene.addChild) return false;
        if (session.scene !== scene) {
            if (session.container && session.container.parent) {
                session.container.parent.removeChild(session.container);
            }
            scene.addChild(session.container);
            session.scene = scene;
        } else if (!session.container.parent) {
            scene.addChild(session.container);
        }
        var parent = session.container.parent;
        if (parent && parent.children[parent.children.length - 1] !== session.container) {
            parent.setChildIndex(session.container, parent.children.length - 1);
        }
        return true;
    }

    function videoBuild(session) {
        session.container = new PIXI.Container();
        session.paper = new Sprite(videoPaper());
        session.bitmap = new Bitmap(VIDEO_W, VIDEO_H);
        session.sprite = new Sprite(session.bitmap);
        session.skip = new Sprite(videoSkipArt());
        session.skip.position.set(VIDEO_SKIP_RECT[0], VIDEO_SKIP_RECT[1]);
        session.skip.alpha = 0;
        session.container.addChild(session.paper, session.sprite, session.skip);
        session.container.alpha = 0;
    }

    function videoCreateElement(session) {
        var video = document.createElement('video');
        video.muted = true;
        video.defaultMuted = true;
        video.volume = 0;
        video.playsInline = true;
        video.autoplay = false;
        video.preload = 'auto';
        if (video.setAttribute) {
            video.setAttribute('muted', '');
            video.setAttribute('playsinline', '');
            video.setAttribute('webkit-playsinline', '');
        }
        video.style.cssText = 'position:fixed;left:-10000px;top:0;width:2px;height:2px;opacity:0;pointer-events:none;';
        if (document.body && document.body.appendChild) document.body.appendChild(video);
        else if (document.documentElement) document.documentElement.appendChild(video);
        video.onloadedmetadata = function() {
            if (!session || session.finished) return;
            session.duration = Number(video.duration) || 0;
            videoArmHardStop(session);
        };
        video.onplaying = function() {
            if (!session || session.finished) return;
            session.playStarted = true;
            session.lastProgressAt = videoClock();
            if (session._startTimer) {
                clearTimeout(session._startTimer);
                session._startTimer = null;
            }
            videoArmHardStop(session);
        };
        video.ontimeupdate = function() {
            if (!session || session.finished) return;
            var t = Number(video.currentTime) || 0;
            if (t > session.lastMediaTime + 0.001) {
                session.lastMediaTime = t;
                session.lastProgressAt = videoClock();
            }
            if (!session.duration) session.duration = Number(video.duration) || 0;
        };
        video.onended = function() {
            videoFinish(session, 'ended');
        };
        video.onerror = function() {
            if (!session || session.finished) return;
            if (session.ext === '.webm' && !session.triedMp4) {
                session.triedMp4 = true;
                session.playStarted = false;
                videoLoad(session, '.mp4');
            } else {
                videoFinish(session, 'error');
            }
        };
        return video;
    }

    function videoArmHardStop(session) {
        if (session._hardTimer) {
            clearTimeout(session._hardTimer);
            session._hardTimer = null;
        }
        var span = session.duration > 0 ? session.duration * 1000 + 4000 : 15000;
        span = Math.max(4000, Math.min(30000, span));
        session._hardTimer = window.setTimeout(function() {
            if (!session || videoSession !== session || session.finished) return;
            videoFinish(session, session.playStarted ? 'ended' : 'timeout');
        }, span);
    }

    function videoLoad(session, ext) {
        session.ext = ext;
        if (session._startTimer) {
            clearTimeout(session._startTimer);
            session._startTimer = null;
        }
        if (session._hardTimer) {
            clearTimeout(session._hardTimer);
            session._hardTimer = null;
        }
        var base = session.opts.basePath === undefined ? 'movies/' : String(session.opts.basePath);
        if (base && base.charAt(base.length - 1) !== '/') base += '/';
        var src = session.opts.file ? String(session.opts.file) : base + session.name + ext;
        session.lastMediaTime = 0;
        session.lastProgressAt = videoClock();
        try {
            session.video.src = src;
            session.video.load();
            var promise = session.video.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(function() { session.playRejected = true; });
            }
        } catch (e) {
            videoFinish(session, 'error');
            return;
        }
        session._startTimer = window.setTimeout(function() {
            if (!session || videoSession !== session || session.finished || session.playStarted) return;
            videoFinish(session, 'timeout');
        }, VIDEO_START_LIMIT);
    }

    function videoDraw(session) {
        var video = session.video;
        if (!video || session.finished || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
        var now = videoClock();
        if (now - session.lastDraw < 30) return;
        session.lastDraw = now;
        var c = session.bitmap._context;
        var scale = Math.min(VIDEO_W / video.videoWidth, VIDEO_H / video.videoHeight);
        var dw = Math.round(video.videoWidth * scale);
        var dh = Math.round(video.videoHeight * scale);
        var dx = Math.round((VIDEO_W - dw) / 2);
        var dy = Math.round((VIDEO_H - dh) / 2);
        c.clearRect(0, 0, VIDEO_W, VIDEO_H);
        try {
            c.drawImage(video, 0, 0, video.videoWidth, video.videoHeight, dx, dy, dw, dh);
        } catch (e) {
            return;
        }
        session.bitmap._setDirty();
    }

    function videoFireCues(session) {
        if (!session.cues.length || !session.video) return;
        var t = Number(session.video.currentTime) || 0;
        for (var i = 0; i < session.cues.length; i++) {
            if (session.fired[i]) continue;
            if (session.cues[i].at <= t + 0.015) {
                session.fired[i] = true;
                videoCue(session.cues[i]);
            }
        }
    }

    function videoFinish(session, reason) {
        if (!session || session.finished || session.cleaned) return;
        session.finished = true;
        session.reason = reason;
        if (session._startTimer) {
            clearTimeout(session._startTimer);
            session._startTimer = null;
        }
        if (session.video) {
            try { session.video.pause(); } catch (e) {}
        }
        if (reason === 'ended' || reason === 'skip' || reason === 'stalled') {
            session.fadeOutAt = videoClock();
            session.fadeOutAlpha = session.container ? session.container.alpha : 1;
            session._fadeTimer = window.setTimeout(function() {
                if (session && videoSession === session) videoEnd(session);
            }, VIDEO_FADE_MS + 220);
            return;
        }
        videoEnd(session);
    }

    function videoEnd(session) {
        if (!session || session.cleaned) return;
        session.cleaned = true;
        if (session._startTimer) {
            clearTimeout(session._startTimer);
            session._startTimer = null;
        }
        if (session._hardTimer) {
            clearTimeout(session._hardTimer);
            session._hardTimer = null;
        }
        if (session._fadeTimer) {
            clearTimeout(session._fadeTimer);
            session._fadeTimer = null;
        }
        if (session.container) {
            if (session.container.parent) session.container.parent.removeChild(session.container);
            try { session.container.removeChildren(); } catch (e) {}
        }
        if (session.video) {
            try {
                session.video.onloadedmetadata = null;
                session.video.onplaying = null;
                session.video.ontimeupdate = null;
                session.video.onended = null;
                session.video.onerror = null;
                session.video.pause();
                session.video.removeAttribute('src');
                session.video.load();
            } catch (e) {}
            if (session.video.parentNode) session.video.parentNode.removeChild(session.video);
        }
        videoRestoreInput(session);
        if (session.reason === 'skip') {
            try { if (window.Input && Input.clear) Input.clear(); } catch (e) {}
            try { if (window.TouchInput && TouchInput.clear) TouchInput.clear(); } catch (e) {}
        }
        if (videoSession === session) videoSession = null;
        session.container = null;
        session.paper = null;
        session.bitmap = null;
        session.sprite = null;
        session.skip = null;
        session.video = null;
        var done = session.onDone;
        session.onDone = null;
        if (done) {
            try {
                done();
            } catch (e) {
                console.error('HeshengVideo: onDone failed', e);
            }
        }
    }

    function videoTick() {
        var session = videoSession;
        if (!session || session.cleaned) return;
        var now = videoClock();
        if (!videoAttach(session)) {
            videoFinish(session, 'abort');
            return;
        }
        if (!session.finished) {
            if (videoSkipPressed(session)) {
                videoFinish(session, 'skip');
                return;
            }
            if (!session.playStarted && now - session.startedAt >= VIDEO_START_LIMIT) {
                videoFinish(session, 'timeout');
                return;
            }
            if (session.playStarted) {
                videoDraw(session);
                videoFireCues(session);
                var t = Number(session.video.currentTime) || 0;
                if (session.duration > 0 && t >= session.duration - 0.03 && session.video.ended) {
                    videoFinish(session, 'ended');
                    return;
                }
                if (!session.video.paused && now - session.lastProgressAt > 3200) {
                    videoFinish(session, 'stalled');
                    return;
                }
            }
        }
        if (!session.container) return;
        if (session.fadeOutAt === null) {
            var fadeIn = Math.min(1, (now - session.fadeInAt) / VIDEO_FADE_MS);
            session.container.alpha = videoEase(fadeIn);
            if (session.skip) {
                session.skip.alpha = Math.min(1, Math.max(0, (now - session.fadeInAt - 140) / 220));
            }
        } else {
            var fadeOut = Math.min(1, (now - session.fadeOutAt) / session.fadeDuration);
            session.container.alpha = session.fadeOutAlpha;
            if (session.sprite) session.sprite.alpha = 1 - videoEase(fadeOut);
            if (session.skip) session.skip.alpha = 1 - fadeOut;
            if (fadeOut >= 1) videoEnd(session);
        }
    }

    function videoPlay(name, opts, onDone) {
        if (typeof opts === 'function') {
            onDone = opts;
            opts = {};
        }
        opts = opts || {};
        if (!name || videoSession) return false;
        if (typeof document === 'undefined' || !document.createElement) return false;
        var now = videoClock();
        var session = {
            name: String(name),
            opts: opts,
            onDone: typeof onDone === 'function' ? onDone : null,
            startedAt: now,
            fadeInAt: now,
            fadeOutAt: null,
            fadeOutAlpha: 1,
            fadeDuration: VIDEO_FADE_MS,
            playStarted: false,
            playRejected: false,
            finished: false,
            cleaned: false,
            reason: '',
            duration: 0,
            lastMediaTime: 0,
            lastProgressAt: now,
            cues: videoCueList(opts.cues),
            fired: {},
            scene: null,
            container: null,
            paper: null,
            bitmap: null,
            sprite: null,
            skip: null,
            video: null,
            ext: '.webm',
            triedMp4: false,
            lastDraw: 0,
            _patched: false,
            _input: null,
            _touch: null,
            _startTimer: null,
            _hardTimer: null,
            _fadeTimer: null
        };
        videoSession = session;
        try {
            videoPatchInput(session);
            videoBuild(session);
            videoAttach(session);
            session.video = videoCreateElement(session);
            videoLoad(session, '.webm');
        } catch (e) {
            console.warn('HeshengVideo: could not start', e);
            if (session.video) {
                try { session.video.pause(); } catch (err) {}
                if (session.video.parentNode) session.video.parentNode.removeChild(session.video);
            }
            if (session.container && session.container.parent) session.container.parent.removeChild(session.container);
            videoRestoreInput(session);
            if (videoSession === session) videoSession = null;
            session.finished = true;
            session.cleaned = true;
            var failed = session.onDone;
            session.onDone = null;
            if (failed) {
                try { failed(); } catch (err) { console.error('HeshengVideo: onDone failed', err); }
            }
        }
        return true;
    }

    if (!Scene_Base.prototype._heshengVideoHooked) {
        Scene_Base.prototype._heshengVideoHooked = true;
        var _heshengBaseUpdate = Scene_Base.prototype.update;
        Scene_Base.prototype.update = function() {
            if (videoSession) videoTick();
            return _heshengBaseUpdate.call(this);
        };
    }

    window.HeshengVideo = {
        play: videoPlay,
        isPlaying: function() { return !!videoSession; },
        stop: function() { if (videoSession) videoFinish(videoSession, 'abort'); }
    };

    window.HeshengVisual = {
        font:font, dialogueArt:dialogueArt, portraitFor:portraitFor, badges:badges,
        drawSpeech:drawSpeech, drawTag:drawTag,
        drawCircleIcon:drawCircleIcon, drawSeal:drawSeal, drawCloudWipe:drawCloudWipe,
        drawCloudGuide:drawCloudGuide, wrapLines:lineWrap,
        drawAchievementBanner:drawAchievementBanner,
        drawGroundedMat:drawGroundedMat, drawGroundedItem:drawGroundedItem,
        characterHeight:characterHeight, walkSpeed:walkSpeed, gait:gait, applyActorPose:applyActorPose
    };
}());
