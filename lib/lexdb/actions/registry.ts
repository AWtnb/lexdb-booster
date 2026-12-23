import type { ActionId, HotkeyContext } from "../types";
import {
  copyCaseNumber,
  copyFullReference,
  copyReference,
  copyReferenceId,
  copyReferenceTsv,
  gotoSearchResults,
  gotoZenbun,
} from "./detail-page";
import {
  focusFreeWordFilter,
  openResultEntries,
  openTopResult,
} from "./result-page";
import {
  clearAllInputBox,
  focusFreeWord,
  pasteAndSearch,
  pasteCaseNumber,
  pasteDate,
  pasteLexId,
  pressSubmitButton,
} from "./search-page";
import { gotoSyoshi } from "./zenbun-page";

/** アクションが有効なページスコープ */
export type PageScope =
  | "search"
  | "notSearch"
  | "searchResult"
  | "detail"
  | "zenbun"
  | "detailOrZenbun"
  | "any";

/** レジストリ1エントリの定義 */
export type ActionEntry = {
  /** 日本語ラベル */
  label: string;
  /** 有効なページスコープ */
  scope: PageScope;
  /** クリップボード読み取りが必要か */
  needsClipboard: boolean;
  /** 実行本体。成否の真偽値を返す。clipboardTextは needsClipboard が true の時のみ渡されるようにする */
  run: (
    ctx: HotkeyContext,
    clipboardText: string,
  ) => boolean | Promise<boolean>;
};

const goHome = (): boolean => {
  window.location.href = "https://lex.lawlibrary.jp/lexbin/SearchAll.aspx";
  return true;
};

/**
 * ActionIdごとの実体定義
 * オプションページのプルダウンにはこのlabelを表示する
 */
export const ACTION_REGISTRY: Record<ActionId, ActionEntry> = {
  submitSearch: {
    label: "検索実行",
    scope: "search",
    needsClipboard: false,
    run: (ctx) => pressSubmitButton(ctx),
  },
  goHome: {
    label: "検索画面に戻る",
    scope: "notSearch",
    needsClipboard: false,
    run: () => goHome(),
  },
  clearAllInputBox: {
    label: "入力欄をすべてクリア",
    scope: "search",
    needsClipboard: false,
    run: (ctx) => clearAllInputBox(ctx),
  },
  pasteCaseNumber: {
    label: "事件番号を貼り付けて検索",
    scope: "search",
    needsClipboard: true,
    run: (ctx, cb) => {
      clearAllInputBox(ctx);
      if (pasteCaseNumber(ctx, cb)) {
        return pressSubmitButton(ctx);
      }
      return false;
    },
  },
  pasteDate: {
    label: "日付を貼り付け",
    scope: "search",
    needsClipboard: true,
    run: (ctx, cb) => pasteDate(ctx, cb),
  },
  pasteLexId: {
    label: "LEX文献番号を貼り付けて検索",
    scope: "search",
    needsClipboard: true,
    run: (ctx, cb) => {
      clearAllInputBox(ctx);
      if (pasteLexId(ctx, cb)) {
        return pressSubmitButton(ctx);
      }
      return false;
    },
  },
  focusFreeWord: {
    label: "フリーワード欄にフォーカス",
    scope: "search",
    needsClipboard: false,
    run: (ctx) => focusFreeWord(ctx),
  },
  focusFreeWordFilter: {
    label: "絞り込みのフリーワード欄にフォーカス",
    scope: "searchResult",
    needsClipboard: false,
    run: (ctx) => focusFreeWordFilter(ctx),
  },
  pasteAndSearch: {
    label: "判例文字列を貼り付けて検索",
    scope: "search",
    needsClipboard: true,
    run: (ctx, cb) => {
      clearAllInputBox(ctx);
      if (pasteAndSearch(ctx, cb)) {
        return pressSubmitButton(ctx);
      }
      return false;
    },
  },
  copyCaseNumber: {
    label: "事件番号をコピー",
    scope: "detail",
    needsClipboard: false,
    run: (ctx) => copyCaseNumber(ctx),
  },
  copyReference: {
    label: "「LEX/DB ●●」形式で出典コピー",
    scope: "detail",
    needsClipboard: false,
    run: (ctx) => copyReference(ctx),
  },
  copyReferenceTsv: {
    label: "「LEX/DB」と文献番号と事件番号をタブ区切りでコピー",
    scope: "detail",
    needsClipboard: false,
    run: (ctx) => copyReferenceTsv(ctx),
  },
  copyReferenceId: {
    label: "文献番号をコピー",
    scope: "detail",
    needsClipboard: false,
    run: (ctx) => copyReferenceId(ctx),
  },
  copyFullReference: {
    label: "判例としてコピー",
    scope: "detail",
    needsClipboard: false,
    run: (ctx) => copyFullReference(ctx),
  },
  gotoZenbun: {
    label: "全文ページへ移動",
    scope: "detail",
    needsClipboard: false,
    run: (ctx) => gotoZenbun(ctx),
  },
  gotoSyoshi: {
    label: "書誌ページへ移動",
    scope: "zenbun",
    needsClipboard: false,
    run: (ctx) => gotoSyoshi(ctx),
  },
  gotoSearchResults: {
    label: "検索結果へ移動",
    scope: "detailOrZenbun",
    needsClipboard: false,
    run: (ctx) => gotoSearchResults(ctx),
  },
  openTopResult: {
    label: "検索結果の1件目を開く",
    scope: "searchResult",
    needsClipboard: false,
    run: (ctx) => openTopResult(ctx),
  },
  ...openResultEntries,
};
