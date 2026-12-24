// docs/img の画像（kinds.png・box.png・og.png・ringi.png）を、Chrome で撮り直す
// 使い方: npm run shots   （Chrome の場所は CHROME で指定できる）
'use strict';
const { execFileSync } = require('node:child_process');
const fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '..');
const chrome = process.env.CHROME || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].find(p => fs.existsSync(p));
if (!chrome) { console.error('Chrome が見つかりません。CHROME=/path/to/chrome を指定してください'); process.exit(1); }

const shots = [
    ['scripts/shots/kinds.html', 'kinds.png', '1200,420'],
    ['scripts/shots/box.html', 'box.png', '1200,300'],
    ['scripts/shots/og.html', 'og.png', '1200,630'],
    ['docs/examples/ringi.html', 'ringi.png', '1200,700']
];
for (const [src, out, size] of shots) {
    const file = path.join(root, 'docs', 'img', out);
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=' + size,
        '--virtual-time-budget=3000', '--screenshot=' + file, pathToFileURL(path.join(root, src)).href], { stdio: 'ignore' });
    console.log('docs/img/' + out);
}
