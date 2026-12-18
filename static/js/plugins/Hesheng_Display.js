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
}());
