/*!
 * StampMark v1.1.0 - 日付印や認印の見た目を、画面と印刷に出すライブラリ
 * Copyright (c) 2026 門王 (https://monou.jp)
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * 3. Neither the name of the copyright holder nor the names of its
 *    contributors may be used to endorse or promote products derived from
 *    this software without specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
(function (root, factory) {
    'use strict';
    var api = factory(root);
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.StampMark = api;
})(typeof window !== 'undefined' ? window : this, function (window) {
    'use strict';

    var document = window && window.document;
    var VERSION = '1.1.0';
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    // null / undefined は上書きしない。__proto__ などの特別なキーは無視する
    function extend(to, from) {
        for (var k in from) if (has(from, k) && from[k] != null && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') to[k] = from[k];
        return to;
    }
    function fail(msg) { throw new Error('StampMark: ' + msg); }

    var COLOR = '#c8261c', FONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","BIZ UDPMincho","MS PMincho","Noto Serif JP","Noto Serif CJK JP",serif';
    var TYPES = { name: 1, date: 1, square: 1, label: 1 }, FORMATS = { short: 1, wareki: 1, era: 1, iso: 1 };
    // 色として受け付ける形。属性値に入れるので、引用符や括弧の入れ子は通さない
    var COLOR_RE = /^(#[0-9a-f]{3,8}|[a-z]+|(rgba?|hsla?)\([\d\s.,%\/a-z]+\)|var\(--[\w-]+\))$/i;
    var SIZE_RE = /^\d+(\.\d+)?(mm|cm|px|pt|em|rem)?$/;
    // 元号。開始日（この日から）と頭文字
    var ERAS = [[20190501, 2018, 'R'], [19890108, 1988, 'H'], [19261225, 1925, 'S'], [19120730, 1911, 'T'], [18680125, 1867, 'M']];

    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function chars(s) { return Array.from(String(s == null ? '' : s).replace(/[\s　]+/g, '')); }
    function num(n) { return String(Math.round(n * 100) / 100); }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

    /**
     * 日付の書き方。
     * short（'26.12.23） / wareki（8.12.23・令和のみ） / era（R8.12.23・明治以降） / iso（2026-12-23）
     * v は '2026-12-23' の形の文字列か Date。日付の形でない文字列は、そのまま返す
     */
    function dateText(v, style) {
        if (style != null && style !== '' && !has(FORMATS, style)) fail('format は short / wareki / era / iso のどれかです: ' + style);
        var y, mo, d;
        if (v instanceof Date || Object.prototype.toString.call(v) === '[object Date]') {
            if (isNaN(v.getTime())) fail('正しくない Date です');
            y = v.getFullYear(); mo = v.getMonth() + 1; d = v.getDate();
        } else {
            var m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?!\d)/.exec(v === 'today' || v === '' || v == null ? today() : String(v));
            if (!m) return String(v);
            y = +m[1]; mo = +m[2]; d = +m[3];
            var t = new Date(Date.UTC(y, mo - 1, d));
            if (t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) fail('存在しない日付です: ' + v);
        }
        var key = y * 10000 + mo * 100 + d;
        if (style === 'wareki') {
            if (key < 20190501) fail('wareki は令和（2019-05-01）以降に対応しています。それより前は era を使ってください');
            return (y - 2018) + '.' + mo + '.' + d;
        }
        if (style === 'era') {
            for (var i = 0; i < ERAS.length; i++) if (key >= ERAS[i][0]) return ERAS[i][2] + (y - ERAS[i][1]) + '.' + mo + '.' + d;
            fail('era は明治（1868-01-25）以降に対応しています');
        }
        return style === 'iso' ? y + '-' + pad(mo) + '-' + pad(d) : "'" + String(y).slice(2) + '.' + mo + '.' + d;
    }
    // 日本時間の今日（YYYY-MM-DD）
    function today() { return new Date(Date.now() + 324e5).toISOString().slice(0, 10); }

    function text(c, x, y, size, extra) { return '<text x="' + num(x) + '" y="' + num(y) + '" font-size="' + num(size) + '" text-anchor="middle" dominant-baseline="central"' + (extra || '') + '>' + esc(c) + '</text>'; }
    // 横書きの1行。幅に収まるよう、長いときだけ字を詰める
    function line(s, y, size, width) {
        var n = 0; Array.from(s).forEach(function (c) { n += c.charCodeAt(0) < 0x80 ? 0.56 : 1; });
        return text(s, 50, y, size, n * size > width ? ' textLength="' + num(width) + '" lengthAdjust="spacingAndGlyphs"' : '');
    }
    // 縦書き。右から左へ列を並べる
    function columns(list, x0, y0, w, h, cols) {
        var rows = Math.ceil(list.length / cols), size = Math.min(w / cols, h / rows) * 0.98, out = '', cw = w / cols, rh = h / rows;
        list.forEach(function (c, i) {
            var col = Math.floor(i / rows), row = i % rows, cx = x0 + w - cw * (col + 0.5), cy = y0 + rh * (row + 0.5);
            var sx = Math.min(1.25, cw / size), sy = Math.min(1.25, rh / size);
            if (/[ー－\-（）()「」]/.test(c)) out += text(c, cx, cy, size, ' transform="rotate(90 ' + num(cx) + ' ' + num(cy) + ')"');
            else out += '<g transform="translate(' + num(cx) + ' ' + num(cy) + ') scale(' + num(sx) + ' ' + num(sy) + ')">' + text(c, 0, 0, size) + '</g>';
        });
        return out;
    }

    /**
     * type: name（認印） / date（日付印） / square（角印） / label（「承認」などの角枠）
     * 戻り値は SVG の文字列
     */
    function svg(o, fit) {
        o = extend(extend({}, api.defaults), o || {});
        var type = o.type || 'name', color = String(o.color || COLOR), w = 100, h = 100, body = '', label = '', name = chars(o.name);
        var sw = +o.line > 0 ? Math.min(+o.line, 12) : type === 'square' ? 5 : 3.5;
        if (!has(TYPES, type)) fail('知らない種類です: ' + type + '（name / date / square / label）');
        if (!COLOR_RE.test(color)) fail('color の指定が正しくありません: ' + color);
        if (type !== 'label' && !name.length) fail('name（名前）を指定してください');
        if (type === 'name') {
            if (name.length > 6) fail('認印の名前は6文字までです');
            w = name.length === 1 ? 100 : 84; h = 100;
            var cx = w / 2, two = name.length > 3;
            body = '<ellipse cx="' + cx + '" cy="50" rx="' + num(cx - sw / 2 - 1) + '" ry="' + num(50 - sw / 2 - 1) + '" fill="none" stroke-width="' + num(sw) + '"/>' +
                (two ? columns(name, cx - 27, 18, 54, 64, 2) : columns(name, cx - (name.length === 1 ? 27 : 21), name.length === 3 ? 10 : 15, name.length === 1 ? 54 : 42, name.length === 3 ? 80 : 70, 1));
            label = name.join('') + 'の印影';
        } else if (type === 'date') {
            var d = dateText(o.date, o.format), top = o.top == null ? '' : String(o.top), nm = String(o.name).trim();
            body = '<circle cx="50" cy="50" r="' + num(49 - sw / 2) + '" fill="none" stroke-width="' + num(sw) + '"/><path d="M4.5 36H95.5M4.5 64H95.5" fill="none" stroke-width="' + num(sw * 0.7) + '"/>' +
                line(top, 22.5, 16, 56) + line(d, 50, 20, 82) + line(nm, 77, 17, 54);
            label = [top, d, nm].filter(Boolean).join(' ') + 'の日付印';
        } else if (type === 'square') {
            if (name.length > 25) fail('角印の文字は25文字までです');
            var c = Math.ceil(Math.sqrt(name.length)), list = name.slice();
            // 余ったところは「之印」「印」で埋める。実物の角印の慣習にならう
            var rest = c * Math.ceil(list.length / c) - list.length;
            if (o.fill !== false && o.fill !== 'false') list = list.concat(rest >= 2 ? ['之', '印'].slice(0, rest) : rest === 1 ? ['印'] : []);
            body = '<rect x="' + num(sw / 2 + 1) + '" y="' + num(sw / 2 + 1) + '" width="' + num(98 - sw) + '" height="' + num(98 - sw) + '" rx="3" fill="none" stroke-width="' + num(sw) + '"/>' + columns(list, 10, 10, 80, 80, Math.ceil(list.length / Math.ceil(Math.sqrt(list.length))));
            label = list.join('') + 'の印影';
        } else {
            var t = String(o.name == null || String(o.name).trim() === '' ? '承認' : o.name).trim(); w = Math.max(100, chars(t).length * 34 + 28); h = 60;
            body = '<rect x="' + num(sw / 2 + 1) + '" y="' + num(sw / 2 + 1) + '" width="' + num(w - 2 - sw) + '" height="' + num(h - 2 - sw) + '" rx="6" fill="none" stroke-width="' + num(sw) + '"/>' + text(t, w / 2, 31, 32);
            label = t;
        }
        var size = '';
        if (o.size) {
            var sz = String(o.size).trim();
            if (!SIZE_RE.test(sz)) fail('size は 12（mm）や 40px の形で指定してください: ' + o.size);
            size = ' style="height:' + (/\d$/.test(sz) ? sz + 'mm' : sz) + ';width:auto"';
        }
        var deg = +o.rotate || 0, vb = '0 0 ' + num(w) + ' ' + h;
        // 画像にするときは、傾けてはみ出した分まで入るように枠を広げる
        if (fit && deg) {
            var r = deg * Math.PI / 180, W2 = Math.abs(w * Math.cos(r)) + Math.abs(h * Math.sin(r)), H2 = Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r));
            vb = num((w - W2) / 2) + ' ' + num((h - H2) / 2) + ' ' + num(W2) + ' ' + num(H2);
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + size + ' role="img" aria-label="' + esc(label) + '"><g stroke="' + color + '"' + (deg ? ' transform="rotate(' + num(deg) + ' ' + num(w / 2) + ' ' + h / 2 + ')"' : '') + '><g fill="' + color + '" font-family="' + esc(o.font || FONT) + '" font-weight="700" stroke-linecap="round">' + body.replace(/<text /g, '<text stroke="none" ') + '</g></g></svg>';
    }

    // <img src> や PDF 作成ツールにそのまま渡せる data: URL
    function dataURL(o) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(extend({}, o || {}), true).replace(/ style="[^"]*"/, '')); }

    var api = { version: VERSION, defaults: {}, svg: function (o) { return svg(o); }, dataURL: dataURL, dateText: dateText, today: today };
    if (!document) return api;

    var CSS = '.stampmark{display:inline-block;line-height:0;vertical-align:middle;-webkit-print-color-adjust:exact;print-color-adjust:exact}.stampmark svg{height:14mm;width:auto;overflow:visible}' +
        '.stampmark-box{border-collapse:collapse;display:inline-table;break-inside:avoid;page-break-inside:avoid}.stampmark-box th,.stampmark-box td{border:1px solid var(--stampmark-line,#333);text-align:center;padding:0}.stampmark-box th{font-weight:400;font-size:.8rem;padding:.15rem .3rem}.stampmark-box td{width:var(--stampmark-cell,18mm);height:var(--stampmark-cell,18mm);vertical-align:middle}';
    function css() {
        if (document.getElementById('stampmark-css')) return;
        var s = document.createElement('style'); s.id = 'stampmark-css'; s.textContent = CSS; (document.head || document.documentElement).insertBefore(s, (document.head || document.documentElement).firstChild);
    }
    var ATTRS = ['stampmark', 'name', 'date', 'top', 'format', 'color', 'size', 'rotate', 'line', 'fill', 'font'];
    function render(n) {
        css();
        var a = function (k) { return n.getAttribute('data-' + k); };
        try {
            n.innerHTML = svg({ type: a('stampmark'), name: a('name') || a('stampmark-name') || '', date: a('date'), top: a('top'), format: a('format'), color: a('color'), size: a('size'), rotate: a('rotate'), line: a('line'), fill: a('fill'), font: a('font') });
            n.classList.add('stampmark'); n.removeAttribute('data-stampmark-error');
        } catch (e) { n.setAttribute('data-stampmark-error', e.message); if (window.console) console.error(e.message, n); }
    }
    function el(place) {
        var root = typeof place === 'string' ? document.querySelector(place) : place;
        if (!root || root.nodeType !== 1) fail('置き場所が見つかりません: ' + place);
        return root;
    }
    // 押印欄。StampMark.box('#place', [{ label: '部長', name: '佐藤', date: '2026-12-23' }, { label: '課長' }])
    api.box = function (place, list, o) {
        css();
        var root = el(place);
        if (!Array.isArray(list)) fail('box の2つ目には配列を渡してください');
        var t = document.createElement('table'), h = t.createTHead().insertRow(), r = t.createTBody().insertRow();
        t.className = 'stampmark-box';
        list.forEach(function (x) {
            x = x || {};
            var th = document.createElement('th'), td = r.insertCell(); th.scope = 'col'; th.textContent = x.label == null ? '' : x.label; h.appendChild(th);
            if (x.name) {
                var s = document.createElement('span'); s.className = 'stampmark';
                s.innerHTML = svg(extend(extend({ type: x.date ? 'date' : 'name', top: x.label }, o || {}), x));
                td.appendChild(s);
            }
        });
        root.textContent = ''; root.appendChild(t);
        return t;
    };
    // var(--x) の色は画像の中では解決されないので、いまのページの値に置き換える
    function solidColor(o) {
        var m = /^var\((--[\w-]+)\)$/.exec(String(o.color || api.defaults.color || ''));
        if (m) o.color = window.getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || COLOR;
        return o;
    }
    // 画像として保存・埋め込みしたいとき。PNG の Blob を返す。px は高さ
    api.png = function (o, px) {
        return new Promise(function (ok, ng) {
            var s = svg(solidColor(extend({}, o || {})), true).replace(/ style="[^"]*"/, ''), m = /viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(s);
            var H = Math.round(clamp(+px || 400, 16, 4096)), W = Math.max(1, Math.round(H * m[3] / m[4])), im = new window.Image();
            var u = URL.createObjectURL(new Blob([s.replace('<svg ', '<svg width="' + W + '" height="' + H + '" ')], { type: 'image/svg+xml' }));
            im.onload = function () {
                var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0); URL.revokeObjectURL(u);
                c.toBlob(function (b) { if (b) ok(b); else ng(new Error('StampMark: 画像にできませんでした')); }, 'image/png');
            };
            im.onerror = function () { URL.revokeObjectURL(u); ng(new Error('StampMark: 画像にできませんでした')); }; im.src = u;
        });
    };
    // ファイルとして保存する。名前が .svg で終わるときは SVG、それ以外は PNG
    api.download = function (o, filename, px) {
        filename = filename || 'stamp.png';
        var go = function (blob) {
            var a = document.createElement('a'), u = URL.createObjectURL(blob);
            a.href = u; a.download = filename; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
            return blob;
        };
        if (/\.svg$/i.test(filename)) return Promise.resolve(go(new Blob([svg(solidColor(extend({}, o || {})), true).replace(/ style="[^"]*"/, '')], { type: 'image/svg+xml' })));
        return api.png(o, px).then(go);
    };
    api.init = function (root) {
        root = root || document;
        if (root.nodeType === 1 && root.hasAttribute('data-stampmark')) render(root);
        Array.prototype.forEach.call(root.querySelectorAll('[data-stampmark]'), render);
    };
    api.render = render;

    // 後から足された要素や、data-* を書き換えた要素も、自動で描き直す
    var observer = null;
    api.observe = function () {
        if (observer || !window.MutationObserver || !document.body) return;
        observer = new window.MutationObserver(function (list) {
            list.forEach(function (m) {
                if (m.type === 'attributes') { if (m.target.hasAttribute('data-stampmark')) render(m.target); return; }
                Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.namespaceURI !== 'http://www.w3.org/2000/svg') api.init(n); });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS.map(function (k) { return 'data-' + k; }).concat('data-stampmark-name') });
    };
    api.disconnect = function () { if (observer) observer.disconnect(); observer = null; };

    function start() {
        api.init();
        // <script data-stampmark-manual> と書いたときは、自動の描き直しをしない
        if (!document.querySelector('script[data-stampmark-manual]')) api.observe();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    return api;
});
