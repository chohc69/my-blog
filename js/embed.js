// 본문에 끼워 넣은 HTML 페이지(iframe.embed-frame)를 내용 높이에 맞추고
// 블로그의 라이트/다크 테마를 그대로 전달한다.
// iframe은 같은 저장소의 파일이라 같은 출처이며, 스크립트는 샌드박스로 막혀 있어
// 높이 측정과 테마 지정은 바깥(이 파일)에서 한다.

const root = document.documentElement;
const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver((entries) => {
  for (const entry of entries) fit(entry.target);
}) : null;

function docOf(frame) {
  try {
    return frame.contentDocument;
  } catch {
    return null;
  }
}

function fit(frame) {
  const doc = docOf(frame);
  if (!doc?.documentElement) return;
  const height = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight ?? 0);
  if (height > 0) frame.style.height = `${height}px`;
}

function applyTheme(frame) {
  const doc = docOf(frame);
  if (doc?.documentElement && root.dataset.theme) {
    doc.documentElement.dataset.theme = root.dataset.theme;
  }
}

function setup(frame) {
  applyTheme(frame);
  fit(frame);
  // 웹폰트가 늦게 적용되면 높이가 바뀌므로 다시 맞춘다.
  docOf(frame)?.fonts?.ready.then(() => fit(frame));
  setTimeout(() => fit(frame), 1000);
  resizeObserver?.observe(frame); // 화면 폭이 바뀌면 줄바꿈이 달라져 높이도 바뀐다
}

export function initEmbeds() {
  // load는 버블링되지 않으므로 캡처 단계에서 받는다.
  document.addEventListener(
    'load',
    (event) => {
      const frame = event.target;
      if (frame instanceof HTMLIFrameElement && frame.classList.contains('embed-frame')) setup(frame);
    },
    true,
  );

  new MutationObserver(() => {
    for (const frame of document.querySelectorAll('iframe.embed-frame')) {
      applyTheme(frame);
      fit(frame);
    }
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}
