# StampMark (English summary)

**Draw Japanese date stamps and name seals (hanko) for screens and print.**

StampMark is a small JavaScript library with no dependencies, about 10 KB when minified. Give it a name and a date, and it draws a Japanese-style seal impression as SVG. Use it to bring back the familiar "who checked this, and when" view after you move paper workflows (circulars, approval requests, checklists) into a web system.

![Kinds](docs/img/kinds.png)

Demo and documentation (Japanese): <https://monou-jp.github.io/stampmark/>

## Features

- Four kinds: `name` (round personal seal), `date` (date stamp with department), `square` (company seal), and `label` (box stamp such as 承認 "approved")
- Date formats: `short` ('26.12.23), `wareki` (Reiwa year: 8.12.23), `era` (R8.12.23 / H31.4.30 / S64.1.7), and `iso`
- Approval boxes (`StampMark.box`) for manager, section chief, and staff columns
- Vertical text layout that adjusts to the number of characters
- Sharp at any zoom level and in print, with sizes in mm
- Export as PNG, SVG file, or data: URL
- Re-renders automatically when elements are added or `data-*` attributes change
- All text is escaped, so you can safely pass user input
- TypeScript definitions included

## Quick start

```html
<span data-stampmark="date" data-name="山田" data-top="総務部" data-date="2026-12-23"></span>
<span data-stampmark="name" data-name="佐藤" data-size="12"></span>
<script src="stampmark.min.js" defer></script>
```

```js
StampMark.box('#approval', [
  { label: '部長' },
  { label: '課長', name: '佐藤', date: '2026-12-23' },
  { label: '担当', name: '山田', date: '2026-12-22' }
], { format: 'wareki' });

StampMark.svg({ type: 'square', name: '株式会社見本商事' });  // SVG string
await StampMark.png({ name: '山田' }, 400);                   // PNG Blob
```

## Important

These stamps are **visual only**. They are not electronic signatures and prove nothing. Record who approved what, and when, on your server (login and audit logs). Do not use StampMark for contracts or other documents that legally require a seal or a signature, and do not use it to imitate someone else's seal.

## License

BSD 3-Clause © 2026 [monou.jp](https://monou.jp)
