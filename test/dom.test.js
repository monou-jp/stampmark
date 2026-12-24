'use strict';
// ブラウザでの動き（属性からの描画・押印欄・自動の描き直し）を jsdom で確かめる
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { JSDOM } = require('jsdom');

const code = fs.readFileSync(path.join(__dirname, '..', 'stampmark.js'), 'utf8');
function page(body, head = '') {
    const dom = new JSDOM(`<!DOCTYPE html><html><head>${head}</head><body>${body}</body></html>`, { runScripts: 'outside-only' });
    dom.window.eval(code);
    return dom.window;
}
const tick = () => new Promise(r => setTimeout(r, 0));

test('data-stampmark の要素を描く', () => {
    const w = page('<span id="a" data-stampmark="date" data-name="山田" data-top="総務部" data-date="2026-12-23" data-format="era"></span>');
    const a = w.document.getElementById('a');
    assert.ok(a.classList.contains('stampmark'));
    assert.equal(a.querySelector('svg').getAttribute('aria-label'), '総務部 R8.12.23 山田の日付印');
    assert.ok(w.document.getElementById('stampmark-css'));
});

test('誤った指定は data-stampmark-error に理由を残す', () => {
    const w = page('<span id="a" data-stampmark="name" data-name="山田" data-color="red;x"></span>');
    w.console.error = () => {};
    const a = w.document.getElementById('a');
    assert.match(a.getAttribute('data-stampmark-error'), /color/);
    assert.equal(a.querySelector('svg'), null);
});

test('data-fill="false" で角印を埋めない', () => {
    const w = page('<span id="a" data-stampmark="square" data-name="見本商事株式会社" data-fill="false"></span>');
    assert.equal(w.document.querySelector('#a svg').getAttribute('aria-label'), '見本商事株式会社の印影');
});

test('後から足した要素と、書き換えた属性を描き直す', async () => {
    const w = page('<div id="root"></div>');
    const root = w.document.getElementById('root');
    root.innerHTML = '<span id="b" data-stampmark="name" data-name="佐藤"></span>';
    await tick();
    const b = w.document.getElementById('b');
    assert.equal(b.querySelector('svg').getAttribute('aria-label'), '佐藤の印影');
    b.setAttribute('data-name', '鈴木');
    await tick();
    assert.equal(b.querySelector('svg').getAttribute('aria-label'), '鈴木の印影');
    w.StampMark.disconnect();
    b.setAttribute('data-name', '高橋');
    await tick();
    assert.equal(b.querySelector('svg').getAttribute('aria-label'), '鈴木の印影');
});

test('<script data-stampmark-manual> のときは自動で描き直さない', async () => {
    const w = page('<div id="root"></div><script data-stampmark-manual></script>');
    w.document.getElementById('root').innerHTML = '<span id="b" data-stampmark="name" data-name="佐藤"></span>';
    await tick();
    assert.equal(w.document.querySelector('#b svg'), null);
    w.StampMark.init();
    assert.ok(w.document.querySelector('#b svg'));
});

test('押印欄', () => {
    const w = page('<div id="box"></div>');
    const t = w.StampMark.box('#box', [{ label: '部長' }, { label: '課長', name: '佐藤', date: '2026-12-23' }, { label: '担当', name: '山田' }], { format: 'wareki' });
    assert.equal(t.tHead.rows[0].cells.length, 3);
    const cells = t.tBodies[0].rows[0].cells;
    assert.equal(cells[0].innerHTML, '');
    assert.equal(cells[1].querySelector('svg').getAttribute('aria-label'), '課長 8.12.23 佐藤の日付印');
    assert.equal(cells[2].querySelector('svg').getAttribute('aria-label'), '山田の印影');
    // 見出しは文字として入れる
    w.StampMark.box('#box', [{ label: '<img src=x onerror=alert(1)>' }]);
    assert.equal(w.document.querySelector('#box img'), null);
});

test('押印欄の置き場所や中身がおかしいときは分かるエラー', () => {
    const w = page('<div id="box"></div>');
    assert.throws(() => w.StampMark.box('#nothing', []), /置き場所/);
    assert.throws(() => w.StampMark.box('#box', 'x'), /配列/);
});
