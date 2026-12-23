import { buildKeyString, isEventOnInputableElem } from "@/lib/keystring";
import { getSyoshiAnchors, openTopResult } from "../actions/result-page";
import { runWhenReady } from "../dom-ready";
import { getActiveBindings, toggleHelpOverlay } from "../help";
import { isDetailPage, isSearchResultPage } from "../page";
import { applyDetailPageStyles, applySearchResultPageStyles } from "../styles";
import type { FrameWindow } from "../types";
import { handleHotkey } from "./hotkey-handler";

const RETRY_INTERVAL_MS = 3000;
const MAX_RETRIES = 5;

/**
 * フレーム内のbodyにフォーカスを設定する
 */
const focusFrameBody = (
  frame: HTMLFrameElement,
  frameDocument: Document | null,
): void => {
  try {
    frame.focus();
    if (!frameDocument?.body) return;

    frameDocument.body.focus();

    const focusEvent = new FocusEvent("focus", { bubbles: true });
    frameDocument.body.dispatchEvent(focusEvent);

    const clickEvent = new MouseEvent("click", { bubbles: true });
    frameDocument.body.dispatchEvent(clickEvent);

    console.log("bodyFrameにフォーカスを設定しました");
  } catch (focusError) {
    console.error("フォーカス設定エラー:", focusError);
  }
};

/**
 * ホットキー設定関数
 * フレーム取得・スタイル適用・keyupハンドラの登録を行う
 */
const setupHotkeys = (): void => {
  try {
    console.log("ホットキー設定を試みています...");

    const frames = document.getElementsByTagName("frame");
    if (frames.length < 2) {
      console.log("フレームが見つかりません");
      return;
    }

    const [headFrame, bodyFrame] = frames;
    if (!headFrame) {
      console.log("headフレームがありません");
      return;
    }
    if (!bodyFrame) {
      console.log("bodyフレームがありません");
      return;
    }

    const headWindow = headFrame.contentWindow as FrameWindow;
    const headDocument = headFrame.contentDocument || headWindow.document;
    const bodyWindow = bodyFrame.contentWindow as FrameWindow;
    const bodyDocument = bodyFrame.contentDocument || bodyWindow.document;

    if (bodyWindow._hotkeyInitialized) {
      console.log("すでにホットキーが初期化されています");
      return;
    }

    focusFrameBody(bodyFrame, bodyDocument);
    const url = new URL(window.location.href);

    if (isDetailPage(url) && url.search.indexOf("debug") === -1) {
      applyDetailPageStyles(bodyDocument);
    }

    if (isSearchResultPage(url) && url.search.indexOf("debug") === -1) {
      runWhenReady(
        bodyDocument,
        () => 0 < bodyDocument.querySelectorAll(".event-meta-label").length,
        () => applySearchResultPageStyles(bodyDocument),
      );
    }

    bodyDocument.onkeyup = async (keyEvent) => {
      const pressed = buildKeyString(keyEvent);
      const isInputableElem = isEventOnInputableElem(keyEvent);

      // スラッシュもしくは?キーでヘルプ表示トグル
      if ((pressed === "Slash" || pressed === "S-Slash") && !isInputableElem) {
        const bindings = getActiveBindings(url);
        toggleHelpOverlay(bodyDocument, bindings);
        return;
      }

      await handleHotkey(pressed, {
        url,
        keyEvent,
        isInputableElem,
        headWindow,
        headDocument,
        bodyWindow,
        bodyDocument,
      });
    };

    if (isSearchResultPage(url)) {
      runWhenReady(
        bodyDocument,
        () => 0 < getSyoshiAnchors(bodyDocument).length,
        () => {
          if (getSyoshiAnchors(bodyDocument).length !== 1) return;
          openTopResult({
            url,
            keyEvent: null as unknown as KeyboardEvent,
            isInputableElem: false,
            headWindow,
            headDocument,
            bodyWindow,
            bodyDocument,
          });
        },
      );
    }

    bodyWindow._hotkeyInitialized = true;
    console.log("ホットキーの設定が完了しました");
  } catch (e) {
    console.error("ホットキー設定エラー:", e);
  }
};

/**
 * bodyフレームのload完了ごとにホットキー設定を再試行する
 */
const watchBodyFrameLoad = (): void => {
  const frames = document.getElementsByTagName("frame");
  const bodyFrame = frames[1];
  if (!bodyFrame) return;

  bodyFrame.addEventListener("load", () => {
    setupHotkeys();
  });
};

/**
 * スクリプト初期化とリトライ処理
 * フレームの読み込みタイミングによって初回のsetupHotkeysが
 * 失敗することがあるため、一定間隔でリトライする
 */
export const initializeScript = (): void => {
  setupHotkeys();
  watchBodyFrameLoad();

  let retryCount = 0;
  const retryInterval = setInterval(() => {
    retryCount++;
    if (MAX_RETRIES <= retryCount) {
      clearInterval(retryInterval);
      return;
    }
    setupHotkeys();
  }, RETRY_INTERVAL_MS);
};
