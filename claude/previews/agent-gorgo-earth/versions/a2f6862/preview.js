(function publicPreview() {
  const send = window.fetch.bind(window);
  window.fetch = (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    if (url.origin === location.origin && url.pathname.startsWith('/api/')) {
      return Promise.resolve(new Response(JSON.stringify({ error: '설치형 앱에서 사용할 수 있는 기능입니다.' }), {
        status: 404, headers: { 'Content-Type': 'application/json' },
      }));
    }
    return send(input, options);
  };
  window.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('scene')) return;
    const badge = document.createElement('small');
    badge.className = 'public-preview-build';
    badge.textContent = '웹 미리보기 · a2f6862';
    badge.title = 'AIS 저장본 · 업무 자료와 AI 연결은 설치 앱에서 사용';
    document.body.append(badge);
  });
})();
