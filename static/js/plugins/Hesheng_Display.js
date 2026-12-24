/*:
 * @plugindesc Keeps the game canvas centered and proportionally fitted to the window.
 */
(function () {
    'use strict';

    Graphics._defaultStretchMode = function () {
        return true;
    };

    Graphics._switchStretchMode = function () {
        this._stretchEnabled = true;
        this._updateAllElements();
    };

    // 桌面版只有一个游戏窗口。重复双击时召回原窗口，保留当前进度。
    if (typeof nw === 'undefined' || !nw.App || !nw.Window) return;
    var gameWindow = nw.Window.get();
    var minimized = false;
    gameWindow.on('minimize', function () { minimized = true; });
    gameWindow.on('restore', function () { minimized = false; });
    nw.App.on('open', function () {
        gameWindow.show();
        if (minimized) gameWindow.restore();
        gameWindow.focus();
    });
    // 关掉唯一窗口时一并退出宿主，避免无窗口进程继续占用单实例。
    gameWindow.on('close', function () {
        nw.App.quit();
    });
}());
