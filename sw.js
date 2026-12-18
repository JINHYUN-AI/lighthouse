/* 등대의집 앱 설치(홈 화면에 추가)용 최소 서비스 워커 (2026-12-19)
   - 화면 파일을 저장(캐시)하지 않는다 → 배포하면 설치한 앱에도 바로 반영된다
   - 네트워크 요청은 가로채지 않는다(브라우저가 평소처럼 처리) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
