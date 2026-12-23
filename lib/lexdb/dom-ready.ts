/** 待機を打ち切るまでの最大時間（ms） */
const WAIT_TIMEOUT_MS = 5000;

/**
 * 条件を満たすまでDOMの変化を監視し、満たした時点で一度だけ処理を実行する。
 * すでに条件を満たしている場合は即時実行する。タイムアウト時は何もしない。
 */
export const runWhenReady = (
  doc: Document,
  isReady: () => boolean,
  callback: () => void,
): void => {
  if (isReady()) {
    callback();
    return;
  }

  const observer = new MutationObserver(() => {
    if (!isReady()) return;
    observer.disconnect();
    clearTimeout(timeoutId);
    callback();
  });
  const timeoutId = setTimeout(() => observer.disconnect(), WAIT_TIMEOUT_MS);

  observer.observe(doc.body, { childList: true, subtree: true });
};
