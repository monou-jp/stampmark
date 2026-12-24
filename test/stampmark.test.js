'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const S = require('../stampmark.js');

test('日付の書き方', () => {
    assert.equal(S.dateText('2026-12-03'), "'26.12.3");
    assert.equal(S.dateText('2026/12/23', 'wareki'), '8.12.23');
    assert.equal(S.dateText('2019-05-01', 'wareki'), '1.5.1');
    assert.equal(S.dateText('2026-1-2', 'iso'), '2026-01-02');
    assert.equal(S.dateText('2026.12.23T10:00', 'iso'), '2026-12-23');
    assert.throws(() => S.dateText('2026-02-30'));
    assert.throws(() => S.dateText('2019-04-30', 'wareki'));
    assert.match(S.dateText('today', 'iso'), /^\d{4}-\d\d-\d\d$/);
    assert.match(S.today(), /^\d{4}-\d\d-\d\d$/);
});

test('元号つき（era）', () => {
    assert.equal(S.dateText('2026-12-23', 'era'), 'R8.12.23');
    assert.equal(S.dateText('2019-04-30', 'era'), 'H31.4.30');
    assert.equal(S.dateText('1989-01-07', 'era'), 'S64.1.7');
    assert.equal(S.dateText('1989-01-08', 'era'), 'H1.1.8');
    assert.equal(S.dateText('1926-12-25', 'era'), 'S1.12.25');
    assert.throws(() => S.dateText('1800-01-01', 'era'));
});

test('Date も渡せる', () => {
    assert.equal(S.dateText(new Date(2026, 0, 5), 'iso'), '2026-01-05');
    assert.throws(() => S.dateText(new Date(NaN)));
});

test('日付でない文字はそのまま。日付のあとに数字が続くものは日付と見なさない', () => {
    assert.equal(S.dateText('済'), '済');
    assert.equal(S.dateText('2026-12-234'), '2026-12-234');
});

test('format の綴り違いはエラー', () => {
    assert.throws(() => S.dateText('2026-12-23', 'warekii'), /format/);
    assert.throws(() => S.svg({ type: 'date', name: '山田', format: 'jp' }), /format/);
});

test('種類ごとに作れる', () => {
    for (const o of [{ name: '林' }, { name: '山田' }, { name: '佐々木' }, { name: '長谷川勇' }, { name: '五十嵐太郎' }, { name: '勅使河原一郎' },
        { type: 'date', name: '山田', top: '総務部', date: '2026-12-23' }, { type: 'date', name: '山田', date: new Date(2026, 11, 23), format: 'era' },
        { type: 'square', name: '株式会社見本商事' }, { type: 'square', name: '見本', fill: false }, { type: 'label', name: '承認' }, { type: 'label' }, { type: 'label', name: '済' },
        { name: '山田', rotate: 15, size: '12', line: 5 }]) {
        const s = S.svg(o);
        assert.match(s, /^<svg [^>]*role="img" aria-label="[^"]+"/);
        assert.ok(!/NaN|undefined|null/.test(s), s);
    }
});

test('角印は余りを「印」「之印」で埋める。fill: false で埋めない', () => {
    assert.match(S.svg({ type: 'square', name: '見本商事株式会社' }), /aria-label="見本商事株式会社印の印影"/);
    assert.match(S.svg({ type: 'square', name: '見本商事会社' }), /aria-label="見本商事会社の印影"/);
    assert.match(S.svg({ type: 'square', name: '見本商事株式' }), /aria-label="見本商事株式の印影"/);
    assert.match(S.svg({ type: 'square', name: '見本商事株式会社', fill: false }), /aria-label="見本商事株式会社の印影"/);
    assert.match(S.svg({ type: 'square', name: '見本商事株式会社', fill: 'false' }), /aria-label="見本商事株式会社の印影"/);
});

test('値に含まれる記号を無害にする', () => {
    const s = S.svg({ type: 'date', name: '<script>"', top: "a'b&", date: '2026-12-23' });
    assert.ok(!s.includes('<script'));
    assert.ok(!S.svg({ name: '山田', font: '"><script>' }).includes('<script'));
    assert.throws(() => S.svg({ name: '山田', color: 'red" onload="x' }));
    assert.throws(() => S.svg({ name: '山田', color: 'rgb(1,2,3)" x="' }));
    assert.throws(() => S.svg({ name: '山田', color: 'url(javascript:alert(1))' }));
    assert.throws(() => S.svg({ name: '山田', size: '1px;x' }));
    assert.throws(() => S.svg({ name: '山田', size: '12mm"' }));
    assert.ok(!S.svg({ type: 'date', name: '山田', date: '<b>' }).includes('<b>'));
});

test('__proto__ を含むオプションでも、ほかの値に影響しない', () => {
    const o = JSON.parse('{"__proto__":{"type":"label"},"name":"山田"}');
    assert.match(S.svg(o), /山田の印影/);
    assert.equal({}.type, undefined);
});

test('色の書き方', () => {
    for (const color of ['#c00', '#c8261c', '#c8261c80', 'navy', 'rgb(200,38,28)', 'rgba(200 38 28 / .8)', 'hsl(4 75% 45%)', 'var(--stamp)']) assert.ok(S.svg({ name: '山田', color }).includes(`stroke="${color}"`), color);
});

test('大きさの書き方', () => {
    assert.match(S.svg({ name: '山田', size: 12 }), /height:12mm/);
    assert.match(S.svg({ name: '山田', size: '1.5cm' }), /height:1.5cm/);
    assert.match(S.svg({ name: '山田', size: '40px' }), /height:40px/);
});

test('線の太さ。0 以下は既定値、太すぎるものは 12 まで', () => {
    assert.match(S.svg({ name: '山田', line: -5 }), /<ellipse[^>]*stroke-width="3.5"/);
    assert.match(S.svg({ name: '山田', line: 99 }), /<ellipse[^>]*stroke-width="12"/);
});

test('defaults で全体の既定値を変えられる', () => {
    try {
        S.defaults.color = 'navy'; S.defaults.format = 'iso';
        const s = S.svg({ type: 'date', name: '山田', date: '2026-12-23' });
        assert.ok(s.includes('stroke="navy"')); assert.ok(s.includes('2026-12-23'));
        assert.ok(S.svg({ type: 'date', name: '山田', date: '2026-12-23', format: 'short' }).includes('&#39;26.12.23'));
    } finally { S.defaults = {}; }
});

test('dataURL', () => {
    const u = S.dataURL({ name: '山田', size: 12 });
    assert.match(u, /^data:image\/svg\+xml;charset=utf-8,%3Csvg/);
    assert.ok(!decodeURIComponent(u).includes('style='));
    // 傾けたときは、はみ出さないよう枠を広げる
    assert.match(decodeURIComponent(S.dataURL({ name: '山田', rotate: 30 })), /viewBox="-/);
});

test('長すぎる・空・知らない種類はエラー', () => {
    assert.throws(() => S.svg({ name: '一二三四五六七' }));
    assert.throws(() => S.svg({ name: ' ' }));
    assert.throws(() => S.svg({ type: 'square', name: 'あ'.repeat(26) }));
    assert.throws(() => S.svg({ type: 'x', name: 'a' }), /知らない種類/);
});

test('圧縮版も同じ結果を返す', () => {
    const M = require('../stampmark.min.js');
    assert.equal(M.version, S.version);
    for (const o of [{ name: '山田' }, { type: 'date', name: '佐藤', top: '総務部', date: '2026-12-23', format: 'era' }, { type: 'square', name: '株式会社見本商事' }]) assert.equal(M.svg(o), S.svg(o));
});
