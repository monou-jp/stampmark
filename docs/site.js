// 説明ページの「試す」と「押印欄」を動かす
document.addEventListener('DOMContentLoaded', function () {
    'use strict';
    var S = window.StampMark;

    // 先頭の回覧の見本
    S.box('#hero-box', [{ label: '部長' }, { label: '課長', name: '佐藤', date: '2026-12-23' }, { label: '総務', name: '山田', date: '2026-12-22' }], { format: 'wareki', size: 13 });

    // ---- 試す ----
    var f = document.getElementById('pf'), pv = document.getElementById('pv'), perr = document.getElementById('perr'), code = document.getElementById('pcode'), tab = 'html', current = null;
    function val(n) { return f.elements[n]; }
    function opts() {
        var o = { type: val('type').value, name: val('name').value };
        if (o.type === 'date') {
            if (val('top').value) o.top = val('top').value;
            if (val('date').value) o.date = val('date').value;
            if (val('format').value !== 'short') o.format = val('format').value;
        }
        if (o.type === 'square' && !val('fill').checked) o.fill = false;
        if (val('color').value.toLowerCase() !== '#c8261c') o.color = val('color').value;
        if (val('size').value && val('size').value !== '14') o.size = val('size').value;
        if (+val('rotate').value) o.rotate = val('rotate').value;
        if (val('line').value) o.line = val('line').value;
        return o;
    }
    function attr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
    function js(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; }
    function showCode(o) {
        if (tab === 'html') {
            var a = ['data-stampmark="' + o.type + '"'];
            Object.keys(o).forEach(function (k) { if (k !== 'type') a.push('data-' + k + '="' + attr(o[k]) + '"'); });
            code.textContent = '<span ' + a.join(' ') + '></span>';
        } else {
            code.textContent = 'StampMark.svg({ ' + Object.keys(o).map(function (k) { return k + ': ' + (typeof o[k] === 'boolean' ? o[k] : js(o[k])); }).join(', ') + ' });';
        }
    }
    function update() {
        var t = val('type').value;
        Array.prototype.forEach.call(f.querySelectorAll('[data-for]'), function (l) { l.hidden = l.getAttribute('data-for') !== t; });
        val('name').placeholder = t === 'label' ? '承認' : '';
        var o = opts();
        try {
            pv.innerHTML = S.svg(o); pv.className = 'stampmark'; perr.textContent = ''; val('name').removeAttribute('aria-invalid'); current = o;
        } catch (e) {
            perr.textContent = e.message.replace(/^StampMark: /, ''); val('name').setAttribute('aria-invalid', 'true'); current = null;
        }
        showCode(o);
    }
    f.addEventListener('input', update); f.addEventListener('change', update);
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) {
        b.addEventListener('click', function () {
            tab = b.getAttribute('data-tab');
            Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (x) { x.setAttribute('aria-selected', String(x === b)); });
            update();
        });
    });
    function fileName(ext) { return 'stamp-' + (current.name || 'label').replace(/[\\\/:*?"<>|\s]+/g, '') + '.' + ext; }
    document.getElementById('dl-png').addEventListener('click', function () { if (current) S.download(current, fileName('png'), 600).catch(function (e) { perr.textContent = e.message; }); });
    document.getElementById('dl-svg').addEventListener('click', function () { if (current) S.download(current, fileName('svg')); });
    document.getElementById('copy').addEventListener('click', function () {
        var b = this;
        navigator.clipboard.writeText(code.textContent).then(function () { b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = 'コードをコピー'; }, 1500); }, function () { b.textContent = 'コピーできませんでした'; });
    });
    val('date').value = S.today();
    update();

    // ---- 押印欄 ----
    var first = [{ label: '部長' }, { label: '課長' }, { label: '担当', name: '山田', date: '2026-12-22' }], items;
    function draw() { S.box('#approval', items, { format: 'wareki', size: 20 }); }
    function reset() { items = first.map(function (x) { return Object.assign({}, x); }); draw(); }
    document.getElementById('press').addEventListener('click', function () {
        var who = document.getElementById('who').value.trim(), i;
        if (!who) { document.getElementById('who').focus(); return; }
        for (i = items.length - 1; i >= 0 && items[i].name; i--);
        if (i < 0) return;
        items[i].name = who; items[i].date = S.today();
        try { draw(); } catch (e) { items[i].name = null; items[i].date = null; draw(); alert(e.message); }
    });
    document.getElementById('undo').addEventListener('click', function () {
        for (var i = 0; i < items.length; i++) if (items[i].name && !first[i].name) { items[i].name = null; items[i].date = null; draw(); return; }
    });
    document.getElementById('reset').addEventListener('click', reset);
    reset();
});
