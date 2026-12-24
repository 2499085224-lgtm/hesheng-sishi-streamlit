//=============================================================================
// Hesheng_Audio.js
//=============================================================================

/*:
 * @plugindesc v1.0.0 禾生四时 · 音效多变体随机池（playSeVariant）
 * @author 禾生四时 音频管线 (Tools/audio_ai)
 *
 * @param NoRepeat
 * @desc 1 = 同一条音效的连续两次播放不使用同一个变体；0 = 纯随机
 * @default 1
 *
 * @param SeVolume
 * @desc 全局音效音量系数（0.00 ~ 1.00），乘在每次播放的 volume 上
 * @default 1.00
 *
 * @param Preload
 * @desc 1 = 标题画面加载完成后预解码全部变体，避免首次播放延迟；0 = 懒加载
 * @default 1
 *
 * @param VariantTable
 * @desc 变体表 JSON（留空用内置表）：{"基础名":["基础名","基础名_v2",...]}
 * @default
 *
 * @param TerrainMap
 * @desc 地形标签 -> 脚步材质 的 JSON（留空用内置表）。键是地形标签，值是 stone/soil/mud/wet/puddle。
 * @default
 *
 * @help
 * 两层接口：语义层（推荐，事件里只写"做什么"）与底层 playSeVariant（保留兼容）。
 *
 * 语义层（全部挂在 window.HeshengAudio 上）：
 *
 *   HeshengAudio.ui('click')            界面点击（confirm/open/close/cancel/deny 同理）
 *   HeshengAudio.farm('cut')            农事动作：cut/pick/pour/flail/pat/pack/tamp/stamp/
 *                                       rustle/lift/gate/leak/trough/mallet/scrape/creak/pulley
 *   HeshengAudio.step('mud')            脚步：stone/soil/mud/wet/puddle（默认跟地形标签走）
 *   HeshengAudio.ambience('rain')       环境底声（单路 BGS，随存档恢复）：river/rain/cicada/wind
 *   HeshengAudio.ambienceStop(800)      淡出环境底声
 *   HeshengAudio.bgm('spring')          章节 BGM：title/spring/autumn/ending
 *   HeshengAudio.loopPlay('leak', 'Hesheng_BundLeak', { volume: 60, fadeIn: 600, folder: 'se' })
 *   HeshengAudio.loopStop('leak', 400)  局部循环声（可多路并存，独立淡入淡出）
 *   HeshengAudio.stopLoops(400)         清掉所有局部循环
 *   HeshengAudio.stopAll()              全部停止（切章/回标题时用）
 *
 * 通用参数：{ volume: 0~100, pitch: 50~150, pan: -100~100, cooldown: 毫秒 }
 *
 * 行为：
 *   - 基础名 -> 变体池随机抽一条，NoRepeat=1 时避免连续重复；
 *   - 同一语义可设 cooldown，防止密集触发叠成噪音；
 *   - 脚步跟着角色落脚动画触发，不用定时器，走动提速时自然同步；
 *   - 局部循环声在切场景时自动清理，读档后按存档记录恢复；
 *   - 音量跟随游戏设置（主音量 / 音效 / BGS），改动即时生效；
 *   - 未登记的语义只警告一次，返回 null，不会让事件崩掉。
 *
 * 兼容：MV 1.6.x（AudioManager / DataManager / SceneManager），只做必要的别名包装，
 * 不改引擎原有播放逻辑；playSeVariant 旧用法与返回文件名保持不变。
 */

(function() {
    'use strict';

    var pluginName = 'Hesheng_Audio';
    var parameters = PluginManager.parameters(pluginName);
    var noRepeat = String(parameters['NoRepeat'] || '1') === '1';
    var seScale = Number(parameters['SeVolume'] || '1.00');
    if (isNaN(seScale) || seScale < 0) { seScale = 1.00; }
    var preload = String(parameters['Preload'] || '1') === '1';

    // 内置变体表；由 Tools/audio_ai/build_plugin_table.py 依据实际部署文件重新生成。
    // 键 = 事件里书写的"基础名"，值 = 磁盘上真实存在的文件名数组。
    var VARIANT_TABLE = {
        "Absorb1": ["Absorb1"],
        "Absorb2": ["Absorb2"],
        "Applause1": ["Applause1"],
        "Applause2": ["Applause2"],
        "Attack1": ["Attack1"],
        "Attack2": ["Attack2"],
        "Attack3": ["Attack3"],
        "Battle1": ["Battle1"],
        "Battle2": ["Battle2"],
        "Battle3": ["Battle3"],
        "Bell1": ["Bell1"],
        "Bell2": ["Bell2"],
        "Bell3": ["Bell3"],
        "Blind": ["Blind"],
        "Blow1": ["Blow1"],
        "Blow2": ["Blow2"],
        "Blow3": ["Blow3"],
        "Book1": ["Book1"],
        "Book2": ["Book2"],
        "Break": ["Break"],
        "Buzzer1": ["Buzzer1"],
        "Buzzer2": ["Buzzer2"],
        "Cancel1": ["Cancel1"],
        "Cancel2": ["Cancel2"],
        "Cat": ["Cat"],
        "Chest1": ["Chest1"],
        "Chest2": ["Chest2"],
        "Close1": ["Close1"],
        "Close2": ["Close2"],
        "Close3": ["Close3"],
        "Coin": ["Coin"],
        "Collapse1": ["Collapse1"],
        "Collapse2": ["Collapse2"],
        "Collapse3": ["Collapse3"],
        "Collapse4": ["Collapse4"],
        "Computer": ["Computer"],
        "Cow": ["Cow"],
        "Crash": ["Crash"],
        "Crossbow": ["Crossbow"],
        "Crow": ["Crow"],
        "Cursor1": ["Cursor1"],
        "Cursor2": ["Cursor2"],
        "Damage1": ["Damage1"],
        "Damage2": ["Damage2"],
        "Damage3": ["Damage3"],
        "Damage4": ["Damage4"],
        "Damage5": ["Damage5"],
        "Darkness1": ["Darkness1"],
        "Darkness2": ["Darkness2"],
        "Darkness3": ["Darkness3"],
        "Darkness4": ["Darkness4"],
        "Darkness5": ["Darkness5"],
        "Decision1": ["Decision1"],
        "Decision2": ["Decision2"],
        "Devil1": ["Devil1"],
        "Devil2": ["Devil2"],
        "Disappointment": ["Disappointment"],
        "Dive": ["Dive"],
        "Dog": ["Dog"],
        "Door1": ["Door1"],
        "Door2": ["Door2"],
        "Door3": ["Door3"],
        "Door4": ["Door4"],
        "Down1": ["Down1"],
        "Down2": ["Down2"],
        "Earth1": ["Earth1"],
        "Earth2": ["Earth2"],
        "Earth3": ["Earth3"],
        "Earth4": ["Earth4"],
        "Earth5": ["Earth5"],
        "Electrocardiogram": ["Electrocardiogram"],
        "Equip1": ["Equip1"],
        "Equip2": ["Equip2"],
        "Evasion1": ["Evasion1"],
        "Evasion2": ["Evasion2"],
        "Explosion1": ["Explosion1"],
        "Explosion2": ["Explosion2"],
        "Fall": ["Fall"],
        "Fire1": ["Fire1"],
        "Fire2": ["Fire2"],
        "Fire3": ["Fire3"],
        "Flash1": ["Flash1"],
        "Flash2": ["Flash2"],
        "Frog": ["Frog"],
        "Growl": ["Growl"],
        "Gun1": ["Gun1"],
        "Gun2": ["Gun2"],
        "Hammer": ["Hammer"],
        "Heal1": ["Heal1"],
        "Heal2": ["Heal2"],
        "Heal3": ["Heal3"],
        "Hesheng_AwakeningBird": ["Hesheng_AwakeningBird"],
        "Hesheng_AwakeningThunder": ["Hesheng_AwakeningThunder"],
        "Hesheng_BundGateWater": ["Hesheng_BundGateWater"],
        "Hesheng_BundLeak": ["Hesheng_BundLeak"],
        "Hesheng_BundMud": ["Hesheng_BundMud", "Hesheng_BundMud_v2", "Hesheng_BundMud_v3"],
        "Hesheng_BundMudA": ["Hesheng_BundMudA"],
        "Hesheng_BundMudB": ["Hesheng_BundMudB"],
        "Hesheng_BundTamper": ["Hesheng_BundTamper", "Hesheng_BundTamper_v2", "Hesheng_BundTamper_v3"],
        "Hesheng_BundTamperA": ["Hesheng_BundTamperA"],
        "Hesheng_BundTamperB": ["Hesheng_BundTamperB"],
        "Hesheng_DistantThunder": ["Hesheng_DistantThunder"],
        "Hesheng_FlailHit": ["Hesheng_FlailHit", "Hesheng_FlailHit_v2", "Hesheng_FlailHit_v3", "Hesheng_FlailHit_v4"],
        "Hesheng_FlailHitAlt": ["Hesheng_FlailHitAlt"],
        "Hesheng_Footfall": ["Hesheng_Footfall"],
        "Hesheng_GentleRain": ["Hesheng_GentleRain"],
        "Hesheng_GrainPick": ["Hesheng_GrainPick", "Hesheng_GrainPick_v2", "Hesheng_GrainPick_v3", "Hesheng_GrainPick_v4"],
        "Hesheng_GrainPour": ["Hesheng_GrainPour", "Hesheng_GrainPour_v2", "Hesheng_GrainPour_v3"],
        "Hesheng_GrainPourAlt": ["Hesheng_GrainPourAlt"],
        "Hesheng_GrassRustle": ["Hesheng_GrassRustle", "Hesheng_GrassRustle_v2", "Hesheng_GrassRustle_v3"],
        "Hesheng_MudPack": ["Hesheng_MudPack", "Hesheng_MudPack_v2", "Hesheng_MudPack_v3"],
        "Hesheng_MudStep": ["Hesheng_MudStep", "Hesheng_MudStep_v2", "Hesheng_MudStep_v3", "Hesheng_MudStep_v4"],
        "Hesheng_OxBlocked": ["Hesheng_OxBlocked"],
        "Hesheng_OxPlow": ["Hesheng_OxPlow"],
        "Hesheng_ProloguePourDou": ["Hesheng_ProloguePourDou"],
        "Hesheng_ProloguePromise": ["Hesheng_ProloguePromise"],
        "Hesheng_PrologueRainFlood": ["Hesheng_PrologueRainFlood"],
        "Hesheng_PrologueWindRoom": ["Hesheng_PrologueWindRoom"],
        "Hesheng_RiceCut": ["Hesheng_RiceCut", "Hesheng_RiceCut_v2", "Hesheng_RiceCut_v3", "Hesheng_RiceCut_v4"],
        "Hesheng_SealStamp": ["Hesheng_SealStamp"],
        "Hesheng_SeedThemeSpring": ["Hesheng_SeedThemeSpring"],
        "Hesheng_SoftDeny": ["Hesheng_SoftDeny"],
        "Hesheng_SpringBird": ["Hesheng_SpringBird", "Hesheng_SpringBird_v2"],
        "Hesheng_TroughFlow": ["Hesheng_TroughFlow"],
        "Hesheng_UiClick": ["Hesheng_UiClick", "Hesheng_UiClick_v2", "Hesheng_UiClick_v3"],
        "Hesheng_UiClose": ["Hesheng_UiClose"],
        "Hesheng_UiOpen": ["Hesheng_UiOpen"],
        "Hesheng_WaterLift": ["Hesheng_WaterLift"],
        "Hesheng_WoodCreak": ["Hesheng_WoodCreak"],
        "Hesheng_WoodMallet": ["Hesheng_WoodMallet", "Hesheng_WoodMallet_v2", "Hesheng_WoodMallet_v3"],
        "Hesheng_WoodPulley": ["Hesheng_WoodPulley"],
        "Hesheng_WoodScrape": ["Hesheng_WoodScrape"],
        "Horn": ["Horn"],
        "Horse": ["Horse"],
        "Ice1": ["Ice1"],
        "Ice2": ["Ice2"],
        "Ice3": ["Ice3"],
        "Ice4": ["Ice4"],
        "Ice5": ["Ice5"],
        "Item1": ["Item1"],
        "Item2": ["Item2"],
        "Item3": ["Item3"],
        "Jump1": ["Jump1"],
        "Jump2": ["Jump2"],
        "Key": ["Key"],
        "Knock": ["Knock"],
        "Laser1": ["Laser1"],
        "Laser2": ["Laser2"],
        "Laugh": ["Laugh"],
        "Launch": ["Launch"],
        "Leakage": ["Leakage"],
        "Liquid": ["Liquid"],
        "Load": ["Load"],
        "Machine": ["Machine"],
        "Magic1": ["Magic1"],
        "Magic2": ["Magic2"],
        "Magic3": ["Magic3"],
        "Magic4": ["Magic4"],
        "Miss": ["Miss"],
        "Monster1": ["Monster1"],
        "Monster2": ["Monster2"],
        "Monster3": ["Monster3"],
        "Monster4": ["Monster4"],
        "Monster5": ["Monster5"],
        "Move1": ["Move1"],
        "Move2": ["Move2"],
        "Move3": ["Move3"],
        "Move4": ["Move4"],
        "Move5": ["Move5"],
        "Neon": ["Neon"],
        "Noise": ["Noise"],
        "Open1": ["Open1"],
        "Open2": ["Open2"],
        "Open3": ["Open3"],
        "Open4": ["Open4"],
        "Open5": ["Open5"],
        "Paralyze1": ["Paralyze1"],
        "Paralyze2": ["Paralyze2"],
        "Paralyze3": ["Paralyze3"],
        "Parry": ["Parry"],
        "Phone": ["Phone"],
        "Poison": ["Poison"],
        "Pollen": ["Pollen"],
        "Powerup": ["Powerup"],
        "Push": ["Push"],
        "Raise1": ["Raise1"],
        "Raise2": ["Raise2"],
        "Recovery": ["Recovery"],
        "Reflection": ["Reflection"],
        "Run": ["Run"],
        "Saint1": ["Saint1"],
        "Saint2": ["Saint2"],
        "Saint3": ["Saint3"],
        "Saint4": ["Saint4"],
        "Saint5": ["Saint5"],
        "Sand": ["Sand"],
        "Save": ["Save"],
        "Scream": ["Scream"],
        "Sheep": ["Sheep"],
        "Shop1": ["Shop1"],
        "Shop2": ["Shop2"],
        "Shot1": ["Shot1"],
        "Shot2": ["Shot2"],
        "Shot3": ["Shot3"],
        "Silence": ["Silence"],
        "Siren": ["Siren"],
        "Skill1": ["Skill1"],
        "Skill2": ["Skill2"],
        "Skill3": ["Skill3"],
        "Slash1": ["Slash1"],
        "Slash2": ["Slash2"],
        "Slash3": ["Slash3"],
        "Slash4": ["Slash4"],
        "Slash5": ["Slash5"],
        "Sleep": ["Sleep"],
        "Sound1": ["Sound1"],
        "Sound2": ["Sound2"],
        "Sound3": ["Sound3"],
        "Splash": ["Splash"],
        "Stare": ["Stare"],
        "Starlight": ["Starlight"],
        "Switch1": ["Switch1"],
        "Switch2": ["Switch2"],
        "Switch3": ["Switch3"],
        "Sword1": ["Sword1"],
        "Sword2": ["Sword2"],
        "Sword3": ["Sword3"],
        "Sword4": ["Sword4"],
        "Sword5": ["Sword5"],
        "Teleport": ["Teleport"],
        "Thunder1": ["Thunder1"],
        "Thunder10": ["Thunder10"],
        "Thunder2": ["Thunder2"],
        "Thunder3": ["Thunder3"],
        "Thunder4": ["Thunder4"],
        "Thunder5": ["Thunder5"],
        "Thunder6": ["Thunder6"],
        "Thunder7": ["Thunder7"],
        "Thunder8": ["Thunder8"],
        "Thunder9": ["Thunder9"],
        "Transceiver": ["Transceiver"],
        "Twine": ["Twine"],
        "Up1": ["Up1"],
        "Up2": ["Up2"],
        "Up3": ["Up3"],
        "Up4": ["Up4"],
        "Water1": ["Water1", "Water1_v2", "Water1_v3"],
        "Water2": ["Water2", "Water2_v2"],
        "Water3": ["Water3"],
        "Water4": ["Water4"],
        "Water5": ["Water5"],
        "Wind1": ["Wind1"],
        "Wind2": ["Wind2"],
        "Wind3": ["Wind3"],
        "Wind4": ["Wind4"],
        "Wind5": ["Wind5"],
        "Wind6": ["Wind6"],
        "Wind7": ["Wind7"],
        "Wolf": ["Wolf"],
    };

    function parseCustomTable() {
        var raw = parameters['VariantTable'];
        if (!raw) { return null; }
        try {
            var obj = JSON.parse(raw);
            return (obj && typeof obj === 'object') ? obj : null;
        } catch (e) {
            console.warn(pluginName + ': VariantTable 不是合法 JSON，已忽略');
            return null;
        }
    }

    var customTable = parseCustomTable();
    if (customTable) {
        Object.keys(customTable).forEach(function(key) {
            if (Array.isArray(customTable[key]) && customTable[key].length > 0) {
                VARIANT_TABLE[key] = customTable[key].slice();
            }
        });
    }

    var _lastIndex = {};
    var _lastSize = {};

    function poolFor(baseName) {
        var pool = VARIANT_TABLE[baseName];
        if (Array.isArray(pool) && pool.length > 0) { return pool; }
        return [baseName];
    }

    function drawIndex(baseName, size) {
        if (size <= 1) { return 0; }
        var last = _lastIndex[baseName];
        var lastSize = _lastSize[baseName];
        var idx = Math.floor(Math.random() * size);
        if (noRepeat && idx === last && lastSize === size) {
            // 连续两次不落同一条：在剩下的 size-1 条里重新抽
            idx = (last + 1 + Math.floor(Math.random() * (size - 1))) % size;
        }
        _lastIndex[baseName] = idx;
        _lastSize[baseName] = size;
        return idx;
    }

    // 兼容两种写法：
    //   playSeVariant(base, { volume, pitch, pan })
    //   playSeVariant(base, count, volume, pitchMin, pitchMax)   —— AUDIO_PIPELINE.md 第 4 节
    function playSeVariant(baseName, options, volume, pitchMin, pitchMax) {
        if (!baseName) { return null; }
        var opts = options;
        if (typeof opts === 'number') {
            var count = Math.max(1, Math.floor(opts));
            opts = { count: count, volume: volume };
            if (pitchMin !== undefined && pitchMin !== null) { opts.pitchMin = pitchMin; }
            if (pitchMax !== undefined && pitchMax !== null) { opts.pitchMax = pitchMax; }
        }
        opts = opts || {};
        var pool = poolFor(baseName);
        if (opts.count) { pool = pool.slice(0, Math.max(1, Math.min(pool.length, Math.floor(opts.count)))); }
        var name = pool[drawIndex(baseName, pool.length)];
        var volumeValue = (opts.volume === undefined || opts.volume === null) ? 90 : Number(opts.volume);
        if (isNaN(volumeValue)) { volumeValue = 90; }
        volumeValue = Math.max(0, Math.min(100, Math.round(volumeValue * seScale)));
        var pMin = (opts.pitchMin === undefined || opts.pitchMin === null) ? null : Number(opts.pitchMin);
        var pMax = (opts.pitchMax === undefined || opts.pitchMax === null) ? null : Number(opts.pitchMax);
        var pitch = (opts.pitch === undefined || opts.pitch === null) ? 100 : Number(opts.pitch);
        if (pMin !== null && pMax !== null && !isNaN(pMin) && !isNaN(pMax)) {
            var lo = Math.min(pMin, pMax), hi = Math.max(pMin, pMax);
            pitch = Math.round(lo + Math.random() * (hi - lo));
        }
        var se = {
            name: name,
            volume: volumeValue,
            pitch: pitch,
            pan: (opts.pan === undefined || opts.pan === null) ? 0 : Number(opts.pan)
        };
        if (isNaN(se.pitch)) { se.pitch = 100; }
        if (isNaN(se.pan)) { se.pan = 0; }
        // 这里已经抽好变体，加标记让全局接管不要再随机一次（否则会抽到池外并打乱防连播）
        se.variant = false;
        AudioManager.playSe(se);
        return se.name;
    }

    function variantNames() {
        var names = [];
        Object.keys(VARIANT_TABLE).forEach(function(key) {
            VARIANT_TABLE[key].forEach(function(n) {
                if (names.indexOf(n) < 0) { names.push(n); }
            });
        });
        return names;
    }

    function preloadVariants() {
        if (typeof AudioManager.createBuffer !== 'function') { return; }
        var names = variantNames(), index = 0;
        var web = window.location && /^https?:$/.test(window.location.protocol);
        function warm() {
            // 本地 HTTP 测试时让首屏、过场请求先走，避免一次挤入整组音效。
            if (web && window.navigator && navigator.onLine === false) { return; }
            var limit = web ? Math.min(index + 3, names.length) : names.length;
            while (index < limit) {
                var name = names[index++];
                try {
                    AudioManager.createBuffer('se', name);
                } catch (e) {
                    console.warn(pluginName + ': 预载失败 ' + name + ' (' + e.message + ')');
                }
            }
            if (index < names.length) { setTimeout(warm, 90); }
        }
        if (web) { setTimeout(warm, 550); }
        else { warm(); }
    }

    //=========================================================================
    // 语义化音频层（v1.1）
    // 目标：事件里只写"做什么"，不写文件名；同时保留 playSeVariant 旧接口。
    //=========================================================================

    // ---- 语义 -> 基础名。基础名经变体表抽签，未登记的按单条处理。
    var SEMANTIC = {
        ui: {
            click: 'Hesheng_UiClick',
            confirm: 'Hesheng_UiOpen',
            cancel: 'Hesheng_SoftDeny',
            open: 'Hesheng_UiOpen',
            close: 'Hesheng_UiClose',
            deny: 'Hesheng_SoftDeny'
        },
        farm: {
            cut: 'Hesheng_RiceCut',
            pick: 'Hesheng_GrainPick',
            pour: 'Hesheng_GrainPour',
            flail: 'Hesheng_FlailHit',
            pat: 'Hesheng_MudPack',
            pack: 'Hesheng_BundMud',
            tamp: 'Hesheng_BundTamper',
            stamp: 'Hesheng_SealStamp',
            rustle: 'Hesheng_GrassRustle',
            lift: 'Hesheng_WaterLift',
            gate: 'Hesheng_BundGateWater',
            leak: 'Hesheng_BundLeak',
            trough: 'Hesheng_TroughFlow',
            mallet: 'Hesheng_WoodMallet',
            scrape: 'Hesheng_WoodScrape',
            creak: 'Hesheng_WoodCreak',
            pulley: 'Hesheng_WoodPulley'
        },
        // 脚步按地面材质分；缺素材的先用最接近的占位（石板缺，退到干土闷响；
        // 浅水用 Water1）。补齐后只改这张表，事件里不用动。
        step: {
            stone: 'Hesheng_BundTamper',
            soil: 'Hesheng_BundTamper',
            mud: 'Hesheng_MudStep',
            wet: 'Hesheng_MudStep',
            puddle: 'Water1'
        },
        ambience: {
            river: 'Hesheng_RiverAmbience',
            rain: 'Hesheng_RainLoop',
            cicada: 'Hesheng_SummerCicada',
            wind: 'Hesheng_FieldWind'
        },
        bgm: {
            title: 'Hesheng_TitleTheme',
            spring: 'Hesheng_OrientalSpring',
            autumn: 'Hesheng_AutumnHarvest',
            ending: 'Hesheng_EndingWarm'
        }
    };

    var _cooldownAt = {};
    var _loops = {};          // key -> {source, gain, name, volume}
    var _pendingLoops = {};   // key -> true：等解码重试中，stop 时要能取消
    var _missingWarned = {};

    function nowMs() {
        return (typeof performance !== 'undefined' && performance.now)
            ? performance.now() : Date.now();
    }

    function pickFrom(group, key) {
        var table = SEMANTIC[group] || {};
        var base = table[key];
        if (!base) {
            if (!_missingWarned[group + '.' + key]) {
                _missingWarned[group + '.' + key] = true;
                console.warn(pluginName + ': 未登记的语义 ' + group + '.' + key);
            }
            return null;
        }
        var pool = poolFor(base);
        return pool[drawIndex(base, pool.length)];
    }

    function cooled(key, ms) {
        if (!ms || ms <= 0) { return false; }
        var now = nowMs();
        var last = _cooldownAt[key] || 0;
        if (now - last < ms) { return true; }
        _cooldownAt[key] = now;
        return false;
    }

    function playGroup(group, key, options) {
        var opts = options || {};
        var name = opts.name || pickFrom(group, key);
        if (!name) { return null; }
        if (cooled(group + '.' + key, opts.cooldown)) { return null; }
        return playSeVariant(name, opts);
    }

    // ---- 音量：跟随游戏设置里的主音量 / 音效音量 / BGS 音量
    function masterScale() {
        var v = Number(AudioManager.masterVolume);
        return isNaN(v) ? 1 : Math.max(0, Math.min(1, v / 100));
    }

    function bgsScale() {
        var v = Number(AudioManager.bgsVolume);
        return isNaN(v) ? 1 : Math.max(0, Math.min(1, v / 100));
    }

    // ---- 局部循环声（可多个同时存在，各自音量/淡入淡出）
    function audioContext() {
        // MV 1.6.1 的 WebAudio 上下文挂在 WebAudio 上，AudioManager._context 并不存在；
        // 早先只认 AudioManager._context，桩件测试能过、实机却拿不到上下文（循环声静默）。
        var ctx = (window.WebAudio && window.WebAudio._context) || AudioManager._context;
        return (ctx && typeof ctx.createBufferSource === 'function') ? ctx : null;
    }

    function loopTargetVolume(volume) {
        var v = (volume === undefined || volume === null) ? 70 : Number(volume);
        if (isNaN(v)) { v = 70; }
        return Math.max(0, Math.min(1, v / 100)) * masterScale() * bgsScale();
    }

    function loopStop(key, fadeMs) {
        delete _pendingLoops[key];   // 还在等解码的那一路也要取消
        var rec = _loops[key];
        if (!rec) { return false; }
        delete _loops[key];
        var ctx = audioContext();
        var fade = Math.max(0, Number(fadeMs === undefined ? 400 : fadeMs)) / 1000;
        try {
            if (ctx && rec.gain && fade > 0) {
                var t = ctx.currentTime;
                rec.gain.gain.cancelScheduledValues(t);
                rec.gain.gain.setValueAtTime(rec.gain.gain.value, t);
                rec.gain.gain.linearRampToValueAtTime(0, t + fade);
                rec.source.stop(t + fade + 0.02);
            } else {
                rec.source.stop(0);
            }
        } catch (e) { /* 已停止或上下文关闭，忽略 */ }
        return true;
    }

    // 自己解码并缓存循环声缓冲。MV 1.6.1 的 AudioManager.createBuffer 返回的是
    // WebAudio 包装对象（不是 AudioBuffer），直接塞给 createBufferSource 会抛
    // "Failed to convert value to 'AudioBuffer'"；而且它不复用缓存，每次都要重下。
    var _loopBuffers = {};

    function loopBufferUrl(name, folder) {
        var ext = (typeof AudioManager.audioFileExt === 'function') ? AudioManager.audioFileExt() : '.ogg';
        return ('audio/' + (folder || 'bgs') + '/') + encodeURIComponent(name) + ext;
    }

    function fetchLoopBuffer(name, folder, onReady) {
        var cacheKey = (folder || 'bgs') + '/' + name;
        if (_loopBuffers[cacheKey]) { onReady(_loopBuffers[cacheKey]); return; }
        var ctx = audioContext();
        if (!ctx) { onReady(null); return; }
        var xhr = new XMLHttpRequest();
        xhr.open('GET', loopBufferUrl(name, folder), true);
        xhr.responseType = 'arraybuffer';
        xhr.onload = function() {
            if (xhr.status < 200 || xhr.status >= 300) { onReady(null); return; }
            try {
                var copy = xhr.response.slice(0);
                ctx.decodeAudioData(copy, function(buffer) {
                    _loopBuffers[cacheKey] = buffer;
                    onReady(buffer);
                }, function() { onReady(null); });
            } catch (e) { onReady(null); }
        };
        xhr.onerror = function() { onReady(null); };
        xhr.send();
    }

    function startLoop(key, name, buffer, opts, ctx) {
        var source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        var gain = ctx.createGain();
        var target = loopTargetVolume(opts.volume);
        var fadeIn = Math.max(0, Number(opts.fadeIn === undefined ? 800 : opts.fadeIn)) / 1000;
        gain.gain.value = 0;
        source.connect(gain);
        gain.connect((window.WebAudio && window.WebAudio._masterGain) || AudioManager._masterGain || ctx.destination);
        source.start(0);
        if (fadeIn > 0) {
            gain.gain.linearRampToValueAtTime(target, ctx.currentTime + fadeIn);
        } else {
            gain.gain.value = target;
        }
        _loops[key] = { source: source, gain: gain, name: name, volume: target };
        return name;
    }

    function loopPlay(key, baseName, options) {
        if (!key || !baseName) { return null; }
        var opts = options || {};
        var ctx = audioContext();
        if (!ctx) { return null; }
        var name = poolFor(baseName)[drawIndex(baseName, poolFor(baseName).length)];
        var folder = opts.folder || 'bgs';
        var cached = _loopBuffers[folder + '/' + name];
        if (cached) {
            if (_loops[key]) { loopStop(key, opts.crossfade === undefined ? 200 : opts.crossfade); }
            return startLoop(key, name, cached, opts, ctx);
        }
        // 缓冲还没解码好：登记为 pending，解码完再起；期间切场景或 loopStop 就放弃。
        var sceneAtCall = (typeof SceneManager === 'object' && SceneManager) ? SceneManager._scene : null;
        _pendingLoops[key] = true;
        fetchLoopBuffer(name, folder, function(buffer) {
            if (!_pendingLoops[key]) { return; }
            delete _pendingLoops[key];
            if (!buffer) { return; }
            if (typeof SceneManager === 'object' && SceneManager && SceneManager._scene !== sceneAtCall) { return; }
            var c = audioContext();
            if (!c) { return; }
            if (_loops[key]) { loopStop(key, 200); }
            startLoop(key, name, buffer, opts, c);
        });
        return name;
    }

    // 引擎里改 BGS 音量时，让自定义循环同步
    if (typeof AudioManager.updateBgsVolume === 'function') {
        var _updateBgsVolume = AudioManager.updateBgsVolume;
        AudioManager.updateBgsVolume = function() {
            _updateBgsVolume.call(this);
            Object.keys(_loops).forEach(function(key) {
                var rec = _loops[key];
                if (rec && rec.gain) {
                    rec.gain.gain.value = rec.volume * bgsScale();
                }
            });
        };
    }

    // ---- 环境底声：走引擎原生 BGS（自带存读档与音量联动）
    function ambience(key, options) {
        var opts = options || {};
        var name = opts.name || SEMANTIC.ambience[key];
        if (!name) { return null; }
        var volume = (opts.volume === undefined || opts.volume === null) ? 80 : Number(opts.volume);
        if (isNaN(volume)) { volume = 80; }
        if (opts.rememberSave !== false && typeof $gameSystem === 'object' && $gameSystem) {
            $gameSystem._heshengAmbience = { key: key, name: name };
        }
        AudioManager.playBgs({ name: name, volume: volume, pitch: 100, pan: 0 });
        if (opts.fadeIn !== 0) { AudioManager.fadeInBgs((opts.fadeIn === undefined ? 1200 : opts.fadeIn) / 1000); }
        return name;
    }

    function ambienceStop(fadeMs) {
        if (typeof $gameSystem === 'object' && $gameSystem) { $gameSystem._heshengAmbience = null; }
        var fade = (fadeMs === undefined) ? 800 : fadeMs;
        if (fade > 0) { AudioManager.fadeOutBgs(fade / 1000); } else { AudioManager.stopBgs(); }
    }

    // ---- BGM：优先用现成 Suno 原曲，统一走 MV 的 BGM 通道
    function bgm(key, options) {
        var opts = options || {};
        var name = opts.name || SEMANTIC.bgm[key];
        if (!name) { return null; }
        var volume = (opts.volume === undefined || opts.volume === null) ? 80 : Number(opts.volume);
        if (isNaN(volume)) { volume = 80; }
        if (AudioManager.isCurrentBgm && AudioManager.isCurrentBgm(name, volume, 100, 0)) { return name; }
        AudioManager.playBgm({ name: name, volume: volume, pitch: 100, pan: 0 });
        if (opts.fadeIn) { AudioManager.fadeInBgm(opts.fadeIn / 1000); }
        return name;
    }

    function bgmStop(fadeMs) {
        var fade = (fadeMs === undefined) ? 1000 : fadeMs;
        if (fade > 0) { AudioManager.fadeOutBgm(fade / 1000); } else { AudioManager.stopBgm(); }
    }

    function stopAll() {
        Object.keys(_loops).forEach(function(key) { loopStop(key, 200); });
        AudioManager.stopBgs();
        AudioManager.stopBgm();
    }

    // ---- 存档：把正在播的局部循环记在 $gameSystem 上，读档后自动恢复
    function rememberLoops() {
        if (typeof $gameSystem !== 'object' || !$gameSystem) { return; }
        var list = [];
        Object.keys(_loops).forEach(function(key) {
            list.push({ key: key, name: _loops[key].name });
        });
        $gameSystem._heshengLoops = list;
    }

    function restoreLoops() {
        if (typeof $gameSystem !== 'object' || !$gameSystem) { return; }
        var list = $gameSystem._heshengLoops || [];
        list.forEach(function(item) {
            if (item && item.key && item.name) { loopPlay(item.key, item.name, { fadeIn: 400 }); }
        });
    }

    if (typeof DataManager.extractSaveContents === 'function') {
        var _extractSaveContents = DataManager.extractSaveContents;
        DataManager.extractSaveContents = function(contents) {
            _extractSaveContents.call(this, contents);
            Object.keys(_loops).forEach(function(key) { loopStop(key, 0); });
            restoreLoops();
        };
    }
    if (typeof DataManager.makeSaveContents === 'function') {
        var _makeSaveContents = DataManager.makeSaveContents;
        DataManager.makeSaveContents = function() {
            rememberLoops();
            return _makeSaveContents.call(this);
        };
    }

    // ---- 切场景：只清理"局部循环声"，BGM/BGS 交给引擎原有逻辑
    if (typeof SceneManager.goto === 'function') {
        var _SceneManager_goto = SceneManager.goto;
        SceneManager.goto = function(sceneClass) {
            Object.keys(_loops).forEach(function(key) { loopStop(key, 200); });
            _cooldownAt = {};
            return _SceneManager_goto.call(this, sceneClass);
        };
    }

    // ---- 脚步：跟着走路的落脚动画触发（不是定时器）
    // 地形标签 -> 材质，可在插件参数 TerrainMap 里改，默认对应本项目的地形标签表。
    var TERRAIN_SURFACE = (function() {
        var raw = parameters['TerrainMap'];
        if (!raw) { return { 1: 'stone', 2: 'soil', 3: 'mud', 4: 'wet', 5: 'puddle' }; }
        try {
            var obj = JSON.parse(raw);
            return (obj && typeof obj === 'object') ? obj : {};
        } catch (e) {
            console.warn(pluginName + ': TerrainMap 不是合法 JSON，用默认表');
            return { 1: 'stone', 2: 'soil', 3: 'mud', 4: 'wet', 5: 'puddle' };
        }
    })();

    function surfaceUnderPlayer() {
        try {
            if (typeof $gameMap === 'undefined' || !$gameMap || typeof $gamePlayer === 'undefined') { return 'soil'; }
            var tag = $gameMap.terrainTag($gamePlayer.x, $gamePlayer.y);
            return TERRAIN_SURFACE[String(tag)] || 'soil';
        } catch (e) {
            return 'soil';
        }
    }

    var STEP_GAP_MS = 90;

    function step(surface, options) {
        var opts = options || {};
        var key = surface || 'soil';
        var volume = (opts.volume === undefined || opts.volume === null) ? 45 : Number(opts.volume);
        return playGroup('step', key, {
            volume: volume,
            pitch: (opts.pitch === undefined) ? (92 + Math.random() * 12) : opts.pitch,
            pan: opts.pan,
            cooldown: (opts.cooldown === undefined) ? STEP_GAP_MS : opts.cooldown
        });
    }

    if (typeof Game_CharacterBase !== 'undefined' && Game_CharacterBase.prototype.updatePattern) {
        var _updatePattern = Game_CharacterBase.prototype.updatePattern;
        Game_CharacterBase.prototype.updatePattern = function() {
            var before = this._pattern;
            _updatePattern.call(this);
            if (this._pattern === before) { return; }
            if (typeof $gamePlayer === 'undefined' || this !== $gamePlayer) { return; }
            if (!this.isMoving()) { return; }
            // 动画 0/1/2 三帧：只在"落脚"那一帧（中间帧）发声，避免一步两声
            if (this._pattern !== 1) { return; }
            step(surfaceUnderPlayer(), { volume: 45 });
        };
    }

    //=========================================================================
    // 全局接管 AudioManager.playSe：老插件直接写死文件名（Hesheng_MudStep 等），
    // 只要这个基础名在变体池里有多条，就在真正播放前换成随机一条。
    // 这样 Hesheng_FirstWalk / Hesheng_Bund / Hesheng_Extras 等既有调用不用改一行代码，
    // 也不会再有"每次都是同一条"的重复感；se.variant === false 可显式退出。
    //=========================================================================
    var _audioPlaySe = AudioManager.playSe;
    if (typeof _audioPlaySe === 'function') {
        AudioManager.playSe = function(se) {
            if (se && se.name && se.variant !== false) {
                var pool = VARIANT_TABLE[se.name];
                if (pool && pool.length > 1) {
                    var picked = pool[drawIndex(se.name, pool.length)];
                    if (picked !== se.name) {
                        se = Object.assign({}, se, { name: picked });
                    }
                }
            }
            return _audioPlaySe.call(this, se);
        };
    }

    //=========================================================================
    // BGM 乐句循环：已做无缝循环版的曲子，播放时自动换成 <原名>_loop。
    // 原曲文件保持不动（Suno 母带），没做循环版的照旧整段播放。
    //=========================================================================
    var BGM_LOOPS = {
        'Hesheng_TitleTheme': 'Hesheng_TitleTheme_loop',
        'Hesheng_OrientalSpring': 'Hesheng_OrientalSpring_loop',
        'Hesheng_AutumnHarvest': 'Hesheng_AutumnHarvest_loop',
        'Hesheng_EndingWarm': 'Hesheng_EndingWarm_loop'
    };

    function loopedBgmName(name) {
        return (name && BGM_LOOPS[name]) ? BGM_LOOPS[name] : name;
    }

    var _audioPlayBgm = AudioManager.playBgm;
    if (typeof _audioPlayBgm === 'function') {
        AudioManager.playBgm = function(bgm, pos) {
            if (bgm && bgm.name) {
                var mapped = loopedBgmName(bgm.name);
                if (mapped !== bgm.name) { bgm = Object.assign({}, bgm, { name: mapped }); }
            }
            return _audioPlayBgm.call(this, bgm, pos);
        };
    }

    var _audioIsCurrentBgm = AudioManager.isCurrentBgm;
    if (typeof _audioIsCurrentBgm === 'function') {
        AudioManager.isCurrentBgm = function(bgm, volume, pitch, pan) {
            if (bgm && bgm.name) {
                var mapped = loopedBgmName(bgm.name);
                if (mapped !== bgm.name) { bgm = { name: mapped, volume: bgm.volume, pitch: bgm.pitch, pan: bgm.pan }; }
            }
            return _audioIsCurrentBgm.call(this, bgm, volume, pitch, pan);
        };
    }

    // ---- 对话：开窗 / 翻页各一声很轻的纸页感点击（默认 11 / 8，不抢台词）
    var DIALOGUE_OPEN_VOLUME = 11;
    var DIALOGUE_PAGE_VOLUME = 8;

    function dialogue(volume) {
        var v = (volume === undefined || volume === null) ? DIALOGUE_OPEN_VOLUME : Number(volume);
        if (isNaN(v)) { v = DIALOGUE_OPEN_VOLUME; }
        return playSeVariant('Hesheng_UiClick', { volume: v });
    }

    if (typeof Window_Message === 'object' && Window_Message && Window_Message.prototype) {
        var _wmStartMessage = Window_Message.prototype.startMessage;
        if (typeof _wmStartMessage === 'function') {
            Window_Message.prototype.startMessage = function() {
                dialogue(DIALOGUE_OPEN_VOLUME);
                return _wmStartMessage.apply(this, arguments);
            };
        }
        var _wmUpdateInput = Window_Message.prototype.updateInput;
        if (typeof _wmUpdateInput === 'function') {
            Window_Message.prototype.updateInput = function() {
                var before = this._textState;
                var result = _wmUpdateInput.apply(this, arguments);
                var tapped = (typeof Input === 'object' && Input.isTriggered &&
                    (Input.isTriggered('ok') || Input.isTriggered('cancel'))) ||
                    (typeof TouchInput === 'object' && TouchInput.isTriggered && TouchInput.isTriggered());
                if (before === 'waiting' && this._textState !== 'waiting' && tapped) {
                    dialogue(DIALOGUE_PAGE_VOLUME);
                }
                return result;
            };
        }
    }

    window.playSeVariant = playSeVariant;
    window.HeshengAudio = {
        // 旧接口
        playSeVariant: playSeVariant,
        variantNames: variantNames,
        table: VARIANT_TABLE,
        // 语义化接口
        ui: function(action, options) { return playGroup('ui', action || 'click', options); },
        farm: function(action, options) { return playGroup('farm', action, options); },
        step: step,
        ambience: ambience,
        ambienceStop: ambienceStop,
        bgm: bgm,
        bgmStop: bgmStop,
        loopPlay: function(key, name, options) { return loopPlay(key, name, options); },
        loopStop: loopStop,
        dialogue: dialogue,
        stopLoops: function(fadeMs) {
            Object.keys(_loops).forEach(function(key) { loopStop(key, fadeMs === undefined ? 400 : fadeMs); });
        },
        stopAll: stopAll,
        // 调试
        semantic: SEMANTIC,
        terrainSurface: surfaceUnderPlayer,
        activeLoops: function() { return Object.keys(_loops); }
    };
    AudioManager.playSeVariant = playSeVariant;

    if (preload) {
        var _Scene_Boot_start = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function() {
            _Scene_Boot_start.call(this);
            preloadVariants();
        };
    }
})();