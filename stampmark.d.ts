// StampMark の型定義
// SPDX-License-Identifier: BSD-3-Clause

declare namespace StampMark {
    /** name: 認印 / date: 日付印 / square: 角印 / label: 「承認」などの角枠 */
    type StampType = 'name' | 'date' | 'square' | 'label';
    /** short: '26.12.23 / wareki: 8.12.23（令和のみ） / era: R8.12.23（明治以降） / iso: 2026-12-23 */
    type DateFormat = 'short' | 'wareki' | 'era' | 'iso';

    interface Options {
        /** 種類。既定は 'name' */
        type?: StampType;
        /** 名前や会社名。label では表示する文字（既定は「承認」） */
        name?: string;
        /** 日付印の上の段（部署など） */
        top?: string;
        /** 日付。'2026-12-23' の形か Date。省略や 'today' で日本時間の今日。日付の形でない文字はそのまま出る */
        date?: string | Date;
        /** 日付の書き方。既定は 'short' */
        format?: DateFormat;
        /** 高さ。数字だけなら mm。'12'・12・'40px'・'1.5cm' など */
        size?: string | number;
        /** 色。#c8261c・navy・rgb()・hsl()・var(--x) */
        color?: string;
        /** 傾き（度） */
        rotate?: string | number;
        /** 線の太さ（viewBox 100 に対する値）。既定は 3.5（角印は 5） */
        line?: string | number;
        /** 角印の余りを「印」「之印」で埋めるか。既定は true */
        fill?: boolean | 'true' | 'false';
        /** 文字の書体（CSS の font-family の形） */
        font?: string;
    }

    interface BoxItem extends Options {
        /** 枠の見出し（部長・課長など）。日付印の上の段にも使われる */
        label?: string;
    }

    interface Api {
        readonly version: string;
        /** すべての印に効く既定値。例: StampMark.defaults.format = 'wareki' */
        defaults: Options;
        /** SVG の文字列を返す */
        svg(options: Options): string;
        /** <img src> などに渡せる data: URL を返す */
        dataURL(options: Options): string;
        /** 日付を印の書き方に直す */
        dateText(value?: string | Date | null, format?: DateFormat): string;
        /** 日本時間の今日（YYYY-MM-DD） */
        today(): string;

        // ここから下はブラウザのみ
        /** 押印欄（表）を作って place の中身と入れ替える。作った table を返す */
        box(place: string | Element, list: BoxItem[], options?: Options): HTMLTableElement;
        /** PNG の Blob を返す。px は高さ（既定 400） */
        png(options: Options, px?: number): Promise<Blob>;
        /** ファイルとして保存する。filename が .svg で終わるときは SVG、それ以外は PNG */
        download(options: Options, filename?: string, px?: number): Promise<Blob>;
        /** root の中の [data-stampmark] をすべて描く（既定は document） */
        init(root?: Document | Element): void;
        /** 1つの要素を描く */
        render(element: Element): void;
        /** 要素の追加や data-* の書き換えを見張って描き直す（読み込み時に自動で始まる） */
        observe(): void;
        /** 見張りをやめる */
        disconnect(): void;
    }
}

declare const StampMark: StampMark.Api;
export = StampMark;
export as namespace StampMark;
