/*!
 * StampMark v1.0.0 - 日付印や認印の見た目を、画面と印刷に出すライブラリ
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
    var VERSION = '1.0.0';
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function extend(to, from) { for (var k in from) if (has(from, k) && from[k] != null) to[k] = from[k]; return to; }

    var COLOR = '#c8261c', FONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","BIZ UDPMincho","MS PMincho","Noto Serif JP","Noto Serif CJK JP",serif';
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function chars(s) { return Array.from(String(s == null ? '' : s).replace(/[\s\u3000]+/g, '')); }
    function num(n) { return String(Math.round(n * 100) / 100); }
    function pad(n) { return (n < 10 ? '0' : '') + n; }

    // 日付の書き方。short（26.12.23） / wareki（8.12.23） / iso / そのままの文字
    function dateText(v, style) {
        var m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(v === 'today' || v === '' || v == null ? today() : v);
        if (!m) return String(v);
        var y = +m[1], mo = +m[2], d = +m[3], t = new Date(Date.UTC(y, mo - 1, d));
        if (t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) throw new Error('StampMark: 存在しない日付です: ' + v);
        if (style === 'wareki') {
            if (y * 10000 + mo * 100 + d < 20190501) throw new Error('StampMark: wareki は令和（2019-05-01）以降に対応しています');
            return (y - 2018) + '.' + mo + '.' + d;
        }
        return style === 'iso' ? y + '-' + pad(mo) + '-' + pad(d) : ("'" + String(y).slice(2)) + '.' + mo + '.' + d;
    }
    function today() { return new Date(Date.now() + 324e5).toISOString().slice(0, 10); }      // 日本時間の今日
    function text(c, x, y, size, extra) { return '<text x="' + num(x) + '" y="' + num(y) + '" font-size="' + num(size) + '" text-anchor="middle" dominant-baseline="central"' + (extra || '') + '>' + esc(c) + '</text>'; }
    // 横書きの1行。幅に収まるよう、長いときだけ字を詰める
    function line(s, y, size, width) {
        var n = 0; Array.from(s).forEach(function (c) { n += c.charCodeAt(0) < 0x80 ? 0.56 : 1; });
        return text(s, 50, y, size, n * size > width ? ' textLength="' + num(width) + '" lengthAdjust="spacingAndGlyphs"' : '');
    }
    // 縦書き。right から左へ列を並べる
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
    function svg(o) {
        o = o || {};
        var type = o.type || 'name', color = o.color || COLOR, w = 100, h = 100, body = '', label = '', name = chars(o.name), sw = +o.line || (type === 'square' ? 5 : 3.5);
        if (!/^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%\/]+\)|var\(--[\w-]+\))$/i.test(color)) throw new Error('StampMark: color の指定が正しくありません: ' + color);
        if (type !== 'label' && !name.length) throw new Error('StampMark: name（名前）を指定してください');
        if (type === 'name') {
            if (name.length > 6) throw new Error('StampMark: 認印の名前は6文字までです');
            w = name.length === 1 ? 100 : 84; h = 100;
            var cx = w / 2, two = name.length > 3;
            body = '<ellipse cx="' + cx + '" cy="50" rx="' + num(cx - sw / 2 - 1) + '" ry="' + num(50 - sw / 2 - 1) + '" fill="none" stroke-width="' + sw + '"/>' +
                (two ? columns(name, cx - 27, 18, 54, 64, 2) : columns(name, cx - (name.length === 1 ? 27 : 21), name.length === 3 ? 10 : 15, name.length === 1 ? 54 : 42, name.length === 3 ? 80 : 70, 1));
            label = name.join('') + 'の印影';
        } else if (type === 'date') {
            var d = dateText(o.date, o.format), top = o.top == null ? '' : String(o.top), nm = String(o.name).trim();
            body = '<circle cx="50" cy="50" r="' + num(49 - sw / 2) + '" fill="none" stroke-width="' + sw + '"/><path d="M4.5 36H95.5M4.5 64H95.5" fill="none" stroke-width="' + num(sw * 0.7) + '"/>' +
                line(top, 22.5, 16, 56) + line(d, 50, 20, 82) + line(nm, 77, 17, 54);
            label = [top, d, nm].filter(Boolean).join(' ') + 'の日付印';
        } else if (type === 'square') {
            if (name.length > 25) throw new Error('StampMark: 角印の文字は25文字までです');
            var c = Math.ceil(Math.sqrt(name.length)), list = name.slice();
            // 余ったところは「之印」「印」で埋める。実物の角印の慣習にならう
            var rest = c * Math.ceil(list.length / c) - list.length;
            if (o.fill !== false) list = list.concat(rest >= 2 ? ['之', '印'].slice(0, rest) : rest === 1 ? ['印'] : []);
            body = '<rect x="' + num(sw / 2 + 1) + '" y="' + num(sw / 2 + 1) + '" width="' + num(98 - sw) + '" height="' + num(98 - sw) + '" rx="3" fill="none" stroke-width="' + sw + '"/>' + columns(list, 10, 10, 80, 80, Math.ceil(list.length / Math.ceil(Math.sqrt(list.length))));
            label = list.join('') + 'の印影';
        } else if (type === 'label') {
            var t = String(o.name || '承認'); w = Math.max(100, chars(t).length * 34 + 28); h = 60;
            body = '<rect x="' + num(sw / 2 + 1) + '" y="' + num(sw / 2 + 1) + '" width="' + num(w - 2 - sw) + '" height="' + num(h - 2 - sw) + '" rx="6" fill="none" stroke-width="' + sw + '"/>' + text(t, w / 2, 31, 32);
            label = t;
        } else throw new Error('StampMark: 知らない種類です: ' + type);
        var size = o.size ? ' style="height:' + esc(/^\d+(\.\d+)?$/.test(o.size) ? o.size + 'mm' : /^\d+(\.\d+)?(mm|px|em|rem)$/.test(o.size) ? o.size : bad(o.size)) + ';width:auto"' : '';
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + num(w) + ' ' + h + '"' + size + ' role="img" aria-label="' + esc(label) + '"><g stroke="' + color + '" ' + (o.rotate ? 'transform="rotate(' + num(+o.rotate || 0) + ' ' + num(w / 2) + ' ' + h / 2 + ')"' : '') + '><g fill="' + color + '" font-family="' + esc(FONT) + '" font-weight="700" stroke-linecap="round">' + body.replace(/<text /g, '<text stroke="none" ') + '</g></g></svg>';
    }
    function bad(s) { throw new Error('StampMark: size は 12（mm）や 40px の形で指定してください: ' + s); }

    var api = { version: VERSION, svg: svg, dateText: dateText };
    if (!document) return api;

    var CSS = '.stampmark{display:inline-block;line-height:0;vertical-align:middle;-webkit-print-color-adjust:exact;print-color-adjust:exact}.stampmark svg{height:14mm;width:auto;overflow:visible}' +
        '.stampmark-box{border-collapse:collapse;display:inline-table}.stampmark-box th,.stampmark-box td{border:1px solid var(--stampmark-line,#333);text-align:center;padding:0}.stampmark-box th{font-weight:400;font-size:.8rem;padding:.15rem .3rem}.stampmark-box td{width:18mm;height:18mm;vertical-align:middle}';
    function css() {
        if (document.getElementById('stampmark-css')) return;
        var s = document.createElement('style'); s.id = 'stampmark-css'; s.textContent = CSS; document.head.insertBefore(s, document.head.firstChild);
    }
    function render(n) {
        css();
        var a = function (k) { return n.getAttribute('data-' + k); };
        try { n.innerHTML = svg({ type: a('stampmark'), name: a('name') || n.getAttribute('data-stampmark-name') || '', date: a('date'), top: a('top'), format: a('format'), color: a('color'), size: a('size'), rotate: a('rotate') }); n.classList.add('stampmark'); }
        catch (e) { console.error(e.message, n); }
    }
    // 押印欄。StampMark.box('#place', [{ label: '部長', name: '佐藤', date: '2026-12-23' }, { label: '課長' }])
    api.box = function (place, list, o) {
        css();
        var t = document.createElement('table'), h = t.insertRow(), r = t.insertRow(), root = typeof place === 'string' ? document.querySelector(place) : place;
        t.className = 'stampmark-box';
        list.forEach(function (x) {
            var th = document.createElement('th'), td = r.insertCell(); th.scope = 'col'; th.textContent = x.label; h.appendChild(th);
            if (x.name) { var s = document.createElement('span'); s.className = 'stampmark'; s.innerHTML = svg(extend(extend({ type: x.date ? 'date' : 'name', top: x.label }, o || {}), x)); td.appendChild(s); }
        });
        root.textContent = ''; root.appendChild(t);
        return t;
    };
    // 画像として保存・埋め込みしたいとき。PNG の Blob を返す
    api.png = function (o, px) {
        return new Promise(function (ok, ng) {
            var s = svg(extend({}, o)).replace(/ style="[^"]*"/, ''), m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s), H = px || 400, W = Math.round(H * m[1] / m[2]), im = new window.Image(), u = URL.createObjectURL(new Blob([s.replace('<svg ', '<svg width="' + W + '" height="' + H + '" ')], { type: 'image/svg+xml' }));
            im.onload = function () { var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0); URL.revokeObjectURL(u); c.toBlob(ok, 'image/png'); };
            im.onerror = function () { URL.revokeObjectURL(u); ng(new Error('StampMark: 画像にできませんでした')); }; im.src = u;
        });
    };
    api.init = function (root) { Array.prototype.forEach.call((root || document).querySelectorAll('[data-stampmark]'), render); };
    api.render = render;
    function start() {
        api.init();
        new MutationObserver(function (l) { l.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.matches('[data-stampmark]')) render(n); api.init(n); } }); }); }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    return api;
});
