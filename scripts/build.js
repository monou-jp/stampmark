// stampmark.js から圧縮版を作り、docs/ に同じものを置く
// 使い方: npm run build      （確認だけ: npm run build -- --check）
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { minify } = require('terser');

const root = path.join(__dirname, '..');
const pkg = require('../package.json');
const check = process.argv.includes('--check');

(async () => {
    const src = fs.readFileSync(path.join(root, 'stampmark.js'), 'utf8');
    const v = /var VERSION = '([^']+)'/.exec(src)[1];
    if (v !== pkg.version) throw new Error(`stampmark.js の VERSION (${v}) と package.json の version (${pkg.version}) が違います`);
    if (!src.includes(`StampMark v${v} `)) throw new Error('stampmark.js 先頭のコメントの版が違います');

    const banner = `/*! StampMark v${v} | (c) 2026 monou-jp (https://monou.jp) | BSD-3-Clause */\n`;
    const out = await minify(src, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
    const min = banner + out.code + '\n';

    const files = {
        'stampmark.min.js': min,
        'docs/stampmark.js': src,
        'docs/stampmark.min.js': min
    };
    let stale = [];
    for (const [name, body] of Object.entries(files)) {
        const p = path.join(root, name);
        const now = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
        if (now === body) continue;
        if (check) stale.push(name);
        else fs.writeFileSync(p, body);
    }
    if (check) {
        if (stale.length) { console.error('次のファイルが古いままです。npm run build を実行してください:\n  ' + stale.join('\n  ')); process.exit(1); }
        console.log('ビルド結果は最新です');
        return;
    }
    const sri = 'sha384-' + crypto.createHash('sha384').update(min).digest('base64');
    console.log(`stampmark.min.js  ${(Buffer.byteLength(min) / 1024).toFixed(1)} KB`);
    console.log(`integrity         ${sri}`);
})().catch(e => { console.error(e.message); process.exit(1); });
