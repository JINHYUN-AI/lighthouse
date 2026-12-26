
  /**
   * [22. 등대의집] 메타버스 엔진 v8.4 - 직원 하이패스 & 실명 네임택 버전
   */

  const firebaseConfig = {
    apiKey: "AIzaSyCHpf6GMmBNebEsxfev_6EeJs9RWmoGhxA",
    authDomain: "lighthouse-metaverse.firebaseapp.com",
    projectId: "lighthouse-metaverse",
    storageBucket: "lighthouse-metaverse.firebasestorage.app",
    messagingSenderId: "775698570684",
    appId: "1:775698570684:web:21028310dea709b0445fb9",
    measurementId: "G-TH13P9FLC0",
    databaseURL: "https://lighthouse-metaverse-default-rtdb.firebaseio.com/"
  };

  // [v34.6] 워크스페이스 동적 링크 관리
  window.workspaceUrl = "https://workspace.jinhyun.ai.kr";
  window.openWorkspace = function () {
    window.openStaffOnlyNotice(window.workspaceUrl, '워크스페이스');
  };

  // 임직원 전용 링크: 조직 계정이 아닌 분이 누르면 구글 404 화면이 뜨므로, 이동 전에 안내창을 먼저 보여준다.
  window.openStaffOnlyNotice = function (url, name) {
    if (!url) return;
    var old = document.getElementById('staff-only-notice');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'staff-only-notice';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    var box = document.createElement('div');
    box.style.cssText = 'background:#fff;border-radius:16px;max-width:380px;width:100%;padding:28px 24px 20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.3);font-family:inherit;';
    box.innerHTML =
      '<div style="font-size:34px;margin-bottom:8px;">🔒</div>' +
      '<div style="font-size:18px;font-weight:800;color:#0f172a;margin-bottom:10px;">' + (name || '이 페이지') + '는 임직원 전용입니다</div>' +
      '<div style="font-size:14px;line-height:1.7;color:#475569;margin-bottom:20px;">등대의집 임직원 계정(@light4u.kr)으로<br>로그인한 브라우저에서 접속해 주세요.<br><span style="font-size:12px;color:#94a3b8;">다른 계정으로 접속하면 "404 오류" 화면이 나옵니다.</span></div>' +
      '<div style="display:flex;gap:8px;">' +
      '<button type="button" id="staff-notice-close" style="flex:1;padding:12px;border:1px solid #cbd5e1;background:#fff;color:#475569;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;">닫기</button>' +
      '<button type="button" id="staff-notice-go" style="flex:1;padding:12px;border:0;background:#1e293b;color:#fff;border-radius:10px;font-size:14px;font-weight:700;cursor:pointer;">접속하기</button>' +
      '</div>';
    ov.appendChild(box);
    document.body.appendChild(ov);
    var close = function () { ov.remove(); };
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    box.querySelector('#staff-notice-close').onclick = close;
    box.querySelector('#staff-notice-go').onclick = function () { window.open(url, '_blank'); close(); };
  };

  /* ════════════════════════════════════════════════════════════
     [MONITORING & ACCESS LOGGING MODULE]
     - 접속일시, 접속구분, 방문자유형, 계정, 접속기기, 브라우저/OS, 유입경로, 체류시간, 비고
  ════════════════════════════════════════════════════════════ */
  const Monitoring = {
    startTime: Date.now(),
    metaverseStartTime: null,
    hasLoggedHome: false,

    getDeviceInfo: function () {
      const ua = navigator.userAgent || "";
      let device = "PC";
      if (/tablet|ipad|playbook|silk/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
        device = "Tablet";
      } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|NetFront|Silk-Accelerated|(hpw|web)OS|Fennec|Minimo|Opera M(obi|ini)|Blazer/i.test(ua)) {
        device = "Mobile";
      }

      // 브라우저 파싱
      let browser = "Other";
      if (/Whale/i.test(ua)) browser = "Naver Whale";
      else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Internet";
      else if (/Edg/i.test(ua)) browser = "Edge";
      else if (/Chrome/i.test(ua)) browser = "Chrome";
      else if (/Safari/i.test(ua)) browser = "Safari";
      else if (/Firefox/i.test(ua)) browser = "Firefox";

      // OS 파싱
      let os = "Other";
      if (/Windows/i.test(ua)) os = "Windows";
      else if (/Android/i.test(ua)) os = "Android";
      else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
      else if (/Mac/i.test(ua)) os = "Mac";
      else if (/Linux/i.test(ua)) os = "Linux";

      return {
        device: device,
        browserOs: `${browser} (${os})`
      };
    },

    getReferrer: function () {
      let ref = document.referrer;
      if (!ref) {
        if (window.location && window.location.href.indexOf('light4u.kr') !== -1) {
          return 'light4u.kr (도메인)';
        }
        return '직접접속';
      }
      try {
        const url = new URL(ref);
        return url.hostname || '외부링크';
      } catch (e) {
        return ref.substring(0, 50);
      }
    },

    send: function (logData) {
      if (typeof google === 'undefined' || !google.script || !google.script.run) return;
      const dev = this.getDeviceInfo();
      const isStaffUser = (state.userEmail && state.staffConfigs && state.staffConfigs[state.userEmail]);
      const payload = {
        accessType: logData.accessType || "홈페이지",
        userType: logData.userType || (isStaffUser ? "직원" : "일반방문자"),
        account: logData.account || (state.userEmail || (state.avatar && state.avatar.name ? state.avatar.name : "익명")),
        device: dev.device,
        browserOs: dev.browserOs,
        referrer: this.getReferrer(),
        stayDuration: (logData.stayDuration !== undefined) ? logData.stayDuration : Math.floor((Date.now() - this.startTime) / 1000),
        notes: logData.notes || ""
      };

      // 직원 표시는 서버가 로그인 확인 때 발급한 서명된 확인증(staffSession)을 검증한 경우에만 붙는다(2026-11-24).
      payload.staffSession = state.staffSession || '';
      google.script.run
        .withSuccessHandler(function (res) { })
        .withFailureHandler(function (err) {
          console.warn("모니터링 로그 전송 실패 (무시):", err);
        })
        .recordMonitoringLog(payload);
    },

    logHomepageAccess: function () {
      if (this.hasLoggedHome) return;
      this.hasLoggedHome = true;
      const isStaffUser = (state.userEmail && state.staffConfigs && state.staffConfigs[state.userEmail]);
      this.send({
        accessType: "홈페이지",
        userType: isStaffUser ? "직원" : "일반방문자",
        account: state.userEmail || "일반방문자",
        stayDuration: 0,
        notes: "홈페이지 접속"
      });
    },

    logMetaverseAccess: function (persona, isStaff) {
      this.metaverseStartTime = Date.now();
      this.send({
        accessType: "메타버스",
        userType: isStaff ? "직원" : "일반방문자",
        account: persona + (state.userEmail ? ` (${state.userEmail})` : ""),
        stayDuration: 0,
        notes: `메타버스 월드 입장 [${persona}]`
      });
    },

    logMetaverseExit: function () {
      const staySec = this.metaverseStartTime ? Math.floor((Date.now() - this.metaverseStartTime) / 1000) : 0;
      const persona = (state.avatar && state.avatar.name) ? state.avatar.name : "Guest";
      const isStaffUser = (state.staffConfigs && state.staffConfigs[persona]);
      this.send({
        accessType: "메타버스",
        userType: isStaffUser ? "직원" : "일반방문자",
        account: persona + (state.userEmail ? ` (${state.userEmail})` : ""),
        stayDuration: staySec,
        notes: `메타버스 정상 퇴장 (체류 ${staySec}초)`
      });
    },

    logEvent: function (eventName, category) {
      this.send({
        accessType: category || "홈페이지",
        stayDuration: Math.floor((Date.now() - this.startTime) / 1000),
        notes: eventName
      });
    }
  };

  let db = null;

  let state = {
    mapLoaded: false,
    currentFloor: 1,
    currentMapImg: null,
    collisionMask: null,
    foregroundMask: null,
    foregroundCanvas: null,
    fgBase: null,           // 벽면 픽셀별 밑선 높이(가림 순서 판정)
    colorMap: null, // [v9.2] 컬러 매칭 맵
    objectColorMap: null, // [v12.8] 오브젝트 매칭 맵 (F열)
    aiBotConfig: null, // [신규] AIbot 탭 캐릭터 폴더 ID
    fountainConfig: null, // [분수대] AIbot 탭 B3 셀 폴더 ID
    isNightMap: false, // [야간 모드 여부] I2 체크박스 또는 18시~06시 활성화 시 true
    fountain: {
      x: 1947,
      y: 1710,
      frames: [],
      frameIdx: 0,
      animTimer: 0,
      active: false
    },
    cinemaConfig: null, // [시네마] 극장 조명 애니메이션 폴더 ID (AIbot 탭 B4 셀)
    cinema: {
      x: 3060, // [기본 좌표] 국장님이 추후 수정 가능
      y: 340,
      displayW: 320, // 렌더링 너비
      frames: [], // 12개 프레임 이미지 배열
      frameOrder: ['1.png', '2.png', '3.png', '4.png', '5.png', '6.png', '1-1.png', '2-1.png', '3-1.png', '4-1.png', '5-1.png', '6-1.png'],
      seqIdx: 0, // 현재 재생 프레임 인덱스
      direction: 1, // 1: 정방향, -1: 역방향 (요요 루프)
      animTimer: 0,
      frameInterval: 0.1, // 프레임 전환 간격 (0.1초 = 100ms)
      active: false
    },
    aiBot: {
      active: false,
      x: 0,
      y: 0,
      direction: 'down',
      animFrame: 1,
      bitmaps: {},
      waypoints: [],
      waypointIdx: 0,
      forward: true,
      speed: 2.5,
      isPaused: false,
      speechText: "궁금하신점은 저에게 물어보세요.",
      animTimer: 0
    },
    // [신규] 빨간 동선(#ff0000) AI봇 2호 — 기존 aiBot과 완전히 독립
    aiBot2: {
      active: false,
      folderId: '1l6cVcdvn_ErSelnXb48IS-ayICH_NQrc',
      x: 0,
      y: 0,
      direction: 'down',
      animFrame: 1,
      bitmaps: {},
      waypoints: [],
      waypointIdx: 0,
      forward: true,
      speed: 2.5,
      isPaused: false,
      speechText: "궁금하신점은 저에게 물어보세요.",
      animTimer: 0,
      avatarLoaded: false
    },
    activeZone: null, // 현재 캐릭터가 서 있는 구역 정보
    auraAlpha: 0,
    auraDir: 1,
    avatar: {
      x: 350, y: 350,
      direction: 'down',
      animFrame: 1,
      bitmaps: {},
      shadowImg: null,
      personality: 'Persona_A',
      name: 'Guest',
      canJump: false, // [v9.6]
      canSpeed: false, // [v9.6]
      canFire: false, // [v16.0] 장풍 권한
      canSuperFire: false, // [v16.2] H열: 불꽃 슈퍼 장풍 권한
      isGhost: false, // [v10.0] 벽 투과 모드
      jumpY: 0,
      jumpVel: 0,
      isJumping: false,
      isFiring: false, // [v16.0] 장풍 발사 중 상태
      fireType: 'normal', // [v16.2] normal or flaming
      fireDirection: 'down',
      lastMoveTime: Date.now(), // 마지막 이동 시간 체크
      isBeingPulled: false, // [v19.0] 블랙홀에 빨려 들어가는 중 여부
      isDissolving: false, // [v16.2] 불꽃 피격 소멸 중 여부
      dissolveProgress: 0,
      hp: 100, // [신규] 체력 (최대 100)
      pullTargetX: 0,
      pullTargetY: 0
    },
    fireEffects: [], // [v16.0] 화면에 그려질 장풍 이펙트들
    allBitmaps: {},
    otherPlayers: {},
    mySessionId: null,
    keys: {},
    mapConfigs: {},
    charConfigs: {},
    staffConfigs: {},
    zoneConfigs: {}, // [v12.2] 층별 영역 이벤트 정보 객체 {'1층': [...], '2층': [...]}
    objectConfigs: {}, // [v12.3] 층별 동적 오브젝트 정보
    activeObjects: [], // [v12.3] 현재 맵에서 활성화된 오브젝트 목록과 위치 데이터
    userEmail: null,
    isRunning: false,
    firstEntry: true, // [v9.4] 최초 월드 입장 여부 체크
    zoneTimer: null,  // [v9.5] 안내 카드 자동 숨김 타이머
    isChatting: false, // [v11.0] 채팅 중 여부
    nearestPlayer: null, // [v11.0] 현재 마주보고 있는 플레이어
    vpW: 0, vpH: 0,
    lastFrameTime: 0,
    // [신규] 카메라 오프셋 (마우스 드래그 및 네비게이션 미니맵 클릭 이동용)
    camOffset: { x: 0, y: 0 },
    zoom: 1, zoomTarget: 1, // [휴대폰 확대·축소] 지도 배율(1 = 기본)
    targetCamOffset: { x: 0, y: 0 },
    isDraggingMap: false,
    dragStart: { x: 0, y: 0 },
    // [신규] 특수 애니메이션 오브젝트 (챌린지 부스 등)
    specialMarkers: [
      { id: 'challenge_booth', text: '인권 감수성 챌린지 진행중', floor: 1, x: 1405, y: 20, active: false, color: "#00f2ff", shadow: "#00f2ff" },
      { id: 'recruit_booth', text: '직원채용 진행중', floor: 1, x: 2280, y: 760, active: false, color: "#ff00e1", shadow: "#ff00e1" }, // 핑크색 (#ff00e1)
      { id: 'practice_booth', text: '현장실습생 모집중', floor: 1, x: 2565, y: 760, active: false, color: "#00ff66", shadow: "#00ff66" }, // 초록색 (#00ff66)
      { id: 'cinema_booth', text: '등대 시네마 상영중', floor: 1, x: 3210, y: 310, active: true, color: "#ffcc00", shadow: "#ffcc00" }, // 황금색 (#ffcc00), 상시 활성
      { id: 'ai_center_marker', text: 'AI 센터', floor: 1, x: 460, y: 270, active: true, color: "#00f2ff", shadow: "#00f2ff", type: "cylindrical" } // 사이언 네온, 실린더형 디자인 적용 예정
    ]
  };

  /* [속도] 정적 음원 스트리밍: 사이트에 올려둔 audio/<구글드라이브 파일ID>.mp3 를 바로 재생(서버 Base64 변환 불필요).
     파일이 없거나 재생 불가(error)이면 onMissing() 으로 기존 Base64 방식 대체. 아이폰은 사용자 터치 전에는 미리 받지 않으므로
     로드 완료를 기다리지 않고 즉시 ready 로 간주한다. */
  function useStaticAudio(el, fileId, onMissing) {
    el.preload = 'auto';
    const onErr = () => { el.removeEventListener('error', onErr); try { onMissing(); } catch (e) { console.warn('[AUDIO] 대체 로드 실패:', e); } };
    el.addEventListener('error', onErr);
    el.src = 'audio/' + fileId + '.mp3';
  }

  /* ════════════════════════════════════════════════════════════
     [HOMEPAGE BGM MODULE] 홈페이지 배경음악 엔진
     - 기본값은 "켜짐(음소거 아님)" 상태이며, 접속 즉시 재생을 시도한다.
     - 재방문: 음원을 브라우저(IndexedDB)에 저장해 두고 서버 응답을 기다리지 않고 즉시 재생
     - 브라우저 자동재생(Autoplay) 정책 대응:
       1) 음원이 준비되면 즉시 play() 시도
       2) 차단되면 안내 말풍선을 띄우고, 화면 어디든 첫 클릭/터치/키 입력 시 즉시 재생
          (음원 로딩이 끝나기 전에 클릭해도 로딩 완료 즉시 재생)
       3) 좌측 하단 플로팅 버튼으로 수동 ON/OFF 토글 가능
     - 메타버스 진입 시 홈페이지 BGM 즉시 정지
  ════════════════════════════════════════════════════════════ */
  const HOMEPAGE_BGM = {
    el: null,
    ready: false,
    userInteracted: false,
    wantPlay: true,
    suspended: false,
    currentId: '',
    _bound: false,
    init() {
      if (this.el) return;
      this.el = document.getElementById('homepage-bgm');
      if (!this.el) return;
      this.el.volume = 0.35;
      this.el.loop = true;
      this.bindGesture();
    },
    bindGesture() {
      if (this._bound) return;
      this._bound = true;
      const unlock = (e) => {
        if (e && e.target && e.target.closest && e.target.closest('#homepage-bgm-btn')) return;
        this.userInteracted = true;
        if (this.wantPlay && !this.suspended && this.ready && this.el.paused) {
          this.el.play().then(() => { this.hideHint(); this.updateIcon(); }).catch(() => {});
        }
      };
      ['pointerup', 'click', 'touchend', 'keydown'].forEach(evt => window.addEventListener(evt, unlock, true));
    },
    _db() {
      return new Promise((resolve, reject) => {
        try {
          const req = indexedDB.open('hp_bgm_cache', 1);
          req.onupgradeneeded = () => req.result.createObjectStore('audio');
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        } catch (e) { reject(e); }
      });
    },
    cacheGet(id) {
      return this._db().then(db => new Promise(resolve => {
        const r = db.transaction('audio').objectStore('audio').get(id);
        r.onsuccess = () => resolve(r.result || null);
        r.onerror = () => resolve(null);
      })).catch(() => null);
    },
    cachePut(id, val) {
      this._db().then(db => {
        const tx = db.transaction('audio', 'readwrite');
        tx.objectStore('audio').clear();
        tx.objectStore('audio').put(val, id);
      }).catch(() => {});
    },
    boot() {
      this.init();
      let id = '';
      try { id = localStorage.getItem('hp_bgm_id') || ''; } catch (e) { }
      if (!id) return;
      this.cacheGet(id).then(v => {
        if (v && v.base64 && !this.ready) {
          this.currentId = id;
          this.setSource(v.mimeType, v.base64);
        }
      });
    },
    setSource(mimeType, base64) {
      this.el.src = 'data:' + mimeType + ';base64,' + base64;
      this.ready = true;
      const btn = document.getElementById('homepage-bgm-btn');
      if (btn) btn.style.display = 'flex';
      if (!this.suspended) this.play();
    },
    loadFromFileId(fileId) {
      this.init();
      if (!this.el || !fileId) return;
      if (this.ready && this.currentId === fileId) return;
      if (typeof google === 'undefined' || !google.script) return;
      const legacy = () => google.script.run
        .withSuccessHandler(res => {
          if (!res || !res.success) {
            console.warn('[HP_BGM] 음원 로드 실패:', res && res.error);
            return;
          }
          this.currentId = fileId;
          try { localStorage.setItem('hp_bgm_id', fileId); } catch (e) { }
          this.cachePut(fileId, { mimeType: res.mimeType, base64: res.base64 });
          this.setSource(res.mimeType, res.base64);
        })
        .withFailureHandler(err => console.warn('[HP_BGM] 음원 요청 실패:', err))
        .getAudioBase64(fileId);
      useStaticAudio(this.el, fileId, legacy);
      this.currentId = fileId;
      try { localStorage.setItem('hp_bgm_id', fileId); } catch (e) { }
      this.ready = true;
      const hpBtn = document.getElementById('homepage-bgm-btn');
      if (hpBtn) hpBtn.style.display = 'flex';
      if (!this.suspended) this.play();
    },
    play() {
      this.init();
      if (!this.el || !this.ready) return;
      this.wantPlay = true;
      this.el.play().then(() => {
        this.hideHint();
        this.updateIcon();
      }).catch(() => {
        // 브라우저 자동재생 차단: 안내 후 첫 사용자 제스처 때 재생
        this.updateIcon();
        if (!this.userInteracted) this.showHint();
      });
    },
    stop() {
      this.suspended = true;
      this.hideHint();
      if (!this.el) return;
      this.el.pause();
      this.el.currentTime = 0;
      this.updateIcon();
    },
    pause() {
      this.wantPlay = false;
      this.hideHint();
      if (!this.el) return;
      this.el.pause();
      this.updateIcon();
    },
    toggle() {
      this.init();
      if (!this.el || !this.ready) return;
      this.suspended = false;
      if (this.el.paused) {
        this.play();
      } else {
        this.pause();
      }
    },
    showHint() {
      let h = document.getElementById('homepage-bgm-hint');
      if (!h) {
        h = document.createElement('div');
        h.id = 'homepage-bgm-hint';
        h.textContent = '🎵 화면을 한 번 터치(클릭)하면 배경음악이 시작됩니다';
        document.body.appendChild(h);
      }
      h.classList.add('show');
    },
    hideHint() {
      const h = document.getElementById('homepage-bgm-hint');
      if (h) h.classList.remove('show');
    },
    updateIcon() {
      const btn = document.getElementById('homepage-bgm-btn');
      if (!btn) return;
      const playing = !!(this.el && !this.el.paused);
      const on = playing || (this.wantPlay && !this.suspended);
      const icon = btn.querySelector('.hp-bgm-icon');
      btn.classList.toggle('muted', !on);
      btn.classList.toggle('pending', on && !playing);
      if (icon) icon.textContent = on ? '🎵' : '🔇';
    }
  };

  function toggleHomepageBGM() {
    HOMEPAGE_BGM.toggle();
  }

  /* ════════════════════════════════════════════════════════════
     [BGM MODULE] 메타버스 배경음악 엔진
     - 랜딩 로딩과 완전 분리: 메타버스 진입 후 getMetaverseData() 응답으로만 설정 수신
     - 구글 드라이브 uc?export=download 직링크는 HTML 확인페이지를 내려줘 재생 불가 →
       서버(getAudioBase64)에서 Base64로 받아 data URI로 재생 (백그라운드 비동기, 로딩 체인과 분리)
     - 자동재생 정책 대응: 로드 완료 시 & 월드 표시 시점에 play() 시도, 차단되면 버튼으로 재시도
  ════════════════════════════════════════════════════════════ */
  const BGM = {
    el: null,
    ready: false,
    worldVisible: false,
    entering: false,
    pendingLegacy: null,
    currentId: '',
    userOff: false, // 사용자가 직접 끈 경우에만 true — 그 외에는 항상 켜 둔다
    _bound: false,
    init() {
      if (this.el) return;
      this.el = document.getElementById('metaverse-bgm');
      if (!this.el) return;
      this.el.volume = 0.35;
      this.el.loop = true;
      this.bindGesture();
    },
    // 브라우저가 자동재생을 막았어도, 메타버스 안에서 첫 터치·클릭·키 입력(방향키 포함) 때 바로 재생한다
    bindGesture() {
      if (this._bound) return;
      this._bound = true;
      const unlock = (e) => {
        if (e && e.target && e.target.closest && e.target.closest('#hud-bgm-btn')) return;
        if (this.userOff || !(this.worldVisible || this.entering) || !this.ready || !this.el || !this.el.paused) return;
        this.el.play().then(() => this.updateIcon()).catch(() => { });
      };
      ['pointerup', 'click', 'touchend', 'keydown'].forEach(evt => window.addEventListener(evt, unlock, true));
    },
    loadFromFileId(fileId) {
      this.init();
      if (!this.el || !fileId) return;
      if (this.currentId === fileId) return;
      this.currentId = fileId;
      const legacy = () => google.script.run
        .withSuccessHandler(res => {
          if (!res || !res.success) {
            console.warn('[BGM] 음원 로드 실패:', res && res.error);
            return;
          }
          this.el.src = 'data:' + res.mimeType + ';base64,' + res.base64;
          this.ready = true;
          if (this.worldVisible || this.entering) this.play();
        })
        .withFailureHandler(err => console.warn('[BGM] 음원 요청 실패:', err))
        .getAudioBase64(fileId);
      // [속도] 정적 mp3 스트리밍으로 즉시 재생 — 파일이 없으면 입장 완료 후 기존 Base64 방식으로 대체
      useStaticAudio(this.el, fileId, () => {
        if (this.worldVisible) legacy(); else this.pendingLegacy = legacy;
      });
      this.ready = true;
      if (this.worldVisible || this.entering) this.play();
    },
    // [겨울왕국] 장소에 맞는 배경음악으로 바꾸기: 듣던 중이면 0.6초 줄였다가 새 곡 재생, 꺼 두었으면 꺼진 채로 곡만 바꿈.
    //  곡마다 듣던 위치를 기억해 마을로 돌아오면 이어서 재생
    pos: {},
    switchTo(fileId) {
      this.init();
      if (!this.el || !fileId || this.currentId === fileId) return;
      const el = this.el, was = this.ready && !el.paused;
      if (this.currentId) { try { this.pos[this.currentId] = el.currentTime; } catch (e) { } }
      const go = () => {
        const wv = this.worldVisible, en = this.entering;
        const allow = was || !this.userOff; // 직접 끈 사람만 자동 재생하지 않음
        this.worldVisible = allow; this.entering = false;
        this.loadFromFileId(fileId);
        this.worldVisible = wv; this.entering = en && allow;
        el.volume = 0.35;
        const p = this.pos[fileId];
        if (p) { const seek = () => { el.removeEventListener('loadedmetadata', seek); try { el.currentTime = p; } catch (e) { } }; el.addEventListener('loadedmetadata', seek); }
        this.updateIcon();
      };
      if (!was) { go(); return; }
      let v = el.volume;
      const fade = setInterval(() => { v -= 0.035; if (v <= 0.02) { clearInterval(fade); go(); } else el.volume = v; }, 60);
    },
    play() {
      this.init();
      if (!this.el || !this.ready) return;
      this.el.play().then(() => this.updateIcon()).catch(err => {
        console.warn('[BGM] 자동재생 차단됨, 버튼 클릭으로 재생 가능:', err);
        this.updateIcon();
      });
    },
    stop() {
      if (!this.el) return;
      this.el.pause();
      this.el.currentTime = 0;
      this.worldVisible = false;
      this.entering = false;
      this.updateIcon();
    },
    toggle() {
      this.init();
      if (!this.el || !this.ready) return;
      if (this.el.paused) {
        this.userOff = false;
        this.play();
      } else {
        this.userOff = true;
        this.el.pause();
        this.updateIcon();
      }
    },
    updateIcon() {
      const btn = document.getElementById('hud-bgm-btn');
      if (!btn) return;
      const playing = !!(this.el && !this.el.paused);
      const icon = btn.querySelector('.hud-bgm-icon');
      btn.classList.toggle('muted', !playing);
      if (icon) icon.textContent = playing ? '🎵' : '🔇';
    }
  };

  function toggleMetaBGM() {
    BGM.toggle();
  }

  /* ════════════════════════════════════════════════════════════
     [FOOTSTEP MODULE] 캐릭터 발자국 효과음
     - '배경음악' 시트에 구분="발자국소리"로 등록된 음원을 사용(사용유무 체크 시에만 동작).
     - 원본 음원이 약 4초짜리 루프(걸음마다 짧게 끊어 재생하는 방식이 아님)라 BGM과 동일하게
       <audio loop> 엘리먼트로 "이동 시작 시 1번 재생(반복) → 멈추면 즉시 정지"만 제어한다.
       (내 캐릭터 이동에만 반응, 다른 접속자 이동 소리는 재생하지 않음)
  ════════════════════════════════════════════════════════════ */
  const FOOTSTEP = {
    el: null,
    ready: false,
    init() {
      if (this.el) return;
      this.el = document.getElementById('metaverse-footstep');
      if (!this.el) return;
      this.el.volume = 0.6; // [국장님 튜닝] 기존(0.3) 대비 2배
      this.el.loop = true;
    },
    loadFromFileId(fileId) {
      this.init();
      if (!this.el || !fileId) return;
      google.script.run
        .withSuccessHandler(res => {
          if (!res || !res.success) { console.warn('[발자국] 음원 로드 실패:', res && res.error); return; }
          this.el.src = 'data:' + res.mimeType + ';base64,' + res.base64;
          this.ready = true;
        })
        .withFailureHandler(err => console.warn('[발자국] 음원 요청 실패:', err))
        .getAudioBase64(fileId);
    },
    /** 이동 시작 시 호출 - 이미 재생 중이면 다시 처음부터 끊지 않고 그대로 둔다 */
    play() {
      this.init();
      if (!this.el || !this.ready || !this.el.paused) return;
      this.el.currentTime = 0;
      this.el.play().catch(() => { /* 자동재생 정책 등으로 실패해도 게임 진행에 지장 없도록 무시 */ });
    },
    /** 이동이 멈추는 즉시 호출 - 바로 정지시켜 잔향이 따라오지 않게 함 */
    stop() {
      if (!this.el || this.el.paused) return;
      this.el.pause();
      this.el.currentTime = 0;
    }
  };

  let canvas, ctx, bgCanvas, bgCtx;

  /**
   * [직원 인증] 구글 로그인 → 토큰을 서버가 직접 검증 → 시트 직원 이메일과 대조
   * (GitHub Pages 구조에서는 서버가 접속자 이메일을 알 수 없어 로그인 토큰으로 확인)
   */
  function staffGoogleLogin(subtitle, onOk) {
    // [Apps Script 직접 접속용] 서버가 접속자의 직원 이름을 이미 확인해 준 경우는 팝업 없이 통과
    // (직원 이메일은 공개 데이터에 싣지 않으므로 화면에서 대조하지 않는다)
    if (state.staffName) { onOk(state.staffName); return; }
    subtitle.innerText = "🔐 구글 계정 선택창에서 직원 계정을 선택해주세요...";
    try { if (!firebase.apps.length) firebase.initializeApp(firebaseConfig); } catch (e) { }
    const provider = new firebase.auth.GoogleAuthProvider();
    // 이전에 성공한 직원 계정을 기억해 두었다가 계정 선택창 없이 바로 통과 (처음 1회만 선택)
    let hint = '';
    try { hint = localStorage.getItem('staffEmailHint') || ''; } catch (e) { }
    provider.setCustomParameters(hint ? { login_hint: hint } : { prompt: 'select_account' });
    firebase.auth().signInWithPopup(provider).then(result => {
      const idToken = result && result.credential && result.credential.idToken;
      if (!idToken) throw new Error('로그인 토큰을 받지 못했습니다.');
      subtitle.innerText = "🔐 직원 명단 확인 중입니다...";
      google.script.run
        .withSuccessHandler(res => {
          if (res && res.success && res.name) {
            state.userEmail = res.email;
            state.staffSession = res.session || ''; // 서버가 로그인 확인 때 발급한 서명된 확인증. 접속기록에서 직원 여부 확인에 쓴다(메모리에만 보관, 저장하지 않음)
            try { localStorage.setItem('staffEmailHint', res.email); } catch (e) { }
            onOk(res.name);
          } else if (res && res.success) {
            try { localStorage.removeItem('staffEmailHint'); } catch (e) { }
            subtitle.innerText = `🛑 미등록 계정: [${res.email}] 은(는) 직원 명단에 등록되지 않았습니다.
시트의 이메일 주소를 확인해주세요.`;
          } else {
            subtitle.innerText = "🛑 구글 계정 확인에 실패했습니다. 다시 시도해주세요.";
          }
        })
        .withFailureHandler(() => { subtitle.innerText = "🛑 서버 연결에 실패했습니다. 다시 시도해주세요."; })
        .verifyStaffGoogle(idToken);
    }).catch(err => {
      const cancelled = err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request');
      subtitle.innerText = cancelled ? "로그인이 취소되었습니다. 직원 버튼을 다시 눌러주세요."
        : "🛑 구글 로그인 실패: " + ((err && err.message) || err);
    });
  }

  /**
   * [v8.4] 입장 메뉴 전환 시스템 (직원용 하이패스)
   */
  function showSubMenu(type) {
    const main = document.getElementById('main-choices');
    const guest = document.getElementById('guest-menu');
    const back = document.getElementById('back-btn');
    const subtitle = document.querySelector('.subtitle');

    if (type === 'guest') {
      main.style.display = 'none';
      guest.style.display = 'grid';
      back.style.display = 'block';
      subtitle.innerText = "📍 게스트 유형을 선택해주세요";
    } else if (type === 'staff') {
      // [직원 인증] 구글 로그인 후 서버 검증
      staffGoogleLogin(subtitle, matchedName => {
        alert(`✅ 직원 인증 성공: [${matchedName}] 님 환영합니다.`);
        startMetaverse(matchedName, true);
      });
    } else {
      main.style.display = 'flex'; // [v8.61] grid 대신 flex로 변경하여 버튼 한 줄 유지
      guest.style.display = 'none';
      back.style.display = 'none';
      subtitle.innerText = "사회복지법인 예맥재단 등대의집 | 방문자 유형을 선택해주세요";
    }
  }

  // ── [v35.0] [에메랄드 반중력 플라즈마 포털] Canvas 애니메이션 엔진 ──
  let portalAnimId = null;
  let portalParticles = [];

  class PortalParticle {
    constructor(x, y, angle, speed, life, size, colorType, pType = 'ring') {
      this.x = x;
      this.y = y;
      this.px = x;
      this.py = y;
      this.pType = pType; // 'ring' (소용돌이 고리) 또는 'ember' (반중력 상승 불씨)

      if (this.pType === 'ring') {
        const spread = 0.55;
        const finalAngle = angle + (Math.random() - 0.5) * spread;
        this.vx = Math.cos(finalAngle) * speed;
        this.vy = Math.sin(finalAngle) * speed;
        this.life = life;
        this.maxLife = life;
        this.size = size;
      } else {
        // 'ember' (반중력 불씨): 하단에서 수직 상승 속도 부여
        this.vx = (Math.random() - 0.5) * 0.7; // 좌우 미세 비산
        this.vy = -(1.2 + Math.random() * 2.0); // 위로 상승
        this.life = 40 + Math.random() * 45; // 공중에 더 오래 머무르도록 수명 확장
        this.maxLife = this.life;
        this.size = 0.7 + Math.random() * 1.8; // 섬세한 불씨 크기
      }

      // [에메랄드 그린 플라즈마 광원 컬러 스펙트럼]
      if (colorType === 'white') {
        this.color = `rgba(240, 255, 245, `; // 초고온 순백색 불꽃 코어
      } else if (colorType === 'lime') {
        this.color = `rgba(163, 230, 53, `; // 라이트 라임 그린
      } else if (colorType === 'mint') {
        this.color = `rgba(110, 231, 183, `; // 부드러운 일렉트릭 민트
      } else { // emerald
        this.color = `rgba(16, 185, 129, `; // 비비드 에메랄드 그린
      }
    }

    update() {
      this.px = this.x;
      this.py = this.y;

      this.x += this.vx;
      this.y += this.vy;

      if (this.pType === 'ring') {
        this.vy -= 0.02; // 메인 링의 미세한 반중력 기류 작용 (위로 가볍게 뜨는 경향)
        this.vx *= 0.965;
        this.vy *= 0.965;
      } else {
        // [반중력 상승 물리엔진]
        this.vy -= 0.045; // 위쪽 방향으로 반중력 가속도 발생 (점점 빨라짐)
        // [기류 표류(Drift) 물리] : 지그재그 기류를 타며 스르르 흔들리는 기류 현상
        this.vx += Math.sin(this.life / 6) * 0.08;
        this.vx *= 0.95;
        this.vy *= 0.95;
      }
      this.life--;
    }

    draw(ctx) {
      const alpha = Math.max(0, this.life / this.maxLife);
      ctx.save();
      ctx.beginPath();

      if (this.pType === 'ring') {
        // 링 입자는 속도 궤적 선으로 극사실적 연출
        ctx.moveTo(this.px, this.py);
        ctx.lineTo(this.x, this.y);
        ctx.lineWidth = this.size * alpha;
        ctx.strokeStyle = this.color + alpha + ')';
        ctx.lineCap = 'round';
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(16, 185, 129, 0.9)';
        ctx.stroke();
      } else {
        // 반중력 불씨는 부드러운 둥근 입자 글로우로 몽환적 우주 먼지 연출
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fillStyle = this.color + (alpha * 0.85) + ')';
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(52, 211, 153, 0.7)';
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function startPortalAnimation() {
    const canvas = document.getElementById('portalCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const modalBox = document.querySelector('.metaverse-modal-box');
    if (modalBox) {
      modalBox.classList.remove('portal-active');
    }

    let drawProgress = 0;
    let phase = 'drawing';
    let rotationAngle = 0;
    let revealed = false;

    portalParticles = [];
    if (portalAnimId) cancelAnimationFrame(portalAnimId);

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;

      // [Pulsing Heat] 심장박동처럼 미세하게 일렁이는 링 맥동 파동 연산
      const pulse = Math.sin(Date.now() / 200) * 4.5;
      const R = Math.min(285, window.innerWidth * 0.45) + pulse;

      // 1. 차원의 내부 에메랄드 원형막(Portal Disk) 렌더링
      if (drawProgress > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, drawProgress * 2 * Math.PI);
        ctx.clip();

        // 에메랄드 심연 그라데이션 (초고대비 고정밀 백드롭으로 글씨 최상의 식별성 유지)
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        grad.addColorStop(0, 'rgba(4, 9, 12, 0.94)'); // 다크 딥 스페이스 코어
        grad.addColorStop(0.75, 'rgba(6, 12, 17, 0.97)');
        grad.addColorStop(0.95, 'rgba(16, 185, 129, 0.25)'); // 영롱한 테두리 에메랄드 반사광
        grad.addColorStop(1, 'rgba(52, 211, 153, 0.85)');    // 에메랄드 플라즈마 활성 림
        ctx.fillStyle = grad;
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        ctx.restore();

        // 2. 고리 라인 용융 광원 (Molten Green Ring Overlay)
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, drawProgress * 2 * Math.PI);
        ctx.lineWidth = 4.0;
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.45 + drawProgress * 0.5})`;
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(16, 185, 129, 0.95)';
        ctx.stroke();
        ctx.restore();
      }

      // 3. 입자 방출 및 물리 시뮬레이션
      if (phase === 'drawing') {
        drawProgress += 0.022; // 드로잉 고속화
        if (drawProgress >= 1.0) {
          drawProgress = 1.0;
          phase = 'active';
        }

        // 그리는 선두(Tip) 불꽃 방출
        const tipAngle = drawProgress * 2 * Math.PI - Math.PI / 2;
        const tx = cx + R * Math.cos(tipAngle);
        const ty = cy + R * Math.sin(tipAngle);

        const tangent = tipAngle + Math.PI / 2;
        for (let i = 0; i < 16; i++) {
          const speed = 3.2 + Math.random() * 8.5;
          const outAngle = tangent + (Math.random() - 0.7) * 1.5;
          const life = 18 + Math.random() * 32;
          const size = 1.6 + Math.random() * 2.8;
          const colorType = Math.random() < 0.12 ? 'white' : (Math.random() < 0.32 ? 'lime' : (Math.random() < 0.65 ? 'mint' : 'emerald'));
          portalParticles.push(new PortalParticle(tx, ty, outAngle, speed, life, size, colorType, 'ring'));
        }
      } else {
        // active 페이즈: 모달 웅장하게 활성화
        if (!revealed) {
          revealed = true;
          if (modalBox) {
            modalBox.classList.add('portal-active');
          }
        }

        // 메인 링의 지글지글 끓는 고속 소용돌이 고주파 플라즈마 파티클
        rotationAngle += 0.055;
        const ringCount = 7 + Math.floor(Math.random() * 4);
        for (let i = 0; i < ringCount; i++) {
          const randAngle = Math.random() * Math.PI * 2;
          const px = cx + R * Math.cos(randAngle);
          const py = cy + R * Math.sin(randAngle);

          const outAngle = randAngle + (Math.random() - 0.5) * 0.95;
          const speed = 1.6 + Math.random() * 5.8;
          const life = 15 + Math.random() * 25;
          const size = 1.2 + Math.random() * 2.6;
          const colorType = Math.random() < 0.1 ? 'white' : (Math.random() < 0.3 ? 'lime' : (Math.random() < 0.65 ? 'mint' : 'emerald'));
          portalParticles.push(new PortalParticle(px, py, outAngle, speed, life, size, colorType, 'ring'));
        }

        // [반중력 상승 불씨(Anti-gravity Embers) 시스템 가동]
        // 포털 하단 영역(바닥 림 및 하단 전체)에서 생성되어 둥둥 위로 피어오르는 중력 역전 입자들
        if (Math.random() < 0.85) {
          const spawnCount = 2 + Math.floor(Math.random() * 3);
          for (let k = 0; k < spawnCount; k++) {
            // 포털 하단 고리와 중심 사이의 넓은 영역 분포
            const angleVal = Math.PI * 0.25 + Math.random() * Math.PI * 0.5; // 하단 45도 ~ 135도
            const radDist = R * (0.2 + Math.random() * 0.8);
            const ex = cx + radDist * Math.cos(angleVal);
            const ey = cy + radDist * Math.sin(angleVal);

            const colorType = Math.random() < 0.05 ? 'white' : (Math.random() < 0.4 ? 'lime' : (Math.random() < 0.75 ? 'mint' : 'emerald'));
            portalParticles.push(new PortalParticle(ex, ey, 0, 0, 0, 0, colorType, 'ember'));
          }
        }
      }

      // 4. 입자 업데이트 및 렌더링
      for (let i = portalParticles.length - 1; i >= 0; i--) {
        const p = portalParticles[i];
        p.update();
        if (p.life <= 0) {
          portalParticles.splice(i, 1);
        } else {
          p.draw(ctx);
        }
      }

      portalAnimId = requestAnimationFrame(loop);
    }

    portalAnimId = requestAnimationFrame(loop);
  }

  /**
   * [신규] 우측 퀵 메뉴를 통한 메타버스 진입 모달 열기
   * - 모달 오픈 시 매번 닥터 스트레인지 불꽃 포털 드로잉 엔진 시동
   */
  function openMetaverseEntryModal() {
    const modal = document.getElementById('metaverseEntryModal');
    if (modal) {
      modal.classList.add('open');
      showMetaverseModalSub('main'); // 초기 화면으로 설정

      // [포털 애니메이션 작동]
      startPortalAnimation();
    }
  }

  /**
   * [신규] 메타버스 진입 모달 내부 메뉴 전환
   */
  function showMetaverseModalSub(type) {
    const main = document.getElementById('metaverse-modal-main');
    const guest = document.getElementById('metaverse-modal-guest');
    const back = document.getElementById('metaverse-modal-back');
    const subtitle = document.getElementById('metaverse-modal-subtitle');

    if (type === 'guest') {
      main.style.display = 'none';
      guest.style.display = 'flex';
      back.style.display = 'block';
      subtitle.innerText = "📍 게스트 유형을 선택해주세요";
    } else if (type === 'staff') {
      staffGoogleLogin(subtitle, matchedName => {
        alert(`✅ 직원 인증 성공: [${matchedName}] 님 환영합니다.`);
        closeModal('metaverseEntryModal');
        startMetaverse(matchedName, true);
      });
    } else {
      main.style.display = 'flex';
      guest.style.display = 'none';
      back.style.display = 'none';
      subtitle.innerText = "방문자 유형을 선택해주세요";
    }
  }


  /**
   * [가림 영역 엔진] 검은색 도안(D열) 분석
   */
  function analyzeForeground(maskImg, w, h) {
    const maskTemp = document.createElement('canvas');
    maskTemp.width = w; maskTemp.height = h;
    const mCtx = maskTemp.getContext('2d');
    mCtx.drawImage(maskImg, 0, 0, w, h);
    const mData = mCtx.getImageData(0, 0, w, h);
    const d = mData.data;
    state.foregroundMask = new Uint8Array(w * h);
    for (let i = 0; i < d.length; i += 4) {
      const br = (d[i] + d[i + 1] + d[i + 2]) / 3;
      if (d[i + 3] > 50 && br < 150) { state.foregroundMask[i / 4] = 1; }
      else { state.foregroundMask[i / 4] = 0; d[i + 3] = 0; }
    }
    mCtx.putImageData(mData, 0, 0);
    state.fgBase = null; state.fgTile = null; // [입체 가림] 깊이는 충돌 지도까지 받은 뒤 applyFgDepth()로 계산
    state.foregroundCanvas = document.createElement('canvas');
    state.foregroundCanvas.width = w; state.foregroundCanvas.height = h;
    const fCtx = state.foregroundCanvas.getContext('2d');
    if (state.currentMapImg) fCtx.drawImage(state.currentMapImg, 0, 0, w, h);
    fCtx.globalCompositeOperation = 'destination-in';
    fCtx.drawImage(maskTemp, 0, 0);
  }

  /* [입체 가림] 벽면 픽셀마다 "그 물체가 땅에 닿는 높이(깊이)"를 계산한다.
     - 세로줄의 벽 조각(2px 이하 틈은 이어짐) 맨 아래에 충돌(라인) 지도가 있으면 땅에 닿은 조각
     - 땅에 닿지 않은 조각(아치 위 간판, 가로등 갓, 처마, 날개 등)은 같은 물체에서 땅에 닿은 조각의 높이를 받는다
       (양쪽에 있으면 그 사이를 곧게 잇고, 한쪽뿐이면 그 높이)
     - 캐릭터 발이 이 깊이보다 위(뒤쪽)면 그 픽셀이 캐릭터를 가린다
     결과: Uint16Array(w*h) — 벽면이 아닌 픽셀은 0 */
  function buildFgDepth(fg, coll, w, h) {
    const depth = new Uint16Array(w * h);
    // ① 세로 조각 모으기
    const rx = [], rt = [], rb = [], colStart = new Int32Array(w + 1);
    for (let x = 0; x < w; x++) {
      colStart[x] = rx.length;
      let bot = -1, top = -1, gap = 99;
      for (let y = h - 1; y >= -1; y--) {
        const on = y >= 0 && fg[y * w + x] === 1;
        if (on) {
          if (gap > 2) { if (bot >= 0) { rx.push(x); rt.push(top); rb.push(bot); } bot = y; }
          top = y; gap = 0;
        } else gap++;
      }
      if (bot >= 0) { rx.push(x); rt.push(top); rb.push(bot); }
    }
    colStart[w] = rx.length;
    const n = rx.length;
    // 같은 세로줄 조각은 아래에서 위 순서로 쌓였으므로 위→아래 순서로 다시 볼 필요 없음
    // ② 땅에 닿았는지: 조각 맨 아래 근처(위 40px ~ 아래 25px, 좌우 3px)에 충돌 픽셀
    //    얇은 조각(높이 30px 미만: 울타리 줄·난간 등)은 충돌 픽셀이 바로 밑(3px 안)에 붙어 있을 때만 인정
    const grounded = new Uint8Array(n);
    if (coll) {
      for (let i = 0; i < n; i++) {
        const x0 = Math.max(0, rx[i] - 3), x1 = Math.min(w - 1, rx[i] + 3);
        const thin = rb[i] - rt[i] < 30, y0 = Math.max(rt[i], rb[i] - (thin ? 0 : 40)), y1 = Math.min(h - 1, rb[i] + (thin ? 3 : 25));
        let g = 0;
        for (let y = y0; y <= y1 && !g; y++) { const row = y * w; for (let x = x0; x <= x1; x++) if (coll[row + x] === 1) { g = 1; break; } }
        grounded[i] = g;
      }
    }
    // ③ 가까운 세로줄(3px 안)에서 세로로 겹치는(3px 틈 허용) 조각끼리 같은 물체로 묶기 — 끊어진 잔가지도 한 나무로
    const par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
    const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    for (let x = 1; x < w; x++) {
      for (let dx = 1; dx <= 3 && x - dx >= 0; dx++) {
        for (let a = colStart[x - dx]; a < colStart[x - dx + 1]; a++) {
          for (let b = colStart[x]; b < colStart[x + 1]; b++) {
            if (rt[a] <= rb[b] + 3 && rt[b] <= rb[a] + 3) { const ra = find(a), rbb = find(b); if (ra !== rbb) par[ra] = rbb; }
          }
        }
      }
    }
    const root = new Int32Array(n); for (let i = 0; i < n; i++) root[i] = find(i);
    // ④ 깊이 정하기
    // 물체(묶음)별 폭·가장 낮은 밑선·땅 닿은 조각 유무
    const cMinX = new Int32Array(n).fill(1e9), cMaxX = new Int32Array(n).fill(-1), cBot = new Int32Array(n).fill(-1), cGround = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const r = root[i];
      if (rx[i] < cMinX[r]) cMinX[r] = rx[i];
      if (rx[i] > cMaxX[r]) cMaxX[r] = rx[i];
      if (rb[i] > cBot[r]) cBot[r] = rb[i];
      if (grounded[i]) cGround[r] = 1;
    }
    const LIMIT = 900;
    // 같은 물체에서 가장 가까운 땅 닿은 조각. strict: 세로로 겹치는 것만 / 아니면 이 조각보다 아래에 밑선이 있는 것 중 가장 가까운 것
    const near = (i, dir, strict) => {
      let miss = 0;
      for (let d = 1; d <= LIMIT; d++) {
        const x = rx[i] + dir * d;
        if (x < 0 || x >= w) return null;
        let any = false, best = -1;
        for (let j = colStart[x]; j < colStart[x + 1]; j++) {
          if (root[j] !== root[i]) continue;
          any = true;
          if (!grounded[j]) continue;
          if (strict) { if (rt[j] <= rb[i] && rt[i] <= rb[j]) return { d: d, b: rb[j] }; }
          else if (rb[j] >= rb[i] && (best < 0 || rb[j] < best)) best = rb[j];
        }
        if (best >= 0) return { d: d, b: best };
        if (!any) { if (++miss > 3) return null; } else miss = 0; // 물체가 끊기면(3px 넘게) 그만
      }
      return null;
    };
    const Dr = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      let D = rb[i];
      const r = root[i];
      if (coll && !grounded[i]) {
        if (cGround[r]) {
          let L = near(i, -1, true), R = near(i, 1, true);
          if (!L && !R) { L = near(i, -1, false); R = near(i, 1, false); }
          if (L && R) D = Math.max(D, Math.round(L.b + (R.b - L.b) * L.d / (L.d + R.d)));
          else if (L || R) D = Math.max(D, (L || R).b);
        } else if (cMaxX[r] - cMinX[r] <= 400) {
          D = cBot[r]; // 충돌 표시가 없는 작은 물체(나무·표지판 등): 가장 낮은 곳을 땅으로 본다
        }
      }
      Dr[i] = D;
    }
    // 땅에 닿은 곳이 없는 조각(그림에서 끊어진 잔가지 등)은 16px 안 다른 물체의 더 깊은 높이를 따른다
    if (coll) {
      const R = 16, add = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        if (cGround[root[i]]) continue;
        let best = 0;
        for (let x = Math.max(0, rx[i] - R); x <= Math.min(w - 1, rx[i] + R); x++) {
          for (let j = colStart[x]; j < colStart[x + 1]; j++) {
            if (root[j] === root[i]) continue;
            if (rt[j] <= rb[i] + R && rt[i] <= rb[j] + R && Dr[j] > best) best = Dr[j];
          }
        }
        add[i] = best;
      }
      for (let i = 0; i < n; i++) if (add[i] > Dr[i]) Dr[i] = add[i];
    }
    for (let i = 0; i < n; i++) {
      const x = rx[i], D = Dr[i];
      for (let y = rt[i]; y <= rb[i]; y++) if (fg[y * w + x] === 1) depth[y * w + x] = D;
    }
    return depth;
  }

  // 지금 층의 벽면·충돌 지도로 깊이를 계산하고, 32px 칸마다 가장 깊은 값을 모아 둔다(가림 필요 여부를 빨리 판단)
  function applyFgDepth() {
    const m = state.currentMapImg;
    if (!m || !state.foregroundMask) return;
    const w = m.width, h = m.height;
    if (state.foregroundMask.length !== w * h) return;
    const coll = (state.collisionMask && state.collisionMask.length === w * h) ? state.collisionMask : null;
    const d = buildFgDepth(state.foregroundMask, coll, w, h);
    const T = 32, tw = Math.ceil(w / T), th = Math.ceil(h / T), tile = new Uint16Array(tw * th);
    for (let y = 0; y < h; y++) {
      const row = y * w, trow = Math.floor(y / T) * tw;
      for (let x = 0; x < w; x++) { const v = d[row + x]; if (v) { const k = trow + (x >> 5); if (v > tile[k]) tile[k] = v; } }
    }
    state.fgBase = d; state.fgTile = tile; state.fgTileW = tw; state.fgTileH = th;
  }

  /**
   * [마스크 엔진] 벽 충돌 데이터 생성
   */
  function analyzeCollisions(collisionImg, w, h) {
    const tCanvas = document.createElement('canvas');
    tCanvas.width = w; tCanvas.height = h;
    const tCtx = tCanvas.getContext('2d');
    tCtx.drawImage(collisionImg, 0, 0, w, h);
    const d = tCtx.getImageData(0, 0, w, h).data;
    state.collisionMask = new Uint8Array(w * h);
    for (let i = 0; i < d.length; i += 4) {
      const alpha = d[i + 3], br = (d[i] + d[i + 1] + d[i + 2]) / 3;
      state.collisionMask[i / 4] = (alpha > 50 && br < 150) ? 1 : 0;
    }
    try { BAMBOO.patchMask(state.collisionMask, w, h); } catch (e) { } // [죽림 수련장] 겨울왕국 대나무 숲 자리는 걸어 들어갈 수 없다
  }

  function isColliding(x, y) {
    if (!state.collisionMask || !state.currentMapImg) return false;
    const mw = state.currentMapImg.width, mh = state.currentMapImg.height;
    const px = Math.floor(x + 32);
    const py = Math.floor(y + 90);

    if (px < 0 || px >= mw || py < 0 || py >= mh) return true;
    return state.collisionMask[py * mw + px] === 1;
  }

  // [겨울왕국] MapConfig 탭 A열 '겨울왕국' 행의 맵. 1층 마을 아래 끝 길(종교시설 앞)에서 들어간다
  const WINTER_KEY = '겨울왕국';
  const isWinterFloor = () => state.currentFloor === WINTER_KEY;
  const isMainFloor = () => state.currentFloor === 1 || state.currentFloor === '1';
  const floorCache = {}; // 층별 분석 결과(다시 돌아올 때 내려받지 않고 바로 연다)

  function startMetaverse(selectedPersona, isStaff = false) {
    try { MOBILE_UI.full(); } catch (e) { } // [전체 화면] 휴대폰(안드로이드): 입장 누르는 순간 주소창 숨김
    state.avatar.personality = selectedPersona;
    state.avatar.name = selectedPersona; // 네임택용 이름 설정

    // [모니터링] 메타버스 입장 로그 기록
    try {
      Monitoring.logMetaverseAccess(selectedPersona, isStaff);
    } catch (e) { console.warn("메타버스 접속 로깅 오류:", e); }

    if (isStaff) {
      const staffInfo = state.staffConfigs[selectedPersona];
      if (staffInfo) {
        state.avatar.canJump = staffInfo.canJump || false; // D열
        state.avatar.canSpeed = staffInfo.canSpeed || false; // E열
        state.avatar.isGhost = staffInfo.isGhost || false; // F열
        state.avatar.canFire = staffInfo.canFire || false; // G열
        state.avatar.canSuperFire = staffInfo.canSuperFire || false; // H열
      }
    } else {
      state.avatar.canJump = false;
      state.avatar.canSpeed = false;
      state.avatar.canFire = false;
      state.avatar.canSuperFire = false;
      state.avatar.isGhost = false;
    }

    // [속도] 메타버스 데이터 요청을 Firebase 확인과 동시에 시작 (기존: Firebase 확인 후 순차 요청)
    const metaReq = { data: null, error: null, onOk: null, onFail: null };
    google.script.run
      .withSuccessHandler(d => { metaReq.data = d; if (metaReq.onOk) metaReq.onOk(d); })
      .withFailureHandler(e => { metaReq.error = e || new Error('메타버스 데이터 로드 실패'); if (metaReq.onFail) metaReq.onFail(metaReq.error); })
      .getMetaverseData();

    // Firebase 초기화 (실패해도 계속 진행)
    try {
      if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      db = firebase.database();
    } catch (err) {
      console.warn("Firebase 초기화 실패 — 솔로모드 진행:", err);
      db = null;
    }

    // Firebase DB 세션 정리 (연결 실패 시 건너뜀)
    const proceedToLoad = () => {
    // [모바일 최적화] 메타버스 진입 시 뷰포트를 device-width로 전환
      document.body.classList.add('metaverse-active');
      MOBILE_UI.enter(); // [휴대폰 최적화] 터치 기기: 가로 화면 기준 맞춤·세로 안내 (PC는 기존과 같음)

      // [수정] 메타버스 진입 팝업 공지 호출 (안정성을 위해 100ms 지연 호출)
      if (!state.noticeChecked) {
        state.noticeChecked = true;
        setTimeout(checkMetaverseNotice, 100);
      }

      const homepageWrap = document.getElementById('homepage-wrap');
      const wlOverlay = document.getElementById('world-loading-overlay');

      // [BGM] 홈페이지 배경음악 정지 및 버튼 숨김
      try {
        HOMEPAGE_BGM.stop();
        const hpBtn = document.getElementById('homepage-bgm-btn');
        if (hpBtn) hpBtn.style.display = 'none';
      } catch (e) { console.warn('[HP_BGM] 정지 실패:', e); }

      BGM.entering = true; // [BGM] 입장 클릭(사용자 제스처) 직후부터 재생 허용 — 로딩 화면부터 음악
      // 즉시 로딩 화면 표시
      if (wlOverlay) wlOverlay.classList.remove('overlay-hidden');

      if (homepageWrap) {
        homepageWrap.style.transition = 'opacity 0.8s ease';
        homepageWrap.style.opacity = '0';
        homepageWrap.style.pointerEvents = 'none';
        setTimeout(() => {
          homepageWrap.style.display = 'none';
          const chatbotBtn = document.getElementById('chatbot-trigger');
          const chatbotSidebar = document.getElementById('chatbot-sidebar');
          if (chatbotBtn) chatbotBtn.style.display = 'none';
          if (chatbotSidebar) chatbotSidebar.classList.remove('open');
        }, 800);
      }

      // 메타버스 데이터 (입장 클릭 시점에 이미 요청을 시작해 둠)
      const onMeta = (metaData) => {
          state.mapConfigs = metaData.mapConfigs;
          state.zoneConfigs = metaData.zoneConfigs;
          state.charConfigs = metaData.charConfigs;
          state.objectConfigs = metaData.objectConfigs;
          state.loadingId = metaData.loadingId;
          state.aiBotConfig = metaData.aiBotConfig; // [신규] AIbot 탭 캐릭터 폴더 ID
          state.fountainConfig = metaData.fountainConfig || null; // [분수대] 폴더 ID
          state.cinemaConfig = metaData.cinemaConfig || null; // [시네마] 극장 조명 폴더 ID
          state.villagerCount = metaData.villagerCount; // [마을 주민] MapConfig 탭 J2 인원 수
          state.weatherFx = metaData.weatherFx; // [하늘 연출] MapConfig 탭 K2 날씨 설정
          // [속도] 메타버스 BGM(약 9MB)/발자국 음원은 입장 완료 후 내려받음 (맵 로딩 대역폭 확보)
          try {
            const bgmFileId = metaData.bgmConfigs && metaData.bgmConfigs.metaverseId;
            const footstepCfg = metaData.bgmConfigs && metaData.bgmConfigs.all &&
              metaData.bgmConfigs.all.find(x => x.category === '발자국소리');
            if (bgmFileId) BGM.loadFromFileId(bgmFileId); // 정적 스트리밍이라 입장 로딩에 부담 없음
            state.pendingAudio = { bgm: '', foot: (footstepCfg && footstepCfg.fileId) || '' };
            // [겨울왕국] 배경음악 탭 '겨울왕국 BMG' 행(사용유무 체크) → 겨울왕국에 들어가면 이 곡으로 바뀜
            const winterBgm = ((metaData.bgmConfigs && metaData.bgmConfigs.all) || []).find(x => String(x.category || '').indexOf('겨울왕국') !== -1);
            state.bgmIds = { main: bgmFileId || '', winter: (winterBgm && winterBgm.fileId) || '' };
          } catch (e) { console.warn('[BGM] 설정 준비 실패:', e); }
          showWorldLoading();
      };
      const onMetaFail = (err) => {
          console.error('메타버스 데이터 로드 실패:', err);
          if (wlOverlay) wlOverlay.classList.add('overlay-hidden');
          if (homepageWrap) {
            homepageWrap.style.display = 'block';
            setTimeout(() => { homepageWrap.style.opacity = '1'; homepageWrap.style.pointerEvents = 'auto'; }, 50);
          }
          alert('메타버스 데이터를 불러오지 못했습니다.\n새로고침 후 다시 시도해주세요.');
      };
      if (metaReq.data) onMeta(metaReq.data);
      else if (metaReq.error) onMetaFail(metaReq.error);
      else { metaReq.onOk = onMeta; metaReq.onFail = onMetaFail; }
    };

    if (db) {
      // Firebase 연결 성공 시: 세션 정리 후 진행
      firebase.auth().signInAnonymously()
        .then(() => db.ref('players').once('value'))
        .then(snap => {
        const players = snap.val() || {};
        const now = Date.now();
        if (isStaff) {
          const isDuplicate = Object.values(players).some(p =>
            p.name === selectedPersona && (now - (p.lastUpdate || 0) < 15000)
          );
          if (isDuplicate) {
            alert(`🛑 이미 [${selectedPersona}]님으로 접속 중인 '활성' 세션이 존재합니다.\n직원 계정은 중복 접속이 불가능합니다.`);
            return;
          }
          Object.keys(players).forEach(id => {
            if (players[id].name === selectedPersona) db.ref('players/' + id).remove();
          });
        }
        proceedToLoad();
      }).catch(err => {
        console.warn('Firebase 세션 체크 실패 — 솔로모드 진행:', err);
        proceedToLoad(); // Firebase 실패해도 입장은 계속
      });
    } else {
      // Firebase 없이 바로 진행 (솔로모드)
      proceedToLoad();
    }
  }

  // [v23.2] 메타버스 진입 속도 필살 최적화: 맵 분석은 필요한 경우에만 최소화 수행
  function loadFloorMap(f) {
    // [겨울왕국] 떠나는 층의 분석 결과를 보관(돌아올 때 즉시 열기)
    if (state.mapLoaded && state.currentMapImg) {
      floorCache[String(state.currentFloor)] = { img: state.currentMapImg, night: state.isNightMap, coll: state.collisionMask,
        fgMask: state.foregroundMask, fgCanvas: state.foregroundCanvas, color: state.colorMap, obj: state.objectColorMap,
        fgBase: state.fgBase, fgTile: state.fgTile, fgTileW: state.fgTileW, fgTileH: state.fgTileH };
    }
    state.mapLoaded = false;
    state.currentFloor = f;
    state.mapChanged = true; // [v35.5] 미니맵 갱신 알림
    const cfg = (state.mapConfigs && (state.mapConfigs[f] || state.mapConfigs[String(f)] || state.mapConfigs[Number(f)])) || {};
    if (!cfg || (!cfg.id && !cfg.nightId)) {
      console.warn("맵 설정(cfg)을 찾을 수 없습니다:", f, state.mapConfigs);
      return;
    }

    toggleGlobalLoader(false); // 홈페이지 로더 종료 (진입 로더가 대신함)

    // [야간 맵 전환] 18시~06시 또는 I열 상시 활성화 체크박스 적용 시 H열 저녁 맵 활성화
    const nowHour = new Date().getHours();
    const isNightTime = (nowHour >= 18 || nowHour < 6);
    const isAlwaysNight = (cfg.alwaysNight === true || String(cfg.alwaysNight).trim().toLowerCase() === 'true');
    const useNightMap = Boolean((isAlwaysNight || isNightTime) && cfg.nightId);
    state.isNightMap = useNightMap; // [야간 모드 상태 저장] 분수대 등 야간 전용 표시 제어용
    const activeMapFileId = useNightMap ? cfg.nightId : cfg.id;
    // [겨울왕국] 출입구로 옮겨 갈 자리(맵 크기 대비 비율, 발 기준)
    const applySpawn = (img) => {
      const sp = state.pendingSpawn;
      if (!sp || !img) return;
      state.pendingSpawn = null;
      state.avatar.x = sp.fx * img.width - 32;
      state.avatar.y = sp.fy * img.height - 90;
    };
    const kept = floorCache[String(f)];
    if (kept && kept.night === useNightMap) {
      state.currentMapImg = kept.img; state.collisionMask = kept.coll;
      state.foregroundMask = kept.fgMask; state.foregroundCanvas = kept.fgCanvas;
      state.colorMap = kept.color; state.objectColorMap = kept.obj;
      state.fgBase = kept.fgBase; state.fgTile = kept.fgTile; state.fgTileW = kept.fgTileW; state.fgTileH = kept.fgTileH;
      applySpawn(kept.img);
      state.mapLoaded = true;
      state.avatar.spawnTimer = 2.0;
      syncMyPosition(true);
      return;
    }
    // 다른 층의 벽·가림·영역 정보가 남지 않도록 비운다
    state.collisionMask = null; state.foregroundMask = null; state.foregroundCanvas = null;
    state.colorMap = null; state.objectColorMap = null; state.fgBase = null; state.fgTile = null;
    console.log(`🌙 [맵 모드] 현재 시각: ${nowHour}시 | 상시야간(I열): ${isAlwaysNight} | 저녁맵ID(H열): ${cfg.nightId} ➔ ${useNightMap ? '저녁 맵(야간 - 분수대 OFF)' : '낮 맵(주간 - 분수대 ON)'} 로드 (ID: ${activeMapFileId})`);

    // 1. 핵심 비주얼(맵 이미지) 우선 로드 (썸네일 직링크 - 초고속)
    const loadVisual = () => new Promise(res => {
      const img = new Image();
      img.onload = () => {
        state.currentMapImg = img;
        if (state.firstEntry) {
          state.avatar.x = 1900; // 좌상단(0,0) 기준 X 좌표
          state.avatar.y = 1900; // 좌상단(0,0) 기준 Y 좌표
          state.firstEntry = false;
        }
        applySpawn(img);
        res(img);
      };
      // [지도 멈춤 수정 2026-12-19] 그림을 못 받으면 다른 주소로 다시 받아 본다(썸네일 → lh3 → 썸네일 다시)
      const srcs = ["https://drive.google.com/thumbnail?id=" + activeMapFileId + "&sz=w4000",
        "https://lh3.googleusercontent.com/d/" + activeMapFileId + "=w4000",
        "https://drive.google.com/thumbnail?id=" + activeMapFileId + "&sz=w4000&r=" + Date.now()];
      let si = 0;
      img.onerror = () => {
        console.error("Map Load Error", si + 1, '/', srcs.length);
        si++;
        if (si < srcs.length) setTimeout(() => { img.src = srcs[si]; }, 600 * si);
        else res(null);
      };
      img.src = srcs[0];
    });

    // 2. 부가 리소스(충돌/가림/컬러/오브젝트) — getMapImageBase64 (Base64) 방식 유지
    // ⚠️ Drive 직링크는 CORS 미지원 → canvas.getImageData() 실패 → 벽 무시 현상 발생
    // 픽셀 분석이 필요한 4개 맵은 반드시 서버 Base64 변환 사용
    const loadMapImg = (id) => new Promise(res => {
      if (!id) { res(null); return; }
      google.script.run
        .withSuccessHandler(src => {
          if (!src) { res(null); return; }
          const img = new Image();
          img.onload = () => res(img);
          img.onerror = () => { console.warn('맵 이미지 로드 실패:', id); res(null); };
          img.src = src;
        })
        .withFailureHandler(err => {
          console.warn('맵 Base64 변환 실패 (건너뜀):', id, err);
          res(null); // 실패해도 게임은 계속
        })
        .getMapImageBase64(id);
    });

    // [속도] 맵 배경·아바타·맵 이미지 5장을 동시에 내려받기 시작 (기존: 배경 → 아바타 → 맵 순차)
    const pAvatar = loadSingleAvatar(state.avatar.personality);
    const pColl = loadMapImg(cfg.collisionId);
    const pFore = loadMapImg(cfg.foregroundId);
    const pColor = loadMapImg(cfg.colorMapId);
    const pObj = loadMapImg(cfg.objectMapId);
    const pAi = loadMapImg(cfg.aiPathMapId);
    // 분수대(겨울 트리)는 지도와 함께 보여야 하므로 지도와 동시에 받기 시작한다
    const pFountain = loadFountainImages();

    loadVisual().then(img => {
      if (!img) throw new Error('MAP_IMG_FAIL'); // 그림 없이 '준비 완료'로 넘어가지 않게(캐릭터 멈춤 방지)
      return pAvatar.then(() => img);
    }).then(img => {
      if (!img) return;
      // 충돌/가림은 필수, 컬러/오브젝트는 실패해도 진행
      return Promise.all([
        pColl.then(cImg => { if (cImg) analyzeCollisions(cImg, img.width, img.height); }),
        pFore.then(fImg => { if (fImg) analyzeForeground(fImg, img.width, img.height); }),
        pColor.then(cMapImg => { if (cMapImg) analyzeColorMap(cMapImg, img.width, img.height); }),
        pObj.then(oImg => { if (oImg) analyzeObjectMap(oImg, img.width, img.height); }),
        pAi.then(aImg => { if (aImg) analyzeAIPathMap(aImg, img.width, img.height); })
      ]);
    }).then(() => {
      try { applyFgDepth(); } catch (e) { console.warn('[입체 가림] 깊이 계산 실패:', e); }
      // 트리까지 준비된 뒤 화면을 연다. 늦거나 실패해도 8초 뒤에는 입장시킨다
      return Promise.race([pFountain, new Promise(r => setTimeout(r, 8000))]);
    }).then(() => {
      state.mapLoaded = true;
      if (state.mapLoadFail) { const me = document.querySelector('#world-loading-overlay .loading-msg'); if (me && me.dataset.orig) me.textContent = me.dataset.orig; }
      state.mapLoadFail = 0;
      state.avatar.spawnTimer = 2.0;
      if (!state.quietLoad) { // [겨울왕국] 출입구 이동 때는 입장 화면·장식을 다시 하지 않는다
        setTimeout(hideWorldLoading, 200);
        // [속도] 장식(AI봇·분수대·시네마 프레임 24장)은 입장 완료 후 내려받아 준비되는 대로 표시
        loadAIBotAvatar();
        loadCinemaImages();
      }
      // [v24.0] 입장 직후 3회 연속 강제 전송 — 다른 접속자에게 내 존재를 확실히 알림
      syncMyPosition(true);
      setTimeout(() => syncMyPosition(true), 500);
      setTimeout(() => syncMyPosition(true), 1500);

      // [삭제] 기존의 맵 로드 완료 후 호출 로직 제거 (proceedToLoad로 이동됨)

    }).catch(err => {
      console.error('맵 로드 에러:', err);
      if (err && err.message === 'MAP_IMG_FAIL') { mapLoadFailed(f); return; }
      hideWorldLoading();
    });
  }

  // [지도 멈춤 수정 2026-12-19] 지도 그림을 끝내 못 받았을 때
  // - 출입구 이동(quietLoad): PORTAL이 바로 마을로 되돌린다(mapLoadFailAt)
  // - 처음 입장: 안내와 함께 최대 3번 다시 시도, 그래도 안 되면 새로고침 안내
  function mapLoadFailed(f) {
    state.mapLoadFailAt = Date.now();
    if (state.quietLoad) return;
    state.mapLoadFail = (state.mapLoadFail || 0) + 1;
    const n = state.mapLoadFail;
    const msgEl = document.querySelector('#world-loading-overlay .loading-msg');
    if (msgEl && !msgEl.dataset.orig) msgEl.dataset.orig = msgEl.textContent; // 원래 안내 문구(성공하면 되돌림)
    const wl = document.getElementById('world-loading-overlay');
    if (wl) wl.classList.remove('overlay-hidden');
    if (n <= 3) {
      if (msgEl) msgEl.textContent = '지도를 다시 불러오는 중이에요… (' + n + '/3)';
      setTimeout(() => loadFloorMap(f), 2500 * n);
    } else if (msgEl) {
      msgEl.textContent = '지도를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.';
    }
  }

  // [v9.2] 컬러 맵 데이터 분석 엔진
  function analyzeColorMap(img, w, h) {
    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const ctx_m = cvs.getContext('2d');
    ctx_m.drawImage(img, 0, 0, w, h);
    state.colorMap = ctx_m.getImageData(0, 0, w, h);
  }

  // [v12.8] 오브젝트 컬러 맵 데이터 분석 엔진 (GIF 배제 버전)
  function analyzeObjectMap(img, w, h) {
    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const ctx_o = cvs.getContext('2d');
    ctx_o.drawImage(img, 0, 0, w, h);
    state.objectColorMap = ctx_o.getImageData(0, 0, w, h);
    const gifContainer = document.getElementById('map-gif-container');
    if (gifContainer) gifContainer.innerHTML = '';
  }

  // [신규] AI봇 순찰 동선 맵(#000000 검정 선 + #ff0000 빨강 선) 분석 및 웨이포인트 경로 생성 엔진
  function analyzeAIPathMap(img, w, h) {
    state.aiBot.waypoints = [];
    state.aiBot.active = false;
    state.aiBot2.waypoints = [];
    state.aiBot2.active = false;
    if (!img) return;

    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const ctx_a = cvs.getContext('2d');
    ctx_a.drawImage(img, 0, 0, w, h);
    const imgData = ctx_a.getImageData(0, 0, w, h);
    const data = imgData.data;

    // 검정색(R<30, G<30, B<30) + 빨강색(R>180, G<60, B<60) 픽셀 동시 수집
    const pointsBlack = [];
    const pointsRed = [];
    const step = 8;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a > 200) {
          if (r < 30 && g < 30 && b < 30) {
            pointsBlack.push({ x: x - 32, y: y - 48 });
          } else if (r > 180 && g < 60 && b < 60) {
            pointsRed.push({ x: x - 32, y: y - 48 });
          }
        }
      }
    }

    // 공통 헬퍼: 픽셀 목록 → 웨이포인트 체인
    function buildChain(pts) {
      if (pts.length < 2) return [];
      const pool = [...pts];
      const wps = [];
      let cur = pool.shift();
      wps.push(cur);
      while (pool.length > 0) {
        let minD = Infinity, ni = -1;
        for (let i = 0; i < pool.length; i++) {
          const d = Math.hypot(pool[i].x - cur.x, pool[i].y - cur.y);
          if (d < minD) { minD = d; ni = i; }
        }
        if (minD > 150) break;
        cur = pool.splice(ni, 1)[0];
        const last = wps[wps.length - 1];
        if (Math.hypot(cur.x - last.x, cur.y - last.y) >= 20) wps.push(cur);
      }
      return wps.length >= 2 ? wps : [];
    }

    // 검정 동선 → aiBot (기존)
    const wpBlack = buildChain(pointsBlack);
    if (wpBlack.length >= 2) {
      state.aiBot.waypoints = wpBlack;
      state.aiBot.waypointIdx = 0;
      state.aiBot.forward = true;
      state.aiBot.x = wpBlack[0].x;
      state.aiBot.y = wpBlack[0].y;
      state.aiBot.active = true;
    }

    // 빨강 동선 → aiBot2 (신규)
    const wpRed = buildChain(pointsRed);
    if (wpRed.length >= 2) {
      state.aiBot2.waypoints = wpRed;
      state.aiBot2.waypointIdx = 0;
      state.aiBot2.forward = true;
      state.aiBot2.x = wpRed[0].x;
      state.aiBot2.y = wpRed[0].y;
      state.aiBot2.active = true;
      // 이미지는 별도 백그라운드 로딩 (메인 체인 무관)
      if (!state.aiBot2.avatarLoaded) loadAIBot2AvatarBg();
    }
  }

  // [신규] AI봇 캐릭터 아바타 비트맵 로딩
  function loadAIBotAvatar() {
    return new Promise(res => {
      const folderId = state.aiBotConfig;
      if (!folderId) { res(); return; }
      const dirs = ['up', 'down', 'left', 'right'];
      const frames = [1, 2];
      const promises = [];
      state.aiBot.bitmaps = {};

      dirs.forEach(d => {
        frames.forEach(f => {
          const fn = `${d}_${f}.png`;
          const p = new Promise(r => {
            google.script.run
              .withSuccessHandler(src => {
                if (src) {
                  const img = new Image();
                  img.onload = () => {
                    if (!state.aiBot.bitmaps[d]) state.aiBot.bitmaps[d] = {};
                    state.aiBot.bitmaps[d][f] = img;
                    r();
                  };
                  img.onerror = () => r();
                  img.src = src;
                } else r();
              })
              .withFailureHandler(() => r())
              .getAvatarFrameBase64(folderId, fn);
          });
          promises.push(p);
        });
      });

      Promise.all(promises).then(() => res());
    });
  }

  // [신규] AI봇2 이미지 백그라운드 로딩 (메인 로딩 체인과 완전 분리 — 검은화면 방지)
  function loadAIBot2AvatarBg() {
    const folderId = state.aiBot2.folderId;
    if (!folderId) return;
    const dirs = ['up', 'down', 'left', 'right'];
    const frames = [1, 2];
    state.aiBot2.bitmaps = {};
    state.aiBot2.avatarLoaded = false;

    let loaded = 0;
    const total = dirs.length * frames.length;

    dirs.forEach(d => {
      state.aiBot2.bitmaps[d] = {};
      frames.forEach(f => {
        const fn = `${d}_${f}.png`;
        google.script.run
          .withSuccessHandler(src => {
            loaded++;
            if (src) {
              const img = new Image();
              img.onload = () => { state.aiBot2.bitmaps[d][f] = img; };
              img.src = src;
            }
            if (loaded >= total) state.aiBot2.avatarLoaded = true;
          })
          .withFailureHandler(() => {
            loaded++;
            if (loaded >= total) state.aiBot2.avatarLoaded = true;
          })
          .getAvatarFrameBase64(folderId, fn);
      });
    });
  }

  // ====================================================
  // [분수대] 이미지 로딩 - AIbot탭 B3 폴더의 1.png~3.png
  // ====================================================
  function loadFountainImages() {
    return new Promise(res => {
      const folderId = state.fountainConfig;
      if (!folderId) { res(); return; }

      const ft = state.fountain;
      // 같은 폴더를 이미 받았으면(층 이동·재입장) 다시 받지 않는다
      if (ft.loadedFolder === folderId && ft.frames.some(f => f)) { res(); return; }
      ft.frames = [];
      const promises = [];

      for (let i = 1; i <= 4; i++) {
        const fn = `${i}.png`;
        const p = new Promise(r => {
          google.script.run
            .withSuccessHandler(src => {
              if (src) {
                const img = new Image();
                img.onload = () => {
                  ft.frames[i - 1] = img;
                  r();
                };
                img.onerror = () => r();
                img.src = src;
              } else r();
            })
            .withFailureHandler(() => r())
            .getAvatarFrameBase64(folderId, fn);
        });
        promises.push(p);
      }

      Promise.all(promises).then(() => {
        // 프레임이 1개 이상 성공적으로 로드된 경우에만 활성화
        if (ft.frames.some(f => f)) {
          ft.active = true;
          ft.loadedFolder = folderId;
          console.log('[분수대] 이미지 로딩 완료:', ft.frames.filter(f => f).length, '/ 4 프레임');
        }
        res();
      });
    });
  }

  // ====================================================
  // [분수대] 애니메이션 업데이트 - 0.15초마다 1→2→3→1 루프 (야간 맵일 때는 작동 중단)
  // ====================================================
  // 세로로 긴 그림이면 겨울 트리로 본다. 시트(AIbot B3)를 분수 폴더(정사각형)로 되돌리면 예전 분수대 동작으로 돌아간다.
  function isFountainTree(img) {
    return !!img && img.naturalHeight > img.naturalWidth * 1.2;
  }

  // 분수대(트리)를 그리는 위치와 크기. 트리는 밑받침이 맵의 분수를 덮도록 크게, 왼쪽 위로 옮겨 그린다.
  function getFountainBox(img) {
    const ft = state.fountain;
    const tree = isFountainTree(img);
    const w = tree ? 350 : 275;
    const h = img ? (img.naturalHeight / img.naturalWidth) * w : w;
    return { tree: tree, x: tree ? ft.x - 41 : ft.x, y: tree ? ft.y - 185 : ft.y, w: w, h: h };
  }

  // 분수는 야간 맵에서 숨기고, 트리는 밤에도 켠다.
  function isFountainHidden() {
    const ft = state.fountain;
    return state.isNightMap && !(ft && isFountainTree(ft.frames[ft.frameIdx]));
  }

  function updateFountain(dt) {
    if (isFountainHidden()) return;
    const ft = state.fountain;
    if (!ft.active || ft.frames.length === 0) return;
    ft.animTimer += dt;
    if (ft.animTimer >= 0.15) {
      ft.animTimer = 0;
      ft.frameIdx = (ft.frameIdx + 1) % ft.frames.length;
    }
  }

  // ====================================================
  // [분수대] 레이어 렌더링 - 원본 비율 유지 + Z-index 원근감 처리 (야간 맵일 때는 완전 미표시)
  // ====================================================
  function drawFountain(filterBehind = null) {
    if (isFountainHidden()) return; // 야간 맵에서 분수는 비표시(트리는 표시)
    const ft = state.fountain;
    if (!ft.active) return;

    const img = ft.frames[ft.frameIdx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const box = getFountainBox(img);

    // 건물 벽 뒤/앞 레이어 필터링 (AI봇과 동일 방식)
    if (filterBehind !== null && state.currentMapImg) {
      const mapW = state.currentMapImg.width;
      // 트리 원본은 커서 원본 크기로 재면 맵 밖이 되므로 화면에 그리는 밑동 위치를 쓴다
      const px = Math.floor(box.tree ? box.x + box.w / 2 : ft.x + img.naturalWidth / 2);
      const py = Math.floor(box.tree ? box.y + box.h * 0.82 : ft.y + img.naturalHeight);
      const isBehind = (state.foregroundMask && state.foregroundMask[py * mapW + px] === 1);
      if (isBehind !== filterBehind) return;
    }

    ctx.drawImage(img, box.x, box.y, box.w, box.h);
  }

  // ====================================================
  // [분수대] Y-sorting 원근감 정렬용 스킵 판단 헬퍼
  // ====================================================
  function shouldSkipForFountain(x, y, fountainSort) {
    if (isFountainHidden() || fountainSort === null || !state.fountain || !state.fountain.active) return false;

    const ft = state.fountain;
    const box = getFountainBox(ft.frames[ft.frameIdx]);

    // Y-sorting의 기준선을 최하단이 아닌 실제 접지 부분(분수 78%, 트리 82% 지점)으로 설정하여 자연스러운 원근감 유도
    const fountainBottomY = box.y + box.h * (box.tree ? 0.82 : 0.78);
    const bottomY = y + 90; // 발밑 Y

    // 분수대 가로 영역 오버랩 체크
    const buffer = 10;
    const overlapX = (x + 32 >= box.x - buffer && x + 32 <= box.x + box.w + buffer);

    if (overlapX) {
      const isBehind = (bottomY <= fountainBottomY);
      if (fountainSort === 'behind' && !isBehind) return true;
      if (fountainSort === 'front' && isBehind) return true;
    } else {
      if (fountainSort === 'front') return true;
    }
    return false;
  }

  // ====================================================
  // [시네마 극장] 조명 애니메이션 이미지 로딩 (12 프레임)
  // 순서: 1~6.png -> 1-1~6-1.png
  // ====================================================
  function loadCinemaImages() {
    return new Promise(res => {
      const folderId = state.cinemaConfig || '1tvVlR0aP_xGrr76MaoqGJBQiTJhWRRe0';
      if (!folderId) { res(); return; }

      const cin = state.cinema;
      cin.frames = [];
      const order = cin.frameOrder || ['1.png', '2.png', '3.png', '4.png', '5.png', '6.png', '1-1.png', '2-1.png', '3-1.png', '4-1.png', '5-1.png', '6-1.png'];
      const promises = [];

      order.forEach((fn, idx) => {
        const p = new Promise(r => {
          google.script.run
            .withSuccessHandler(src => {
              if (src) {
                const img = new Image();
                img.onload = () => {
                  cin.frames[idx] = img;
                  r();
                };
                img.onerror = () => r();
                img.src = src;
              } else r();
            })
            .withFailureHandler(() => r())
            .getAvatarFrameBase64(folderId, fn);
        });
        promises.push(p);
      });

      Promise.all(promises).then(() => {
        if (cin.frames.some(f => f)) {
          cin.active = true;
          console.log('🎬 [시네마 극장] 조명 애니메이션 로딩 완료:', cin.frames.filter(f => f).length, '/ 12 프레임');
        }
        res();
      });
    });
  }

  // ====================================================
  // [시네마 극장] 애니메이션 업데이트 - 정방향 회전 후 역방향 무한 왕복 (요요 루프)
  // ====================================================
  function updateCinema(dt) {
    const cin = state.cinema;
    if (!cin.active || cin.frames.length === 0) return;

    cin.animTimer += dt;
    if (cin.animTimer >= (cin.frameInterval || 0.1)) {
      cin.animTimer = 0;
      cin.seqIdx += cin.direction;

      // 끝(6-1)에 도달하면 역방향 전환
      if (cin.seqIdx >= cin.frames.length - 1) {
        cin.seqIdx = cin.frames.length - 1;
        cin.direction = -1;
      }
      // 시작(1)에 도달하면 정방향 전환
      else if (cin.seqIdx <= 0) {
        cin.seqIdx = 0;
        cin.direction = 1;
      }
    }
  }

  // ====================================================
  // [시네마 극장] 레이어 렌더링 - 원본 비율 유지 + 벽 뒤/앞 레이어링 지원
  // ====================================================
  function drawCinema(filterBehind = null) {
    const cin = state.cinema;
    if (!cin.active || cin.frames.length === 0) return;

    const img = cin.frames[cin.seqIdx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // 건물 벽 뒤/앞 레이어 필터링
    if (filterBehind !== null && state.currentMapImg) {
      const mapW = state.currentMapImg.width;
      const px = Math.floor(cin.x + img.naturalWidth / 2);
      const py = Math.floor(cin.y + img.naturalHeight);
      const isBehind = (state.foregroundMask && state.foregroundMask[py * mapW + px] === 1);
      if (isBehind !== filterBehind) return;
    }

    const displayW = cin.displayW || 320;
    const displayH = (img.naturalHeight / img.naturalWidth) * displayW;
    ctx.drawImage(img, cin.x, cin.y, displayW, displayH);
  }


  function showWorldLoading() {
    const overlay = document.getElementById('world-loading-overlay');
    if (overlay) overlay.classList.remove('overlay-hidden');
    initWorld(); // 데이터 로딩 시작
  }

  function hideWorldLoading() {
    const overlay = document.getElementById('world-loading-overlay');
    if (overlay) overlay.classList.add('overlay-hidden');

    // [BGM] 월드 진입 완료 시점(=입장하기 클릭 제스처 체인 내)에 재생 시도 + HUD 버튼 노출
    try {
      BGM.worldVisible = true;
      if (BGM.pendingLegacy) { const lg = BGM.pendingLegacy; BGM.pendingLegacy = null; lg(); }
      const btn = document.getElementById('hud-bgm-btn');
      if (btn) btn.style.display = 'flex';
      if (BGM.ready) BGM.play();
    } catch (e) { console.warn('[BGM] 재생 시도 실패:', e); }

    // [속도] 입장 완료 후 메타버스 음원 내려받기 시작 (준비되는 즉시 재생)
    try {
      if (state.pendingAudio) {
        const pa = state.pendingAudio;
        state.pendingAudio = null;
        if (pa.bgm) BGM.loadFromFileId(pa.bgm);
        if (pa.foot) FOOTSTEP.loadFromFileId(pa.foot);
      }
    } catch (e) { console.warn('[BGM] 음원 로드 시작 실패:', e); }

    // [v35.5] 맵 로딩 완료 0.5초 후 네비게이션 서서히 등장
    setTimeout(() => {
      const topUiGroup = document.getElementById('meta-top-ui-group');
      if (topUiGroup) {
        topUiGroup.style.display = 'flex';
        topUiGroup.style.opacity = '0';
        topUiGroup.style.transition = 'opacity 0.8s ease';
        setTimeout(() => { topUiGroup.style.opacity = '1'; }, 50);
      }
    }, 500);
  }

  /**
   * [v35.5] 미니맵 토글 (접기/펴기)
   */
  function toggleMiniMap() {
    const wrap = document.getElementById('meta-mini-map-wrap');
    const btn = document.getElementById('mini-map-toggle-btn');
    if (!wrap) return;

    wrap.classList.toggle('minimized');
    if (btn) {
      btn.innerText = wrap.classList.contains('minimized') ? '▶' : '◀';
    }
  }

  function initWorld() {
    if (state.isRunning) return; // [v14.5] 중복 실행 방지 (속도 비정상 가속 차단)
    state.lastFrameTime = Date.now(); // 델타 타임 초기화

    const container = document.getElementById('world-container');
    if (container) container.style.display = 'block';
    canvas = document.getElementById('meta-canvas');
    if (canvas) ctx = canvas.getContext('2d');

    // [v12.5] 원경 배경용 캔버스 초기화
    bgCanvas = document.getElementById('bg-canvas');
    if (bgCanvas) bgCtx = bgCanvas.getContext('2d');

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // [v12.0] 채팅 입력창 전용 리스너 (한글 IME 안전)
    function setupChatInput() {
      const input = document.getElementById('chat-input');
      if (!input) return;
      let composing = false;
      input.addEventListener('compositionstart', () => { composing = true; });
      input.addEventListener('compositionend', () => { composing = false; });
      input.addEventListener('keydown', e => {
        // 채팅창 내부 키 이벤트는 모두 바깥으로 새어나지 않도록 차단 (Space 점프 버그 해결)
        e.stopPropagation();

        if (e.key === 'Enter') {
          e.preventDefault(); // 브라우저 기본 전송/줄바꿈 동작을 일단 모두 차단

          if (e.ctrlKey) {
            // [Ctrl + Enter] 줄바꿈 강제 삽입
            const start = input.selectionStart;
            const end = input.selectionEnd;
            const val = input.value;
            input.value = val.substring(0, start) + "\n" + val.substring(end);
            // 커서 위치 이동
            input.selectionStart = input.selectionEnd = start + 1;
            // 스크롤 하단 이동
            input.scrollTop = input.scrollHeight;
          } else {
            // [Enter] 전송
            if (!composing) sendChat();
          }
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          closeChat();
        }
      });
    }
    setupChatInput();

    window.addEventListener('keydown', e => {
      if (state.isChatting) return;

      // [수정] AI 챗봇 모달이 열려있으면 메타버스 방향키/점프 조작 차단
      const aiModal = document.getElementById('metaAIChatModal');
      if (aiModal && aiModal.style.display === 'flex') {
        if (e.key === 'Escape') closeAIChatbot(); // ESC 누르면 닫기 지원
        return;
      }

      state.keys[e.code] = true;
      if (e.code === 'Space') e.preventDefault();
      if (e.code === 'KeyF') handleInteraction();
      if (e.code === 'KeyX' && state.avatar.canFire) startFireAction('normal');
      if (e.code === 'KeyZ' && state.avatar.canSuperFire) startFireAction('flaming');
      const isLongTextZone = state.activeZone && (state.activeZone.place === '다목적실' || state.activeZone.place === '상담실');
      if (e.code === 'Enter' && (state.nearestPlayer || isLongTextZone)) {
        e.preventDefault();
        openChat();
      }
    });

    window.addEventListener('keyup', e => state.keys[e.code] = false);

    // [신규] 메타버스 화면(캔버스) 마우스 클릭+드래그 맵 탐색 기능
    if (canvas) {
      canvas.style.cursor = 'grab';
      canvas.addEventListener('mousedown', e => {
        if (e.button !== 0 || state.isChatting) return; // 좌클릭만 허용
        state.isDraggingMap = true;
        state.dragStart = { x: e.clientX, y: e.clientY };
        canvas.style.cursor = 'grabbing';
      });

      window.addEventListener('mousemove', e => {
        if (!state.isDraggingMap) return;
        const dx = e.clientX - state.dragStart.x;
        const dy = e.clientY - state.dragStart.y;
        state.dragStart = { x: e.clientX, y: e.clientY };

        // 마우스를 끈 만큼 카메라 오프셋 반대 이동 (드래그 감도 적용)
        state.camOffset.x -= dx / (state.zoom || 1);
        state.camOffset.y -= dy / (state.zoom || 1);
        state.targetCamOffset.x = state.camOffset.x;
        state.targetCamOffset.y = state.camOffset.y;
      });

      window.addEventListener('mouseup', () => {
        if (state.isDraggingMap) {
          state.isDraggingMap = false;
          if (canvas) canvas.style.cursor = 'grab';
        }
      });
    }

    initMultiplayer();
    loadFloorMap(state.currentFloor);
    state.isRunning = true;
    initMobileControls();
    try { GUIDE.mount(); } catch (e) { console.warn('[길잡이] 준비 실패:', e); }
    requestAnimationFrame(gameLoop);
  }

  /**
   * [v12.0] 채팅 제어 엔진 (IME 안전 버전)
   */
  function openChat() {
    if (state.isChatting) return;
    state.isChatting = true;
    for (let k in state.keys) state.keys[k] = false;
    const wrapper = document.getElementById('chat-input-wrapper');
    const input = document.getElementById('chat-input');

    // [v38.0] 구역별 글자 수 제한 동적 설정
    const isLongTextZone = state.activeZone && (state.activeZone.place === '다목적실' || state.activeZone.place === '상담실');
    if (isLongTextZone) {
      input.maxLength = 2000; // 사실상 제한 없음
      input.placeholder = "긴 문장이나 문제를 입력할 수 있습니다...";
    } else {
      input.maxLength = 100; // 일반 구역 100자
      input.placeholder = "대화용 메시지를 입력하세요 (최대 100자)...";
    }

    wrapper.classList.add('active');
    input.value = "";
    setTimeout(() => input.focus(), 80);
  }

  function openWorkspace() {
    window.openStaffOnlyNotice(window.workspaceUrl, '워크스페이스');
  }

  function closeChat() {
    state.isChatting = false;
    const wrapper = document.getElementById('chat-input-wrapper');
    const input = document.getElementById('chat-input');
    wrapper.classList.remove('active');
    input.blur();
    input.value = "";
    for (let k in state.keys) state.keys[k] = false;
  }

  function sendChat() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    const isLongTextZone = state.activeZone && (state.activeZone.place === '다목적실' || state.activeZone.place === '상담실');

    if (!isLongTextZone) {
      closeChat();
    } else {
      input.value = "";
    }

    if (msg && state.mySessionId) {
      state.avatar.message = msg;
      state.avatar.msgTime = Date.now();
      appendChatEntry(state.avatar.name, msg);
      syncMyPosition();
    }
  }

  function appendChatEntry(name, msg) {
    const logWindow = document.getElementById('chat-log-window');
    if (!logWindow) return;
    const entry = document.createElement('div');
    entry.className = 'chat-entry';
    // 다른 접속자가 보낸 이름·메시지는 글자로만 표시한다(HTML 실행 차단).
    const nameSpan = document.createElement('span');
    nameSpan.className = 'user-name';
    nameSpan.style.color = getUserColor(name);
    nameSpan.textContent = name + ':';
    const msgSpan = document.createElement('span');
    msgSpan.className = 'msg-text';
    msgSpan.textContent = msg;
    entry.appendChild(nameSpan);
    entry.appendChild(msgSpan);
    logWindow.appendChild(entry);
    logWindow.scrollTop = logWindow.scrollHeight;
    if (logWindow.childNodes.length > 50) logWindow.removeChild(logWindow.firstChild);
  }

  /**
   * [v23.0] 초경량 랜딩 데이터 사전 로딩 — 홈페이지 즉시 표시용
   */
  // [BGM] 재방문자는 저장된 음원으로 서버 응답 전에 즉시 재생 시도
  try { HOMEPAGE_BGM.boot(); } catch (e) { console.warn('[HP_BGM] boot 오류:', e); }

  (function setup() {
    if (typeof google !== 'undefined' && google.script) {
      google.script.run.withSuccessHandler(data => {
        if (!data) return;
        state.userEmail = data.userEmail;
        state.staffName = data.staffName || '';
        state.staffConfigs = data.staffConfigs;
        state.loadingId = data.loadingId;

        // [v34.6] 워크스페이스 링크 동적 할당 (대문 시트 B3 셀 연동)
        if (data.workspaceUrl) {
          window.workspaceUrl = data.workspaceUrl;
        }

        // [BGM] 홈페이지 배경음악 비동기 로드 시작 (대문 진입 시 자동재생 시도)
        if (data.bgmHomepageId) {
          try {
            HOMEPAGE_BGM.loadFromFileId(data.bgmHomepageId);
          } catch (e) { console.warn('[HP_BGM] 로드 호출 오류:', e); }
        }

        // [모니터링] 홈페이지 초기 방문 로그 기록
        try {
          Monitoring.logHomepageAccess();
        } catch (e) { console.warn("홈페이지 접속 로깅 오류:", e); }

        // [v23.2] 로딩 GIF 미리 확보 (원본 크기로 표시)
        if (data.loadingId) {
          const gif = document.getElementById('loading-gif');
          if (gif) {
            gif.onload = function () {
              // 이미지 원본 크기(naturalWidth x naturalHeight)를 그대로 적용
              gif.style.width = gif.naturalWidth + 'px';
              gif.style.height = gif.naturalHeight + 'px';
              gif.style.maxWidth = 'none';   // CSS max-width 제한 해제
              gif.style.maxHeight = 'none';  // CSS max-height 제한 해제
              gif.style.opacity = '1';
            };
            // sz=w9999 → 구글 드라이브가 지원하는 최대 크기 반환
            gif.src = "https://drive.google.com/thumbnail?id=" + data.loadingId + "&sz=w9999";
          }
        }

        // 대문 배경 이미지 로드 및 프리로더 해제
        (function (id) {
          var bgEl = document.getElementById('landing-bg');
          var spinner = document.getElementById('loading-spinner');
          var content = document.querySelector('.overlay-content');
          if (id) {
            var directUrl = "https://drive.google.com/thumbnail?id=" + id + "&sz=w1920";
            var imgLoader = new Image();
            imgLoader.onload = function () {
              if (bgEl) {
                bgEl.style.backgroundImage = "url('" + directUrl + "')";
                bgEl.style.opacity = "1";
                // [v24.8] 1단계: 배경 줌인 시작 (Total 2.5s)
                setTimeout(() => { bgEl.classList.add('active-zoom'); }, 100);
              }
              if (spinner) spinner.style.display = 'none';

              var wrapper = document.querySelector('.hero-box-wrapper');

              if (wrapper && content) {
                // [v24.9] 2단계: 배경 확대가 약 70% 진행된 시점 (약 1.6초 후)
                // 팝업창이 수직 중심에서 좌우로 매끄럽게 개방
                setTimeout(() => {
                  wrapper.classList.add('active');
                  wrapper.classList.add('open');
                  content.style.opacity = "1";
                }, 1600);

                // [v24.9] 3단계: 개방 직후 무지개 레이싱 및 입체 그림자 활성화
                setTimeout(() => {
                  content.classList.add('rainbow-active');
                  content.classList.add('shadow-active');
                }, 3200);

                // [v24.9] 4단계: 최종 문구 등장
                setTimeout(() => { content.classList.add('fade-visible'); }, 4200);
              }
              hidePreloader();
            };
            imgLoader.onerror = function () {
              if (spinner) spinner.style.display = 'none';
              if (content) content.classList.add('fade-visible');
              hidePreloader();
            };
            imgLoader.src = directUrl;
          } else {
            if (spinner) spinner.style.display = 'none';
            if (content) content.classList.add('fade-visible');
            hidePreloader();
          }
        })(data.landingId);
      }).getLandingData(); // [v23.0] 초경량 버전으로 교체 (staffConfigs + landingId만)
    }
  })();

  function hidePreloader() {
    const p = document.getElementById('preloader');
    if (p) p.classList.add('preloader-hidden');
  }

  // ─── 이하 게임 엔진 함수 ───────────────────────────────

  function drawAvatar(filterBehind = null, fountainSort = null) {
    const av = state.avatar;
    if (shouldSkipForFountain(av.x, av.y, fountainSort)) return;

    // [보정] 벽 뒤/앞 필터링 체크
    if (filterBehind !== null && state.currentMapImg) {
      const mapW = state.currentMapImg.width;
      const px = Math.floor(av.x + 32);
      const py = Math.floor(av.y + 90);
      const isBehind = OCC.needs(px, py); // [입체 가림] 앞에 놓인 물체가 캐릭터와 겹치면 가림 처리
      if (isBehind !== filterBehind) return;
    }
    const drawY = av.y + av.jumpY;

    // [v9.2] 공간 안내 광채 애니메이션 (Aura)
    if (state.activeZone) {
      state.auraAlpha += 0.02 * state.auraDir;
      if (state.auraAlpha > 0.5) state.auraDir = -1;
      if (state.auraAlpha < 0.2) state.auraDir = 1;

      const grad = ctx.createRadialGradient(av.x + 32, drawY + 75, 5, av.x + 32, drawY + 75, 40);
      grad.addColorStop(0, `rgba(255, 255, 100, ${state.auraAlpha})`);
      grad.addColorStop(1, 'rgba(255, 255, 100, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(av.x + 32, drawY + 75, 50, 0, Math.PI * 2); ctx.fill();
    }

    // [v20.0] 바닥 스폰 광채 레이어 (Spawn Beam)
    if (av.spawnTimer > 0) {
      const progress = 1 - (av.spawnTimer / 2.0);
      const beamAlpha = av.spawnTimer / 2.0;
      const radius = 50 + (80 * Math.sin(progress * Math.PI)); // [v20.1] 더 역동적인 수축/팽창

      const beamGrad = ctx.createRadialGradient(av.x + 32, av.y + 90, 5, av.x + 32, av.y + 90, radius);
      beamGrad.addColorStop(0, `rgba(255, 255, 255, ${beamAlpha * 0.9})`); // [v20.1] 화이트 코어 추가
      beamGrad.addColorStop(0.3, `rgba(100, 200, 255, ${beamAlpha * 0.8})`);
      beamGrad.addColorStop(0.7, `rgba(50, 150, 255, ${beamAlpha * 0.4})`);
      beamGrad.addColorStop(1, 'rgba(0, 100, 255, 0)');

      ctx.save();
      ctx.shadowBlur = 20; ctx.shadowColor = "rgba(0, 150, 255, 0.5)";
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.ellipse(av.x + 32, av.y + 90, radius, radius * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 일반 보행 애니메이션 (1-2-3-2 루프)
    const seq = [1, 2, 3, 2], fIdx = seq[Math.floor(av.animFrame) % 4];
    const asset = av.direction + "_" + fIdx;

    // 에셋 존재 여부 확인
    let bit = null;
    if (state.allBitmaps[av.personality]) {
      bit = state.allBitmaps[av.personality][asset];
    }

    if (bit) {
      ctx.save();
      // 점프 시 발바닥 그림자 (음수 에러 방지 Math.max 적용)
      const shadowRadiusX = Math.max(0, 20 * (1 + av.jumpY / 150));
      const shadowRadiusY = Math.max(0, 8 * (1 + av.jumpY / 150));
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath();
      ctx.ellipse(av.x + 32, av.y + 90, shadowRadiusX, shadowRadiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      // 본체 (상태에 따른 연출 분기)
      if (av.isBeingPulled) {
        // [v19.0] 블랙홀 소용돌이 연출
        ctx.save();
        ctx.translate(av.x + 32, drawY + 48);
        ctx.rotate(Date.now() / 100);
        const s = Math.max(0.1, 1 - (Date.now() % 1000 / 1000));
        ctx.scale(s, s);
        ctx.translate(-(av.x + 32), -(drawY + 48));
        ctx.drawImage(bit, av.x, drawY, 64, 96);
        ctx.restore();
      } else if (av.isDissolving) {
        // [v16.2] 불꽃 피격 연출 (까맣게 타며 작아짐 + 3초간 불타는 빨간 효과)
        ctx.save();
        ctx.translate(av.x + 32, drawY + 48);
        const s = Math.max(0.4, 1 - av.dissolveProgress * 0.6); // 소멸 대신 0.4 크기까지만 작아짐
        ctx.scale(s, s);

        // 캐릭터를 검게 그을린 효과
        ctx.filter = `brightness(${0.2 + (1 - av.dissolveProgress) * 0.3}) grayscale(0.8)`;
        ctx.translate(-(av.x + 32), -(drawY + 48));
        ctx.drawImage(bit, av.x, drawY, 64, 96);

        // [추가] 몸 위에 불이 붙은 듯한 빨간색 오버레이 (깜빡임 포함)
        ctx.globalCompositeOperation = "source-atop";
        const flicker = Math.sin(Date.now() / 50) * 0.3 + 0.5;
        ctx.fillStyle = `rgba(255, 60, 0, ${flicker})`;
        ctx.fillRect(av.x, drawY, 64, 96);

        ctx.restore();
      } else {
        // [신규] 대기(정지) 상태일 때 상체만 숨쉬는 모션 (다리/하체는 바닥 고정, 이격 빈 공간 방지 오버랩 처리)
        const isIdle = (av.animFrame === 1 || Math.floor(av.animFrame) === 1) && !av.isJumping;
        if (isIdle) {
          const breath = Math.sin(Date.now() / 450) * 1.0; // -1px ~ +1px 상체 미세 움직임
          const splitY = 58; // 96px 중 약 60% 지점 (상체와 하체 분리점)
          // 2) 하체/다리 (legs: splitY ~ 96) - 원래 위치 고정 (먼저 그리기)
          ctx.drawImage(bit, 0, bit.height * (splitY / 96), bit.width, bit.height * (1 - splitY / 96), av.x, drawY + splitY, 64, 96 - splitY);
          // 1) 상체 (head & torso: 0 ~ splitY + 2px 오버랩) - 미세 위아래 이동 및 하단 2px 덮기
          const overlap = 3; // 이격 구멍 방지용 연결부 덮개 오버랩 픽셀
          ctx.drawImage(bit, 0, 0, bit.width, bit.height * ((splitY + overlap) / 96), av.x, drawY + breath, 64, splitY + overlap);
        } else {
          ctx.drawImage(bit, av.x, drawY, 64, 96);
        }
      }

      // 네임택 (흰색 원복 및 점프 좌표 동화)
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = "bold 11px Inter, sans-serif";
      ctx.shadowColor = "black"; ctx.shadowBlur = 4;
      ctx.textAlign = "center";

      // [v20.0] 스폰 중 깜빡임 삭제 (이름표 상시 표시)
      if (!av.isDissolving) {
        // [v20.0] 이름표 위치 상단으로 조정 (체력바 자리를 위해)
        ctx.fillText(av.name, av.x + 32, drawY - 26);

        // [신규] 체력바 (HP Bar) 렌더링 - 이름과 캐릭터 사이
        const hpWidth = 40;
        const hpHeight = 5;
        const hpX = av.x + 32 - (hpWidth / 2);
        const hpY = drawY - 16;

        // 배경 (어두운 투명 + 외곽선)
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(hpX, hpY, hpWidth, hpHeight);

        // 생명력 (빨간색 그라데이션 또는 강조)
        if (av.hp > 0) {
          ctx.fillStyle = (av.hp > 33) ? "#FF3B30" : "#CC0000";
          ctx.fillRect(hpX, hpY, hpWidth * (av.hp / 100), hpHeight);
        }
      }
      ctx.restore();
    }
  }

  function initMultiplayer() {
    // [v24.0] db 미연결 시 1초 후 자동 재시도 (최대 5회)
    if (!db) {
      if ((initMultiplayer._retryCount = (initMultiplayer._retryCount || 0) + 1) <= 5) {
        console.warn(`Firebase 미연결 — ${initMultiplayer._retryCount}초 후 재시도...`);
        setTimeout(initMultiplayer, 1000);
      } else {
        console.error('Firebase 연결 실패 — 솔로모드로 운영합니다.');
      }
      return;
    }
    initMultiplayer._retryCount = 0; // 성공 시 카운터 초기화

    const ref = db.ref('players');
    // [v24.0] mySessionId가 이미 있으면 재사용 (층 이동 시 중복 생성 방지)
    if (!state.mySessionId) {
      state.mySessionId = ref.push().key;
    }
    ref.child(state.mySessionId).onDisconnect().remove();
    // ⚠️ 여기서 Firebase set() 즉시 등록 제거:
    // initWorld → initMultiplayer 시점엔 아직 맵 로드 전이라 av.x/av.y가 기본값(350,350)
    // → 상대방 화면에 좌측 복도 끝 유령 캐릭터가 보이는 버그 원인
    // → 실제 등록은 loadFloorMap 완료 후 syncMyPosition(true)가 올바른 스폰 위치로 처리함
    console.log('✅ Firebase 리스너 준비 — mySessionId:', state.mySessionId);

    // [v11.3] 다른 플레이어 감지 및 메시지 로컬 타이머 갱신
    ref.on('value', snap => {
      const currentPlayers = snap.val() || {};

      for (const id in currentPlayers) {
        if (id === state.mySessionId) continue;
        const p = currentPlayers[id];
        const prev = state.otherPlayers[id] || {};

        // [v20.4 FIX] 게이지 딜레이 방지: 서버 데이터가 오더라도 최근 2초 내에 내가 예측 데미지를 줬다면 그 값을 우선 유지
        if (prev.lastPredictHitTime && (Date.now() - prev.lastPredictHitTime < 2000)) {
          if (p.hp > (prev.hp || 0)) {
            p.hp = prev.hp;
            p.lastPredictHitTime = prev.lastPredictHitTime;
          }
        }

        // 기존 상태 및 타이머 계승 (보간 좌표 보존)
        p.renderX = prev.renderX;
        p.renderY = prev.renderY;
        p.localSpawnTimer = prev.localSpawnTimer || 0;
        p.localMsgTime = prev.localMsgTime;

        // [v24.1] 새 장풍 발사 감지 시 내 로컬 시간으로 갱신 (서버 시간차 보정)
        // fireStartTime이 바뀌면 = 새 장풍 발사 → 내 화면에서도 지금 시점부터 애니메이션 시작
        if (p.isFiring && p.fireStartTime !== (prev.fireStartTime || 0)) {
          p.localFireStartTime = Date.now();
        } else {
          p.localFireStartTime = prev.localFireStartTime;
        }

        if (!state.otherPlayers[id]) {
          if (state.mapLoaded) showJoinToast(p.name || 'Guest');
          p.localSpawnTimer = 2.0;
        }
        // [보이지 않는 접속자 수정] 그림이 아직 없으면 처음 한 번만이 아니라 받을 때까지 다시 불러온다
        // (내가 들어올 때 이미 있던 사람은 캐릭터 설정을 받기 전에 한 번 시도하고 끝나 계속 안 보였음)
        if (p.personality && (!state.allBitmaps[p.personality] || Object.keys(state.allBitmaps[p.personality]).length === 0)) {
          loadSingleAvatar(p.personality);
        }
        if (p.message && p.msgTime !== prev.msgTime) {
          p.localMsgTime = Date.now();
          appendChatEntry(p.name || 'Guest', p.message);
        }
      }

      const me = currentPlayers[state.mySessionId];
      if (me) {
        if (me.isStunned && !state.avatar.isBeingPulled) startPullingEffect(me.pullToX, me.pullToY);
        if (me.lastHitId && state.avatar.lastHitId !== me.lastHitId) {
          state.avatar.lastHitId = me.lastHitId;
          if (state.avatar.hp > 0) {
            state.avatar.hp = Math.max(0, state.avatar.hp - 33.4);
            if (state.avatar.hp <= 0) startDissolvingEffect(false);
          } else {
            startDissolvingEffect(true);
          }
        }
      }
      state.otherPlayers = currentPlayers;
    });
  }

  /**
   * [v16.2] 불꽃 장풍 피격 소멸/부활 연출 (3초 정지 후 부활)
   */
  function startDissolvingEffect(shouldBounceOut = false) {
    const av = state.avatar;
    if (av.isDissolving && !shouldBounceOut) return;

    // [v20.2] 이미 체력이 0인 상태에서 또 맞으면 즉시 퇴장
    if (shouldBounceOut) {
      db.ref('players/' + state.mySessionId).remove();
      alert('⚠️ 방어력이 소진된 상태에서 공격받아 월드에서 퇴장되었습니다.');
      location.reload();
      return;
    }

    av.isDissolving = true;
    av.dissolveProgress = 0;
    av.vx = 0; av.vy = 0;

    // 3초간 불타는 연출 (Defense Zero 상태)
    let timer = 0;
    const interval = setInterval(() => {
      timer += (1 / 60);
      av.dissolveProgress = Math.min(1, timer / 3);
      av.vx = 0; av.vy = 0; // 움직임 강제 고정

      if (timer >= 3) {
        clearInterval(interval);
        av.isDissolving = false;
        av.dissolveProgress = 0;
        av.hp = 10; // 부활 시 실피로 부활 (국장님 요청에 따라 조정 가능, 일단 10으로 설정하여 회복 유도)
        db.ref('players/' + state.mySessionId).update({ isBurned: false, hp: 10 });
      }
    }, 16);
  }

  /**
   * [v10.7] 특정 페르소나의 아바타 에셋을 동적으로 로딩합니다.
   */
  // [v21.0] 특정 아바타 로딩 (Promise 지원으로 로딩 시퀀스 동기화 보장)
  function loadSingleAvatar(name) {
    if (!name) return Promise.resolve();
    if (state.allBitmaps[name] && (state.allBitmaps[name].loading || Object.keys(state.allBitmaps[name]).length > 0)) return Promise.resolve();
    const retry = state.avatarRetry || (state.avatarRetry = {});
    if (retry[name] && Date.now() - retry[name] < 8000) return Promise.resolve(); // 실패 뒤 8초마다 다시
    retry[name] = Date.now();

    return new Promise(resolve => {
      const folderId = (state.staffConfigs[name] ? state.staffConfigs[name].folderId : null) || state.charConfigs[name];
      if (!folderId) return resolve(); // 캐릭터 설정을 아직 못 받음 → 다음에 다시

      state.allBitmaps[name] = { loading: true };
      google.script.run.withFailureHandler(() => { delete state.allBitmaps[name]; resolve(); }).withSuccessHandler(assets => {
        state.allBitmaps[name] = {};
        const keys = Object.keys(assets || {});
        let loadedCount = 0;
        if (keys.length === 0) { delete state.allBitmaps[name]; return resolve(); }

        keys.forEach(k => {
          const img = new Image();
          img.onload = () => {
            state.allBitmaps[name][k] = img;
            loadedCount++;
            if (loadedCount === keys.length) resolve();
          };
          img.onerror = () => {
            loadedCount++;
            if (loadedCount === keys.length) resolve();
          };
          img.src = assets[k];
        });
      }).getAvatarAssets(folderId);
    });
  }

  function syncMyPosition(force = false) {
    // [v24.0] mySessionId 누락 시 initMultiplayer 재시도 폴백
    if (!state.mySessionId || !db) {
      if (db && !state.mySessionId) initMultiplayer();
      return;
    }
    const av = state.avatar;
    const now = Date.now();

    // [v8.5] 너무 잦은 네트워크 요청 방지 (최소 50ms 간격, 강제 전송 시 제외)
    if (!force && state.lastSync && now - state.lastSync < 50) return;

    // [v19.3] set 대신 update 사용 (상대방이 나를 공격하여 추가한 상태값 덮어쓰기 방지)
    db.ref('players/' + state.mySessionId).update({
      x: av.x, y: av.y, jumpY: av.jumpY, direction: av.direction,
      animFrame: av.animFrame,
      personality: av.personality, name: av.name, floor: state.currentFloor,
      isGhost: av.isGhost,
      message: av.message || "",
      msgTime: av.msgTime || 0,
      isFiring: av.isFiring,
      fireType: av.fireType,
      fireDir: av.fireDirection,
      fireStartTime: av.fireStartTime || 0,
      isBurned: av.isDissolving, // 현재 내가 불타는 중인지 공유
      hp: av.hp, // 내 HP 서버 공유
      lastHitId: av.lastHitId || "",
      vx: av.vx || 0, // [v8.5] 현재 속도 정보 추가 (추정용)
      vy: av.vy || 0,
      lastUpdate: now
    });

    state.lastSync = now;
  }

  /**
   * [v14.7] 유저별 고유 색상 결정 (해시 기반)
   */
  function getUserColor(name) {
    if (!name) return "#FFFFFF";
    const colors = ["#FF6B6B", "#4ECDC4", "#FFD93D", "#6C5CE7", "#A8E6CF", "#FF8ED4", "#00A8FF"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) { hash = name.charCodeAt(i) + ((hash << 5) - hash); }
    return colors[Math.abs(hash) % colors.length];
  }



  function drawOtherPlayers(filterBehind = null, fountainSort = null) {
    if (!state.otherPlayers) return;
    const mapW = state.currentMapImg ? state.currentMapImg.width : 0;
    Object.keys(state.otherPlayers).forEach(id => {
      if (id === state.mySessionId) return;
      const p = state.otherPlayers[id];
      if (p.floor !== state.currentFloor) return;
      // [v24.2] 위치 미확정 플레이어(맵 로드 전 기본값) 렌더링 제외
      if (!p.lastUpdate || p.x === undefined || p.y === undefined) return;

      if (shouldSkipForFountain(p.x, p.y, fountainSort)) return;

      // [보정] 벽 뒤/앞 필터링 체크
      if (filterBehind !== null && state.foregroundMask && mapW > 0) {
        const opPx = Math.floor((p.x || 0) + 32);
        const opPy = Math.floor((p.y || 0) + 90);
        const isBehind = OCC.needs(opPx, opPy); // [입체 가림]
        if (isBehind !== filterBehind) return;
      }

      const seq = [1, 2, 3, 2], fIdx = seq[Math.floor(p.animFrame) % 4];
      const asset = p.direction + "_" + fIdx;

      if (state.allBitmaps[p.personality] && state.allBitmaps[p.personality][asset]) {
        ctx.save(); // [v20.2 FIX] 매트릭스 스택 보호를 위해 save 추가
        const end = filterBehind === true ? OCC.begin(p.x + 32, p.y + 90) : null;
        const bit = state.allBitmaps[p.personality][asset];
        const drawY = p.y + (p.jumpY || 0);

        // [v20.2 FIX] 발바닥 그림자 (그림자 색상 명시적 지정으로 빨간 그림자 버그 수정)
        const otherShadowX = Math.max(0, 20 * (1 + (p.jumpY || 0) / 150));
        const otherShadowY = Math.max(0, 8 * (1 + (p.jumpY || 0) / 150));
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.ellipse(p.x + 32, p.y + 90, otherShadowX, otherShadowY, 0, 0, Math.PI * 2);
        ctx.fill();

        // [신규] 다른 유저의 체력바 렌더링 (그림자 이후에 그려서 오염 방지)
        const hpWidth = 40;
        const hpHeight = 5;
        const hpX = p.x + 32 - (hpWidth / 2);
        const hpY = drawY - 16;
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(hpX, hpY, hpWidth, hpHeight);
        const otherHp = (p.hp !== undefined) ? p.hp : 100;
        if (otherHp > 0) {
          ctx.fillStyle = otherHp > 33 ? "#FF3B30" : "#CC0000";
          ctx.fillRect(hpX, hpY, hpWidth * (otherHp / 100), hpHeight);
        }

        // [v20.1 Fix] 타 플레이어 바닥 스폰 광채 (localSpawnTimer 사용)
        if (p.localSpawnTimer > 0) {
          const progress = 1 - (p.localSpawnTimer / 2.0);
          const beamAlpha = p.localSpawnTimer / 2.0;
          const radius = 50 + (80 * Math.sin(progress * Math.PI));
          const beamGrad = ctx.createRadialGradient(p.x + 32, p.y + 90, 5, p.x + 32, p.y + 90, radius);
          beamGrad.addColorStop(0, `rgba(100, 200, 255, ${beamAlpha * 0.8})`);
          beamGrad.addColorStop(0.6, `rgba(50, 150, 255, ${beamAlpha * 0.3})`);
          beamGrad.addColorStop(1, 'rgba(0, 100, 255, 0)');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.ellipse(p.x + 32, p.y + 90, radius, radius * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // [v16.2] 타 플레이어 소멸 연출 (불꽃 피격 시)
        let otherScale = 1;
        let otherFilter = '';
        if (p.isBurned) {
          otherFilter = `brightness(0) grayscale(1)`;
          otherScale = Math.max(0, 1 - (p.burnProgress || 0)); // 사실 로컬 타이머로 계산하는게 더 부드러움
        }

        // [v8.5] 위치 보간 (클라이언트 간 시간 비동기화 문제를 해결하기 위해 순수 Lerp 적용)
        let targetX = p.x;
        let targetY = p.y;

        // 2. Interpolation: 현재 렌더링 위치에서 목표 위치로 부드럽게 이동 (보간 계수 0.4로 민첩성 확보)
        p.renderX = p.renderX !== undefined ? p.renderX + (targetX - p.renderX) * 0.4 : targetX;
        p.renderY = p.renderY !== undefined ? p.renderY + (targetY - p.renderY) * 0.4 : targetY;

        // [v20.1 Fix] 타 플레이어 스폰 중 깜빡임 삭제
        if (true) {
          if (otherScale > 0) {
            ctx.save();
            ctx.translate(p.renderX + 32, drawY + 48);
            ctx.scale(otherScale, otherScale);
            if (otherFilter) ctx.filter = otherFilter;
            ctx.translate(-(p.renderX + 32), -(drawY + 48));

            // [신규] 다른 유저 대기 정지 상태 시 상체만 분할 숨쉬는 연출 (이격 빈 공간 방지 오버랩)
            const isOtherIdle = (p.animFrame === 1 || Math.floor(p.animFrame) === 1) && !p.jumpY;
            if (isOtherIdle && !p.isBurned) {
              const breath = Math.sin((Date.now() + (p.renderX || 0)) / 450) * 1.0;
              const splitY = 58;
              const overlap = 3;
              // 1) 다리 (원래 위치 고정)
              ctx.drawImage(bit, 0, bit.height * (splitY / 96), bit.width, bit.height * (1 - splitY / 96), p.renderX, drawY + splitY, 64, 96 - splitY);
              // 2) 상체 (미세 위아래 이동 및 하단 오버랩)
              ctx.drawImage(bit, 0, 0, bit.width, bit.height * ((splitY + overlap) / 96), p.renderX, drawY + breath, 64, splitY + overlap);
            } else {
              ctx.drawImage(bit, p.renderX, drawY, 64, 96);
            }
            ctx.restore();
          }

          // [v15.7] 상대방 이름표도 흰색으로 원복
          if (!p.isBurned) {
            ctx.fillStyle = "rgba(255,255,255,0.9)";
            ctx.font = "bold 11px Inter, sans-serif";
            ctx.shadowColor = "black"; ctx.shadowBlur = 4;
            ctx.textAlign = "center";
            ctx.fillText(p.name || `Guest`, p.renderX + 32, drawY - 26);
            ctx.shadowBlur = 0;
          }
        }

        if (end) end();
        drawSpeechBubble(p, p.message, p.localMsgTime || p.msgTime);

        // [v16.0] 타 플레이어 장풍 렌더링
        if (p.isFiring) {
          // [v16.4] 타 플레이어의 장풍 발사 시작 시간 적용 (로컬 시간 동기화)
          const oldStart = state.avatar.fireStartTime;
          state.avatar.fireStartTime = p.localFireStartTime || Date.now();
          drawJangPung(p.renderX, p.renderY + (p.jumpY || 0), p.fireDir, p.fireType || 'normal');
          state.avatar.fireStartTime = oldStart; // 원상 복구 (전역 상태 오염 방지)
        }
        ctx.restore();
      }
    });
  }

  /**
   * [v16.0] 장풍(장진현 풍) 발사 로직
   */
  function startFireAction(type) {
    const av = state.avatar;
    if (av.isFiring) return; // 연속 발사 제한

    av.isFiring = true;
    av.fireType = type; // [v16.3] 인자로 받은 타입 적용 (normal or flaming)
    av.fireDirection = av.direction;
    av.fireStartTime = Date.now(); // [v16.4] 발사 시작 시간 기록
    syncMyPosition();

    // 0.5초 후 상태 해제
    setTimeout(() => {
      av.isFiring = false;
      syncMyPosition(true); // [v16.5] 강제 동기화 (패킷 누락으로 인한 장풍 멈춤 방지)
    }, 500);

    // [v19.0] 장풍 충돌 및 블랙홀/불꽃 흡수 체크
    checkJangPungHit(av.x, av.y, av.direction, av.fireType);
  }

  /**
   * [v19.0] 장풍 적중 엔진: 사정거리 내의 유저를 끌어당겨 소멸시키거나 태워버림
   */
  function checkJangPungHit(fireX, fireY, dir, type) {
    if (!state.otherPlayers) return;
    const isFlame = (type === 'flaming');
    const range = isFlame ? 640 : 400; // [v16.4] 불꽃 장풍 사거리 10배(640px) 확장
    const angleTolerance = 0.6; // 각도 허용 오차 (라디안)

    Object.keys(state.otherPlayers).forEach(id => {
      if (id === state.mySessionId) return;
      const p = state.otherPlayers[id];
      if (p.floor !== state.currentFloor) return;

      const dx = p.x - fireX;
      const dy = p.y - fireY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < range) {
        // [v20.4] 히트박스 확대 (40px -> 80px) 및 움직이는 적 판정 완화
        let isHit = false;
        const hitWidth = 80;

        // 현재 내가 보고 있는 상대방의 위치(렌더링 좌표 또는 x,y)가 장풍 궤적에 걸려 있는지 체크
        const px = p.renderX || p.x;
        const py = p.renderY || p.y;
        const tDx = px - fireX;
        const tDy = py - fireY;

        if (dir === 'up' && tDy < 0 && Math.abs(tDx) < hitWidth) isHit = true;
        if (dir === 'down' && tDy > 0 && Math.abs(tDx) < hitWidth) isHit = true;
        if (dir === 'left' && tDx < 0 && Math.abs(tDy) < hitWidth) isHit = true;
        if (dir === 'right' && tDx > 0 && Math.abs(tDy) < hitWidth) isHit = true;

        if (isHit) {
          // [v20.4 FIX] 이동 중인 적 맞추기 성능 상향
          // 1. 발사 시점의 시각적 위치(renderX) 기반 즉각 히트 판정 병행
          // 2. 히트박스 범위를 50->80px로 확대하여 스치기만 해도 맞도록 수정
          const hitDelay = (dist / range) * 400; // 도달 시간 약간 단축 (0.5s->0.4s)

          const hitId = Date.now() + "_" + Math.random().toString(36).substr(2, 5);

          // [클라이언트 예측] 즉각적인 게이지 감소 연출
          const targetPlayer = state.otherPlayers[id];
          if (targetPlayer) {
            const currentHP = (targetPlayer.hp !== undefined) ? targetPlayer.hp : 100;
            targetPlayer.hp = Math.max(0, currentHP - 33.4);
            targetPlayer.lastPredictHitTime = Date.now(); // 2초간 서버 데이터보다 로컬(내) 데미지 우선 표시
          }

          setTimeout(() => {
            // [HIT 최종 전송] 서버에 명중 이벤트 전송
            db.ref('players/' + id).update({
              lastHitId: hitId,
              attackerId: state.mySessionId
            });

            // [유령 청소]
            const curP = state.otherPlayers[id];
            if (curP && Date.now() - (curP.lastUpdate || 0) > 15000) {
              setTimeout(() => db.ref('players/' + id).remove(), 1000);
            }
          }, hitDelay);
        }
      }
    });
  }

  /**
   * [v16.0] 장풍 그래픽 렌더러 (네온 블루 파동)
   */
  function drawJangPung(x, y, dir, type = 'normal') {
    ctx.save();
    const startTime = state.avatar.fireStartTime || Date.now();
    const elapsed = Date.now() - startTime;

    // [v16.5] 발사 시간(500ms)을 초과한 오래된 장풍은 잔상이 남지 않도록 렌더링 중단
    if (elapsed > 600) {
      ctx.restore();
      return;
    }

    const progress = Math.min(1, elapsed / 500); // 0.5초 동안 발사

    const time = Date.now() / 100;
    const pulse = Math.sin(time) * 5;

    ctx.translate(x + 32, y + 48);
    // 방향에 따른 회전
    if (dir === 'up') ctx.rotate(-Math.PI / 2);
    if (dir === 'down') ctx.rotate(Math.PI / 2);
    if (dir === 'left') ctx.rotate(Math.PI);

    if (type === 'flaming') {
      // [v16.4] 불꽃 장풍 (H열 - 돌진하는 화염 파동)
      const travelDist = progress * 640; // 최대 640px까지 뻗어나감
      ctx.translate(travelDist, 0); // 앞으로 쭈욱 이동

      // 1. 역동적이고 긴 화염 꼬리 (Long Realistic Trailing Flame)
      const tailLength = Math.max(50, Math.min(400, travelDist)); // 이동 거리에 비례하여 꼬리가 길어짐

      for (let i = 0; i < 12; i++) {
        const ratio = i / 12; // 0 (앞) ~ 1 (뒤)
        const tailOffset = -ratio * tailLength * (1 + Math.random() * 0.1);

        // 뒤로 갈수록 얇아지고 사라지는 эффект
        const sizeRadius = 45 * (1 - ratio) * (1 - progress * 0.3);
        const tailAlpha = (1 - ratio * 0.8) * (1 - progress);

        const tailGrad = ctx.createRadialGradient(tailOffset, 0, 0, tailOffset, 0, sizeRadius * 1.5);
        tailGrad.addColorStop(0, `rgba(255, 230, 100, ${tailAlpha})`); // 옐로우 코어
        tailGrad.addColorStop(0.3, `rgba(255, 80, 0, ${tailAlpha * 0.8})`); // 오렌지 화염
        tailGrad.addColorStop(1, `rgba(100, 0, 0, 0)`); // 암적색 소멸

        ctx.fillStyle = tailGrad;
        ctx.beginPath();
        ctx.ellipse(tailOffset, 0, sizeRadius * 2.5, sizeRadius, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. 메인 화염 머리 (Main Flame Head)
      const grad = ctx.createRadialGradient(20, 0, 5, 50, 0, 80);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');     // 코어
      grad.addColorStop(0.2, 'rgba(255, 220, 50, 0.9)');   // 밝은 노랑
      grad.addColorStop(0.6, 'rgba(255, 80, 0, 0.7)');     // 강렬한 주황
      grad.addColorStop(1, 'rgba(150, 0, 0, 0)');          // 소멸 레드

      ctx.fillStyle = grad;
      ctx.beginPath();
      // 앞으로 뻗어나가는 뾰족한 모양
      ctx.moveTo(80 + pulse, 0);
      ctx.quadraticCurveTo(30, 40, -20, 20);
      ctx.quadraticCurveTo(-10, 0, -20, -20);
      ctx.quadraticCurveTo(30, -40, 80 + pulse, 0);
      ctx.fill();

      // 3. 화염 불꽃 파티클 (배경 흐름)
      for (let i = 0; i < 8; i++) {
        const px = (Math.random() - 0.5) * 100;
        const py = (Math.random() - 0.5) * 60;
        ctx.fillStyle = `rgba(255, ${150 + Math.random() * 100}, 0, ${1 - progress})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.random() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // [v16.0] 기존 장풍 (G열 - 네온 블루)
      const grad = ctx.createRadialGradient(20, 0, 5, 40, 0, 50);
      grad.addColorStop(0, 'rgba(0, 200, 255, 0.9)');
      grad.addColorStop(0.5, 'rgba(0, 100, 255, 0.4)');
      grad.addColorStop(1, 'rgba(0, 50, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(30 + pulse, 0, 50 + pulse, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 코어 스파크 (공통)
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(20, (Math.random() - 0.5) * 10, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * [v11.4] 공통 말풍선 렌더러
   */
  function drawSpeechBubble(target, msg, time) {
    if (!msg || !time || Date.now() - time > 4000) return;

    ctx.save();
    const bigEmoji = /^\p{Extended_Pictographic}\uFE0F?$/u.test(msg); // 이모티콘 하나만 보낸 경우
    ctx.font = bigEmoji ? "30px sans-serif" : "bold 13px 'Noto Sans KR', sans-serif";

    const lines = msg.split('\n');
    const lineHeight = bigEmoji ? 36 : 18;
    let maxWidth = 0;
    lines.forEach(line => {
      const tw = ctx.measureText(line).width;
      if (tw > maxWidth) maxWidth = tw;
    });

    const w = maxWidth + 30;
    const h = (lines.length * lineHeight) + 12;
    const x = target.x + 32;
    const y = target.y - 12;

    // 말풍선 박스
    ctx.fillStyle = "rgba(255, 255, 255, 1)";
    ctx.shadowColor = "rgba(0,0,0,0.15)";
    ctx.shadowBlur = 10;
    roundRect(ctx, x - w / 2, y - h - 10, w, h, 15);
    ctx.fill();

    // 말풍선 꼬리
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 10);
    ctx.lineTo(x + 8, y - 10);
    ctx.lineTo(x, y - 2);
    ctx.fill();

    // 텍스트 출력
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    lines.forEach((line, i) => {
      const lineY = (y - h - 10) + (i * lineHeight) + (lineHeight / 2) + 6;
      ctx.fillText(line, x, lineY);
    });

    ctx.restore();
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
  // [v9.2] 공간 컬러 감지 및 정보 업데이트

  function updateEffects() {
    state.effects = state.effects.filter(fx => {
      if (fx.type === 'fire') {
        fx.x += fx.vx; fx.y += fx.vy;
        fx.life -= 0.03;
      } else {
        fx.life -= 0.05;
      }
      return fx.life > 0;
    });
  }

  function createSpawnEffect(ex, ey) {
    // [v9.5] 번개 이펙트 (순간적으로 생성)
    state.effects.push({ type: 'lightning', x: ex + 32, y: ey + 80, life: 1, color: '#FFF' });
    // [v9.5] 펑! 연기 소환 이펙트
    for (let i = 0; i < 12; i++) {
      state.effects.push({
        type: 'smoke',
        x: ex + 32 + (Math.random() - 0.5) * 40,
        y: ey + 80 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3,
        size: 10 + Math.random() * 20,
        life: 1 + Math.random()
      });
    }
  }

  function checkZoneColor() {
    if (!state.colorMap) return;
    const footX = Math.round(state.avatar.x + 32);
    const footY = Math.round(state.avatar.y + 90);
    const idx = (footY * state.colorMap.width + footX) * 4;
    const r = state.colorMap.data[idx];
    const g = state.colorMap.data[idx + 1];
    const b = state.colorMap.data[idx + 2];
    const a = state.colorMap.data[idx + 3];

    if (a > 50) { // 어느 정도 투명하지 않은 구역 진입
      const zone = findClosestZone(r, g, b);
      if (zone) {
        updateZoneUI(zone);
        state.activeZone = zone;
        return;
      }
    }
    updateZoneUI(null);
    state.activeZone = null;
  }

  // [v9.3] 색상 간의 거리를 계산하여 가장 유사한 구역 찾기 (Tolerance: 100)
  function findClosestZone(r, g, b) {
    let minGap = 100; // 최대 허용 오차 거리
    let closest = null;

    // [v12.2] 현재 층의 영역 정보만 조회
    const zones = state.zoneConfigs[state.currentFloor] || [];

    zones.forEach(z => {
      const target = hexToRgb(z.color);
      if (!target) return;

      // 색상 거리 계산 (유클리드 거리)
      const gap = Math.sqrt(
        Math.pow(r - target.r, 2) +
        Math.pow(g - target.g, 2) +
        Math.pow(b - target.b, 2)
      );

      if (gap < minGap) {
        minGap = gap;
        closest = z;
      }
    });
    return closest;
  }

  function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  function updateZoneUI(zone) {
    const card = document.getElementById('zone-card');
    const title = document.getElementById('zone-title');
    const desc = document.getElementById('zone-desc');
    const action = document.getElementById('zone-action');
    const hudLoc = document.getElementById('location-name');

    if (zone) {
      const zoneTitle = zone.place || zone.name || "안내";
      if (title && title.innerText !== zoneTitle) { // 새로운 구역일 때만 갱신
        title.innerText = zoneTitle;
        if (desc) desc.innerText = zone.desc || "";
        if (hudLoc) hudLoc.innerText = `${isWinterFloor() ? '❄️ 겨울왕국' : state.currentFloor + 'F'} ${zoneTitle}`;

        if (card) {
          card.classList.add('active');
        }

        if (state.zoneTimer) { clearTimeout(state.zoneTimer); state.zoneTimer = null; }

        // [v37.0] 휴대폰 뷰 가림 방지: 일반 구역은 3초 뒤 자동 숨김, 오브젝트 구역은 상시 노출
        if (!zone.isObject) {
          state.zoneTimer = setTimeout(() => {
            if (card) card.classList.remove('active');
            state.zoneTimer = null;
          }, 3000);
        }
      }
      if (zone.url && action) action.classList.remove('action-hidden');
      else if (action) action.classList.add('action-hidden');
    } else {
      // 구역을 완전히 벗어났을 때 즉시 숨김 및 초기화
      if (card) card.classList.remove('active');
      if (state.zoneTimer) { clearTimeout(state.zoneTimer); state.zoneTimer = null; }
      if (title) title.innerText = "";
      if (hudLoc) hudLoc.innerText = isWinterFloor() ? '❄️ 겨울왕국' : `${state.currentFloor}F 로비`;
    }
  }

  // [v12.9] 모든 센서 통합 감지 (오브젝트 우선)
  function checkAllSensors() {
    if (!state.mapLoaded || state.isChatting) return;

    const footX = Math.round(state.avatar.x + 32);
    const footY = Math.round(state.avatar.y + 90);

    let found = null;

    // 1순위: 오브젝트 영역 감지 (F열)
    if (state.objectColorMap) {
      const idx = (footY * state.objectColorMap.width + footX) * 4;
      const r = state.objectColorMap.data[idx], g = state.objectColorMap.data[idx + 1], b = state.objectColorMap.data[idx + 2], a = state.objectColorMap.data[idx + 3];
      if (a > 50) {
        const obj = findClosestObject(r, g, b);
        if (obj) found = { place: obj.name, desc: obj.desc, url: obj.url, isObject: true, persist: true };
      }
    }

    // 2순위: 일반 구역 감지 (E열)
    if (!found && state.colorMap) {
      const idx = (footY * state.colorMap.width + footX) * 4;
      const r = state.colorMap.data[idx], g = state.colorMap.data[idx + 1], b = state.colorMap.data[idx + 2], a = state.colorMap.data[idx + 3];
      if (a > 50) {
        const zone = findClosestZone(r, g, b);
        if (zone) found = zone;
      }
    }

    // UI 상태 업데이트 (통합 1회 호출)
    if (found) {
      if (!state.activeZone || state.activeZone.place !== found.place) {
        updateZoneUI(found);
        state.activeZone = found;
      }
    } else {
      if (state.activeZone) {
        updateZoneUI(null);
        state.activeZone = null;
      }
    }
  }

  // [v12.3] 상호작용(F키) 처리 — 층 이동 + 외부링크 + AI챗봇 통합
  function handleInteraction() {
    if (CURL.interact()) return; // [컬링] 던지는 자리면 시작·던지기
    if (TOUR.interact()) return; // [조각상 스탬프 투어]
    if (SLED.interact()) return; // [튜브 눈썰매]
    if (BAMBOO.interact()) return; // [죽림 수련장] 눈사람 만들기보다 먼저
    if (FISH.interact()) return; // [얼음낚시] 얼음 구멍 근처면 낚시 시작·챔질
    if (SMAN.interact()) return; // [눈사람] 굴리기 단계·멋져요·만들기 시작
    // [신규] AI봇 또는 AI봇2 근접 시 F키 → AI 챗봇 모달 실행
    if (isMainFloor() && ((state.aiBot && state.aiBot.active && state.aiBot.isPaused) ||
      (state.aiBot2 && state.aiBot2.active && state.aiBot2.isPaused))) {
      openAIChatbot();
      return;
    }

    if (state.activeZone && state.activeZone.url) {
      const url = state.activeZone.url.trim();
      const urlUpper = url.toUpperCase();
      // 층간 이동 (예: "2F", "3F")
      if (/^\d+F$/i.test(url)) {
        const floor = parseInt(url);
        if (!isNaN(floor)) loadFloorMap(floor);
      } else if (urlUpper === '#RECRUIT' || urlUpper === '#채용공고') {
        openRecruitPopup('채용');
      } else if (urlUpper === '#PRACTICE' || urlUpper === '#현장실습') {
        openRecruitPopup('실습');
      } else if (urlUpper === '#NOTICE' || urlUpper === '#공지사항') {
        openMetaNoticeList();
      } else if (urlUpper === '#AICENTER' || urlUpper === '#AI센터') {
        openAIChatbot();
      } else if (url.startsWith('http')) {
        window.open(url, '_blank');
      }
    }
  }

  // [신규] 메타버스 팝업 로직 (공지사항 I열 기준 + 키워드 필터링)
  function openRecruitPopup(keyword) {
    if (typeof ALL_NOTICES_DATA === 'undefined' || ALL_NOTICES_DATA.length === 0) {
      // 데이터가 없을 경우 재호출
      if (typeof google !== 'undefined' && google.script) {
        showJoinToast("안내", "데이터를 불러오는 중입니다...");
        google.script.run.withSuccessHandler((data) => {
          ALL_NOTICES_DATA = data;
          processRecruitPopup(keyword);
        }).getNoticeList();
      }
      return;
    }
    processRecruitPopup(keyword);
  }

  function processRecruitPopup(keyword) {
    // 1. 팝업 플래그가 켜진 것들 중에서 키워드(채용/실습)가 제목이나 구분에 포함된 첫번째 공지 찾기
    const recruitData = ALL_NOTICES_DATA.find(n =>
      n.isPopup === true &&
      ((n.title && n.title.includes(keyword)) || (n.type && n.type.includes(keyword)))
    );

    const popup = document.getElementById('metaverseRecruitPopup');
    const defaultTitle = keyword === '실습' ? '현장실습 안내' : '입사지원 안내';

    if (!recruitData) {
      // 팝업 데이터가 없을 경우
      document.getElementById('meta-recruit-title').innerText = defaultTitle;
      document.getElementById('meta-recruit-date').innerText = "";
      document.getElementById('meta-recruit-content').innerText = "현재 예정된 공고가 없습니다.";
      document.getElementById('meta-recruit-attachment').innerHTML = "";
    } else {
      document.getElementById('meta-recruit-title').innerText = recruitData.title || defaultTitle;
      document.getElementById('meta-recruit-date').innerText = recruitData.date ? "등록일: " + recruitData.date.substring(0, 10) : "";
      document.getElementById('meta-recruit-content').innerText = recruitData.content || "";

      const attUrl = /^https?:\/\//i.test(String(recruitData.attachment || '')) ? escapeChatHtml_(recruitData.attachment) : '';
      const attachmentHtml = attUrl
        ? `<a href="${attUrl}" target="_blank" rel="noopener noreferrer" class="meta-recruit-btn">안내문/양식(첨부파일) 다운로드</a>`
        : '';
      document.getElementById('meta-recruit-attachment').innerHTML = attachmentHtml;
    }

    popup.style.display = 'flex';
    // 페이드인 효과를 위해 약간의 딜레이
    setTimeout(() => popup.classList.add('show'), 10);
  }

  // =========================================================================
  // [신규] 메타버스 전용 공지사항 전체 목록 로직
  // =========================================================================
  let metaNoticeCurrentPage = 1;
  const META_NOTICE_PAGE_SIZE = 6;
  let metaNoticeSearchQuery = '';

  function openMetaNoticeList() {
    if (typeof ALL_NOTICES_DATA === 'undefined' || ALL_NOTICES_DATA.length === 0) {
      if (typeof google !== 'undefined' && google.script) {
        showJoinToast("안내", "공지사항 데이터를 불러오는 중입니다...");
        google.script.run.withSuccessHandler((data) => {
          ALL_NOTICES_DATA = data;
          initMetaNoticeList();
        }).getNoticeList();
      }
      return;
    }
    initMetaNoticeList();
  }

  function initMetaNoticeList() {
    metaNoticeCurrentPage = 1;
    metaNoticeSearchQuery = '';
    const searchInput = document.getElementById('meta-notice-search-input');
    if (searchInput) searchInput.value = '';

    const popup = document.getElementById('metaverseNoticeListPopup');
    if (popup) {
      popup.style.display = 'flex';
      setTimeout(() => popup.classList.add('show'), 10);
      renderMetaNoticeList();
    }
  }

  function closeMetaNoticeList() {
    const popup = document.getElementById('metaverseNoticeListPopup');
    if (popup) {
      popup.classList.remove('show');
      setTimeout(() => popup.style.display = 'none', 300);
    }
  }

  function searchMetaNotice() {
    const searchInput = document.getElementById('meta-notice-search-input');
    metaNoticeSearchQuery = searchInput ? searchInput.value.trim().toLowerCase() : '';
    metaNoticeCurrentPage = 1;
    renderMetaNoticeList();
  }

  function renderMetaNoticeList() {
    const ul = document.getElementById('meta-noticelist-content');
    const pagination = document.getElementById('meta-noticelist-pagination');

    if (!ul || !pagination) return;

    // 1. 공지사항만 보이게 하려면 필터링 (필요시 type 체크)
    // 검색 필터링
    let filtered = ALL_NOTICES_DATA;
    if (metaNoticeSearchQuery) {
      filtered = filtered.filter(n =>
        (n.title && n.title.toLowerCase().includes(metaNoticeSearchQuery)) ||
        (n.content && n.content.toLowerCase().includes(metaNoticeSearchQuery)) ||
        (n.type && n.type.toLowerCase().includes(metaNoticeSearchQuery))
      );
    }

    if (filtered.length === 0) {
      ul.innerHTML = '<li class="meta-notice-empty">조건에 맞는 공지사항이 없습니다.</li>';
      pagination.innerHTML = '';
      return;
    }

    const totalPages = Math.ceil(filtered.length / META_NOTICE_PAGE_SIZE);
    if (metaNoticeCurrentPage > totalPages) metaNoticeCurrentPage = totalPages;
    if (metaNoticeCurrentPage < 1) metaNoticeCurrentPage = 1;

    const startIdx = (metaNoticeCurrentPage - 1) * META_NOTICE_PAGE_SIZE;
    const pageData = filtered.slice(startIdx, startIdx + META_NOTICE_PAGE_SIZE);

    let html = '';
    pageData.forEach(n => {
      // openNoticeDetail에 전달하기 위해 전체 목록에서의 원본 인덱스 검색
      const originalIndex = ALL_NOTICES_DATA.indexOf(n);
      const badge = n.isPinned ? '<span style="color:#ff4757; font-weight:bold; margin-right:5px;">[중요]</span>' : '';
      const dateStr = n.date ? String(n.date).substring(0, 10) : '';
      const typeStr = n.type || '일반';

      html += `
        <li onclick="openNoticeDetail(${originalIndex})">
          <div>
            <div class="meta-notice-item-title">${badge}[${escapeChatHtml_(typeStr)}] ${escapeChatHtml_(n.title)}</div>
            <div class="meta-notice-item-date">${dateStr}</div>
          </div>
        </li>
      `;
    });
    ul.innerHTML = html;

    // 페이지네이션 렌더링 (최대 5페이지 버튼 표시)
    let pageHtml = '';
    const maxVisiblePages = 5;
    let startPage = Math.max(1, metaNoticeCurrentPage - Math.floor(maxVisiblePages / 2));
    let endPage = startPage + maxVisiblePages - 1;
    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    pageHtml += `<button class="meta-page-arrow" onclick="changeMetaNoticePage(${metaNoticeCurrentPage - 1})" ${metaNoticeCurrentPage === 1 ? 'disabled' : ''}>◀</button>`;

    for (let i = startPage; i <= endPage; i++) {
      const activeClass = i === metaNoticeCurrentPage ? 'active' : '';
      pageHtml += `<button class="meta-page-btn ${activeClass}" onclick="changeMetaNoticePage(${i})">${i}</button>`;
    }

    pageHtml += `<button class="meta-page-arrow" onclick="changeMetaNoticePage(${metaNoticeCurrentPage + 1})" ${metaNoticeCurrentPage === totalPages ? 'disabled' : ''}>▶</button>`;

    pagination.innerHTML = pageHtml;
  }

  function changeMetaNoticePage(page) {
    metaNoticeCurrentPage = page;
    renderMetaNoticeList();
  }

  function closeRecruitPopup() {
    const popup = document.getElementById('metaverseRecruitPopup');
    if (popup) {
      popup.classList.remove('show');
      setTimeout(() => popup.style.display = 'none', 300);
    }
  }

  /**
   * [v12.1] 우측 상단 입장 알림 토스트
   */
  function showJoinToast(name) {
    const container = document.getElementById('join-toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'join-toast';
    // 이름은 다른 접속자가 정한 값이므로 글자로만 표시한다(HTML 실행 차단).
    const avSpan = document.createElement('span');
    avSpan.className = 'toast-avatar';
    avSpan.textContent = '👤';
    const txtSpan = document.createElement('span');
    const bTag = document.createElement('b');
    bTag.textContent = name;
    txtSpan.appendChild(bTag);
    txtSpan.appendChild(document.createTextNode('님이 입장했습니다'));
    toast.appendChild(avSpan);
    toast.appendChild(txtSpan);
    container.appendChild(toast);
    // 애니메이션 시작
    setTimeout(() => toast.classList.add('toast-show'), 10);
    // 4초 후 미끄러지며 삭제
    setTimeout(() => {
      toast.classList.remove('toast-show');
      setTimeout(() => toast.remove(), 500);
    }, 4000);
  }

  // [v12.8] 오브젝트 영역 감지 엔진 (픽셀 기반)
  function checkObjectInteraction() {
    if (!state.objectColorMap || state.isChatting) return;
    const footX = Math.round(state.avatar.x + 32);
    const footY = Math.round(state.avatar.y + 90);

    if (footX < 0 || footX >= state.objectColorMap.width || footY < 0 || footY >= state.objectColorMap.height) return;

    const idx = (footY * state.objectColorMap.width + footX) * 4;
    const r = state.objectColorMap.data[idx], g = state.objectColorMap.data[idx + 1], b = state.objectColorMap.data[idx + 2], a = state.objectColorMap.data[idx + 3];

    if (a > 50) {
      const obj = findClosestObject(r, g, b);
      if (obj) {
        const mockZone = { place: obj.name, desc: obj.desc, url: obj.url, isObject: true };
        if (!state.activeZone || state.activeZone.place !== obj.name) {
          state.activeZone = mockZone;
          updateZoneUI(mockZone);
        }
        return;
      }
    }
    // 오브젝트 영역이 아니고, 현재 존이 오브젝트라면 클리어
    if (state.activeZone && state.activeZone.isObject) {
      state.activeZone = null;
      updateZoneUI(null);
    }
  }

  function findClosestObject(r, g, b) {
    let minGap = 100;
    let closest = null;
    const objs = state.objectConfigs[state.currentFloor] || [];
    objs.forEach(o => {
      const target = hexToRgb(o.color);
      if (!target) return;
      const gap = Math.sqrt(Math.pow(r - target.r, 2) + Math.pow(g - target.g, 2) + Math.pow(b - target.b, 2));
      if (gap < minGap) { minGap = gap; closest = o; }
    });
    return closest;
  }

  /**
   * [v9.5] 영역 감지 엔진 (E열 도안 컬러 매칭 + 사각형 영역 통합)
   */
  function checkZones() {
    const av = state.avatar;

    // 1. 도안 기반 실시간 감지 (E열)
    if (state.colorMap) {
      const px = Math.round(av.x + 32);
      const py = Math.round(av.y + 90);
      if (px >= 0 && px < state.colorMap.width && py >= 0 && py < state.colorMap.height) {
        const idx = (py * state.colorMap.width + px) * 4;
        const r = state.colorMap.data[idx], g = state.colorMap.data[idx + 1], b = state.colorMap.data[idx + 2], a = state.colorMap.data[idx + 3];
        if (a > 50) {
          const zone = findClosestZoneFromColor(r, g, b);
          if (zone) {
            if (!state.activeZone || (state.activeZone.place !== zone.place)) {
              state.activeZone = zone;
              updateZoneUI(zone);
            }
            return; // 컬러 매칭 성공 시 리턴
          }
        }
      }
    }

    // 2. 사각형(Rect) 기반 감지 (하위 호환 및 보조용)
    const zones = state.zoneConfigs[state.currentFloor] || [];
    let found = null;
    for (const z of zones) {
      if (z.x1 !== undefined && av.x >= z.x1 && av.x <= z.x2 && av.y >= z.y1 && av.y <= z.y2) {
        found = z;
        break;
      }
    }

    if (found) {
      if (!state.activeZone || state.activeZone.place !== found.place) {
        state.activeZone = found;
        updateZoneUI(found);
      }
    } else {
      // 오브젝트 영역이 아닐 때만 일반 클리어
      if (state.activeZone && !state.activeZone.isObject) {
        state.activeZone = null;
        updateZoneUI(null);
      }
    }
  }

  function findClosestZoneFromColor(r, g, b) {
    let minGap = 100;
    let closest = null;
    const floorKey = String(state.currentFloor);
    const zones = state.zoneConfigs[floorKey] || [];
    zones.forEach(z => {
      if (!z.color) return;
      const target = hexToRgb(z.color);
      if (!target) return;
      const gap = Math.sqrt(Math.pow(r - target.r, 2) + Math.pow(g - target.g, 2) + Math.pow(b - target.b, 2));
      if (gap < minGap) { minGap = gap; closest = z; }
    });
    return closest;
  }

  function hexToRgb(hex) {
    if (!hex) return null;
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(s => s + s).join('');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return isNaN(r) ? null : { r, g, b };
  }

  /* ════════════════════════════════════════════════════════════
     [겨울왕국] 1층 마을 ↔ 겨울왕국 출입구와 얼음 미끄럼
     - 들어가기: 1층 맵 아래 끝 길(종교시설 앞)로 내려가면 겨울왕국 맨 위 길에 선다
     - 나가기: 겨울왕국 맨 위 길(축제 아치 위)로 올라가면 마을의 같은 길로 돌아온다
     - 맵: MapConfig 탭 A열 '겨울왕국' 행(전체맵·라인·벽면). 행이 없으면 출입구도 생기지 않는다
     - 얼음: 겨울왕국 전체가 미끄럽다. 속도가 천천히 붙고, 손을 떼도 한동안 미끄러진다
     ════════════════════════════════════════════════════════════ */
  const ICE = (() => {
    let svx = 0, svy = 0;
    // [눈썰매장] 겨울왕국 왼쪽 위 비탈(4000 기준 좌표, 발 위치). 내리막 방향은 밧줄 방향(오른쪽 아래)
    const SLOPE = [[300, 620], [520, 420], [800, 440], [1360, 850], [850, 1100]];
    const DX = 0.78, DY = 0.62;
    function onSlope(fx, fy) {
      const k = state.currentMapImg ? state.currentMapImg.width / 4000 : 1;
      let r = false;
      for (let i = 0, j = SLOPE.length - 1; i < SLOPE.length; j = i++) {
        const xi = SLOPE[i][0] * k, yi = SLOPE[i][1] * k, xj = SLOPE[j][0] * k, yj = SLOPE[j][1] * k;
        if ((yi > fy) !== (yj > fy) && fx < (xj - xi) * (fy - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }
    function step(av, ix, iy, dt, free) {
      const pushing = !!(ix || iy);
      const slope = onSlope(av.x + 32, av.y + 90);
      let up = false;
      if (slope && pushing) { // 오르막은 느리게(최대 0.35배), 내리막은 매우 빠르게(최대 2.8배)
        const along = (ix * DX + iy * DY) / Math.hypot(ix, iy);
        const m = along > 0 ? 1 + 1.8 * along : 1 + 0.65 * along;
        up = along < -0.2;
        ix *= m; iy *= m;
      }
      const k = 1 - Math.exp(-(pushing ? (slope ? 3.2 : 2.6) : (slope ? 0.25 : 0.9)) * dt); // 누르면 천천히 붙고, 떼면 천천히 멈춘다(비탈에선 잘 안 멈춤)
      svx += (ix - svx) * k; svy += (iy - svy) * k;
      if (slope && !up) { svx += DX * 260 * dt; svy += DY * 260 * dt; } // 비탈에서는 아래로 미끄러져 내려간다
      if (slope) { const sp = Math.hypot(svx, svy); if (sp > 760) { svx *= 760 / sp; svy *= 760 / sp; } }
      if (!pushing && !slope && Math.hypot(svx, svy) < 12) { svx = 0; svy = 0; }
      let x = av.x + svx * dt, y = av.y + svy * dt;
      if (!free && isColliding(x, y)) { // 벽에 부딪히면 그 방향만 살짝 튕긴다
        if (!isColliding(x, av.y)) { y = av.y; svy *= -0.25; }
        else if (!isColliding(av.x, y)) { x = av.x; svx *= -0.25; }
        else { x = av.x; y = av.y; svx *= -0.3; svy *= -0.3; }
      }
      return { x: x, y: y, vx: svx, vy: svy, moving: x !== av.x || y !== av.y };
    }
    return { on: () => isWinterFloor(), step: step, onSlope: onSlope, reset: () => { svx = 0; svy = 0; } };
  })();

  const PORTAL = (() => {
    // 비율 좌표(발 기준): 1층 맵 3600x2400에서 아래 끝 길이 x 1850~2235
    const GATE1 = { x0: 0.514, x1: 0.62, band: 30 };
    const BACK1 = { fx: 0.567, fy: 0.954 };   // 마을로 돌아와 설 자리(출입구 바로 위)
    const GATEW = { x0: 0.42, x1: 0.58, band: 40 };
    const SPAWNW = { fx: 0.5, fy: 0.065 };    // 겨울왕국 맨 위 길(축제 아치 위쪽)
    let busy = false, cool = 0, veil = null, veilText = null;
    const hasWinter = () => { const c = state.mapConfigs && state.mapConfigs[WINTER_KEY]; return !!(c && c.id); };
    const toast = (m) => { try { GUIDE.toast(m); } catch (e) { } };

    function showVeil(text) {
      if (!veil) {
        veil = document.createElement('div');
        veil.style.cssText = 'position:fixed;inset:0;z-index:9400;display:flex;align-items:center;justify-content:center;' +
          'background:radial-gradient(circle at 50% 45%,#ffffff 0%,#e3f2ff 55%,#bcdcf5 100%);opacity:0;transition:opacity .35s ease;';
        veilText = document.createElement('div');
        veilText.style.cssText = 'font:700 22px/1.5 sans-serif;color:#2b5d8a;text-align:center;letter-spacing:-0.3px;';
        veil.appendChild(veilText);
        document.body.appendChild(veil);
      }
      veilText.textContent = text;
      veil.style.display = 'flex';
      requestAnimationFrame(() => { veil.style.opacity = '1'; });
    }
    function hideVeil() {
      if (!veil) return;
      veil.style.opacity = '0';
      setTimeout(() => { if (!busy) veil.style.display = 'none'; }, 380);
    }
    function setHud() {
      const hudLoc = document.getElementById('location-name');
      if (hudLoc) hudLoc.innerText = isWinterFloor() ? '❄️ 겨울왕국' : state.currentFloor + 'F 로비';
    }

    function go(floor, spawn, text, done) {
      if (busy) return;
      busy = true;
      try { GUIDE.cancel(); } catch (e) { }
      ICE.reset();
      showVeil(text);
      const prevImg = state.currentMapImg;
      setTimeout(() => {
        state.pendingSpawn = spawn;
        state.quietLoad = true;
        loadFloorMap(floor);
        const t0 = Date.now();
        const wait = setInterval(() => {
          if (!state.mapLoaded && Date.now() - t0 < 30000 && !((state.mapLoadFailAt || 0) >= t0)) return; // 그림을 못 받으면 바로 되돌림
          clearInterval(wait);
          state.quietLoad = false;
          state.pendingSpawn = null;
          busy = false; cool = 1.5;
          const failed = !state.mapLoaded || state.currentMapImg === prevImg;
          if (failed && floor !== 1) { // 겨울왕국을 못 열면 마을로 되돌린다
            go(1, BACK1, '🏠 마을로 돌아가는 중…', () => toast('겨울왕국을 열지 못했어요. 잠시 뒤 다시 와 주세요.'));
            return;
          }
          ICE.reset();
          setHud();
          try { const ids = state.bgmIds || {}; BGM.switchTo(isWinterFloor() ? (ids.winter || ids.main) : ids.main); } catch (e) { } // [겨울왕국] 배경음악
          syncMyPosition(true);
          hideVeil();
          if (done) done();
        }, 100);
      }, 380);
    }

    function update(dt) {
      if (cool > 0) cool -= dt;
      if (busy || cool > 0 || !state.mapLoaded || !state.currentMapImg || state.isChatting) return;
      const av = state.avatar, mw = state.currentMapImg.width, mh = state.currentMapImg.height;
      const fx = av.x + 32, fy = av.y + 90;
      if (isMainFloor() && hasWinter()) {
        if (fy >= mh - GATE1.band && fx >= GATE1.x0 * mw && fx <= GATE1.x1 * mw)
          go(WINTER_KEY, SPAWNW, '❄️ 겨울왕국으로 들어가는 중…', () => toast('❄️ 겨울왕국에 오신 걸 환영해요! 얼음이라 미끄러워요. 맨 위 길로 올라가면 마을로 돌아가요.'));
      } else if (isWinterFloor()) {
        if (fy <= GATEW.band && fx >= GATEW.x0 * mw && fx <= GATEW.x1 * mw)
          go(1, BACK1, '🏠 마을로 돌아가는 중…');
      }
    }

    // 지도 좌표계에서 호출: 출입구 표지(땅 위, 캐릭터 아래)
    function sign(x, y, text) {
      const t = performance.now() / 1000;
      ctx.save();
      ctx.font = 'bold 17px sans-serif';
      const w = ctx.measureText(text).width + 28, h = 32, by = y + Math.sin(t * 2.4) * 3;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = 'rgba(30, 70, 120, 0.78)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - w / 2, by - h / 2, w, h, 16); else ctx.rect(x - w / 2, by - h / 2, w, h);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, by + 1);
      ctx.restore();
    }
    function draw() {
      if (!state.currentMapImg) return;
      const mw = state.currentMapImg.width, mh = state.currentMapImg.height;
      if (isMainFloor() && hasWinter()) sign(0.567 * mw, mh - 62, '❄️ 얼음왕국 축제장으로 가는 길 ↓');
      else if (isWinterFloor()) sign(0.5 * mw, 52, '🏠 마을로 돌아가기 ↑');
    }

    return { update: update, draw: draw, busy: () => busy, _go: go };
  })();

  function update(dt) {
    if (!state.mapLoaded || !state.currentMapImg) return; // [지도 멈춤 수정] 지도 그림이 없으면 이동 계산을 건너뜀
    const av = state.avatar;

    // [신규] 체력 자동 회복 (초당 1씩, 최대 100까지)
    if (!av.isDissolving && av.hp < 100) {
      av.hp = Math.min(100, av.hp + 1 * dt);
    }

    // [v15.2] 델타타임 기반 이동 제어
    let nX = av.x, nY = av.y, moved = false, gliding = false;

    // [v12.8] 영역 감지 실행 (일반 사각형 + 픽셀 오브젝트)
    checkZones();
    checkObjectInteraction();

    // [중요] 대화 중이거나 불에 타는 중에는 아바타 이동 차단
    if (!state.isChatting && !av.isDissolving && !FISH.busy() && !CURL.busy() && !SLED.busy() && !BAMBOO.busy()) { // [얼음낚시] 낚시 중에는 제자리
      const noPass = SNOW.noWallPass(); // [눈싸움 대회] 경기 60초 동안 Shift(빨리 걷기·벽 통과)와 벽 통과 모드 금지
      const shiftOn = !noPass && (state.keys['ShiftLeft'] || state.keys['ShiftRight']);
      let baseSpeed = shiftOn ? 480 : 240;
      if (av.canSpeed) baseSpeed *= 1.5;
      let speed = baseSpeed * dt;
      let vx = 0, vy = 0;

      if (state.keys['ArrowUp']) { nY -= speed; av.direction = 'up'; moved = true; vy = -baseSpeed; }
      if (state.keys['ArrowDown']) { nY += speed; av.direction = 'down'; moved = true; vy = baseSpeed; }
      if (state.keys['ArrowLeft']) { nX -= speed; av.direction = 'left'; moved = true; vx = -baseSpeed; }
      if (state.keys['ArrowRight']) { nX += speed; av.direction = 'right'; moved = true; vx = baseSpeed; }

      let autoMoved = false;
      if (moved) GUIDE.cancel(); // 방향키를 누르면 길 안내 중단
      else {
        const g = GUIDE.step(av, dt, baseSpeed);
        if (g) { nX = g.x; nY = g.y; av.direction = g.dir; moved = true; autoMoved = true; vx = (g.dir === 'left' ? -1 : g.dir === 'right' ? 1 : 0) * baseSpeed; vy = (g.dir === 'up' ? -1 : g.dir === 'down' ? 1 : 0) * baseSpeed; }
      }

      av.vx = vx; av.vy = vy; // 속도 정보 저장 (동기화용)

      // 충돌 체크 및 위치 반영
      const overrideCollision = shiftOn || (av.isGhost && !noPass) || autoMoved; // 길 안내 경로는 이미 벽을 피함

      // [겨울왕국] 얼음 위: 속도가 천천히 붙고, 손을 떼도 한동안 미끄러진다(걷는 동작 없이 미끄러짐)
      if (ICE.on() && !PORTAL.busy()) {
        const r = ICE.step(av, vx, vy, dt, overrideCollision);
        gliding = r.moving && !moved;
        nX = r.x; nY = r.y; moved = r.moving;
        av.vx = r.vx; av.vy = r.vy;
      }

      // [v16.0] 맵 밖으로 튕김 방지 (Bound Check) 및 최종 위치 클램핑
      const mw = state.currentMapImg.width, mh = state.currentMapImg.height;
      if (overrideCollision || !isColliding(nX, nY)) {
        // 캐릭터 중심점 기준 맵을 벗어나지 않도록 강제 제한
        av.x = Math.max(-32, Math.min(mw - 32, nX));
        av.y = Math.max(-80, Math.min(mh - 80, nY));
      }
    }

    // [v16.0] 내 장풍 렌더링용 상태 체크 (draw 단계에서 호출)
    // ... 별도 draw 함수에서 처리됨

    // [v16.1] 점프 물리 엔진 (수치 정상화 및 NaN 방지)
    if (av.canJump && state.keys['Space'] && !av.isJumping && !state.isChatting && !FISH.busy() && !CURL.busy() && !SLED.busy() && !BAMBOO.busy()) {
      av.jumpVel = -400; // 초기 점속 (델타타임 미적용, 초당 픽셀)
      av.isJumping = true;
    }

    if (av.isJumping) {
      av.jumpY += av.jumpVel * dt; // 이동량에 dt 적용
      av.jumpVel += 1200 * dt;    // 중력 가속도 (초당 1200px 강화)
      if (av.jumpY >= 0) { av.jumpY = 0; av.jumpVel = 0; av.isJumping = false; }
    }

    // [v14.5] 델타타임 기반 프레임 독립적 애니메이션
    if (moved && !gliding) {
      av.lastMoveTime = Date.now(); // 움직임 감지 시 시간 갱신
      const animSpeed = (av.canSpeed ? 12.0 : 6.0) * dt;
      av.animFrame = (av.animFrame + animSpeed) % 4;
      // [발자국] 이동 중엔 계속 재생(이미 재생 중이면 유지) - 걸음마다 끊어 재생하지 않음
      FOOTSTEP.play();
      // [신규] 캐릭터가 직접 움직이면 카메라를 캐릭터 중심으로 부드럽게 복귀
      if (state.targetCamOffset) {
        state.targetCamOffset.x = 0;
        state.targetCamOffset.y = 0;
      }
    } else {
      av.animFrame = 1; // 정지 시 차렷 자세 고정
      FOOTSTEP.stop(); // [발자국] 멈추는 즉시 정지
    }

    // [v20.0] 각종 타이머 및 물리 수치 업데이트
    if (av.spawnTimer > 0) av.spawnTimer -= dt;

    // [v15.5] 네트워크 과부하 방지: 실제 이동 위치가 변했거나 특수 동작(장풍) 중일 때 동기화
    if (moved || av.isFiring) {
      syncMyPosition();
    } else if (av.vx !== 0 || av.vy !== 0) {
      // 멈췄을 때만 한 번 더 전송하여 속도를 0으로 동기화
      av.vx = 0; av.vy = 0;
      syncMyPosition(true);
    }

    const now = Date.now();
    if (!state.lastSync || now - state.lastSync > 5000) { syncMyPosition(); }

    // 대면 마주보기 체크 및 가이드 (Face-to-Face)
    state.nearestPlayer = null;
    let minChatDist = 60;
    Object.keys(state.otherPlayers).forEach(id => {
      if (id === state.mySessionId) return;
      const p = state.otherPlayers[id];
      if (p.floor !== state.currentFloor) return;
      const dist = Math.sqrt(Math.pow(av.x - p.x, 2) + Math.pow(av.y - p.y, 2));
      if (dist < minChatDist) {
        const isFacing = (
          (av.direction === 'right' && p.direction === 'left') ||
          (av.direction === 'left' && p.direction === 'right') ||
          (av.direction === 'up' && p.direction === 'down') ||
          (av.direction === 'down' && p.direction === 'up')
        );
        if (isFacing) { state.nearestPlayer = p; minChatDist = dist; }
      }
    });

    const chatBar = document.getElementById('chat-input-wrapper');
    const chatInput = document.getElementById('chat-input');
    const isLongTextZone = state.activeZone && (state.activeZone.place === '다목적실' || state.activeZone.place === '상담실');
    const logWindow = document.getElementById('chat-log-window');

    if (state.nearestPlayer || isLongTextZone) {
      chatBar.classList.add('active');
      if (logWindow && isLongTextZone) logWindow.classList.add('visible');
      if (!state.isChatting) {
        if (isLongTextZone) chatInput.placeholder = `${state.activeZone.place} 모드: 모두와 대화가 가능합니다...`;
        else chatInput.placeholder = `${state.nearestPlayer.name || '상대'}님과 대화를 위해 메세지를 입력하세요...`;
      }
    } else if (!state.isChatting) {
      chatBar.classList.remove('active');
      if (logWindow) logWindow.classList.remove('visible');
      chatInput.placeholder = "상대에게 다가가서 대화를 시작하세요...";
    }

    checkAllSensors();

    // [신규] AI봇 순찰 이동 및 근접 감지 로직 업데이트
    if (isMainFloor()) { updateAIBot(dt); updateAIBot2(dt); } // 겨울왕국에는 챗봇이 없다
    VILLAGERS.update(dt); // [마을 주민]
    VILLAGERS.welcome(dt); // [안내 챗봇] 첫 입장 마중
    SNOW.update(dt); // [눈싸움]
    FISH.update(dt); // [얼음낚시]
    CURL.update(dt); // [컬링]
    SLED.update(dt); // [튜브 눈썰매]
    TOUR.update(dt); // [조각상 스탬프 투어]
    SMAN.update(dt); // [눈사람]
    BAMBOO.update(dt); // [죽림 수련장]
    PORTAL.update(dt); // [겨울왕국] 출입구
    // [분수대] 애니메이션 프레임 업데이트
    updateFountain(dt);
    // [시네마 극장] 조명 회전 애니메이션 프레임 업데이트
    updateCinema(dt);

    PINCH.step(dt); // [휴대폰 확대·축소] 배율을 천천히 맞춘다
    // [신규] 카메라 오프셋 부드러운 이동 (LERP 보정)
    if (state.camOffset && state.targetCamOffset) {
      const lerpFactor = state.isDraggingMap ? 1.0 : Math.min(1.0, dt * 8); // 드래그 중에는 직관적 반응, 클릭/복귀 시에는 8.0 속도로 부드러운 스무딩
      state.camOffset.x += (state.targetCamOffset.x - state.camOffset.x) * lerpFactor;
      state.camOffset.y += (state.targetCamOffset.y - state.camOffset.y) * lerpFactor;
    }
  }

  // [신규] AI봇 순찰 이동 및 플레이어 접근 감지 엔진
  /* ════════════════════════════════════════════════════════════
     [마을 주민 모듈] 1층 지도의 등대의집 안과 마을을 돌아다니는 캐릭터
     - 이름 없이 villagers/번호/ 그림만 사용 (네임택·접속기록·Firebase 동기화 없음)
     - 움직임은 각 접속자 화면에서만 계산
     - 행동: 산책(walk) · 서성이기(loiter) · 쉬기(rest) · 모여서 이야기(group) · 인사
  ════════════════════════════════════════════════════════════ */
  const VILLAGERS = (function () {
    const TOTAL = 35;          // villagers 폴더의 캐릭터 수(다니는 인원은 MapConfig 탭 J2로 지정)
    const CELL = 24;           // 길찾기 격자 크기(px)
    const TOP = 1110;          // 이 높이 아래(발 위치)가 마을
    // 등대의집 건물 안쪽 영역(지도 좌표)
    const HOUSE = [[1278, 329], [1606, 329], [1606, 184], [1752, 184], [1752, 84], [2295, 84], [2295, 138], [2540, 138], [2975, 673], [2975, 915], [1278, 915]];
    // 구역별 정원: 안(서쪽 복도·로비·동쪽) + 따로 막힌 방 + 마을 6구역 → 골고루 분산
    const ZONES = [
      { n: 4, inside: true, x0: 0, x1: 1850 }, { n: 5, inside: true, x0: 1850, x1: 2330 }, { n: 4, inside: true, x0: 2330, x1: 3600 },
      { n: 2, room: true },
      { n: 4, x0: 0, x1: 1200, y0: TOP, y1: 1750 }, { n: 3, x0: 1200, x1: 2400, y0: TOP, y1: 1750 }, { n: 4, x0: 2400, x1: 3600, y0: TOP, y1: 1750 },
      { n: 3, x0: 0, x1: 1200, y0: 1750, y1: 2400 }, { n: 3, x0: 1200, x1: 2400, y0: 1750, y1: 2400 }, { n: 3, x0: 2400, x1: 3600, y0: 1750, y1: 2400 }
    ];
    const BASE = location.hostname.indexOf('google') >= 0 ? 'https://light4u.kr/villagers/' : 'villagers/';
    // 모이는 장소(지도 좌표, 발 위치): 분수대 주변·길목·대문 앞·게시판·도서관 앞 / 건물 안 로비·식당 통로·회의실
    const SPOTS = [[1900, 1930], [2260, 1950], [1930, 1550], [2150, 1160], [1850, 2160], [2900, 1560], [800, 1600], [1970, 660], [2100, 560], [2540, 860]];
    const CHAT = ['😊', '💬', '🎵', '👍', '☕', '❄️', '😄'];
    // [겨울왕국] 주민이 마을 ↔ 겨울왕국을 오간다. 겨울왕국 구역·모임 장소·출입구는 지도 크기 대비 비율(발 위치)
    const WKEY = '겨울왕국';
    const WZONES = [
      { f: [0, 0.34, 0.03, 0.5] }, { f: [0.34, 0.66, 0.03, 0.5] }, { f: [0.66, 1, 0.03, 0.5] },
      { f: [0, 0.34, 0.5, 1] }, { f: [0.34, 0.66, 0.5, 1] }, { f: [0.66, 1, 0.5, 1] }
    ];
    const WSPOTS = [[0.5, 0.84], [0.49, 0.67], [0.5, 0.25], [0.66, 0.68], [0.2, 0.7], [0.74, 0.45], [0.3, 0.55]];
    const GATE = { '1': [0.567, 0.972], '겨울왕국': [0.5, 0.036] };
    const OTHER = { '1': WKEY, '겨울왕국': '1' };
    const worlds = {};          // 층별 길찾기 격자(돌아오면 다시 만들지 않음)
    let curKey = null, populated = false;
    const floorKey = () => isMainFloor() ? '1' : (isWinterFloor() ? WKEY : null);
    const hasWinter = () => { const c = state.mapConfigs && state.mapConfigs[WKEY]; return !!(c && c.id); };
    const zonesOf = key => key === WKEY ? WZONES : ZONES;
    const outdoor = key => key === WKEY ? WZONES : ZONES.filter(z => !z.inside && !z.room);
    const here = () => list.filter(v => v.floor === curKey && v.placed === curKey);
    // 겨울왕국에는 전체의 약 30%가 머물도록: 많은 쪽은 자주 떠나고 적은 쪽으로 더 들어온다
    const crowded = key => list.filter(v => v.floor === key).length > list.length * (key === WKEY ? 0.3 : 0.7);

    let list = [], groups = [], cells = [], grid = null, cols = 0, rows = 0, mask = null;
    let groupTimer = 3;
    let botZones = {};
    let newsCool = 0;

    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    function inHouse(x, y) {
      if (curKey !== '1') return false; // 등대의집 건물은 마을에만
      let r = false;
      for (let i = 0, j = HOUSE.length - 1; i < HOUSE.length; j = i++) {
        const a = HOUSE[i], b = HOUSE[j];
        if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r;
      }
      return r;
    }

    // 충돌 지도에서 걸을 수 있는 칸을 만들고, 이어진 구역별로 나눈 뒤 ZONES별 목적지 후보를 모은다
    function buildGrid() {
      const mw = state.currentMapImg.width, mh = state.currentMapImg.height;
      cols = Math.floor(mw / CELL); rows = Math.floor(mh / CELL);
      const free = new Uint8Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = c * CELL + CELL / 2, cy = r * CELL + CELL / 2;
          if (cy < 80 || cy > mh - 20 || cx < 30 || cx > mw - 30) continue;
          const house = inHouse(cx, cy), ax = house ? 12 : 18, ay = house ? 9 : 14;
          let ok = true;
          for (let y = cy - ay; ok && y <= cy + ay; y += 3) {
            for (let x = cx - ax; x <= cx + ax; x += 3) {
              if (mask[y * mw + x] === 1) { ok = false; break; }
            }
          }
          if (ok) free[r * cols + c] = 1;
        }
      }
      const seen = new Uint8Array(cols * rows), comps = [];
      for (let i = 0; i < free.length; i++) {
        if (!free[i] || seen[i]) continue;
        const comp = [i]; seen[i] = 1;
        for (let h = 0; h < comp.length; h++) {
          neighbors(comp[h]).forEach(n => { if (free[n] && !seen[n]) { seen[n] = 1; comp.push(n); } });
        }
        comps.push(comp);
      }
      comps.sort((a, b) => b.length - a.length);
      const main = comps[0] || [];
      // 건물 안에만 있는, 따로 막힌 방 중 가장 넓은 곳
      const room = comps.slice(1).find(q => q.length > 30 && q.every(i => inHouse(center(i).x, center(i).y))) || [];
      grid = new Uint8Array(cols * rows);
      main.forEach(i => grid[i] = 1);
      room.forEach(i => grid[i] = 1);
      cells = main;
      // 안내 챗봇 담당 구역: 건물 안 + 정문 앞 / 마을
      botZones = curKey !== '1' ? {} : {
        inside: main.filter(i => { const p = center(i); return inHouse(p.x, p.y) || (p.x > 1900 && p.x < 2400 && p.y >= 915 && p.y < 1280); }),
        village: main.filter(i => center(i).y >= TOP)
      };

      const hidden = p => !!(state.foregroundMask && state.foregroundMask[Math.floor(p.y) * mw + Math.floor(p.x)] === 1);
      zonesOf(curKey).forEach(z => {
        if (z.f) { z.x0 = z.f[0] * mw; z.x1 = z.f[1] * mw; z.y0 = z.f[2] * mh; z.y1 = z.f[3] * mh; } // 겨울왕국 구역(비율)
        z.cells = z.room ? room : main.filter(i => {
          const p = center(i);
          if (p.x < z.x0 || p.x >= z.x1 || hidden(p)) return false; // 건물 뒤에 가려지는 곳은 목적지에서 제외
          return z.inside ? inHouse(p.x, p.y) : (p.y >= z.y0 && p.y < z.y1);
        });
        if (!z.cells.length) z.cells = main;
      });
    }

    function neighbors(i) {
      const c = i % cols, out = [];
      if (c > 0) out.push(i - 1);
      if (c < cols - 1) out.push(i + 1);
      if (i >= cols) out.push(i - cols);
      if (i < cols * (rows - 1)) out.push(i + cols);
      return out;
    }

    const center = i => ({ x: (i % cols) * CELL + CELL / 2, y: Math.floor(i / cols) * CELL + CELL / 2 });
    const cellAt = (x, y) => Math.floor(y / CELL) * cols + Math.floor(x / CELL);
    const walkable = (x, y) => x >= 0 && y >= 0 && x < cols * CELL && y < rows * CELL && grid[cellAt(x, y)] === 1;

    function nearestCell(x, y) {
      let best = cells[0], bd = Infinity;
      cells.forEach(i => {
        const p = center(i), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    }

    function randomCellNear(v, min, max) {
      const pool = v.zone.cells;
      for (let k = 0; k < 40; k++) {
        const i = pick(pool), p = center(i), d = Math.hypot(p.x - v.x, p.y - v.y);
        if (d >= min && d <= max) return i;
      }
      return pick(pool);
    }

    function lineClear(a, b) {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8);
      for (let k = 1; k <= n; k++) {
        if (!walkable(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n)) return false;
      }
      return true;
    }

    // 너비 우선 탐색으로 길을 찾고, 직선으로 갈 수 있는 구간은 곧게 편다
    function findPath(v, goal) {
      const start = walkable(v.x, v.y) ? cellAt(v.x, v.y) : nearestCell(v.x, v.y);
      const prev = new Int32Array(cols * rows).fill(-1);
      prev[start] = start;
      const q = [start];
      for (let h = 0; h < q.length && prev[goal] < 0; h++) {
        neighbors(q[h]).forEach(n => { if (grid[n] && prev[n] < 0) { prev[n] = q[h]; q.push(n); } });
      }
      if (prev[goal] < 0) return [];
      const raw = [];
      for (let i = goal; i !== start; i = prev[i]) raw.unshift(center(i));
      const path = [];
      let from = { x: v.x, y: v.y }, k = 0;
      while (k < raw.length) {
        let far = k;
        while (far + 1 < raw.length && lineClear(from, raw[far + 1])) far++;
        path.push(raw[far]); from = raw[far]; k = far + 1;
      }
      return path;
    }

    function loadSprite(v, no) {
      v.no = no; v.frames = null;
      v.speed = 35 + (no * 13 % TOTAL) / (TOTAL - 1) * 80; // 캐릭터마다 고유한 걸음 속도(35~115)
      const frames = {};
      let left = 12;
      ['up', 'down', 'left', 'right'].forEach(d => [1, 2, 3].forEach(f => {
        const img = new Image();
        img.onload = () => { frames[d + '_' + f] = img; if (--left === 0 && v.no === no) v.frames = frames; };
        img.src = BASE + String(no).padStart(2, '0') + '/' + d + '_' + f + '.png';
      }));
    }

    function place(v) {
      // 구역 안에서 이미 자리 잡은 사람과 가장 먼 곳을 골라 뭉치지 않게 한다
      let best = null, bd = -1;
      for (let k = 0; k < 12; k++) {
        const p = center(pick(v.zone.cells));
        const d = here().reduce((m, o) => o === v ? m : Math.min(m, Math.hypot(o.x - p.x, o.y - p.y)), 1e9);
        if (d > bd) { bd = d; best = p; }
      }
      Object.assign(v, { x: best.x, y: best.y, path: [], mode: 'rest', wait: rand(0, 3), dir: 'down', anim: 0, group: null, bubble: '', bubbleTime: 0, greetCool: 0, hops: 0, placed: curKey });
    }

    // 시간대별 인원(한국 시각): [시작 시, 끝 시, 최소, 최대]. 표에 없는 09~18시는 지정 인원 전체
    const HOURS = [[0, 5, 0, 0], [5, 6, 2, 3], [6, 9, 4, 7], [18, 22, 4, 7], [22, 24, 2, 3]];
    let period = null;
    function currentPeriod() {
      const h = (new Date().getUTCHours() + 9) % 24;
      return HOURS.find(p => h >= p[0] && h < p[1]) || null;
    }

    // 지금 다닐 인원: MapConfig 탭 J2(1~35, 없으면 전원)를 상한으로 시간대 범위에서 무작위
    function villagerCount() {
      const n = Math.floor(Number(state.villagerCount));
      const max = n >= 1 && n <= TOTAL ? n : TOTAL;
      return period ? Math.min(max, Math.floor(rand(period[2], period[3] + 1))) : max;
    }

    // 인원을 구역별 정원 비율대로 나눈다
    function zoneQuotas(count) {
      const q = ZONES.map(z => Math.floor(z.n * count / TOTAL));
      let left = count - q.reduce((a, b) => a + b, 0);
      ZONES.map((z, i) => ({ i: i, rest: (z.n * count) % TOTAL, tie: Math.random() }))
        .sort((a, b) => b.rest - a.rest || a.tie - b.tie)
        .forEach(o => { if (left > 0) { q[o.i]++; left--; } });
      return q;
    }

    // 이 층의 길찾기 격자로 바꾼다(처음이면 만든다). 층이 바뀌면 모여 있던 무리는 흩어진다
    function useWorld(key) {
      if (curKey !== key) {
        groups.forEach(g => g.members.forEach(v => { v.group = null; if (v.mode === 'group') { v.mode = 'rest'; v.path = []; } }));
        groups = [];
      }
      let w = worlds[key];
      if (!w || w.mask !== state.collisionMask) {
        curKey = key; mask = state.collisionMask;
        buildGrid();
        w = worlds[key] = { mask: mask, grid: grid, cols: cols, rows: rows, cells: cells, botZones: botZones };
      }
      curKey = key;
      ({ mask, grid, cols, rows, cells, botZones } = w);
    }

    // 인원을 정해 마을(구역별 정원)과 겨울왕국(약 4분의 1)에 나눈다. 자리는 그 층을 볼 때 잡는다
    function populate() {
      period = currentPeriod();
      populated = true;
      groups = []; list = [];
      const total = villagerCount(), nW = hasWinter() ? Math.round(total * 0.25) : 0;
      // 캐릭터 순서를 섞어 매번 다른 구역에 배치
      const order = Array.from({ length: TOTAL }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
      const quotas = zoneQuotas(total - nW);
      ZONES.forEach((z, zi) => {
        for (let i = 0; i < quotas[zi] && order.length; i++) {
          const v = { zone: z, floor: '1', placed: null, away: rand(40, 150) };
          loadSprite(v, order.pop());
          list.push(v);
        }
      });
      for (let i = 0; i < nW && order.length; i++) {
        const v = { zone: pick(WZONES), floor: WKEY, placed: null, away: rand(40, 150) };
        loadSprite(v, order.pop());
        list.push(v);
      }
    }

    const gateCell = () => { const g = GATE[curKey]; return nearestCell(g[0] * state.currentMapImg.width, g[1] * state.currentMapImg.height); };

    // 출입구를 지나 다른 곳으로 떠난다(화면에서 사라짐)
    function leave(v) {
      v.fishHole = null; v.fishCatch = 0;
      v.floor = OTHER[v.floor]; v.placed = null; v.group = null; v.path = []; v.mode = 'rest';
      v.zone = pick(outdoor(v.floor)); v.away = rand(40, 150); v.bubbleTime = 0;
    }
    // 다른 곳에 있던 주민이 출입구로 들어와 걸어 들어온다
    function arrive(v) {
      v.floor = curKey; v.zone = pick(outdoor(curKey));
      place(v);
      const c = center(gateCell());
      v.x = c.x; v.y = c.y; v.mode = 'walk';
      v.path = findPath(v, randomCellNear(v, 200, 700));
    }

    // [컬링 응원] 스케이트장 앞쪽(4000 기준 발 위치) 구경 자리
    const CHEER = [[2614, 1025], [2729, 1081], [2845, 1137], [2960, 1194], [3076, 1250], [3191, 1306]];
    let curlSimPrev = false;
    function curlHot() {
      try { const s = CURL._state(); return !!(s.sim || CURL.busy() || (s.st && s.st.throw && Math.abs(Date.now() - (s.st.throw.at || 0)) < 90000)); } catch (e) { return false; }
    }
    function cheerSpot() {
      const used = here().filter(o => o.mode === 'tocheer' || o.mode === 'cheer').map(o => o.cheerAt);
      if (used.length >= 5) return null;
      const free = CHEER.map((c, i) => i).filter(i => used.indexOf(i) < 0);
      if (!free.length) return null;
      const i = pick(free), kk = state.currentMapImg.width / 4000;
      return { i: i, x: CHEER[i][0] * kk, y: CHEER[i][1] * kk };
    }

    // 다음 할 일 정하기
    function decide(v) {
      const r = Math.random();
      // [얼음낚시] 겨울왕국에서는 가끔 빈 얼음 구멍으로 가서 낚시한다
      if (curKey === WKEY && Math.random() < 0.08) {
        try {
          const h = FISH.freeHole(v);
          if (h >= 0) {
            const s = FISH.stand(h), path = findPath(v, nearestCell(s.x, s.y));
            if (path.length) { v.mode = 'tofish'; v.fishHole = h; v.path = path; v.hops = 0; return; }
          }
        } catch (e) { }
      }
      // [튜브 눈썰매] 가끔 썰매장 꼭대기로 올라가 튜브를 탄다(한 번에 2명까지)
      if (curKey === WKEY && Math.random() < 0.07 && here().filter(o => o.mode === 'tosled' || o.mode === 'sled').length < 2) {
        try {
          const s = SLED.vTop(), path = findPath(v, nearestCell(s.x, s.y));
          if (path.length) { v.mode = 'tosled'; v.path = path; v.hops = 0; return; }
        } catch (e) { }
      }
      // [컬링 응원] 컬링을 하고 있으면 스케이트장 앞으로 구경 가서 응원한다(평소에도 아주 가끔 구경)
      if (curKey === WKEY && Math.random() < (curlHot() ? 0.3 : 0.02)) {
        const s = cheerSpot();
        if (s) {
          const path = findPath(v, nearestCell(s.x, s.y));
          if (path.length) { v.mode = 'tocheer'; v.cheerAt = s.i; v.path = path; v.hops = 0; return; }
        }
      }
      // [눈사람 구경] 가끔 근처 눈사람 옆으로 가서 구경한다
      if (curKey === WKEY && Math.random() < 0.05) {
        try {
          const s = SMAN.spotNear(v.x, v.y);
          if (s) { const path = findPath(v, nearestCell(s.x, s.y)); if (path.length) { v.mode = 'tosnow'; v.snowAt = s; v.path = path; v.hops = 0; return; } }
        } catch (e) { }
      }
      // 가끔 다른 사람과 구역을 맞바꿔 멀리 이동(구역별 인원은 유지)
      // [겨울왕국] 가끔 출입구로 걸어가 다른 곳(마을 ↔ 겨울왕국)으로 넘어간다
      if (hasWinter() && !v.zone.room && !v.zone.inside && Math.random() < (crowded(curKey) ? 0.1 : 0.02)) {
        const path = findPath(v, gateCell());
        if (path.length) { v.mode = 'travel'; v.path = path; v.hops = 0; return; }
      }
      if (!v.zone.room && Math.random() < 0.06) {
        const o = pick(here());
        if (!o.zone.room && !o.group) { const z = v.zone; v.zone = o.zone; o.zone = z; }
      }
      if (v.hops > 0 || r < 0.25) {          // 서성이기: 근처를 짧게 오가기
        v.hops = v.hops > 0 ? v.hops - 1 : Math.floor(rand(2, 5));
        v.mode = 'loiter';
        v.path = findPath(v, randomCellNear(v, 24, 90));
      } else if (r < 0.8) {                  // 산책
        v.mode = 'walk';
        v.path = findPath(v, randomCellNear(v, 120, 900));
      } else {                               // 쉬기
        v.mode = 'rest';
        v.wait = rand(3, 8);
        v.dir = pick(['down', 'left', 'right']);
      }
    }

    // 2~4명을 한 장소에 둥글게 모은다
    function formGroup() {
      const mw = state.currentMapImg.width, mh = state.currentMapImg.height;
      const all = curKey === WKEY ? WSPOTS.map(s => [s[0] * mw, s[1] * mh]) : SPOTS;
      const spots = all.filter(s => !groups.some(g => g.spot[0] === s[0] && g.spot[1] === s[1]));
      if (!spots.length) return;
      const spot = pick(spots);
      const c = center(nearestCell(spot[0], spot[1]));
      const free = here().filter(v => !v.group && !v.zone.room && v.mode !== 'travel' && v.mode !== 'tofish' && v.mode !== 'fishing' && !/sled|cheer|snow/.test(v.mode) && Math.hypot(v.x - c.x, v.y - c.y) < 900);
      if (free.length < 2) return;
      free.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
      const members = free.slice(0, Math.min(free.length, Math.floor(rand(2, 5))));
      const g = { spot: spot, x: c.x, y: c.y, time: rand(14, 24), members: members, talk: 1 };
      const start = rand(0, Math.PI * 2);
      members.forEach((v, i) => {
        const a = start + i * Math.PI * 2 / members.length;
        let goal = cellAt(c.x + Math.cos(a) * 46, c.y + Math.sin(a) * 34);
        if (!grid[goal]) goal = nearestCell(c.x, c.y);
        Object.assign(v, { group: g, mode: 'group', path: findPath(v, goal), hops: 0 });
      });
      groups.push(g);
    }

    function face(v, x, y) {
      const dx = x - v.x, dy = y - v.y;
      v.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }

    function step(v, dt) {
      const t = v.path[0];
      const pace = v.speed * (v.mode === 'loiter' ? 0.65 : 1); // 서성일 때는 더 천천히
      const dx = t.x - v.x, dy = t.y - v.y, d = Math.hypot(dx, dy), move = pace * dt;
      face(v, t.x, t.y);
      v.anim += dt * pace / 15; // 걸음 박자도 속도에 맞춤
      if (d <= move) { v.x = t.x; v.y = t.y; v.path.shift(); }
      else { v.x += dx / d * move; v.y += dy / d * move; }
    }

    function update(dt) {
      const key = floorKey();
      if (!key || !state.mapLoaded || !state.collisionMask || !state.currentMapImg) return;
      if (key === WKEY && !hasWinter()) return;
      useWorld(key);
      if (!cells.length) return;
      if (!populated || period !== currentPeriod()) populate(); // 시간대가 바뀌면 인원 다시 정하기
      dt = Math.min(dt, 0.1);
      // 이 층에 있는데 아직 자리가 없는 주민은 자리 잡기
      list.forEach(v => { if (v.floor === curKey && v.placed !== curKey) place(v); });
      // 다른 곳에 있는 주민도 시간이 지나면 출입구로 넘어온다
      if (hasWinter()) list.forEach(v => {
        if (v.floor === curKey) return;
        v.away -= dt;
        if (v.away > 0) return;
        v.away = rand(40, 150);
        if (Math.random() < (crowded(curKey) ? 0.1 : 0.6)) arrive(v);
      });

      groupTimer -= dt;
      if (groupTimer <= 0) { groupTimer = rand(6, 14); if (groups.length < 4) formGroup(); }

      groups = groups.filter(g => {
        g.time -= dt;
        g.talk -= dt;
        const here = g.members.filter(v => !v.path.length);
        if (g.talk <= 0 && here.length > 1) {
          g.talk = rand(1.5, 3);
          const v = pick(here); v.bubble = pick(CHAT); v.bubbleTime = 1.8;
        }
        if (g.time > 0) return true;
        g.members.forEach(v => { v.group = null; v.mode = 'rest'; v.wait = rand(0, 2); v.path = []; });
        return false;
      });

      if (curKey === WKEY) { // [컬링 응원] 스톤이 멈추면 구경꾼이 함께 환호
        let simNow = false;
        try { simNow = !!CURL._state().sim; } catch (e) { }
        if (curlSimPrev && !simNow) here().forEach(o => { if (o.mode === 'cheer') { o.bubble = pick(['🎉', '👏', '🙌', '😮']); o.bubbleTime = 2; } });
        curlSimPrev = simNow;
      }
      newsCool -= dt;
      const me = state.avatar, meX = me.x + 32, meY = me.y + 90;
      here().forEach(v => {
        v.bubbleTime -= dt; v.greetCool -= dt;
        // 내 캐릭터가 다가오면 멈춰 서서 인사
        if (v.reply) { v.reply.t -= dt; if (v.reply.t <= 0) { if (!(v.bubbleTime > 0 && v.bubble.length > 3)) { v.bubble = v.reply.e; v.bubbleTime = 2.5; } v.reply = null; } } // 소식 말풍선은 덮지 않음
        if (v.mode !== 'sled' && v.greetCool <= 0 && Math.hypot(meX - v.x, meY - v.y) < 85) { // 썰매 타는 중엔 인사 안 함
          v.greetCool = 20;
          if (newsCool <= 0) { newsCool = 12; v.greet = 6; v.bubble = GUIDE.newsLine(); v.bubbleTime = 6; } // 소식 전하기
          else { v.greet = 2.5; v.bubble = '👋'; v.bubbleTime = 2.5; }
        }
        if (v.greet > 0) { v.greet -= dt; v.anim = 0; face(v, meX, meY); return; }

        if (v.path.length) { step(v, dt); return; }
        v.anim = 0;
        if (v.mode === 'travel') { leave(v); return; } // 출입구 도착 → 넘어감
        if (v.mode === 'tosled') { // [튜브 눈썰매] 꼭대기 도착 → 튜브 타고 내려가기
          const s = SLED.vTop();
          if (Math.hypot(s.x - v.x, s.y - v.y) > 70) { v.mode = 'rest'; v.wait = 1; return; }
          v.mode = 'sled'; SLED.vBegin(v); v.bubble = '😆'; v.bubbleTime = 1.5;
        }
        if (v.mode === 'sled') {
          if (SLED.vStep(v, dt)) return;
          v.mode = 'rest'; v.wait = rand(1.5, 3); v.bubble = pick(['😆', '🙌', '😄', '🤩']); v.bubbleTime = 2;
          return;
        }
        if (v.mode === 'tosnow') { v.mode = 'snowlook'; v.wait = rand(4, 8); v.bubble = pick(['😊', '⛄', '👍', '😄', '🥰']); v.bubbleTime = 2.2; } // [눈사람 구경]
        if (v.mode === 'snowlook') { if (v.snowAt) face(v, v.snowAt.mx, v.snowAt.my); v.wait -= dt; if (v.wait <= 0) { v.snowAt = null; decide(v); } return; }
        if (v.mode === 'tocheer') { v.mode = 'cheer'; v.wait = rand(25, 50); v.cheerNext = rand(0.5, 2); } // [컬링 응원] 구경 자리 도착
        if (v.mode === 'cheer') {
          const c = CURL._toScreen(560, 0), hot = curlHot(); face(v, c.x, c.y);
          v.cheerNext -= dt;
          if (v.cheerNext <= 0) {
            v.cheerNext = hot ? rand(1.5, 4) : rand(5, 10);
            if (hot || Math.random() < 0.4) { v.bubble = pick(hot ? ['👏', '🙌', '📣', '😮', '🔥', '🥌'] : ['🥌', '⛸️', '😊']); v.bubbleTime = 1.6; }
          }
          v.wait -= hot ? dt : dt * 2; // 경기가 없으면 더 일찍 떠난다
          if (v.wait <= 0) { v.cheerAt = null; decide(v); }
          return;
        }
        if (v.mode === 'tofish') { // [얼음낚시] 구멍 옆 도착
          const s = FISH.stand(v.fishHole);
          if (Math.hypot(s.x - v.x, s.y - v.y) > 40) { v.fishHole = null; v.mode = 'rest'; v.wait = 1; return; }
          v.x = s.x; v.y = s.y; v.mode = 'fishing'; v.wait = rand(25, 70); v.fishNext = rand(5, 14); v.fishPh = Math.random() * 9;
        }
        if (v.mode === 'fishing') {
          if (v.fishHole === null || v.fishHole === undefined) { v.mode = 'rest'; v.wait = 1; return; }
          const c = FISH.hole(v.fishHole); face(v, c.x, c.y);
          if (v.fishCatch > 0) v.fishCatch -= dt;
          v.fishNext -= dt;
          if (v.fishNext <= 0) {
            v.fishNext = rand(8, 20);
            if (Math.random() < 0.6) { v.fishKind = FISH.randomKind(); v.fishCatch = 2.6; v.bubble = v.fishKind.junk ? '😅' : (v.fishKind.gold ? '🤩' : '😄'); v.bubbleTime = 2.2; }
          }
          v.wait -= dt;
          if (v.wait <= 0) { v.fishHole = null; v.fishCatch = 0; decide(v); }
          return;
        }
        if (v.mode === 'group') { face(v, v.group.x, v.group.y); return; }
        if (v.mode === 'walk' || v.mode === 'loiter') {
          v.mode = 'rest'; v.wait = v.hops > 0 ? rand(0.4, 1.8) : rand(1, 4);
          return;
        }
        v.wait -= dt;
        if (v.wait <= 0) decide(v);
      });
    }

    // 기존 캐릭터와 같은 방식으로 건물 뒤/앞, 분수대 뒤/앞을 나눠 그린다
    function draw(filterBehind, fountainSort) {
      if (!curKey || floorKey() !== curKey) return;
      if (mask !== state.collisionMask || !state.currentMapImg) return;
      const mapW = state.currentMapImg.width;
      here().sort((a, b) => a.y - b.y).forEach(v => {
        if (!v.frames) return;
        const x = v.x - 32, y = v.y - 90;
        if (shouldSkipForFountain(x, y, fountainSort)) return;
        const behind = OCC.needs(v.x, v.y); // [입체 가림]
        if (behind !== filterBehind) return;
        const end = behind ? OCC.begin(v.x, v.y) : null;
        const moving = v.path.length && !(v.greet > 0);
        const f = moving ? [1, 2, 3, 2][Math.floor(v.anim) % 4] : 2;
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath(); ctx.ellipse(v.x, v.y - 2, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(v.frames[v.dir + '_' + f], x, y, 64, 96);
        if (end) end();
      });
    }

    function drawBubbles() {
      if (!curKey || floorKey() !== curKey) return;
      if (mask !== state.collisionMask) return;
      ctx.save();
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      here().forEach(v => {
        if (!v.frames || !(v.bubbleTime > 0)) return;
        if (v.bubble.length > 3) { // 소식 한 줄: 둥근 상자
          ctx.font = "bold 13px 'Noto Sans KR', sans-serif";
          const w = Math.min(320, ctx.measureText(v.bubble).width + 24), y = v.y - 112;
          ctx.fillStyle = 'rgba(255,255,255,0.97)';
          ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2;
          roundRect(ctx, v.x - w / 2, y - 15, w, 30, 12); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(v.x - 6, y + 15); ctx.lineTo(v.x + 6, y + 15); ctx.lineTo(v.x, y + 22); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.fillText(v.bubble, v.x, y + 1, w - 16);
          ctx.font = '18px sans-serif';
          return;
        }
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath(); ctx.arc(v.x, v.y - 102, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText(v.bubble, v.x, v.y - 101);
      });
      ctx.restore();
    }

    // 네비게이션 지도에 초록색 점으로 표시
    function drawMini(m, offsetX, offsetY, scale) {
      if (!curKey || floorKey() !== curKey) return;
      if (mask !== state.collisionMask) return;
      m.fillStyle = '#22c55e';
      m.strokeStyle = '#ffffff';
      m.lineWidth = 1;
      here().forEach(v => {
        m.beginPath();
        m.arc(offsetX + v.x * scale, offsetY + (v.y - 42) * scale, 3, 0, Math.PI * 2);
        m.fill();
        m.stroke();
      });
    }

    // [안내 챗봇] 정해진 동선 대신 담당 구역을 자유롭게 다닌다(파랑: 건물 안·정문, 빨강: 마을)
    let welcomed = false, welcomeWait = 3;

    // 챗봇 한 대를 움직인다. 길찾기 준비 전이면 false(기존 동선 사용)
    function roam(bot, dt, zone) {
      if (!grid || mask !== state.collisionMask || !botZones[zone] || !botZones[zone].length) return false;
      if (state.currentFloor !== 1 && state.currentFloor !== '1') return false;
      dt = Math.min(dt, 0.1);
      let r = bot.roam;
      if (!r || r.mask !== mask) {
        const p = center(pick(botZones[zone]));
        r = bot.roam = { mask: mask, x: p.x, y: p.y, path: [], wait: rand(0.5, 2), dir: 'down', welcome: 0, repath: 0 };
      }
      if (r.welcome > 0) {                       // 처음 온 방문자 마중: 내 위치로 빠르게 이동
        r.welcome -= dt; r.repath -= dt;
        if (r.repath <= 0) { r.repath = 1; r.path = findPath(r, nearestCell(state.avatar.x + 32, state.avatar.y + 90)); }
      } else if (!r.path.length) {
        r.wait -= dt;
        if (r.wait <= 0) {
          const pool = botZones[zone];
          let goal = pick(pool);
          for (let k = 0; k < 30; k++) {
            const i = pick(pool), p = center(i), d = Math.hypot(p.x - r.x, p.y - r.y);
            if (d >= 150 && d <= 800) { goal = i; break; }
          }
          r.path = findPath(r, goal);
          r.wait = rand(1.5, 4);
        }
      }
      if (r.path.length) {
        const t = r.path[0], dx = t.x - r.x, dy = t.y - r.y, d = Math.hypot(dx, dy), move = (r.welcome > 0 ? 140 : 55) * dt;
        face(r, t.x, t.y);
        if (d <= move) { r.x = t.x; r.y = t.y; r.path.shift(); }
        else { r.x += dx / d * move; r.y += dy / d * move; }
        bot.animTimer += dt;
        if (bot.animTimer >= 0.25) { bot.animTimer = 0; bot.animFrame = bot.animFrame === 1 ? 2 : 1; }
      }
      bot.x = r.x - 32; bot.y = r.y - 90; bot.direction = r.dir;
      return true;
    }

    // 입장 후 한 번, 가까운 챗봇이 다가와 인사한다
    function welcome(dt) {
      const bots = [state.aiBot, state.aiBot2].filter(b => b && b.active && b.roam);
      if (!bots.length) return;
      const dist = b => Math.hypot(state.avatar.x - b.x, state.avatar.y - b.y);
      if (!welcomed) {
        welcomeWait -= dt;
        if (welcomeWait > 0) return;
        welcomed = true;
        const b = bots.slice().sort((a, c) => dist(a) - dist(c))[0];
        b.roam.welcome = 25; b.roam.repath = 0;
      }
      bots.forEach(b => {
        if (b.roam.welcome > 0 && dist(b) < 85) {
          b.greetUntil = Date.now() + 6000;
          b.roam.welcome = 0; b.roam.path = []; b.roam.wait = 2;
        }
      });
    }

    // [방문자 길잡이] 길찾기 격자를 내 캐릭터 안내에도 빌려준다(발 위치 기준 좌표)
    const nav = {
      ready: () => !!grid && mask === state.collisionMask && !!cells.length && (state.currentFloor === 1 || state.currentFloor === '1'),
      walkable: (x, y) => walkable(x, y),
      nearest: (x, y) => { const p = center(nearestCell(x, y)); return [p.x, p.y]; },
      path: (fx, fy, tx, ty) => findPath({ x: fx, y: fy }, walkable(tx, ty) ? cellAt(tx, ty) : nearestCell(tx, ty))
    };

    // 내 이모티콘에 근처 주민이 따라 반응
    const REPLY = { '👋': ['👋', '😊'], '😊': ['😊', '😄'], '👍': ['👍', '😄'], '👏': ['👏', '🎵'], '❤️': ['❤️', '😊'], '😂': ['😂', '😄'] };
    function react(x, y, e) {
      here().forEach(v => {
        if (!v.frames || Math.hypot(v.x - x, v.y - y) > 240 || Math.random() > 0.65) return;
        v.reply = { e: pick(REPLY[e] || ['😊']), t: rand(0.3, 1.3) };
      });
    }

    return { nav: nav, react: react, roam: roam, welcome: welcome, update: update, draw: draw, drawBubbles: drawBubbles, drawMini: drawMini, _list: () => (curKey && floorKey() === curKey ? here() : []), _all: () => list };
  })();

  function updateAIBot(dt) {
    const bot = state.aiBot;
    if (!bot || !bot.active || !bot.waypoints || bot.waypoints.length < 2) return;

    const av = state.avatar;
    const distToPlayer = Math.hypot(av.x - bot.x, av.y - bot.y);

    // 플레이어 감지범위(80px 내) 근접 시 이동 멈춤 및 정지 상태 전환
    if (distToPlayer < 80) {
      bot.isPaused = true;
      // 플레이어를 바라보도록 방향 설정
      const dx = av.x - bot.x;
      const dy = av.y - bot.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        bot.direction = dx > 0 ? 'right' : 'left';
      } else {
        bot.direction = dy > 0 ? 'down' : 'up';
      }
      return;
    }

    bot.isPaused = false;
    if (VILLAGERS.roam(bot, dt, 'inside')) return; // 자유 동선
    const targetWp = bot.waypoints[bot.waypointIdx];
    if (!targetWp) return;

    const dx = targetWp.x - bot.x;
    const dy = targetWp.y - bot.y;
    const dist = Math.hypot(dx, dy);

    // 웨이포인트 노드 도달 시 다음 노드로 전환 (끝점 도달 시 반대 방향 전환)
    if (dist < 10) {
      if (bot.forward) {
        if (bot.waypointIdx >= bot.waypoints.length - 1) {
          bot.forward = false;
          bot.waypointIdx = bot.waypoints.length - 2;
        } else {
          bot.waypointIdx++;
        }
      } else {
        if (bot.waypointIdx <= 0) {
          bot.forward = true;
          bot.waypointIdx = 1;
        } else {
          bot.waypointIdx--;
        }
      }
      return;
    }

    // 이동 속도 및 방향 설정
    const moveDist = bot.speed * 60 * dt;
    const vx = (dx / dist) * moveDist;
    const vy = (dy / dist) * moveDist;

    bot.x += vx;
    bot.y += vy;

    if (Math.abs(dx) > Math.abs(dy)) {
      bot.direction = dx > 0 ? 'right' : 'left';
    } else {
      bot.direction = dy > 0 ? 'down' : 'up';
    }

    // 걸음 애니메이션 프레임 스위칭
    bot.animTimer += dt;
    if (bot.animTimer >= 0.25) {
      bot.animTimer = 0;
      bot.animFrame = bot.animFrame === 1 ? 2 : 1;
    }
  }

  // [신규] AI봇2 순찰 이동 및 플레이어 접근 감지 엔진 (빨간 동선)
  function updateAIBot2(dt) {
    const bot = state.aiBot2;
    if (!bot || !bot.active || !bot.waypoints || bot.waypoints.length < 2) return;

    const av = state.avatar;
    const distToPlayer = Math.hypot(av.x - bot.x, av.y - bot.y);

    if (distToPlayer < 80) {
      bot.isPaused = true;
      const dx = av.x - bot.x;
      const dy = av.y - bot.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        bot.direction = dx > 0 ? 'right' : 'left';
      } else {
        bot.direction = dy > 0 ? 'down' : 'up';
      }
      return;
    }

    bot.isPaused = false;
    if (VILLAGERS.roam(bot, dt, 'village')) return; // 자유 동선
    const targetWp = bot.waypoints[bot.waypointIdx];
    if (!targetWp) return;

    const dx = targetWp.x - bot.x;
    const dy = targetWp.y - bot.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 10) {
      if (bot.forward) {
        if (bot.waypointIdx >= bot.waypoints.length - 1) {
          bot.forward = false;
          bot.waypointIdx = bot.waypoints.length - 2;
        } else {
          bot.waypointIdx++;
        }
      } else {
        if (bot.waypointIdx <= 0) {
          bot.forward = true;
          bot.waypointIdx = 1;
        } else {
          bot.waypointIdx--;
        }
      }
      return;
    }

    const moveDist = bot.speed * 60 * dt;
    bot.x += (dx / dist) * moveDist;
    bot.y += (dy / dist) * moveDist;

    if (Math.abs(dx) > Math.abs(dy)) {
      bot.direction = dx > 0 ? 'right' : 'left';
    } else {
      bot.direction = dy > 0 ? 'down' : 'up';
    }

    bot.animTimer += dt;
    if (bot.animTimer >= 0.25) {
      bot.animTimer = 0;
      bot.animFrame = bot.animFrame === 1 ? 2 : 1;
    }
  }

  // [신규] AI봇 캐릭터 및 말풍선 렌더링 엔진
  function drawAIBot(filterBehind = null, fountainSort = null) {
    const bot = state.aiBot;
    if (!bot || !bot.active) return;
    if (shouldSkipForFountain(bot.x, bot.y, fountainSort)) return;

    // 건물 벽 뒤/앞 필터링 체크
    if (filterBehind !== null && state.currentMapImg) {
      const mapW = state.currentMapImg.width;
      const px = Math.floor(bot.x + 32);
      const py = Math.floor(bot.y + 90);
      const isBehind = OCC.needs(px, py); // [입체 가림]
      if (isBehind !== filterBehind) return;
    }

    // 1. AI봇 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(bot.x + 32, bot.y + 88, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. AI봇 스프라이트 렌더링
    let drawn = false;
    if (bot.bitmaps && bot.bitmaps[bot.direction] && bot.bitmaps[bot.direction][bot.animFrame]) {
      const img = bot.bitmaps[bot.direction][bot.animFrame];
      if (img && img.complete) {
        ctx.drawImage(img, bot.x, bot.y, 64, 96);
        drawn = true;
      }
    }

    // 비트맵 미로드 시 가이드 더미 원형 박스 렌더링
    if (!drawn) {
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(bot.x + 32, bot.y + 48, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // 3. AI봇 상시 말풍선 (맨 위에만 표기)
    if (!filterBehind) {
      // 상시 말풍선 & F키 안내
      ctx.font = '500 13px "Inter", sans-serif';
      ctx.textAlign = 'center';
      let speechMsg = bot.speechText;
      let isPrompt = false;

      if (bot.isPaused) {
        speechMsg = "💡 [F] 키를 눌러 AI 어시스턴트와 대화해보세요!";
        isPrompt = true;
      }

      if (bot.greetUntil > Date.now()) { speechMsg = '어서 오세요! 궁금한 점은 저에게 물어보세요 😊'; isPrompt = false; }

      const msgW = ctx.measureText(speechMsg).width + 24;
      const bX = bot.x + 32;
      const bY = bot.y - 25;

      ctx.fillStyle = isPrompt ? 'rgba(37, 99, 235, 0.95)' : 'rgba(255, 255, 255, 0.95)';
      roundRect(ctx, bX - msgW / 2, bY - 24, msgW, 30, 10);
      ctx.fill();
      ctx.strokeStyle = isPrompt ? '#93c5fd' : '#2563eb';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 말풍선 꼬리표
      ctx.beginPath();
      ctx.moveTo(bX - 6, bY + 6);
      ctx.lineTo(bX + 6, bY + 6);
      ctx.lineTo(bX, bY + 12);
      ctx.closePath();
      ctx.fillStyle = isPrompt ? 'rgba(37, 99, 235, 0.95)' : 'rgba(255, 255, 255, 0.95)';
      ctx.fill();

      // 글자
      ctx.fillStyle = isPrompt ? '#ffffff' : '#0f172a';
      ctx.fillText(speechMsg, bX, bY - 9);
    }
  }

  // [신규] AI봇2 캐릭터 및 말풍선 렌더링 엔진 (빨간 동선)
  function drawAIBot2(filterBehind = null, fountainSort = null) {
    const bot = state.aiBot2;
    if (!bot || !bot.active) return;
    if (shouldSkipForFountain(bot.x, bot.y, fountainSort)) return;

    if (filterBehind !== null && state.currentMapImg) {
      const mapW = state.currentMapImg.width;
      const px = Math.floor(bot.x + 32);
      const py = Math.floor(bot.y + 90);
      const isBehind = OCC.needs(px, py); // [입체 가림]
      if (isBehind !== filterBehind) return;
    }

    // 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(bot.x + 32, bot.y + 88, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 스프라이트
    let drawn = false;
    if (bot.bitmaps && bot.bitmaps[bot.direction] && bot.bitmaps[bot.direction][bot.animFrame]) {
      const img = bot.bitmaps[bot.direction][bot.animFrame];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, bot.x, bot.y, 64, 96);
        drawn = true;
      }
    }
    if (!drawn) {
      // 이미지 로드 전 임시 표시 (빨간 원)
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bot.x + 32, bot.y + 48, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // 말풍선
    if (!filterBehind) {
      ctx.font = '500 13px "Inter", sans-serif';
      ctx.textAlign = 'center';
      let speechMsg = bot.speechText;
      let isPrompt = false;

      if (bot.isPaused) {
        speechMsg = "💡 [F] 키를 눌러 AI 어시스턴트와 대화해보세요!";
        isPrompt = true;
      }

      if (bot.greetUntil > Date.now()) { speechMsg = '어서 오세요! 궁금한 점은 저에게 물어보세요 😊'; isPrompt = false; }

      const msgW = ctx.measureText(speechMsg).width + 24;
      const bX = bot.x + 32;
      const bY = bot.y - 25;

      ctx.fillStyle = isPrompt ? 'rgba(220, 38, 38, 0.95)' : 'rgba(255, 255, 255, 0.95)';
      roundRect(ctx, bX - msgW / 2, bY - 24, msgW, 30, 10);
      ctx.fill();
      ctx.strokeStyle = isPrompt ? '#fca5a5' : '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bX - 6, bY + 6);
      ctx.lineTo(bX + 6, bY + 6);
      ctx.lineTo(bX, bY + 12);
      ctx.closePath();
      ctx.fillStyle = isPrompt ? 'rgba(220, 38, 38, 0.95)' : 'rgba(255, 255, 255, 0.95)';
      ctx.fill();

      ctx.fillStyle = isPrompt ? '#ffffff' : '#0f172a';
      ctx.fillText(speechMsg, bX, bY - 9);
    }
  }

  /* ════════════════════════════════════════════════════════════
     [하늘 연출] 1층 야외 지도: 실제 날씨(눈·비) + 밤 불빛 + 등대 빛
     - 날씨: Open-Meteo 현재 날씨(15분 갱신). MapConfig 탭 K2(자동/눈/함박눈/비/끄기)가 우선
     - 눈·비는 등대의집 건물 안에는 그리지 않는다. 불빛·등대 빛은 밤 지도에서만
     - 방문자 기기에서만 그린다(서버 통신은 날씨 조회뿐)
  ════════════════════════════════════════════════════════════ */
  const SKYFX = (function () {
    const HOUSE = [[1278, 329], [1606, 329], [1606, 184], [1752, 184], [1752, 84], [2295, 84], [2295, 138], [2540, 138], [2975, 673], [2975, 915], [1278, 915]];
    const LIGHTHOUSE = [428, 150];
    // 밤 지도 그림 속 가로등 [x, y]
    const LAMPS = [[258, 192], [554, 128], [768, 168], [902, 300], [276, 360], [60, 416], [866, 550], [126, 800], [696, 810], [2978, 396], [2962, 620], [3052, 794], [3374, 732], [3410, 896], [2438, 900], [2732, 904], [3090, 894], [490, 1020], [866, 1024], [1444, 1026], [766, 1160], [1416, 1160], [2376, 1204], [3414, 1236], [62, 1388], [346, 1430], [658, 1436], [618, 1518], [1032, 1404], [1214, 1408], [1344, 1534], [2254, 1344], [2472, 1524], [3266, 1410], [2620, 1740], [2806, 1676], [1404, 1960], [1604, 1950], [2166, 2018], [3112, 1814], [3506, 2026], [236, 2236], [772, 2304]];
    // 노점·출입문의 넓은 온기 [x, y, 반지름]
    const WARM = [[2140, 1650, 150], [2300, 1740, 150], [2496, 1830, 130], [1620, 1640, 120], [1126, 1440, 130], [1616, 1440, 140], [2980, 1380, 140]];
    // [겨울왕국 불빛] 지도 4000x2667 기준 좌표(지도 크기가 다르면 비율로 맞춤)
    const W_LAMPS = [[1769, 67], [2246, 65], [1213, 1283], [1183, 1330], [1248, 1332], [2785, 1232], [2745, 1280], [2812, 1283],
      [1940, 1660], [1912, 1710], [1983, 1712], [1742, 1920], [167, 1879], [965, 2322]]; // 가로등 갓
    const W_ARCH = [[2099, 352], [1875, 373], [1854, 379], [1966, 385], [2181, 392], [2272, 397], [2186, 404], [1796, 403], [2207, 409], [1779, 412]]; // 아치 전구
    const W_STALL = [[3160, 1595, 1], [2948, 1626, 1], [3066, 1623, 0], [3057, 1641, 0], [2993, 1651, 1], [3031, 1653, 1], [2881, 1659, 0], [2941, 1670, 0], [2862, 1676, 0], [2887, 1682, 0], [2945, 1702, 1], [2864, 1697, 0], [2873, 1703, 0], [2827, 1715, 0], [2814, 1755, 0], [2869, 1774, 0], [2669, 1783, 0], [2841, 1790, 0], [2732, 1791, 0], [2671, 1798, 0], [2828, 1794, 0], [2670, 1806, 0], [2636, 1813, 0], [2736, 1822, 1], [2606, 1843, 0], [2642, 1842, 0], [2531, 1845, 0], [2541, 1848, 0], [2558, 1857, 0], [2617, 1914, 0], [2488, 1988, 0], [2461, 1987, 0], [2471, 1994, 0]]; // 노점 전구(1=가게 안 불빛)
    const W_TREE = [[1966, 2095], [1982, 2107], [1994, 2116], [2034, 2115], [2007, 2120], [1938, 2146], [2062, 2153], [1951, 2169], [2058, 2169], [2051, 2185], [1974, 2190], [2007, 2204], [2042, 2198], [2033, 2203], [1931, 2223], [1905, 2221], [1991, 2229], [2092, 2230], [1956, 2240], [1927, 2239], [2089, 2254], [1978, 2257], [1990, 2264], [2086, 2263], [2007, 2271], [2078, 2273], [2094, 2272], [2027, 2277], [2106, 2273], [2061, 2279], [1901, 2296]]; // 트리 전구
    const W_STAR = [1998, 2013], W_TREE_C = [2000, 2190];
    // [저녁 조명] 지도 4000x2667 기준: 매표소·안내판·썰매 대여소·스케이트 대여소·얼음성 입구에 번지는 은은한 노란 빛 [x, y, 반지름, 세기]
    const W_SOFT = [[2428, 500, 150, 0.30], [1568, 480, 130, 0.22], [568, 1140, 160, 0.28], [3668, 1140, 160, 0.28], [1912, 1400, 210, 0.14]];
    const TREE_COLORS = ['255, 215, 120', '255, 90, 90', '120, 255, 150', '120, 180, 255', '255, 160, 230'];
    const sprites = {};
    // 색 있는 빛 방울(가운데 흰빛 → 색 → 투명)
    function dot(rgb) {
      if (sprites[rgb]) return sprites[rgb];
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255, 255, 255, 1)'); r.addColorStop(0.18, 'rgba(' + rgb + ', 0.95)');
      r.addColorStop(0.5, 'rgba(' + rgb + ', 0.28)'); r.addColorStop(1, 'rgba(' + rgb + ', 0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      return (sprites[rgb] = c);
    }
    // 눈 위에서도 보이도록 덧칠하는 따뜻한 빛 번짐
    function halo() {
      if (sprites.halo) return sprites.halo;
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255, 196, 90, 0.85)'); r.addColorStop(0.4, 'rgba(255, 170, 60, 0.35)'); r.addColorStop(1, 'rgba(255, 160, 50, 0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
      return (sprites.halo = c);
    }
    // 불빛 둘레에 넓게 번지는 따뜻한 빛(더하기 합성용): 가운데 노랑 → 주황 → 투명
    function wide() {
      if (sprites.wide) return sprites.wide;
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255, 200, 110, 1)'); r.addColorStop(0.35, 'rgba(255, 160, 60, 0.5)'); r.addColorStop(1, 'rgba(255, 140, 40, 0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
      return (sprites.wide = c);
    }
    const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // 자리마다 고정된 난수

    function winterLights(camX, camY, vW, vH) {
      const m = state.currentMapImg;
      if (!m) return;
      const k = m.width / 4000, t = performance.now() / 1000;
      const seen = (x, y, r) => x + r > camX && x - r < camX + vW && y + r > camY && y - r < camY + vH;
      const put = (img, x, y, r, a) => { x *= k; y *= k; r *= k; if (!seen(x, y, r) || a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(img, x - r, y - r, r * 2, r * 2); };
      // [겨울왕국 낮 고정] 겨울왕국은 시간과 상관없이 항상 낮처럼 밝게 보인다(국장님 결정 2026-12-18). 다시 저녁 분위기를 쓰려면 false로 바꾼다.
      const WINTER_ALWAYS_DAY = true;
      const kst = new Date(Date.now() + 9 * 3600000).getUTCHours(), night = !WINTER_ALWAYS_DAY && (kst >= 18 || kst < 6);
      ctx.save();
      // 밤(18~06시)에는 겨울왕국에 따뜻한 저녁빛(와인빛 어둠)을 깔고, 노란 불빛이 넓게 번지게 한다 (2026-12-18: 차가운 푸른빛 → 따뜻한 어둠)
      if (night) { ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(55, 8, 28, 0.50)'; ctx.fillRect(camX, camY, vW, vH); }
      // ① 빛 번짐(덧칠): 흰 눈 위에서도 노랗게 번져 보인다
      const h = halo(), boost = night ? 1.35 : 1;
      ctx.globalCompositeOperation = 'source-over';
      W_LAMPS.forEach((p, i) => put(h, p[0], p[1], 120, (0.30 + 0.05 * Math.sin(t * 2.1 + i)) * boost));
      W_STALL.forEach((p, i) => { if (p[2]) put(h, p[0], p[1], 90, (0.22 + 0.04 * Math.sin(t * 1.7 + i)) * boost); });
      put(h, W_TREE_C[0], W_TREE_C[1], 230, (0.22 + 0.04 * Math.sin(t * 1.3)) * boost);
      put(h, W_STAR[0], W_STAR[1], 130, (0.40 + 0.1 * Math.sin(t * 3)) * boost);
      // ② 밝은 심지(더하기 합성): 반짝임
      ctx.globalCompositeOperation = 'lighter';
      // 밤에는 불빛 둘레를 노랗게 넓게 밝힌다(은은하게, 살짝 일렁임)
      if (night) {
        const wd = wide();
        W_LAMPS.forEach((p, i) => put(wd, p[0], p[1], 190, 0.34 + 0.04 * Math.sin(t * 1.6 + i)));
        W_STALL.forEach((p, i) => { if (p[2]) put(wd, p[0], p[1], 150, 0.26 + 0.03 * Math.sin(t * 1.4 + i)); });
        W_SOFT.forEach((p, i) => put(wd, p[0], p[1], p[2], p[3] + 0.03 * Math.sin(t * 1.3 + i * 2)));
        put(wd, W_TREE_C[0], W_TREE_C[1], 300, 0.30 + 0.04 * Math.sin(t * 1.2));
      }
      const warm = dot('255, 200, 110');
      W_LAMPS.forEach((p, i) => put(warm, p[0], p[1], 48, 0.75 + 0.12 * Math.sin(t * 2.3 + i * 1.7) + 0.05 * Math.sin(t * 11 + i)));
      W_ARCH.forEach((p, i) => put(warm, p[0], p[1], 20, 0.45 + 0.45 * Math.sin(t * 3.2 + i * 1.9)));
      W_STALL.forEach((p, i) => put(warm, p[0], p[1], p[2] ? 40 : 18, p[2] ? 0.55 + 0.1 * Math.sin(t * 1.9 + i) : 0.4 + 0.45 * Math.sin(t * 2.8 + i * 2.3)));
      // 트리 전구: 색이 천천히 바뀌며 깜빡인다
      W_TREE.forEach((p, i) => {
        const col = TREE_COLORS[(i + Math.floor(t * 0.8 + rnd(i) * 5)) % TREE_COLORS.length];
        put(dot(col), p[0], p[1], 22, 0.55 + 0.45 * Math.sin(t * (2.2 + rnd(i) * 2.5) + i));
      });
      // 별: 빛 기둥이 천천히 돌며 빛난다
      const sx = W_STAR[0] * k, sy = W_STAR[1] * k;
      if (seen(sx, sy, 200 * k)) {
        ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.35);
        for (let r = 0; r < 8; r++) {
          const len = (r % 2 ? 70 : 125) * k * (0.9 + 0.1 * Math.sin(t * 2.6 + r)), w = (r % 2 ? 4 : 6) * k;
          const g = ctx.createLinearGradient(0, 0, len, 0);
          g.addColorStop(0, 'rgba(255, 240, 180, 0.75)'); g.addColorStop(1, 'rgba(255, 220, 120, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(len, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
          ctx.rotate(Math.PI / 4);
        }
        ctx.restore();
        put(dot('255, 225, 140'), W_STAR[0], W_STAR[1], 60, 0.85 + 0.15 * Math.sin(t * 3.4));
      }
      // 트리 주변 반짝이 가루
      for (let i = 0; i < 18; i++) {
        const ph = (t * 0.45 + rnd(i + 50)) % 1, a = Math.sin(ph * Math.PI);
        const x = W_TREE_C[0] + (rnd(i + 10) - 0.5) * 300, y = W_TREE_C[1] + 60 - ph * 260 + (rnd(i + 30) - 0.5) * 120;
        put(dot(i % 3 ? '255, 235, 170' : '200, 230, 255'), x, y, 9, a * 0.9);
      }
      ctx.restore();
    }
    const SNOW_CODES = [71, 73, 75, 77, 85, 86], HEAVY_SNOW = [73, 75, 86];
    const HEAVY_RAIN = [63, 65, 67, 81, 82, 95, 96, 99];

    let code = null, fetchedAt = 0, last = 0, prevCam = null, drops = [], dropsKind = '', glow = null;

    const isFloor1 = () => state.currentFloor === 1 || state.currentFloor === '1';

    function refresh() {
      if (Date.now() - fetchedAt < 15 * 60 * 1000) return;
      fetchedAt = Date.now();
      fetch('https://api.open-meteo.com/v1/forecast?latitude=36.9176&longitude=127.2078&current=weather_code&timezone=Asia%2FSeoul')
        .then(r => r.json())
        .then(d => { code = d.current.weather_code; })
        .catch(() => { code = null; }); // 날씨를 못 받으면 눈·비 없음
    }

    // 지금 내릴 것: { snow | rain, heavy } 또는 null
    function kind() {
      const set = String(state.weatherFx || '').trim();
      if (set === '끄기') return null;
      if (set === '눈') return { type: 'snow', heavy: false };
      if (set === '함박눈') return { type: 'snow', heavy: true };
      if (set === '비') return { type: 'rain', heavy: false };
      if (SNOW_CODES.indexOf(code) >= 0) return { type: 'snow', heavy: HEAVY_SNOW.indexOf(code) >= 0 };
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return { type: 'rain', heavy: HEAVY_RAIN.indexOf(code) >= 0 };
      return null;
    }

    function glowSprite() {
      if (glow) return glow;
      glow = document.createElement('canvas');
      glow.width = glow.height = 128;
      const g = glow.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255, 205, 120, 1)');
      r.addColorStop(0.35, 'rgba(255, 170, 70, 0.45)');
      r.addColorStop(1, 'rgba(255, 150, 40, 0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
      return glow;
    }

    // 지도 좌표계(카메라 이동이 적용된 상태)에서 호출
    function lights(camX, camY, vW, vH) {
      if (isWinterFloor()) { winterLights(camX, camY, vW, vH); return; } // [겨울왕국] 트리·가로등·전구 빛
      if (!isFloor1() || !state.isNightMap) return;
      const t = performance.now() / 1000, img = glowSprite();
      const seen = (x, y, r) => x + r > camX && x - r < camX + vW && y + r > camY && y - r < camY + vH;
      const put = (x, y, r, a) => {
        if (!seen(x, y, r)) return;
        ctx.globalAlpha = a; ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
      };
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      LAMPS.forEach((p, i) => put(p[0], p[1], 62, 0.34 + 0.08 * Math.sin(t * 2.3 + i * 1.7) + 0.03 * Math.sin(t * 11 + i)));
      WARM.forEach((p, i) => put(p[0], p[1], p[2], 0.17 + 0.04 * Math.sin(t * 1.6 + i)));

      // 등대 빛: 마주 보는 두 갈래가 천천히 회전
      const lx = LIGHTHOUSE[0], ly = LIGHTHOUSE[1], len = 1700;
      if (seen(lx, ly, len)) {
        ctx.globalAlpha = 1;
        for (let k = 0; k < 2; k++) {
          const a = t * 0.45 + k * Math.PI;
          [[0.17, 0.10], [0.07, 0.14]].forEach(w => { // 넓고 옅은 빛 + 좁고 밝은 심지
            const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, len);
            g.addColorStop(0, 'rgba(255, 240, 190, ' + (w[1] * 2.4) + ')');
            g.addColorStop(0.45, 'rgba(255, 235, 175, ' + w[1] + ')');
            g.addColorStop(1, 'rgba(255, 230, 160, 0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, len, a - w[0], a + w[0]); ctx.closePath(); ctx.fill();
          });
        }
        put(lx, ly, 150, 0.7 + 0.15 * Math.sin(t * 3));
      }
      ctx.restore();
    }

    // 화면 좌표계에서 호출
    function weather(camX, camY, vW, vH, Z) {
      Z = Z || 1;
      const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const moveX = prevCam ? (camX - prevCam[0]) * Z : 0, moveY = prevCam ? (camY - prevCam[1]) * Z : 0;
      prevCam = [camX, camY];
      refresh();
      const k = isFloor1() ? kind() : (isWinterFloor() ? { type: 'snow', heavy: false } : null); // 겨울왕국은 늘 눈
      if (!k) { drops = []; dropsKind = ''; return; }

      const snow = k.type === 'snow';
      const area = Math.min(2, vW * vH / (1400 * 900)) * (vW < 800 ? 0.8 : 1);
      const count = Math.round((snow ? (k.heavy ? 420 : 170) : (k.heavy ? 380 : 190)) * Math.max(0.3, area));
      if (dropsKind !== k.type) { drops = []; dropsKind = k.type; }
      while (drops.length < count) drops.push({ x: Math.random() * vW, y: Math.random() * vH, s: Math.random(), p: Math.random() * 6.28 });
      drops.length = count;

      ctx.save();
      ctx.beginPath(); // 건물 안은 제외하고 그린다
      ctx.rect(0, 0, vW, vH);
      if (isFloor1()) { HOUSE.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo']((p[0] - camX) * Z, (p[1] - camY) * Z)); ctx.closePath(); }
      ctx.clip('evenodd');

      if (!snow) { ctx.fillStyle = 'rgba(35, 55, 85, ' + (k.heavy ? 0.2 : 0.11) + ')'; ctx.fillRect(0, 0, vW, vH); }
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(190, 215, 255, 0.55)';
      ctx.lineWidth = 1.4;
      if (!snow) ctx.beginPath();
      drops.forEach(d => {
        if (snow) {
          d.y += (35 + d.s * 70) * dt;
          d.x += (Math.sin(now / 900 + d.p) * 22 + 10) * dt;
        } else {
          d.y += (650 + d.s * 350) * dt;
          d.x += 110 * dt;
        }
        d.x = ((d.x - moveX) % vW + vW) % vW; // 화면 이동만큼 함께 밀고, 벗어나면 반대편에서 다시
        d.y = ((d.y - moveY) % vH + vH) % vH;
        if (snow) {
          ctx.globalAlpha = 0.55 + d.s * 0.4;
          ctx.beginPath(); ctx.arc(d.x, d.y, 1.2 + d.s * d.s * 3, 0, 6.2832); ctx.fill();
        } else {
          ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y - 14 - d.s * 8);
        }
      });
      if (!snow) ctx.stroke();
      ctx.restore();
    }

    return { lights: lights, weather: weather, _state: () => ({ code: code, kind: kind(), drops: drops.length }) };
  })();

  /* [벽 가림] 벽마다 밑선(땅에 닿는 높이)을 계산해, 발보다 아래까지 내려온 벽만 캐릭터를 가린다.
     (발이 벽면 영역에 들어간 캐릭터만 해당. 위쪽에 있는 담장 등은 캐릭터 뒤에 남는다) */
  /* [겨울왕국 얼음 연출] 얼음 조각상이 살짝 움직이고(숨쉬기·흔들림), 얼음 표면에 윤기(빛 띠)와 반짝임이 흐른다.
     - 지도 그림은 외부 주소라 픽셀 색을 읽을 수 없다 → 벽면(가림) 지도 모양 + 캔버스 합성만으로 만든다
     - 물체 모양: 시작점(seeds)에서 벽면 지도를 따라 이어진 부분(가는 밧줄은 끊고), 가로등 자리는 뺀다
     - 조각상 몸은 받침 윗면(base) 위쪽만 떼어 내 움직이고, 원래 자리는 둘레 눈 색을 번지게 해 메운다
     - 캐릭터보다 먼저 그리므로 앞뒤 가림(OCC)은 그대로 맞는다 */
  const ICEFX = (() => {
    // 4000 기준 좌표: 상자 [x0,y0,x1,y1], 시작점, 받침 윗면(base), 뺄 곳(가로등 등)
    const DEFS = [
      { box: [1150, 780, 2900, 1900], seeds: [[2000, 1100], [1380, 1460], [1450, 1320], [2300, 1790], [2700, 1400], [1700, 1250]],
        cut: [[1160, 1240, 1265, 1330], [1198, 1320, 1222, 1500], [2725, 1180, 2830, 1280], [2763, 1270, 2787, 1420], [1895, 1610, 2005, 1705], [1935, 1700, 1960, 1890]], castle: true, glints: 80 },
      { box: [770, 1545, 1160, 1915], seeds: [[940, 1720], [960, 1830]], base: 1792, fig: [940, 1720], move: 'dragon', glints: 16 },
      { box: [340, 1785, 710, 2125], seeds: [[480, 1960], [500, 2060]], base: 2030, fig: [480, 1960], move: 'sway', glints: 12 },
      { box: [1220, 1805, 1590, 2125], seeds: [[1350, 1950], [1400, 2060]], base: 2036, fig: [1350, 1950], move: 'breathe', glints: 12 },
      { box: [790, 1945, 1120, 2420], seeds: [[950, 2150], [950, 2300]], glints: 14 }
    ];
    let built = null, objs = [], tmp = null, tctx = null, star = null;

    function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function maskCanvas(sh, w, h) {
      const m = canvas(w, h), mc = m.getContext('2d'), md = mc.createImageData(w, h);
      for (let i = 0; i < w * h; i++) if (sh[i]) md.data[i * 4 + 3] = 255;
      mc.putImageData(md, 0, 0);
      return m;
    }
    // 지도 조각을 모양대로 오려 낸 그림
    function cutout(img, x0, y0, w, h, mask, op) {
      const c = canvas(w, h), cc = c.getContext('2d');
      cc.drawImage(img, -x0, -y0);
      cc.globalCompositeOperation = op || 'destination-in';
      cc.drawImage(mask, 0, 0);
      return c;
    }

    function build() {
      const img = state.currentMapImg, fg = state.foregroundMask;
      if (!img || !fg) return;
      built = img; objs = [];
      const k = img.width / 4000, mw = img.width, mh = img.height;
      let maxW = 1, maxH = 1;
      for (const d of DEFS) {
        const x0 = Math.max(0, Math.round(d.box[0] * k)), y0 = Math.max(0, Math.round(d.box[1] * k));
        const x1 = Math.min(mw, Math.round(d.box[2] * k)), y1 = Math.min(mh, Math.round(d.box[3] * k));
        const w = x1 - x0, h = y1 - y0;
        if (w < 8 || h < 8) continue;
        const raw = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * w + x] = fg[(y0 + y) * mw + x0 + x];
        (d.cut || []).forEach(r => {
          for (let y = Math.max(0, Math.round(r[1] * k) - y0); y < Math.min(h, Math.round(r[3] * k) - y0); y++)
            for (let x = Math.max(0, Math.round(r[0] * k) - x0); x < Math.min(w, Math.round(r[2] * k) - x0); x++) raw[y * w + x] = 0;
        });
        // 가는 밧줄(두께 4px 이하)을 끊은 속살
        const core = new Uint8Array(w * h);
        for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
          const i = y * w + x;
          if (raw[i] && raw[i - 2] && raw[i + 2] && raw[i - 2 * w] && raw[i + 2 * w] && raw[i - 2 * w - 2] && raw[i + 2 * w + 2] && raw[i - 2 * w + 2] && raw[i + 2 * w - 2]) core[i] = 1;
        }
        const flood = (seeds, maxY) => {
          const out = new Uint8Array(w * h), st = [];
          seeds.forEach(s => {
            let sx = Math.round(s[0] * k) - x0, sy = Math.round(s[1] * k) - y0;
            for (let r = 0; r < 30; r++) { // 가장 가까운 속살 찾기
              let hit = -1;
              for (let dy = -r; dy <= r && hit < 0; dy++) for (let dx = -r; dx <= r; dx++) {
                const x = sx + dx, y = sy + dy;
                if (x >= 0 && y >= 0 && x < w && y < maxY && core[y * w + x]) { hit = y * w + x; break; }
              }
              if (hit >= 0) { if (!out[hit]) { out[hit] = 1; st.push(hit); } break; }
            }
          });
          while (st.length) {
            const i = st.pop(), x = i % w, y = (i / w) | 0;
            if (x > 0 && !out[i - 1] && core[i - 1]) { out[i - 1] = 1; st.push(i - 1); }
            if (x < w - 1 && !out[i + 1] && core[i + 1]) { out[i + 1] = 1; st.push(i + 1); }
            if (y > 0 && !out[i - w] && core[i - w]) { out[i - w] = 1; st.push(i - w); }
            if (y < maxY - 1 && !out[i + w] && core[i + w]) { out[i + w] = 1; st.push(i + w); }
          }
          // 깎인 가장자리 2px를 원래 벽면 범위 안에서 되살린다
          for (let pass = 0; pass < 2; pass++) {
            const add = [];
            for (let y = 1; y < Math.min(h, maxY) - 1; y++) for (let x = 1; x < w - 1; x++) {
              const i = y * w + x;
              if (!out[i] && raw[i] && (out[i - 1] || out[i + 1] || out[i - w] || out[i + w])) add.push(i);
            }
            add.forEach(i => { out[i] = 1; });
          }
          return out;
        };
        const shape = flood(d.seeds, h);
        const o = { x0: x0, y0: y0, w: w, h: h, move: d.move, castle: !!d.castle, ph: Math.random() * 10, glints: [] };
        let figSh = null;
        if (d.move) {
          const base = Math.round(d.base * k) - y0;
          figSh = flood([d.fig], base);
          const figCore = figSh.slice(); // 윤기는 원래 몸 모양에만(둘레 눈까지 빛나지 않게)
          // 몸 둘레 3px까지 함께 떼어 낸다(가장자리 흐린 픽셀이 제자리에 남아 겹쳐 보이지 않도록)
          for (let pass = 0; pass < 3; pass++) {
            const add = [];
            for (let y = 1; y < base - 1; y++) for (let x = 1; x < w - 1; x++) {
              const i = y * w + x;
              if (!figSh[i] && (figSh[i - 1] || figSh[i + 1] || figSh[i - w] || figSh[i + w])) add.push(i);
            }
            add.forEach(i => { figSh[i] = 1; });
          }
          let sumX = 0, n = 0;
          for (let i = 0; i < w * h; i++) if (figSh[i]) { sumX += i % w; n++; }
          if (n > 50) {
            const fm = maskCanvas(figSh, w, h);
            o.fig = cutout(img, x0, y0, w, h, fm);
            // 원래 자리 메우기: 몸을 지운 지도 조각을 사방으로 조금씩 밀어 구멍 가장자리를 둘레 색으로 채운다
            const bg = cutout(img, x0, y0, w, h, fm, 'destination-out');
            const cov = canvas(w, h), cc = cov.getContext('2d');
            cc.drawImage(bg, 0, 0);
            cc.globalCompositeOperation = 'destination-over';
            [4, 8, 12, 16].forEach(r => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(v => cc.drawImage(bg, v[0] * r, v[1] * r)));
            cc.globalCompositeOperation = 'destination-in';
            cc.drawImage(fm, 0, 0);
            o.cover = cov;
            o.ax = x0 + sumX / n; o.ay = y0 + base;
            o.figColor = cutout(img, x0, y0, w, h, maskCanvas(figCore, w, h));
            const rest = new Uint8Array(w * h);
            for (let i = 0; i < w * h; i++) rest[i] = shape[i] && !figSh[i] ? 1 : 0;
            o.restColor = cutout(img, x0, y0, w, h, maskCanvas(rest, w, h));
          } else figSh = null;
        }
        if (!o.fig) o.restColor = cutout(img, x0, y0, w, h, maskCanvas(shape, w, h));
        // 반짝일 자리: 얼음 위 아무 곳(서로 떨어지게)
        const cand = [];
        for (let i = 0; i < w * h; i += 7) if (shape[i]) cand.push(i);
        cand.sort(() => Math.random() - 0.5);
        const gap = 26 * k;
        for (const i of cand) {
          if (o.glints.length >= d.glints) break;
          const x = i % w, y = (i / w) | 0;
          if (o.glints.some(g => Math.abs(g.x - x) < gap && Math.abs(g.y - y) < gap)) continue;
          o.glints.push({ x: x, y: y, fig: !!(figSh && figSh[i]), ph: Math.random() * 20, sp: 0.5 + Math.random() * 0.9, s: (o.castle ? 7 : 5) + Math.random() * 7 });
        }
        maxW = Math.max(maxW, w); maxH = Math.max(maxH, h);
        objs.push(o);
      }
      tmp = canvas(maxW, maxH); tctx = tmp.getContext('2d');
      if (!star) {
        star = canvas(32, 32);
        const s = star.getContext('2d');
        const g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(210,240,255,0.55)'); g.addColorStop(1, 'rgba(180,225,255,0)');
        s.fillStyle = g; s.fillRect(0, 0, 32, 32);
        s.strokeStyle = 'rgba(255,255,255,0.9)'; s.lineWidth = 1.2;
        s.beginPath(); s.moveTo(16, 0); s.lineTo(16, 32); s.moveTo(0, 16); s.lineTo(32, 16); s.stroke();
      }
    }

    // 조각상 움직임: 받침 윗면 가운데를 축으로 아주 조금
    function pose(c, o, t) {
      let rot = 0, sx = 1, sy = 1;
      const p = t + o.ph;
      if (o.move === 'dragon') { rot = Math.sin(p * 0.9) * 0.012; sy = 1 + 0.012 * (0.5 + 0.5 * Math.sin(p * 1.9)); sx = 1 + 0.004 * Math.sin(p * 1.9); }
      else if (o.move === 'sway') { rot = Math.sin(p * 1.2) * 0.02; sy = 1 + 0.006 * Math.sin(p * 2.4); }
      else if (o.move === 'breathe') { const b = 0.5 + 0.5 * Math.sin(p * 1.6); sy = 1 + 0.02 * b; sx = 1 + 0.008 * b; rot = Math.sin(p * 0.6) * 0.006; }
      c.translate(o.ax, o.ay); c.rotate(rot); c.scale(sx, sy); c.translate(-o.ax, -o.ay);
    }

    // 빛 띠가 대각선으로 훑고 지나간다: 얼음 그림 자체를 더해 밝은 곳일수록 더 반짝인다
    function sheen(col, o, t, peak) {
      const w = o.w, h = o.h;
      const ux = 0.88, uy = 0.47, span = w * ux + h * uy, bw = o.castle ? 120 : 70;
      const cycle = span + bw * 2 + span * (o.castle ? 0.4 : 0.9);
      tctx.globalCompositeOperation = 'source-over';
      tctx.clearRect(0, 0, w, h);
      tctx.drawImage(col, 0, 0);
      tctx.globalCompositeOperation = 'destination-in';
      const p = ((t * (o.castle ? 280 : 150) + o.ph * 97) % cycle) - bw;
      const g = tctx.createLinearGradient(ux * (p - bw * 2.2), uy * (p - bw * 2.2), ux * (p + bw), uy * (p + bw));
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.34, 'rgba(0,0,0,' + (peak * 0.55) + ')');   // 뒤따르는 가는 빛줄기
      g.addColorStop(0.40, 'rgba(0,0,0,0.05)');
      g.addColorStop(0.72, 'rgba(0,0,0,' + peak + ')');             // 굵은 빛 띠
      g.addColorStop(1, 'rgba(0,0,0,0)');
      tctx.fillStyle = g; tctx.fillRect(0, 0, w, h);
      tctx.globalCompositeOperation = 'source-over';
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(tmp, 0, 0, w, h, o.x0, o.y0, w, h);
      // 은은하게 숨 쉬는 광택
      ctx.globalAlpha = (o.castle ? 0.14 : 0.1) * (0.6 + 0.4 * Math.sin(t * 1.3 + o.ph));
      ctx.drawImage(col, o.x0, o.y0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function glints(o, t, figPart) {
      ctx.globalCompositeOperation = 'lighter';
      for (const g of o.glints) {
        if (g.fig !== figPart) continue;
        const v = Math.pow(Math.max(0, Math.sin(t * g.sp + g.ph)), 12);
        if (v < 0.03) continue;
        const s = g.s * (0.6 + 0.6 * v);
        ctx.globalAlpha = v;
        ctx.drawImage(star, o.x0 + g.x - s, o.y0 + g.y - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function draw(camX, camY, vW, vH) {
      if (!isWinterFloor() || !state.currentMapImg || !state.foregroundMask) return;
      if (built !== state.currentMapImg) { build(); if (built !== state.currentMapImg) return; }
      const t = performance.now() / 1000;
      for (const o of objs) {
        if (o.x0 > camX + vW || o.x0 + o.w < camX || o.y0 > camY + vH || o.y0 + o.h < camY) continue;
        ctx.save();
        sheen(o.restColor, o, t, o.castle ? 0.6 : 0.55);
        glints(o, t, false);
        if (o.fig) {
          ctx.drawImage(o.cover, o.x0, o.y0);
          pose(ctx, o, t);
          ctx.drawImage(o.fig, o.x0, o.y0);
          sheen(o.figColor, o, t, 0.55);
          glints(o, t, true);
        }
        ctx.restore();
      }
    }
    return { draw: draw, _objs: () => objs.map(o => ({ x0: o.x0, y0: o.y0, w: o.w, h: o.h, fig: !!o.fig, glints: o.glints.length })) };
  })();

  const OCC = (function () {
    const BW = 300, BH = 300;            // 캐릭터 주변에 따로 그리는 영역(이름표·체력바·광채 포함)
    let off = null, hole = null, image = null, pixels = null;

    // 캐릭터 둘레(이름표 포함)에 발보다 앞쪽(깊이가 더 큰) 벽면이 하나라도 있으면 가림 처리가 필요하다
    function needs(footX, footY) {
      const t = state.fgTile;
      if (!t || !state.fgBase) return false;
      const T = 32, tw = state.fgTileW, th = state.fgTileH, foot = Math.floor(footY);
      const x0 = Math.max(0, Math.floor((footX - 56) / T)), x1 = Math.min(tw - 1, Math.floor((footX + 56) / T));
      const y0 = Math.max(0, Math.floor((footY - 160) / T)), y1 = Math.min(th - 1, Math.floor(footY / T));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (t[y * tw + x] >= foot) return true;
      return false;
    }
    const isBehind = needs;

    // 이후 그리기를 임시 캔버스로 돌리고, 돌려준 함수를 부르면 가려지는 부분을 지워 화면에 얹는다
    function begin(footX, footY) {
      if (!state.fgBase || !state.currentMapImg) return () => { };
      if (!off) {
        off = document.createElement('canvas'); hole = document.createElement('canvas');
        hole.width = BW; hole.height = BH;
        image = hole.getContext('2d').createImageData(BW, BH);
        pixels = new Uint32Array(image.data.buffer);
      }
      const dpr = window.devicePixelRatio || 1, mw = state.currentMapImg.width, mh = state.currentMapImg.height;
      const x0 = Math.floor(footX) - BW / 2, y0 = Math.floor(footY) - 240, foot = Math.floor(footY);
      if (off.width !== Math.round(BW * dpr) || off.height !== Math.round(BH * dpr)) { off.width = Math.round(BW * dpr); off.height = Math.round(BH * dpr); }
      const main = ctx, o = off.getContext('2d');
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, off.width, off.height);
      o.save();
      o.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
      ctx = o;
      return () => {
        ctx = main;
        o.restore();
        pixels.fill(0);
        for (let y = Math.max(0, -y0); y < BH && y0 + y < mh; y++) {
          const row = (y0 + y) * mw;
          for (let x = Math.max(0, -x0); x < BW && x0 + x < mw; x++) {
            if (state.fgBase[row + x0 + x] >= foot) pixels[y * BW + x] = 0xff000000;
          }
        }
        hole.getContext('2d').putImageData(image, 0, 0);
        o.save();
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = 'destination-out';
        o.drawImage(hole, 0, 0, off.width, off.height);
        o.restore();
        main.drawImage(off, x0, y0, BW, BH);
      };
    }

    // 캐릭터 한 명을 그리는 함수(fn)를 감싼다. at: { x, y } 캐릭터 좌표
    function run(at, fn) {
      if (!at || !isBehind(at.x + 32, at.y + 90)) return fn();
      const end = begin(at.x + 32, at.y + 90);
      try { fn(); } finally { end(); }
    }

    return { begin: begin, run: run, needs: needs };
  })();

  /* ════════════════════════════════════════════════════════════
     [방문자 길잡이] ① 장소 바로가기·지도 클릭 이동 ② 이모티콘 반응 ③ 소식을 전하는 주민
     - 1층에서만 동작(길찾기는 VILLAGERS 격자 사용). 서버 통신은 입장 때 공지 목록 1회뿐
     - 이모티콘은 기존 채팅 말풍선(message/msgTime)으로 보내 접속자 DB 규칙을 바꾸지 않는다
  ════════════════════════════════════════════════════════════ */
  const GUIDE = (function () {
    const EMOTES = ['👋', '😊', '👍', '👏', '❤️', '😂'];
    let walk = null, places = null, panel = null, toastTimer = 0, notices = [];
    // 방문자 안내 목록에서 뺄 직원 공간(1층영역 장소 이름 그대로)
    const STAFF_ONLY = new Set(['사무실', '자립지원과 사무실', '원장실', '남자직원 휴게실', '화장실', '주방', '엘리베이터실', '세탁실']);
    // 주민이 전할 공지 종류(운영/행정·입찰/계약 같은 행정 공지는 뺀다)
    const NEWS_TYPES = ['소식', '홍보', '채용', '행사', '프로그램'];
    const isNewsType = n => !n.type || NEWS_TYPES.some(k => String(n.type).indexOf(k) > -1);

    const isFloor1 = () => state.currentFloor === 1 || state.currentFloor === '1';

    function toast(text) {
      let el = document.getElementById('guide-toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'guide-toast';
        el.style.cssText = 'position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:70;background:rgba(15,23,42,.88);color:#fff;padding:9px 18px;border-radius:20px;font:600 14px "Noto Sans KR",sans-serif;pointer-events:none;transition:opacity .3s;';
        document.getElementById('world-container').appendChild(el);
      }
      el.textContent = text;
      el.style.opacity = '1';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 2600);
    }

    // ① 지도 색 영역(공간 안내)마다 걸어서 갈 수 있는 도착점을 찾는다(처음 열 때 한 번)
    // 장소 지도(1층영역)와 부스 지도(F키 상호작용 물체)를 함께 훑는다
    function buildPlaces() {
      if (!VILLAGERS.nav.ready()) return [];
      const acc = new Map(), booths = new Set();
      const scan = (cm, pick, isBooth) => {
        if (!cm) return;
        for (let y = 4; y < cm.height; y += 8) {
          for (let x = 4; x < cm.width; x += 8) {
            const k = (y * cm.width + x) * 4;
            if (cm.data[k + 3] <= 50) continue;
            const name = pick(cm.data[k], cm.data[k + 1], cm.data[k + 2]);
            if (!name || STAFF_ONLY.has(name)) continue; // 직원 공간은 방문자 목록에서 뺀다
            if (!acc.has(name)) acc.set(name, []);
            acc.get(name).push([x, y]);
            if (isBooth) booths.add(name);
          }
        }
      };
      scan(state.colorMap, (r, g, b) => { const z = findClosestZone(r, g, b); return z && z.place ? String(z.place).trim() : ''; }, false);
      scan(state.objectColorMap, (r, g, b) => { const o = findClosestObject(r, g, b); return o && o.name ? String(o.name).trim() : ''; }, true);
      const out = [];
      acc.forEach((pts, name) => {
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        let best = null, bd = Infinity;
        pts.forEach(p => {
          if (!VILLAGERS.nav.walkable(p[0], p[1])) return;
          const d = (p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy);
          if (d < bd) { bd = d; best = p; }
        });
        const inside = !!best;
        if (!best) best = VILLAGERS.nav.nearest(cx, cy);
        if (best) out.push({ name: name, x: best[0], y: best[1], booth: booths.has(name), inside: inside });
      });
      // 같은 곳이 두 지도에 다 있으면(예: 등대AI센터 / 등대 AI센터 입구) 영역 안에 설 수 있는 쪽 하나만 남긴다
      const flat = n => n.replace(/\s+/g, '');
      out.filter(p => p.booth).forEach(b => out.filter(p => !p.booth && flat(p.name).indexOf(flat(b.name)) === 0).forEach(z => {
        out.splice(out.indexOf(b.inside || !z.inside ? z : b), 1);
      }));
      // 부스(⭐)를 위에, 그다음 장소를 가나다순으로
      return out.sort((a, b) => (b.booth - a.booth) || a.name.localeCompare(b.name, 'ko'));
    }

    // 목표 지점(발 위치 기준)까지 걷기 시작
    function goTo(tx, ty, label) {
      if (!isFloor1() || !VILLAGERS.nav.ready()) { toast('길 안내는 1층 마을에서만 쓸 수 있어요.'); return; }
      const av = state.avatar;
      const path = VILLAGERS.nav.path(av.x + 32, av.y + 90, tx, ty);
      if (!path || !path.length) { toast('그곳으로 가는 길을 찾지 못했어요.'); return; }
      // 길 격자 끝점이 목표에서 조금 비켜날 수 있어, 걸을 수 있으면 정확한 목표 지점에서 멈춘다(부스 F키 안내가 뜨도록)
      const last = path[path.length - 1];
      if ((last.x !== tx || last.y !== ty) && VILLAGERS.nav.walkable(tx, ty)) path.push({ x: tx, y: ty });
      walk = { path: path, label: label || '', goal: path[path.length - 1] };
      if (state.targetCamOffset) { state.targetCamOffset.x = 0; state.targetCamOffset.y = 0; }
      if (label) toast('📍 ' + label + '(으)로 안내합니다. 방향키를 누르면 멈춰요.');
    }

    // 이동 처리: 방향키 입력이 없을 때 호출. 다음 위치를 돌려준다(없으면 null)
    function step(av, dt, speed) {
      if (!walk) return null;
      if (!isFloor1()) { walk = null; return null; }
      let fx = av.x + 32, fy = av.y + 90, move = speed * dt, dir = av.direction;
      while (walk.path.length && move > 0) {
        const t = walk.path[0], dx = t.x - fx, dy = t.y - fy, d = Math.hypot(dx, dy);
        dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        if (d <= move) { fx = t.x; fy = t.y; move -= d; walk.path.shift(); }
        else { fx += dx / d * move; fy += dy / d * move; move = 0; }
      }
      if (!walk.path.length) {
        if (walk.label) toast('🎉 ' + walk.label + '에 도착했어요.');
        walk = null;
      }
      return { x: fx - 32, y: fy - 90, dir: dir };
    }

    function cancel() { walk = null; }

    // 남은 길(점선)과 도착 표시. 지도 좌표계에서 호출
    function draw() {
      if (!walk) return;
      const av = state.avatar, t = performance.now() / 1000;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 9]);
      ctx.lineDashOffset = -t * 30;
      ctx.beginPath();
      ctx.moveTo(av.x + 32, av.y + 90);
      walk.path.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();
      ctx.setLineDash([]);
      const g = walk.goal, r = 16 + 5 * Math.sin(t * 4);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.ellipse(g.x, g.y, r * 1.6, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(g.x, g.y, r * 1.6, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '28px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText('📍', g.x, g.y - 6 - 6 * Math.abs(Math.sin(t * 3)));
      ctx.restore();
    }

    function togglePanel() {
      if (panel && panel.style.display !== 'none') { panel.style.display = 'none'; return; }
      if (!isFloor1() || !VILLAGERS.nav.ready()) { toast('길 안내는 1층 마을에서만 쓸 수 있어요.'); return; }
      if (!places || !places.length) places = buildPlaces();
      if (!panel) {
        panel = document.createElement('div');
        panel.id = 'guide-place-panel';
        panel.style.cssText = 'position:absolute;right:76px;top:50%;transform:translateY(-50%);z-index:66;width:220px;max-height:60vh;overflow:auto;background:rgba(15,23,42,.92);border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:10px;color:#fff;font:14px "Noto Sans KR",sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);';
        document.getElementById('world-container').appendChild(panel);
      }
      panel.textContent = '';
      const head = document.createElement('div');
      head.textContent = '📍 어디로 갈까요?';
      head.style.cssText = 'font-weight:700;margin:2px 4px 8px;';
      panel.appendChild(head);
      if (!places.length) {
        const none = document.createElement('div');
        none.textContent = '안내할 장소가 없어요. 지도를 눌러 원하는 곳으로 갈 수 있어요.';
        none.style.cssText = 'opacity:.8;padding:4px;';
        panel.appendChild(none);
      }
      places.forEach(p => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = (p.booth ? '⭐ ' : '') + p.name;
        b.style.cssText = 'display:block;width:100%;text-align:left;margin:3px 0;padding:9px 12px;border:0;border-radius:9px;background:rgba(255,255,255,.08);color:#fff;font:inherit;cursor:pointer;';
        b.onmouseenter = () => { b.style.background = 'rgba(56,189,248,.35)'; };
        b.onmouseleave = () => { b.style.background = 'rgba(255,255,255,.08)'; };
        b.onclick = () => { panel.style.display = 'none'; goTo(p.x, p.y, p.name); };
        panel.appendChild(b);
      });
      panel.style.display = 'block';
    }

    // ② 이모티콘: 내 머리 위에 띄우고(다른 접속자에게도 보임) 근처 주민이 따라 반응
    function emote(e) {
      const av = state.avatar;
      av.message = e;
      av.msgTime = Date.now();
      try { syncMyPosition(true); } catch (err) { }
      VILLAGERS.react(av.x + 32, av.y + 90, e);
    }

    // ③ 주민이 전할 소식 한 줄
    function newsLine() {
      const lines = [];
      const h = (new Date().getUTCHours() + 9) % 24;
      lines.push(h >= 5 && h < 11 ? '좋은 아침이에요! 오늘도 반가워요.' : h < 14 ? '점심은 맛있게 드셨어요?' : h < 18 ? '오후도 힘내세요!' : h < 22 ? '편안한 저녁 보내세요.' : '늦은 밤이에요. 푹 쉬세요.');
      const sky = SKYFX._state().kind;
      if (sky && sky.type === 'snow') lines.push('눈이 와요! 길이 미끄러우니 조심하세요.');
      if (sky && sky.type === 'rain') lines.push('비가 와요. 우산 꼭 챙기세요.');
      const tEl = document.getElementById('weather-temp-el'), temp = tEl ? parseFloat(tEl.textContent) : NaN;
      if (!isNaN(temp) && temp <= 0) lines.push('오늘은 영하예요. 따뜻하게 입으세요!');
      notices.forEach(n => lines.push(n));
      lines.push('마을 오른쪽 버튼 📍을 누르면 가고 싶은 곳으로 안내해 드려요.');
      return lines[Math.floor(Math.random() * lines.length)];
    }

    const cut = s => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 22 ? s.slice(0, 21) + '…' : s; };

    function loadNotices() {
      if (typeof google === 'undefined' || !google.script) return;
      google.script.run.withSuccessHandler(list => {
        const now = Date.now();
        (list || []).filter(n => n && n.title && n.type && isNewsType(n) && (n.isPinned || (now - new Date(String(n.date).replace(' ', 'T')).getTime()) < 14 * 86400000))
          .slice(0, 3).forEach(n => notices.push('새 소식이 있어요! 「' + cut(n.title) + '」'));
      }).getNoticeList();
    }

    function setMetaNotices(list) {
      (list || []).filter(n => n && n.title && isNewsType(n)).slice(0, 3).forEach(n => { if (n) notices.push('「' + cut(n.title) + '」 소식 들으셨어요?'); });
    }

    // 화면 버튼과 지도 클릭 연결(입장 때 한 번)
    function mount() {
      const wrap = document.getElementById('world-container');
      if (!wrap || document.getElementById('guide-bar')) return;
      const bar = document.createElement('div');
      bar.id = 'guide-bar';
      bar.style.cssText = 'position:absolute;right:16px;top:50%;transform:translateY(-50%);z-index:65;display:flex;flex-direction:column;gap:6px;padding:6px;background:rgba(15,23,42,.6);border:1px solid rgba(255,255,255,.15);border-radius:16px;';
      const btn = (label, title, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = label; b.title = title;
        const sz = window.innerHeight < 560 ? 32 : 44; // 낮은 화면(휴대폰 가로)에서는 작게
        b.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;border:0;border-radius:12px;background:rgba(255,255,255,.1);font-size:' + Math.round(sz * 0.5) + 'px;cursor:pointer;line-height:1;touch-action:manipulation;';
        b.addEventListener('click', e => { e.stopPropagation(); fn(); b.blur(); });
        bar.appendChild(b);
        return b;
      };
      const place = btn('📍', '장소 바로가기', togglePanel);
      place.style.background = 'rgba(14,165,233,.55)';
      EMOTES.forEach((e, i) => btn(e, '이모티콘 ' + e + ' (숫자키 ' + (i + 1) + ')', () => emote(e)));
      try { SNOW.mount(btn); } catch (err) { console.warn('[눈싸움] 준비 실패:', err); }
      try { FISH.mount(btn); } catch (err) { console.warn('[얼음낚시] 준비 실패:', err); }
      try { CURL.mount(btn); } catch (err) { console.warn('[컬링] 준비 실패:', err); }
      try { SLED.mount(btn); } catch (err) { console.warn('[튜브 눈썰매] 준비 실패:', err); }
      try { TOUR.mount(btn); } catch (err) { console.warn('[스탬프 투어] 준비 실패:', err); }
      try { SMAN.mount(btn); } catch (err) { console.warn('[눈사람] 준비 실패:', err); }
      try { BAMBOO.mount(btn); } catch (err) { console.warn('[죽림 수련장] 준비 실패:', err); }
      // [휴대폰 최적화] 터치 화면에서는 이모티콘·놀이 버튼을 한 버튼으로 접어 두고, 누르면 펼친다(하나 고르면 다시 접힘)
      if (document.body.classList.contains('touch-ui')) {
        const tg = document.createElement('button');
        tg.type = 'button'; tg.className = 'gb-toggle'; tg.textContent = '😊'; tg.title = '이모티콘·놀이 버튼 열기';
        tg.addEventListener('click', e => { e.stopPropagation(); const open = bar.classList.toggle('gb-open'); tg.textContent = open ? '✕' : '😊'; tg.blur(); });
        bar.insertBefore(tg, bar.firstChild);
        bar.addEventListener('click', e => {
          const b = e.target.closest && e.target.closest('button');
          if (b && b !== tg && bar.classList.contains('gb-open')) { bar.classList.remove('gb-open'); tg.textContent = '😊'; }
        });
      }
      wrap.appendChild(bar);

      // 지도 빈 곳을 누르면 그곳으로 걸어간다(버튼·창 위 클릭은 제외)
      wrap.addEventListener('click', e => {
        if (e.target !== wrap || state.isChatting || !state.cam) return;
        if (state.pinching || Date.now() - (state.pinchEndAt || 0) < 400) return; // 두 손가락 확대·축소 직후는 무시
        const r = wrap.getBoundingClientRect(), zc = state.cam.z || 1;
        goTo(state.cam.x + (e.clientX - r.left) / zc, state.cam.y + (e.clientY - r.top) / zc, '');
        if (panel) panel.style.display = 'none';
      });
      window.addEventListener('keydown', e => {
        if (state.isChatting || e.repeat) return;
        const t = e.target && e.target.tagName;
        if (t === 'INPUT' || t === 'TEXTAREA') return;
        const n = /^Digit([1-6])$/.exec(e.code);
        if (n && document.body.classList.contains('metaverse-active')) emote(EMOTES[n[1] - 1]);
        if (e.code === 'Escape' && panel) panel.style.display = 'none';
      });
      loadNotices();
    }

    return { mount: mount, toast: toast, goTo: goTo, step: step, cancel: cancel, draw: draw, newsLine: newsLine, setMetaNotices: setMetaNotices, _walk: () => walk, _places: () => places || (places = buildPlaces()) };
  })();

  /* =====================================================================
     [눈싸움] 겨울(12~2월) 또는 실제로 눈이 올 때만 ⛄ 버튼(S키)이 생긴다.
     - 주민·안내 챗봇·다른 접속자에게 던진다. 던진 사실은 접속자 DB(players)의
       snowAt/snowTo/snowX/snowY로 알리고, 다른 사람 화면에서도 같은 눈덩이가 날아간다
     - 위치 동기화와 따로 보낸다(규칙에 칸이 없어도 이동 동기화는 멀쩡하도록)
     - 점수·체력·쓰러짐 없음. 맞으면 머리에 눈이 쌓이고 😆, 몇 초 뒤 털어낸다
     - 🙅 버튼으로 쉬기(snowOff): 쉬는 사람에게는 다른 접속자가 던지지 않는다
     - 맞으면 제자리에서 두 바퀴 돈다. 모든 화면이 같은 명중을 재현하므로 DB에 따로 보내지 않아도 서로 보인다
     - 눈싸움 대회: admin@light4u.kr에게만 🎮 버튼. 누르면 snowGame{startAt(서버 시각), id}을 기록 →
       모든 화면이 그 시각 기준으로 10초 카운트다운 → 60초 경기 → 15초 순위. 점수는 각자 players에
       snowGameId·snowHits(맞힌 수)·snowGot(맞은 수)로 기록, 순위는 접속자만(주민은 던지기만 참여).
       경기 60초 동안 Shift(빨리 걷기·벽 통과)와 벽 통과 모드 금지
     ===================================================================== */
  const SNOW = (function () {
    const RANGE = 380, SPEED = 480, COOL = 0.5, CAP = 3.2;
    let balls = [], puffs = [], cool = 0, btnEl = null, offBtn = null, off = false;
    const SPIN = 1.2, DIRS = ['down', 'left', 'up', 'right'];
    const spins = new Map();  // 맞은 대상 → { t: 지난 시간, x, y: 맞은 자리 }
    const caps = new Map();   // 맞은 대상(주민 객체·챗봇 객체·내 아바타·'p:접속자ID') → 남은 시간
    const seen = {};          // 접속자별 마지막으로 본 snowAt
    const isFloor1 = () => state.currentFloor === 1 || state.currentFloor === '1';
    const onSnowFloor = () => isFloor1() || isWinterFloor(); // [겨울왕국] 겨울왕국에서도 던질 수 있다
    let lastFloor = null;

    // ── 눈싸움 대회 상태
    const ADMIN = 'admin@light4u.kr', CD = 10, PLAY = 60, SHOW = 15;
    let game = null, skew = 0, listening = false, joinedId = '', myHits = 0, myGot = 0, result = null, dismissed = '';
    let hud = null, bigNum = null, resEl = null, playBtn = null, villTimer = 2, lastKey = '', syncT = 0;
    const serverNow = () => Date.now() + skew;
    const elapsed = () => (serverNow() - game.startAt) / 1000;
    function phase() {
      if (!game || typeof game.startAt !== 'number' || !game.id) return '';
      const t = elapsed();
      if (t < -30) return '';
      if (t < CD) return 'count';
      if (t < CD + PLAY) return 'play';
      if (t < CD + PLAY + SHOW) return 'result';
      return '';
    }
    const gameOn = () => { const p = phase(); return p === 'count' || p === 'play'; };
    const playing = () => phase() === 'play';
    const isAdmin = () => String(state.userEmail || '').trim().toLowerCase() === ADMIN;

    function inSeason() {
      const m = new Date(Date.now() + 9 * 3600000).getUTCMonth() + 1;
      let snowing = false;
      try { const k = SKYFX._state().kind; snowing = !!(k && k.type === 'snow'); } catch (e) { }
      return m === 12 || m <= 2 || snowing || isWinterFloor();
    }

    // 같은 층에 실제로 보이는 다른 접속자
    function livePlayer(id) {
      const p = state.otherPlayers && state.otherPlayers[id];
      if (!p || id === state.mySessionId || p.floor !== state.currentFloor) return null;
      if (!p.lastUpdate || p.x === undefined || p.y === undefined) return null;
      return p;
    }

    // 발 위치 기준 좌표
    function footOf(t) {
      if (t.stat) return TOUR.hitPoint(t.stat); // [조각상] 몸통 한가운데
      if (t.pid) { const p = livePlayer(t.pid); return p ? { x: p.x + 32, y: p.y + 90 } : null; }
      if (t.v) return { x: t.v.x, y: t.v.y };
      return { x: t.b.x + 32, y: t.b.y + 90 };
    }
    function targets() {
      const out = VILLAGERS._list().filter(v => v.frames).map(v => ({ key: v, v: v })); // 지금 층에 있는 주민만
      if (isFloor1()) [state.aiBot, state.aiBot2].forEach(b => { if (b && b.active) out.push({ key: b, b: b }); });
      if (isWinterFloor()) { try { TOUR.statues().forEach(s => out.push({ key: 'stat:' + s.id, stat: s })); } catch (e) { } } // [조각상] 눈덩이로 깨우기
      if (!off || gameOn()) Object.keys(state.otherPlayers || {}).forEach(id => {
        const p = livePlayer(id);
        if (p && (!p.snowOff || gameOn())) out.push({ key: 'p:' + id, pid: id });
      });
      return out;
    }

    // 바라보는 방향 앞쪽(±60도)에서 가장 가까운 대상을 고른다
    function pickTarget(fx, fy, dir) {
      const dv = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir] || [0, 1];
      let best = null, bd = RANGE, bestP = null, bdP = RANGE;
      targets().forEach(t => {
        const p = footOf(t);
        if (!p) return;
        const dx = p.x - fx, dy = p.y - fy, d = Math.hypot(dx, dy);
        if (d < 30) return;
        if ((dx * dv[0] + dy * dv[1]) / d < 0.5) return;
        if (d <= bd) { bd = d; best = t; }
        if (t.pid && d <= bdP) { bdP = d; bestP = t; }
      });
      return { target: (playing() && bestP) ? bestP : best, dv: dv }; // 경기 중에는 사람을 먼저 겨냥
    }

    function launch(from, to, target, meta) {
      const d = Math.max(60, Math.hypot(to.x - from.x, to.y - from.y));
      meta = meta || {};
      balls.push({ sx: from.x, sy: from.y, tx: to.x, ty: to.y, target: target, t: 0, dur: d / SPEED, arc: 30 + d * 0.18,
        fromMe: !!meta.fromMe, fromPlayer: !!meta.fromPlayer, gid: playing() ? joinedId : '' });
    }

    // 던지는 소리: 배경음악 폴더의 "눈 던지는 소리.mp3"(사이트 audio/<파일ID>.mp3). 발자국처럼 내 동작에만 재생
    // 원본 앞 0.26초는 서서히 커지는 구간이라 누른 뒤 늦게 들린다 → 그 지점부터 바로 재생(짧은 페이드로 '틱' 소리 방지)
    // Web Audio로 미리 풀어 두어(입장 때) 누르는 즉시 재생, 안 되는 브라우저는 일반 오디오로 대체
    const SFX_ID = '1xA9D0lRUAG1p3ccNMctFweUP2gwj7EMf', SFX_START = 0.26, SFX_VOL = 0.75;
    let sfxCtx = null, sfxBuf = null, sfxPool = null, sfxIdx = 0;
    function sfxPrepare() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || sfxCtx) return;
        sfxCtx = new AC();
        fetch('audio/' + SFX_ID + '.mp3').then(r => r.arrayBuffer())
          .then(ab => new Promise((ok, no) => sfxCtx.decodeAudioData(ab, ok, no)))
          .then(buf => { sfxBuf = buf; }).catch(() => { });
      } catch (e) { sfxCtx = null; }
    }
    function sfx() {
      try {
        if (sfxCtx && sfxBuf) {
          if (sfxCtx.state === 'suspended') sfxCtx.resume();
          const src = sfxCtx.createBufferSource(), g = sfxCtx.createGain(), t = sfxCtx.currentTime;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(SFX_VOL, t + 0.015);
          src.buffer = sfxBuf;
          src.connect(g); g.connect(sfxCtx.destination);
          src.start(t, SFX_START);
          return;
        }
        if (!sfxPool) sfxPool = [0, 1, 2].map(() => { const a = new Audio('audio/' + SFX_ID + '.mp3'); a.preload = 'auto'; a.volume = SFX_VOL; return a; });
        const a = sfxPool[sfxIdx++ % sfxPool.length]; // 연달아 던져도 겹쳐서 들리도록 돌려 쓴다
        a.currentTime = SFX_START;
        a.play().catch(() => { });
      } catch (e) { }
    }

    function share(patch) {
      if (typeof db === 'undefined' || !db || !state.mySessionId) return;
      try { db.ref('players/' + state.mySessionId).update(patch).catch(() => { }); } catch (e) { }
    }

    function throwBall() {
      if (!onSnowFloor() || state.isChatting || cool > 0 || !(inSeason() || gameOn())) return;
      const av = state.avatar;
      if (!av) return;
      cool = COOL;
      const fx = av.x + 32, fy = av.y + 90, pick = pickTarget(fx, fy, av.direction);
      const to = pick.target ? footOf(pick.target) : { x: fx + pick.dv[0] * 300, y: fy + pick.dv[1] * 300 };
      launch({ x: fx, y: fy }, to, pick.target, { fromMe: true });
      sfx();
      // 다른 접속자 화면에도 보이도록 알린다(주민은 사람마다 화면이 달라 떨어질 자리만 보낸다)
      share({ snowAt: Date.now(), snowTo: pick.target && pick.target.pid ? pick.target.pid : '', snowX: Math.round(to.x), snowY: Math.round(to.y) });
    }

    function startSpin(key, pos) {
      if (!spins.has(key)) spins.set(key, { t: 0, x: pos.x, y: pos.y });
    }

    function hit(t) {
      caps.set(t.key, CAP);
      if (t.v) startSpin(t.key, { x: t.v.x, y: t.v.y });
      else if (t.b) startSpin(t.key, { x: t.b.x, y: t.b.y });
      else if (t.pid) startSpin(t.key, { x: 0, y: 0 });
      if (t.v) {
        const v = t.v;
        v.bubble = '😆'; v.bubbleTime = 2.5; v.greet = Math.max(v.greet || 0, SPIN + 0.4); v.path = [];
        if (Math.random() < 0.4) v.snowBack = 1.2; // 가끔 되받아 던짐
      }
    }

    // 다른 접속자가 던진 눈덩이를 내 화면에 띄운다
    function receive() {
      const now = Date.now();
      Object.keys(state.otherPlayers || {}).forEach(id => {
        const p = livePlayer(id);
        if (!p || !p.snowAt || p.snowAt === seen[id]) return;
        const first = seen[id] === undefined;
        seen[id] = p.snowAt;
        if (first && now - p.snowAt > 3000) return; // 입장 전에 던진 것은 건너뜀
        const from = { x: p.x + 32, y: p.y + 90 };
        let target = null, to = { x: Number(p.snowX) || from.x, y: Number(p.snowY) || from.y };
        if (p.snowTo && p.snowTo === state.mySessionId) {
          if (off && !gameOn()) return;
          target = 'me';
          to = { x: state.avatar.x + 32, y: state.avatar.y + 90 };
          if (typeof GUIDE !== 'undefined' && p.name) { try { GUIDE.toast('⛄ ' + p.name + '님이 눈덩이를 던졌어요!'); } catch (e) { } }
        } else if (p.snowTo && livePlayer(p.snowTo)) {
          target = { key: 'p:' + p.snowTo, pid: p.snowTo };
          to = footOf(target);
        }
        launch(from, to, target, { fromPlayer: true });
      });
    }

    function update(dt) {
      tick(dt);
      if (lastFloor !== String(state.currentFloor)) { lastFloor = String(state.currentFloor); balls = []; puffs = []; caps.clear(); spins.clear(); }
      if (!onSnowFloor()) { balls = []; puffs = []; return; }
      cool -= dt;
      receive();
      const me = state.avatar;
      balls = balls.filter(b => {
        b.t += dt;
        // 대상이 움직이면 따라간다(맞히기 쉽게)
        if (b.target === 'me') { b.tx = me.x + 32; b.ty = me.y + 90; }
        else if (b.target) { const p = footOf(b.target); if (p) { b.tx = p.x; b.ty = p.y; } }
        if (b.t < b.dur) return true;
        for (let i = 0; i < 10; i++) puffs.push({ x: b.tx, y: b.ty - 40, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 120, t: 0.45 });
        const counts = b.gid && b.gid === joinedId && playing(); // 경기 시간 안에 던지고 맞은 것만 센다
        if (b.target === 'me') {
          caps.set(me, CAP); startSpin(me, { x: me.x, y: me.y }); try { GUIDE.cancel(); } catch (e) { }
          HAPTIC.buzz(70); // [진동] 눈에 맞으면 살짝
          if (counts && b.fromPlayer) { myGot++; share({ snowGameId: joinedId, snowGot: myGot }); }
        } else if (b.target && b.target.stat) {
          if (b.fromMe) { try { TOUR.snowHit(b.target.stat); } catch (e) { } } // [조각상] 내가 던진 눈만 센다
        } else if (b.target) {
          hit(b.target);
          if (b.fromMe && (b.target.v || b.target.pid)) { try { TOUR.mission('snow'); } catch (e) { } } // [오늘의 미션]
          if (counts && b.fromMe && b.target.pid) { myHits++; share({ snowGameId: joinedId, snowHits: myHits }); }
        }
        return false;
      });
      puffs = puffs.filter(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; return p.t > 0; });
      caps.forEach((t, k) => { t -= dt; if (t <= 0) caps.delete(k); else caps.set(k, t); });
      spins.forEach((sp, k) => {
        sp.t += dt;
        const done = sp.t >= SPIN, dir = done ? 'down' : DIRS[Math.floor(sp.t / (SPIN / 8)) % 4]; // 0.15초마다 한 칸 → 두 바퀴
        if (k === me) { me.x = sp.x; me.y = sp.y; me.direction = dir; if (done) syncMyPosition(true); }
        else if (typeof k === 'string') { const p = livePlayer(k.slice(2)); if (p) p.direction = dir; }
        else if (k.frames) { k.dir = dir; k.path = []; }
        else { k.x = sp.x; k.y = sp.y; k.direction = dir; if (k.roam) { k.roam.x = sp.x + 32; k.roam.y = sp.y + 90; k.roam.dir = dir; k.roam.path = []; } }
        if (done) spins.delete(k);
      });
      VILLAGERS._list().forEach(v => {
        if (!(v.snowBack > 0)) return;
        v.snowBack -= dt;
        if (v.snowBack <= 0 && (!off || gameOn()) && Math.hypot(v.x - (me.x + 32), v.y - (me.y + 90)) < RANGE + 120) {
          launch({ x: v.x, y: v.y }, { x: me.x + 32, y: me.y + 90 }, 'me');
        }
      });
    }

    // ── 눈싸움 대회 진행
    function listen() {
      try {
        if (!firebase.auth || !firebase.auth().currentUser) return; // 익명 로그인 뒤에 읽을 수 있다
        listening = true;
        db.ref('.info/serverTimeOffset').on('value', s => { skew = Number(s.val()) || 0; });
        db.ref('snowGame').on('value', s => { game = s.val(); }, () => { });
      } catch (e) { }
    }

    function startGame() {
      if (!isAdmin()) return;
      if (gameOn()) { try { GUIDE.toast('이미 눈싸움 대회가 진행 중이에요.'); } catch (e) { } return; }
      if (typeof db === 'undefined' || !db) { try { GUIDE.toast('접속 서버에 연결되지 않아 시작할 수 없어요.'); } catch (e) { } return; }
      if (!confirm('⛄ 눈싸움 대회를 시작할까요?\n접속한 모든 분께 10초 카운트다운 후 60초 경기가 진행됩니다.')) return;
      db.ref('snowGame').set({ startAt: firebase.database.ServerValue.TIMESTAMP, id: 'g' + Date.now().toString(36), by: String(state.avatar.name || '').slice(0, 40) })
        .catch(() => { try { GUIDE.toast('대회를 시작하지 못했어요. (DB 규칙 반영 필요)'); } catch (e) { } });
    }

    // 순위: 이번 대회에 등록된 접속자만(주민 제외). 맞힌 수가 많을수록, 같으면 맞은 수가 적을수록 위
    function rank(id) {
      const rows = [];
      if (joinedId === id) rows.push({ name: state.avatar.name || '나', hits: myHits, got: myGot, me: true });
      Object.keys(state.otherPlayers || {}).forEach(pid => {
        const p = state.otherPlayers[pid];
        if (pid === state.mySessionId || !p || p.snowGameId !== id) return;
        rows.push({ name: String(p.name || '손님'), hits: Number(p.snowHits) || 0, got: Number(p.snowGot) || 0 });
      });
      rows.sort((a, b) => b.hits - a.hits || a.got - b.got);
      rows.forEach((r, i) => { r.rank = (i && rows[i - 1].hits === r.hits && rows[i - 1].got === r.got) ? rows[i - 1].rank : i + 1; });
      return { id: id, rows: rows };
    }

    // 경기 중 주민도 참여: 가까운 주민이 사람들에게 던진다(순위에는 들어가지 않음)
    function villagersJoin(dt) {
      villTimer -= dt;
      if (villTimer > 0) return;
      villTimer = 1.2 + Math.random() * 2;
      const me = state.avatar, pool = [{ t: 'me', x: me.x + 32, y: me.y + 90 }];
      Object.keys(state.otherPlayers || {}).forEach(id => { const p = livePlayer(id); if (p) pool.push({ t: { key: 'p:' + id, pid: id }, x: p.x + 32, y: p.y + 90 }); });
      const tg = pool[Math.floor(Math.random() * pool.length)];
      const near = VILLAGERS._list().filter(v => { const d = Math.hypot(v.x - tg.x, v.y - tg.y); return v.frames && d > 60 && d < 420; });
      if (!near.length) return;
      const v = near[Math.floor(Math.random() * near.length)];
      v.greet = Math.max(v.greet || 0, 0.8); v.path = [];
      launch({ x: v.x, y: v.y }, { x: tg.x, y: tg.y }, tg.t);
    }

    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }

    function renderHud(ph) {
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      if (!hud) {
        hud = el('div', 'position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:9500;pointer-events:none;display:none;padding:8px 20px;border-radius:22px;background:rgba(15,23,42,.88);color:#fff;font:700 17px "Noto Sans KR",sans-serif;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.3);');
        bigNum = el('div', 'position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9500;pointer-events:none;display:none;color:#fff;font:900 120px "Outfit","Noto Sans KR",sans-serif;text-shadow:0 0 24px rgba(56,189,248,.9),0 6px 18px rgba(0,0,0,.5);');
        wrap.appendChild(hud); wrap.appendChild(bigNum);
      }
      let key = ph;
      if (ph === 'count' || ph === 'play') {
        const t = elapsed(), sec = ph === 'count' ? Math.max(1, Math.ceil(CD - t)) : Math.max(0, Math.ceil(CD + PLAY - t));
        key += sec + ':' + myHits + ':' + myGot;
        if (key !== lastKey) {
          hud.textContent = ph === 'count' ? '⛄ 눈싸움 대회 시작까지 ' + sec + '초 · S키(⛄)로 던져요'
            : '⛄ 남은 시간 ' + sec + '초 · 🎯 맞힌 눈 ' + myHits + ' · 💥 맞은 눈 ' + myGot;
          hud.style.background = ph === 'play' && sec <= 10 ? 'rgba(220,38,38,.9)' : 'rgba(15,23,42,.88)';
          bigNum.textContent = ph === 'count' ? String(sec) : (t < CD + 1.2 ? '시작!' : '');
        }
        hud.style.display = 'block';
        bigNum.style.display = bigNum.textContent ? 'block' : 'none';
      } else { hud.style.display = 'none'; bigNum.style.display = 'none'; }
      lastKey = key;
      const showRes = ph === 'result' && result && game && result.id === game.id && dismissed !== game.id;
      if (showRes && !resEl) drawResult(wrap);
      if (!showRes && resEl) { resEl.remove(); resEl = null; }
    }

    function drawResult(wrap) {
      resEl = el('div', 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9600;width:min(360px,86vw);max-height:70vh;overflow:auto;background:rgba(15,23,42,.95);border:1px solid rgba(255,255,255,.2);border-radius:18px;padding:18px;color:#fff;font:15px "Noto Sans KR",sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.45);');
      resEl.appendChild(el('div', 'font-weight:800;font-size:20px;text-align:center;margin-bottom:12px;', '🏆 눈싸움 대회 결과'));
      if (!result.rows.length) resEl.appendChild(el('div', 'text-align:center;opacity:.8;padding:8px;', '이번 대회에 참가한 접속자가 없어요.'));
      const medal = ['🥇', '🥈', '🥉'];
      result.rows.forEach(r => {
        const row = el('div', 'display:flex;align-items:center;gap:10px;padding:9px 10px;margin:4px 0;border-radius:10px;background:' + (r.me ? 'rgba(56,189,248,.3)' : 'rgba(255,255,255,.07)') + ';');
        row.appendChild(el('span', 'width:44px;font-weight:800;', (medal[r.rank - 1] || '') + r.rank + '위'));
        row.appendChild(el('span', 'flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', r.name + (r.me ? ' (나)' : '')));
        row.appendChild(el('span', 'font-size:13px;opacity:.9;white-space:nowrap;', '🎯 ' + r.hits + ' · 💥 ' + r.got));
        resEl.appendChild(row);
      });
      resEl.appendChild(el('div', 'font-size:12px;opacity:.7;text-align:center;margin-top:8px;', '맞힌 눈이 많은 순 · 같으면 맞은 눈이 적은 순'));
      const close = el('button', 'display:block;margin:12px auto 0;padding:8px 26px;border:0;border-radius:10px;background:#0ea5e9;color:#fff;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer;', '닫기');
      close.onclick = e => { e.stopPropagation(); dismissed = game ? game.id : ''; if (resEl) { resEl.remove(); resEl = null; } };
      resEl.appendChild(close);
      wrap.appendChild(resEl);
    }

    function syncButtons() {
      const on = gameOn();
      if (btnEl) btnEl.style.display = (inSeason() || on) ? '' : 'none';
      if (offBtn) offBtn.style.display = (inSeason() && !on) ? '' : 'none'; // 경기 중에는 모두 참여
      if (playBtn) { playBtn.style.display = isAdmin() ? '' : 'none'; playBtn.style.opacity = on ? '.45' : '1'; }
    }

    function tick(dt) {
      if (!listening && typeof db !== 'undefined' && db) listen();
      const ph = phase(), id = game && game.id;
      if (gameOn() && id && joinedId !== id) { // 새 대회: 점수 0으로 참가 등록
        joinedId = id; myHits = 0; myGot = 0; result = null;
        share({ snowGameId: id, snowHits: 0, snowGot: 0 });
        try { GUIDE.cancel(); } catch (e) { }
      }
      if (ph === 'result' && id && (!result || result.id !== id) && elapsed() > CD + PLAY + 1.5) result = rank(id); // 마지막 기록이 도착할 1.5초 여유
      if (ph === 'play' && onSnowFloor()) villagersJoin(dt);
      renderHud(ph);
      syncT -= dt;
      if (syncT <= 0) { syncT = 1; syncButtons(); }
    }

    function drawCap(x, headY, left) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, left / 0.5);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(148,163,184,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, headY, 17, 7, 0, 0, Math.PI * 2);
      ctx.arc(x - 7, headY - 4, 7, 0, Math.PI * 2);
      ctx.arc(x + 6, headY - 5, 8, 0, Math.PI * 2);
      ctx.arc(x, headY - 10, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }

    function laugh(x, y) {
      ctx.font = '22px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('😆', x, y);
    }

    // 지도 좌표계에서 호출(캐릭터 위, 말풍선 아래)
    function draw() {
      if (!onSnowFloor()) return;
      caps.forEach((left, k) => {
        if (k === state.avatar) { drawCap(k.x + 32, k.y + 8 + (k.jumpY || 0), left); laugh(k.x + 52, k.y + 22 + (k.jumpY || 0)); } // 이름표를 가리지 않게 머리 옆
        else if (typeof k === 'string') {
          const p = livePlayer(k.slice(2));
          if (p) { drawCap(p.x + 32, p.y + 8 + (p.jumpY || 0), left); laugh(p.x + 52, p.y + 22 + (p.jumpY || 0)); }
        }
        else if (k.frames) drawCap(k.x, k.y - 82, left);
        else drawCap(k.x + 32, k.y + 8, left);
      });
      balls.forEach(b => {
        const p = Math.min(1, b.t / b.dur), x = b.sx + (b.tx - b.sx) * p, gy = b.sy + (b.ty - b.sy) * p;
        const y = gy - 45 - Math.sin(p * Math.PI) * b.arc;
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath(); ctx.ellipse(x, gy - 2, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#ffffff';
      puffs.forEach(p => { ctx.globalAlpha = Math.max(0, p.t / 0.45); ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;
    }

    function setOff(v) {
      off = v;
      if (offBtn) {
        offBtn.textContent = off ? '🙅' : '🙆';
        offBtn.title = off ? '눈싸움 쉬는 중 · 눌러서 다시 참여' : '눈싸움 참여 중 · 눌러서 쉬기(다른 사람이 나에게 던지지 않아요)';
        offBtn.style.background = off ? 'rgba(248,113,113,.45)' : 'rgba(255,255,255,.1)';
      }
      share({ snowOff: off });
    }

    // 길잡이 버튼 줄에 ⛄·🙆 버튼을 붙인다(겨울에만 보임)
    function mount(addBtn) {
      btnEl = addBtn('⛄', '눈덩이 던지기 (S키) · 앞쪽 사람·주민·챗봇에게 날아가요', throwBall);
      btnEl.style.background = 'rgba(186,230,253,.35)';
      sfxPrepare(); // 던지는 소리 미리 준비
      offBtn = addBtn('🙆', '', () => {
        setOff(!off);
        try { GUIDE.toast(off ? '🙅 눈싸움을 쉬어요. 다른 사람이 나에게 던지지 않아요.' : '⛄ 눈싸움에 다시 참여해요!'); } catch (e) { }
      });
      setOff(false);
      playBtn = addBtn('🎮', '눈싸움 대회 시작 (관리자 전용) · 10초 카운트다운 후 60초 경기', startGame);
      playBtn.style.background = 'rgba(250,204,21,.45)';
      syncButtons();
      window.addEventListener('keydown', e => {
        if (e.code !== 'KeyS' || e.repeat || state.isChatting) return;
        const tg = e.target && e.target.tagName;
        if (tg === 'INPUT' || tg === 'TEXTAREA') return;
        if (document.body.classList.contains('metaverse-active')) throwBall();
      });
    }

    return { mount: mount, update: update, draw: draw, throwBall: throwBall, noWallPass: playing, _state: () => ({ balls: balls.length, caps: caps.size, spins: spins.size, off: off, phase: phase(), hits: myHits, got: myGot, result: result }), _setGame: g => { game = g; } };
  })();

  /* =====================================================================
     [얼음낚시] 겨울왕국 오른쪽 아래 연못의 얼음 구멍 4곳에서 낚시를 한다.
     - 구멍 가까이에서 F키(모바일 F버튼) 또는 🎣 버튼 → 찌 기다리기 → ❗ 입질 때 바로 누르기
       → 줄다리기(누르고 있으면 초록 칸이 올라감, 물고기를 칸 안에 붙잡아 두기) → 잡은 물고기·크기
     - 기록(도감·최대 크기)은 이 기기에만 저장(localStorage)
     - 낚시 중인 모습·잡은 물고기는 접속자 DB(players)의 fishHole/fishAt/fishKind로 다른 사람 화면에도 보인다
     - 겨울왕국 주민도 가끔 빈 구멍에서 낚시한다(VILLAGERS)
     ===================================================================== */
  const FISH = (() => {
    // 4000 기준 구멍 가운데와 서는 쪽(지도에 그려진 낚싯대 손잡이 쪽)
    const HOLES = [{ x: 3175, y: 2120, side: -1 }, { x: 2858, y: 2295, side: -1 }, { x: 3290, y: 2390, side: 1 }, { x: 3592, y: 2235, side: 1 }];
    const KINDS = [
      { id: '빙어', w: 46, min: 8, max: 15, body: '#cfe0ee', back: '#7fa3c2', belly: '#f6fbff', diff: 1 },
      { id: '송어', w: 24, min: 30, max: 58, body: '#9aa486', back: '#5f6b4f', belly: '#f3dcd2', stripe: '#e88d8d', spots: true, diff: 2 },
      { id: '산천어', w: 13, min: 22, max: 38, body: '#7f93a6', back: '#3f5163', belly: '#eef2f5', parr: true, diff: 3 },
      { id: '황금빙어', w: 4, min: 12, max: 19, body: '#f6cf55', back: '#d9a21b', belly: '#fff3c4', gold: true, diff: 4 },
      { id: '장화', w: 7, junk: '👢', diff: 0.6 },
      { id: '깡통', w: 6, junk: '🥫', diff: 0.6 }
    ];
    const STORE = 'lh_fish_v1';
    // [같이 낚시] 연못 얼음 범위(4000 기준). 구멍이 다 차 있으면 이 안 어디서나 직접 구멍을 뚫는다
    const POND = [[2640, 2330], [2760, 2230], [2960, 2110], [3100, 1995], [3330, 1990], [3330, 2150], [3520, 2165], [3650, 2130], [3740, 2170], [3760, 2270], [3660, 2330], [3480, 2365], [3420, 2450], [3280, 2530], [3050, 2540], [2850, 2510], [2680, 2460], [2620, 2390]];
    const SIGN = { x: 2440, y: 2330 };  // 「오늘의 낚시왕」 게시판(발 위치, 4000 기준)
    const DRILL = 9;                    // fishHole 값: 직접 뚫은 구멍
    const SCORE = { '빙어': 1, '송어': 3, '산천어': 5, '황금빙어': 10 };
    const ADMIN = 'admin@light4u.kr', CD = 10, PLAY = 300, SHOW = 20; // 낚시대회: 10초 카운트다운 → 5분 → 20초 순위
    let game = null, skew = 0, listening = false, joinedId = '', myScore = 0, result = null, dismissed = '';
    let board = {}, boardDay = '', boardRef = null, boardT = 0, hud = null, hudTxt = null, bigNum = null, goBtn = null, resEl = null, playBtn = null, lastKey = '', newsBox = null;
    const splashes = [];
    let me = null;            // { hole, phase:'wait'|'bite'|'reel', t, kind, z, zv, fy, fv, ft, prog }
    let show = null;          // 내가 잡아 든 물고기 { kind, cm, t }
    let ui = null, btnEl = null, holding = false;
    const seen = {}, holds = {}; // 다른 접속자: 마지막 fishAt, 들고 있는 물고기
    let audio = null;

    const k = () => (state.currentMapImg ? state.currentMapImg.width / 4000 : 1);
    const hole = i => ({ x: HOLES[i].x * k(), y: HOLES[i].y * k() });
    const stand = i => ({ x: (HOLES[i].x + HOLES[i].side * 92) * k(), y: (HOLES[i].y + 6) * k() });
    const kindOf = id => KINDS.find(x => x.id === id);
    const rand = (a, b) => a + Math.random() * (b - a);
    const toast = m => { try { GUIDE.toast(m); } catch (e) { } };
    const share = patch => { if (typeof db === 'undefined' || !db || !state.mySessionId) return; try { db.ref('players/' + state.mySessionId).update(patch).catch(() => { }); } catch (e) { } };
    function load() { try { return JSON.parse(localStorage.getItem(STORE)) || { n: {}, best: {}, total: 0 }; } catch (e) { return { n: {}, best: {}, total: 0 }; } }
    function save(r) { try { localStorage.setItem(STORE, JSON.stringify(r)); } catch (e) { } }

    function others() {
      const out = [];
      Object.keys(state.otherPlayers || {}).forEach(id => {
        const p = state.otherPlayers[id];
        if (!p || id === state.mySessionId || p.floor !== state.currentFloor || p.x === undefined) return;
        out.push({ id: id, p: p, x: (p.renderX !== undefined ? p.renderX : p.x) + 32, y: (p.renderY !== undefined ? p.renderY : p.y) + 90 });
      });
      return out;
    }
    const villagers = () => { try { return VILLAGERS._list(); } catch (e) { return []; } };
    // 구멍 i를 누가 쓰고 있는지
    function taken(i, exceptVillager) {
      if (me && me.hole === i) return 'me';
      if (others().some(o => Number(o.p.fishHole) === i + 1)) return 'player';
      const v = villagers().find(v => v.fishHole === i && v !== exceptVillager);
      return v ? v : null;
    }
    function nearHole() {
      if (!isWinterFloor() || !state.avatar) return -1;
      const fx = state.avatar.x + 32, fy = state.avatar.y + 90;
      let best = -1, bd = 140 * k();
      HOLES.forEach((h, i) => { const c = hole(i), d = Math.hypot((fx - c.x) * 0.8, fy - c.y); if (d < bd) { bd = d; best = i; } });
      return best;
    }

    // ---------- [같이 낚시] 도우미 ----------
    function inPond(px, py) { // 지도 좌표가 연못 얼음 안인지
      const x = px / k(), y = py / k(); let inside = false;
      for (let i = 0, j = POND.length - 1; i < POND.length; j = i++) {
        const xi = POND[i][0], yi = POND[i][1], xj = POND[j][0], yj = POND[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }
    const sideOf = d => d === 'left' ? -1 : 1;
    const drillAt = (fx, fy, dir) => ({ x: fx + dir * 92 * k(), y: fy - 6 * k() });
    function holeOf(o) { // 다른 접속자가 쓰는 구멍 위치
      const hi = Number(o.p.fishHole);
      if (hi >= 1 && hi <= HOLES.length) return hole(hi - 1);
      if (hi === DRILL) return drillAt(o.x, o.y, sideOf(o.p.direction));
      return null;
    }
    function nearSign() {
      if (!isWinterFloor() || !state.avatar) return false;
      return Math.hypot(state.avatar.x + 32 - SIGN.x * k(), (state.avatar.y + 90 - SIGN.y * k()) * 1.3) < 120;
    }
    const eul = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return (c >= 0 && c <= 11171 && c % 28) ? '을' : '를'; };
    const clip = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
    const myUid = () => { try { const u = firebase.auth().currentUser; return u ? u.uid : ''; } catch (e) { return ''; } };
    const kstDay = () => { const d = new Date(Date.now() + skew + 9 * 3600000); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };
    const serverNow = () => Date.now() + skew;
    const elapsed = () => (serverNow() - game.startAt) / 1000;
    function phase() {
      if (!game || typeof game.startAt !== 'number' || !game.id) return '';
      const t = elapsed();
      if (t < -30) return '';
      if (t < CD) return 'count';
      if (t < CD + PLAY) return 'play';
      if (t < CD + PLAY + SHOW) return 'result';
      return '';
    }
    const gameOn = () => { const p = phase(); return p === 'count' || p === 'play'; };
    const playing = () => phase() === 'play';
    const isAdmin = () => String(state.userEmail || '').trim().toLowerCase() === ADMIN;
    const waitTime = (a, b) => playing() ? rand(1.5, 4.5) : rand(a, b); // 대회 중에는 입질이 빠르다

    function listen() {
      try {
        if (typeof db === 'undefined' || !db || !firebase.auth || !firebase.auth().currentUser) return; // 익명 로그인 뒤에 읽는다
        listening = true;
        db.ref('.info/serverTimeOffset').on('value', s => { skew = Number(s.val()) || 0; });
        db.ref('fishGame').on('value', s => { game = s.val(); }, () => { });
      } catch (e) { }
    }
    // 오늘 날짜의 순위판만 받는다(자정이 지나면 새 날짜로 바꿔 받음)
    function watchBoard() {
      const d = kstDay();
      if (!listening || d === boardDay) return;
      try { if (boardRef) boardRef.off(); } catch (e) { }
      boardDay = d; board = {};
      try { boardRef = db.ref('fishBoard/' + d); boardRef.on('value', s => { board = s.val() || {}; }, () => { }); } catch (e) { }
    }
    function rows(by) {
      const uid = myUid();
      return Object.keys(board || {}).map(id => {
        const r = board[id] || {};
        return { me: id === uid, name: String(r.name || '손님').slice(0, 40), best: Number(r.best) || 0, kind: String(r.kind || '').slice(0, 20), count: Number(r.count) || 0, at: Number(r.at) || 0 };
      }).filter(r => r.count > 0)
        .sort(by === 'count' ? (a, b) => b.count - a.count || b.best - a.best : (a, b) => b.best - a.best || a.at - b.at);
    }
    function postBoard(kd, cm) {
      const uid = myUid(), d = kstDay();
      if (!uid || !listening) return;
      const mine = (boardDay === d && board[uid]) || {};
      let best = Number(mine.best) || 0, kind = String(mine.kind || '');
      if (cm > best) { best = cm; kind = kd.id; }
      const row = { name: String(state.avatar.name || '손님').slice(0, 40), best: best, kind: kind, count: (Number(mine.count) || 0) + 1, at: firebase.database.ServerValue.TIMESTAMP };
      if (boardDay === d) board[uid] = Object.assign({}, row, { at: Date.now() }); // 내 화면에는 바로 반영
      try { db.ref('fishBoard/' + d + '/' + uid).set(row).catch(() => { }); } catch (e) { }
    }

    // 대회 순위: 이번 대회에서 점수를 낸 접속자(주민 제외)
    function rank(id) {
      const list = [];
      if (joinedId === id && (myScore > 0 || isWinterFloor())) list.push({ name: String(state.avatar.name || '나'), score: myScore, me: true });
      Object.keys(state.otherPlayers || {}).forEach(pid => {
        const p = state.otherPlayers[pid];
        if (pid === state.mySessionId || !p || p.fishGameId !== id) return;
        const sc = Number(p.fishScore) || 0;
        if (sc > 0) list.push({ name: String(p.name || '손님').slice(0, 40), score: sc });
      });
      list.sort((a, b) => b.score - a.score);
      list.forEach((r, i) => { r.rank = (i && list[i - 1].score === r.score) ? list[i - 1].rank : i + 1; });
      return { id: id, rows: list };
    }
    function startGame() {
      if (!isAdmin()) return;
      if (gameOn()) { toast('이미 낚시대회가 진행 중이에요.'); return; }
      if (typeof db === 'undefined' || !db) { toast('접속 서버에 연결되지 않아 시작할 수 없어요.'); return; }
      if (!confirm('🎣 얼음낚시 대회를 시작할까요?\n접속한 모든 분께 10초 카운트다운 후 5분 동안 진행됩니다.\n점수: 빙어 1 · 송어 3 · 산천어 5 · 황금빙어 10')) return;
      db.ref('fishGame').set({ startAt: firebase.database.ServerValue.TIMESTAMP, id: 'f' + Date.now().toString(36), by: String(state.avatar.name || '').slice(0, 40) })
        .catch(() => toast('대회를 시작하지 못했어요. (DB 규칙 반영 필요)'));
    }
    function goPond() {
      if (isWinterFloor()) return;
      try { if (PORTAL.busy()) return; PORTAL._go(WINTER_KEY, { fx: 0.72, fy: 0.9 }, '🎣 낚시대회 연못으로 가는 중…'); } catch (e) { }
    }
    function tickGame() {
      const ph = phase(), id = game && game.id;
      if (gameOn() && id && joinedId !== id) { // 새 대회: 0점으로 참가 등록
        joinedId = id; myScore = 0; result = null;
        share({ fishGameId: id, fishScore: 0 });
        beep([[523, 0.1], [659, 0.1], [784, 0.16]]);
      }
      if (ph === 'result' && id && (!result || result.id !== id) && elapsed() > CD + PLAY + 1.5) { // 마지막 기록이 도착할 1.5초 여유
        result = rank(id);
        if (dismissed !== id && joinedId === id) { fireworks(4); beep([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.32]]); }
      }
      renderHud(ph);
    }
    function renderHud(ph) {
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      if (!hud) {
        hud = el('div', 'position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:9500;display:none;align-items:center;gap:10px;padding:8px 16px;border-radius:22px;background:rgba(8,47,73,.9);color:#fff;font:700 15px "Noto Sans KR",sans-serif;max-width:94vw;box-shadow:0 6px 20px rgba(0,0,0,.3);pointer-events:none;');
        hudTxt = el('span', 'text-align:center;');
        goBtn = el('button', 'pointer-events:auto;flex:none;border:0;border-radius:12px;padding:5px 12px;font:800 14px "Noto Sans KR",sans-serif;background:#facc15;color:#0f172a;cursor:pointer;', '🚀 연못으로 가기');
        ['pointerdown', 'touchstart'].forEach(ev => goBtn.addEventListener(ev, e => e.stopPropagation()));
        goBtn.addEventListener('click', e => { e.stopPropagation(); goPond(); });
        hud.appendChild(hudTxt); hud.appendChild(goBtn);
        bigNum = el('div', 'position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9500;pointer-events:none;display:none;color:#fff;font:900 110px "Outfit","Noto Sans KR",sans-serif;text-shadow:0 0 24px rgba(250,204,21,.9),0 6px 18px rgba(0,0,0,.5);');
        wrap.appendChild(hud); wrap.appendChild(bigNum);
      }
      let key = ph;
      if (ph === 'count' || ph === 'play') {
        const t = elapsed(), sec = ph === 'count' ? Math.max(1, Math.ceil(CD - t)) : Math.max(0, Math.ceil(CD + PLAY - t));
        const top = ph === 'play' ? rank(game.id).rows[0] : null;
        const here = isWinterFloor();
        key += sec + ':' + myScore + ':' + (top ? top.name + top.score : '') + ':' + here;
        if (key !== lastKey) {
          const mmss = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
          hudTxt.textContent = ph === 'count' ? '🎣 얼음낚시 대회 시작까지 ' + sec + '초 · 겨울왕국 연못으로 모이세요!'
            : '🎣 낚시대회 ' + mmss + ' · 내 점수 ' + myScore + '점' + (top && top.score > 0 ? ' · 1위 ' + clip(top.name, 8) + ' ' + top.score + '점' : '');
          hud.style.background = ph === 'play' && sec <= 10 ? 'rgba(220,38,38,.9)' : 'rgba(8,47,73,.9)';
          goBtn.style.display = here ? 'none' : '';
          bigNum.textContent = !here ? '' : ph === 'count' ? String(sec) : (t < CD + 1.2 ? '시작!' : '');
          let snowOn = false; try { const sp = SNOW._state().phase; snowOn = sp === 'count' || sp === 'play'; } catch (e) { }
          hud.style.top = snowOn ? '60px' : '14px';
        }
        hud.style.display = 'flex';
        bigNum.style.display = bigNum.textContent ? 'block' : 'none';
      } else { hud.style.display = 'none'; bigNum.style.display = 'none'; }
      lastKey = key;
      const showRes = ph === 'result' && result && game && result.id === game.id && dismissed !== game.id && joinedId === game.id;
      if (showRes && !resEl) drawResult(wrap);
      if (!showRes && resEl) { resEl.remove(); resEl = null; }
    }
    function drawResult(wrap) {
      resEl = el('div', 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9600;width:min(360px,86vw);max-height:70vh;overflow:auto;background:rgba(8,47,73,.95);border:1px solid rgba(186,230,253,.35);border-radius:18px;padding:18px;color:#fff;font:15px "Noto Sans KR",sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.45);');
      ['pointerdown', 'touchstart', 'click'].forEach(ev => resEl.addEventListener(ev, e => e.stopPropagation()));
      resEl.appendChild(el('div', 'font-weight:800;font-size:20px;text-align:center;margin-bottom:12px;', '🏆 얼음낚시 대회 결과'));
      if (!result.rows.length) resEl.appendChild(el('div', 'text-align:center;opacity:.8;padding:8px;', '이번 대회에서 물고기를 낚은 분이 없어요.'));
      const medal = ['🥇', '🥈', '🥉'];
      result.rows.forEach(r => {
        const row = el('div', 'display:flex;align-items:center;gap:10px;padding:9px 10px;margin:4px 0;border-radius:10px;background:' + (r.me ? 'rgba(56,189,248,.3)' : 'rgba(255,255,255,.07)') + ';');
        row.appendChild(el('span', 'width:44px;font-weight:800;', (medal[r.rank - 1] || '') + r.rank + '위'));
        row.appendChild(el('span', 'flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', r.name + (r.me ? ' (나)' : '')));
        row.appendChild(el('span', 'font-size:14px;font-weight:800;white-space:nowrap;color:#fde047;', r.score + '점'));
        resEl.appendChild(row);
      });
      resEl.appendChild(el('div', 'font-size:12px;opacity:.7;text-align:center;margin-top:8px;', '빙어 1 · 송어 3 · 산천어 5 · 황금빙어 10점'));
      const close = el('button', 'display:block;margin:12px auto 0;padding:8px 26px;border:0;border-radius:10px;background:#0ea5e9;color:#fff;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer;', '닫기');
      close.onclick = e => { e.stopPropagation(); dismissed = game ? game.id : ''; if (resEl) { resEl.remove(); resEl = null; } };
      resEl.appendChild(close);
      wrap.appendChild(resEl);
    }

    // ---------- 소식·축하 ----------
    function news(name, kd, cm) {
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      if (!newsBox || !newsBox.isConnected) {
        newsBox = el('div', 'position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:71;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;max-width:92vw;');
        wrap.appendChild(newsBox);
      }
      const txt = kd.junk ? '😅 ' + name + '님이 ' + kd.id + eul(kd.id) + ' 낚았어요' : (kd.gold ? '✨ ' : '🎣 ') + name + '님이 ' + kd.id + ' ' + cm + 'cm를 낚았어요!';
      const it = el('div', 'padding:6px 14px;border-radius:16px;background:rgba(8,47,73,.85);color:#e0f2fe;font:700 14px "Noto Sans KR",sans-serif;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.25);opacity:0;transform:translateY(-6px);transition:all .3s ease;', txt);
      newsBox.appendChild(it);
      while (newsBox.children.length > 3) newsBox.firstChild.remove();
      requestAnimationFrame(() => { it.style.opacity = '1'; it.style.transform = 'none'; });
      setTimeout(() => { it.style.opacity = '0'; setTimeout(() => it.remove(), 350); }, 4500);
    }
    function banner(name, kd, cm, type) {
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      const b = el('div', 'position:absolute;left:50%;top:30%;transform:translate(-50%,-50%) scale(.7);z-index:9580;padding:14px 26px 16px;border-radius:22px;text-align:center;color:#422006;' +
        'background:linear-gradient(160deg,#fffbeb,#fde68a);border:2px solid #f59e0b;box-shadow:0 0 40px rgba(250,204,21,.7),0 18px 50px rgba(0,0,0,.35);font:800 15px/1.4 "Noto Sans KR",sans-serif;opacity:0;transition:all .3s cubic-bezier(.2,1.6,.4,1);pointer-events:none;');
      b.appendChild(el('div', 'font-size:22px;font-weight:900;', type === 'gold' ? '✨ 황금빙어 출현! ✨' : '👑 오늘의 최대어 갱신!'));
      const cv = document.createElement('canvas'); cv.width = 200; cv.height = 80; cv.style.cssText = 'display:block;margin:2px auto;';
      drawFish(cv.getContext('2d'), 100, 40, 150, kd, false, 0);
      b.appendChild(cv);
      b.appendChild(el('div', 'font-size:16px;', name + '님 · ' + kd.id + ' ' + cm + 'cm'));
      wrap.appendChild(b);
      requestAnimationFrame(() => { b.style.opacity = '1'; b.style.transform = 'translate(-50%,-50%) scale(1)'; });
      setTimeout(() => { b.style.opacity = '0'; setTimeout(() => b.remove(), 350); }, 3600);
      beep([[784, 0.1], [988, 0.1], [1175, 0.1], [1568, 0.3]]);
      fireworks(2.4);
    }
    function fireworks(sec) {
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      const cv = document.createElement('canvas');
      cv.width = wrap.clientWidth || window.innerWidth; cv.height = wrap.clientHeight || window.innerHeight;
      cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:9590;pointer-events:none;';
      wrap.appendChild(cv);
      const c = cv.getContext('2d'), parts = [], cols = ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#ffffff'];
      let last = performance.now(), left = sec, burstT = 0;
      function burst() {
        const x = cv.width * (0.15 + Math.random() * 0.7), y = cv.height * (0.12 + Math.random() * 0.35), col = cols[Math.random() * cols.length | 0];
        for (let i = 0; i < 46; i++) { const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 190; parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.1 + Math.random() * 0.6, col: col }); }
      }
      (function step(now) {
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; left -= dt; burstT -= dt;
        if (left > 0.8 && burstT <= 0) { burst(); burstT = 0.35 + Math.random() * 0.3; }
        c.clearRect(0, 0, cv.width, cv.height);
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life -= dt;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          p.vy += 160 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
          c.globalAlpha = Math.min(1, p.life); c.fillStyle = p.col; c.fillRect(p.x, p.y, 3, 3);
        }
        if (left > 0 || parts.length) requestAnimationFrame(step); else cv.remove();
      })(last);
    }
    // 다른 접속자가 낚으면: 같은 곳이면 물보라·들어 올림·소식 띠, 큰 기록은 어디에 있든 축하
    function watchCatches() {
      Object.keys(state.otherPlayers || {}).forEach(id => {
        const p = state.otherPlayers[id];
        if (!p || id === state.mySessionId) return;
        const at = p.fishAt;
        if (!at || seen[id] === at) return;
        const first = seen[id] === undefined;
        seen[id] = at;
        const kd = kindOf(p.fishKind);
        if (first || !kd) return; // 들어오기 전 기록은 무시
        const cm = Math.max(0, Math.min(200, Number(p.fishCm) || 0)), name = clip(String(p.name || '손님'), 12);
        const here = isWinterFloor() && p.floor === state.currentFloor;
        if (here) {
          holds[id] = { kind: kd, cm: cm, t: 2.8 };
          const o = others().find(x => x.id === id), c = o && holeOf(o);
          if (c) splashes.push({ x: c.x, y: c.y, t: 0 });
          news(name, kd, cm);
        }
        if (p.fishBig === true && !kd.junk) banner(name, kd, cm, kd.gold ? 'gold' : 'record');
      });
    }

    // 효과음(파일 없이 소리 합성)
    function beep(notes) {
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        let t = audio.currentTime;
        notes.forEach(n => {
          const o = audio.createOscillator(), g = audio.createGain();
          o.type = n[2] || 'sine'; o.frequency.setValueAtTime(n[0], t);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + n[1] + 0.02);
          t += n[1] * 0.8;
        });
      } catch (e) { }
    }

    function pickKind() {
      const sum = KINDS.reduce((s, x) => s + x.w, 0);
      let r = Math.random() * sum;
      for (const x of KINDS) { r -= x.w; if (r <= 0) return x; }
      return KINDS[0];
    }

    // ---------- 화면 패널 ----------
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    function buildUi() {
      if (ui) return ui;
      const wrap = document.getElementById('world-container') || document.body;
      const box = el('div', 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;display:none;align-items:flex-end;gap:12px;padding:12px 14px;' +
        'background:rgba(15,23,42,.78);border:1px solid rgba(186,230,253,.35);border-radius:18px;color:#fff;font:600 14px/1.4 sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);user-select:none;-webkit-user-select:none;');
      // 줄다리기 게이지
      const meter = el('div', 'position:relative;width:34px;height:190px;border-radius:12px;background:linear-gradient(#1e3a5f,#0b1d33);border:2px solid rgba(186,230,253,.5);overflow:hidden;display:none;');
      const zone = el('div', 'position:absolute;left:2px;right:2px;border-radius:8px;background:rgba(74,222,128,.55);border:1px solid #86efac;');
      const fish = el('div', 'position:absolute;left:50%;transform:translate(-50%,50%);font-size:20px;line-height:1;', '🐟');
      meter.appendChild(zone); meter.appendChild(fish);
      const prog = el('div', 'position:relative;width:10px;height:190px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;display:none;');
      const progBar = el('div', 'position:absolute;left:0;right:0;bottom:0;height:30%;background:linear-gradient(#fde047,#22c55e);');
      prog.appendChild(progBar);
      const side = el('div', 'display:flex;flex-direction:column;gap:8px;min-width:190px;');
      const msg = el('div', 'font-size:15px;text-align:center;min-height:42px;display:flex;align-items:center;justify-content:center;', '');
      const act = el('button', 'border:0;border-radius:14px;padding:12px 14px;font:800 16px sans-serif;color:#0f172a;background:#7dd3fc;cursor:pointer;touch-action:none;', '🎣 당기기');
      const row = el('div', 'display:flex;gap:6px;');
      const book = el('button', 'flex:1;border:0;border-radius:10px;padding:7px;font:700 13px sans-serif;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;', '📖 도감');
      const quit = el('button', 'flex:1;border:0;border-radius:10px;padding:7px;font:700 13px sans-serif;background:rgba(248,113,113,.35);color:#fff;cursor:pointer;', '✕ 그만하기');
      row.appendChild(book); row.appendChild(quit);
      // [진동] 📳 켜기/끄기(진동이 되는 휴대폰에서만 보임)
      if (HAPTIC.can()) {
        const vib = el('button', 'flex:0 0 auto;border:0;border-radius:10px;padding:7px 9px;font:700 13px sans-serif;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;', '');
        // 지금 상태를 그대로 보여 준다(켜짐/꺼짐). 누르면 바뀌고, 켤 때는 바로 진동 시험
        const syncVib = () => { vib.textContent = HAPTIC.isOff() ? '📴 진동 꺼짐' : '📳 진동 켜짐'; vib.style.opacity = HAPTIC.isOff() ? '.6' : '1'; };
        vib.addEventListener('click', () => { HAPTIC.setOff(!HAPTIC.isOff()); syncVib(); if (!HAPTIC.isOff()) HAPTIC.test(); else { try { GUIDE.toast('📴 진동을 껐어요. 다시 누르면 켜져요.'); } catch (e) { } } });
        syncVib();
        row.insertBefore(vib, book);
      }
      side.appendChild(msg); side.appendChild(act); side.appendChild(row);
      box.appendChild(meter); box.appendChild(prog); box.appendChild(side);
      ['pointerdown', 'click', 'touchstart'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation()));
      const down = e => { e.preventDefault(); holding = true; press(); };
      const up = e => { e.preventDefault(); holding = false; };
      act.addEventListener('pointerdown', down); act.addEventListener('pointerup', up); act.addEventListener('pointerleave', up); act.addEventListener('pointercancel', up);
      book.addEventListener('click', () => openBook());
      quit.addEventListener('click', () => stop(true));
      wrap.appendChild(box);
      ui = { box: box, meter: meter, zone: zone, fish: fish, prog: prog, progBar: progBar, msg: msg, act: act };
      return ui;
    }
    function setMsg(t) { if (ui) ui.msg.textContent = t; }

    // 물고기 그림(캔버스)
    function drawFish(c, x, y, len, kd, flip, t) {
      if (kd.junk) { c.font = Math.round(len * 1.1) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kd.junk, x, y); return; }
      const h = len * 0.32, sw = Math.sin((t || 0) * 12) * 0.12;
      c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.rotate(sw * 0.3);
      if (kd.gold) { c.shadowColor = 'rgba(255,215,80,.95)'; c.shadowBlur = len * 0.4; }
      // 꼬리
      c.fillStyle = kd.back;
      c.beginPath(); c.moveTo(-len * 0.38, 0); c.lineTo(-len * 0.56, -h * 0.75 + sw * h); c.lineTo(-len * 0.5, 0); c.lineTo(-len * 0.56, h * 0.75 + sw * h); c.closePath(); c.fill();
      // 몸통
      const g = c.createLinearGradient(0, -h, 0, h);
      g.addColorStop(0, kd.back); g.addColorStop(0.45, kd.body); g.addColorStop(1, kd.belly);
      c.fillStyle = g;
      c.beginPath(); c.ellipse(0, 0, len * 0.42, h * 0.62, 0, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      if (kd.stripe) { c.strokeStyle = kd.stripe; c.globalAlpha = 0.75; c.lineWidth = h * 0.18; c.beginPath(); c.moveTo(-len * 0.32, h * 0.05); c.quadraticCurveTo(0, h * 0.12, len * 0.3, 0); c.stroke(); c.globalAlpha = 1; }
      if (kd.spots) { c.fillStyle = 'rgba(40,40,30,.55)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-len * 0.25 + i * len * 0.08, -h * 0.3 + (i % 2) * h * 0.12, len * 0.012 + 0.6, 0, 7); c.fill(); } }
      if (kd.parr) { c.fillStyle = 'rgba(40,55,70,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-len * 0.24 + i * len * 0.09, 0, len * 0.025, h * 0.28, 0, 0, 7); c.fill(); } }
      // 눈·지느러미
      c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.27, -h * 0.12, h * 0.16, 0, 7); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(len * 0.29, -h * 0.12, h * 0.09, 0, 7); c.fill();
      c.fillStyle = kd.back; c.globalAlpha = 0.8;
      c.beginPath(); c.moveTo(-len * 0.05, -h * 0.55); c.lineTo(len * 0.08, -h * 0.95); c.lineTo(len * 0.14, -h * 0.5); c.closePath(); c.fill();
      c.globalAlpha = 1;
      if (kd.gold) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(-len * 0.1, -h * 0.25, h * 0.08, 0, 7); c.fill(); }
      c.restore();
    }

    // 결과 카드
    function resultCard(kd, cm, isNew, isBest, note) {
      const wrap = document.getElementById('world-container') || document.body;
      const card = el('div', 'position:absolute;left:50%;top:20%;transform:translate(-50%,-50%) scale(.85);z-index:72;min-width:240px;padding:18px 22px;border-radius:20px;text-align:center;color:#0f172a;' +
        'background:linear-gradient(160deg,#ffffff,#e0f2fe);box-shadow:0 18px 50px rgba(2,32,71,.45);font:700 15px/1.45 sans-serif;opacity:0;transition:all .25s ease;pointer-events:none;');
      const cv = document.createElement('canvas'); cv.width = 220; cv.height = 110; cv.style.cssText = 'display:block;margin:0 auto 4px;';
      drawFish(cv.getContext('2d'), 110, 55, kd.junk ? 70 : 170, kd, false, 0);
      card.appendChild(cv);
      card.appendChild(el('div', 'font-size:20px;font-weight:900;', kd.junk ? (kd.id + '... 꽝! 😅') : (kd.gold ? '✨ ' : '🎣 ') + kd.id + ' ' + cm + 'cm'));
      const tag = isNew ? '📖 도감에 새로 올렸어요!' : (isBest ? '🏆 ' + kd.id + ' 최대 크기 갱신!' : (kd.junk ? '다음엔 물고기가 올 거예요' : '잘 잡았어요!'));
      card.appendChild(el('div', 'font-size:13px;color:#0369a1;margin-top:2px;', tag));
      if (note) card.appendChild(el('div', 'font-size:13px;color:#b45309;margin-top:2px;', note));
      wrap.appendChild(card);
      requestAnimationFrame(() => { card.style.opacity = '1'; card.style.transform = 'translate(-50%,-50%) scale(1)'; });
      setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }, 2600);
    }

    function openBook() {
      const r = load();
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:75;background:rgba(2,6,23,.55);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(92vw,460px);max-height:84vh;overflow:auto;padding:18px;border-radius:20px;background:linear-gradient(160deg,#f8fdff,#dbeefe);color:#0f172a;font:600 14px/1.4 sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4);');
      const got = KINDS.filter(x => r.n[x.id]).length;
      box.appendChild(el('div', 'font-size:19px;font-weight:900;margin-bottom:2px;', '📖 나의 얼음낚시 도감'));
      box.appendChild(el('div', 'font-size:13px;color:#475569;margin-bottom:12px;', '모은 종류 ' + got + ' / ' + KINDS.length + ' · 총 ' + (r.total || 0) + '번 낚음 · 이 기기에 저장돼요'));
      const grid = el('div', 'display:grid;grid-template-columns:repeat(2,1fr);gap:10px;');
      KINDS.forEach(kd => {
        const n = r.n[kd.id] || 0;
        const cell = el('div', 'padding:10px;border-radius:14px;background:' + (n ? '#fff' : 'rgba(148,163,184,.25)') + ';text-align:center;');
        const cv = document.createElement('canvas'); cv.width = 150; cv.height = 64; cv.style.cssText = 'display:block;margin:0 auto;' + (n ? '' : 'filter:brightness(0) opacity(.25);');
        drawFish(cv.getContext('2d'), 75, 32, kd.junk ? 44 : 110, n ? kd : Object.assign({}, kd, { gold: false }), false, 0);
        cell.appendChild(cv);
        cell.appendChild(el('div', 'font-weight:900;', n ? kd.id : '???'));
        cell.appendChild(el('div', 'font-size:12px;color:#475569;', n ? (n + '마리' + (r.best[kd.id] ? ' · 최대 ' + r.best[kd.id] + 'cm' : '')).replace('마리', kd.junk ? '번' : '마리') : '아직 못 잡았어요'));
        grid.appendChild(cell);
      });
      box.appendChild(grid);
      const rk = el('button', 'margin-top:14px;width:100%;border:0;border-radius:12px;padding:10px;font:800 15px sans-serif;background:#f59e0b;color:#fff;cursor:pointer;', '🏆 오늘의 낚시왕 순위 보기');
      rk.addEventListener('click', () => { bg.remove(); openBoard(); });
      box.appendChild(rk);
      const close = el('button', 'margin-top:8px;width:100%;border:0;border-radius:12px;padding:10px;font:800 15px sans-serif;background:#0ea5e9;color:#fff;cursor:pointer;', '닫기');
      box.appendChild(close);
      bg.appendChild(box);
      const shut = () => bg.remove();
      close.addEventListener('click', shut);
      bg.addEventListener('click', e => { if (e.target === bg) shut(); });
      ['pointerdown', 'touchstart'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      wrap.appendChild(bg);
    }

    function openBoard() {
      watchBoard();
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:75;background:rgba(2,6,23,.55);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(94vw,500px);max-height:84vh;overflow:auto;padding:18px;border-radius:20px;background:linear-gradient(160deg,#fffbeb,#fde7b0);color:#0f172a;font:600 14px/1.4 sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4);');
      box.appendChild(el('div', 'font-size:19px;font-weight:900;margin-bottom:2px;', '🏆 오늘의 낚시왕'));
      box.appendChild(el('div', 'font-size:13px;color:#78350f;margin-bottom:12px;', '오늘 겨울왕국 연못에서 모두가 낚은 기록이에요 · 매일 밤 12시에 새로 시작해요'));
      const cols = el('div', 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;');
      [['best', '📏 가장 큰 물고기', r => r.kind + ' ' + r.best + 'cm'], ['count', '🐟 가장 많이 낚은', r => r.count + '마리']].forEach(cfg => {
        const col = el('div', 'padding:10px;border-radius:14px;background:#fff;');
        col.appendChild(el('div', 'font-weight:900;margin-bottom:6px;', cfg[1]));
        const list = rows(cfg[0]).slice(0, 10);
        if (!list.length) col.appendChild(el('div', 'font-size:12px;color:#64748b;', '아직 기록이 없어요. 첫 주인공이 되어 보세요!'));
        list.forEach((r, i) => {
          const line = el('div', 'display:flex;gap:6px;align-items:center;padding:4px 6px;border-radius:8px;font-size:13px;' + (r.me ? 'background:#e0f2fe;' : ''));
          line.appendChild(el('span', 'width:24px;flex:none;font-weight:800;', ['🥇', '🥈', '🥉'][i] || (i + 1) + '.'));
          line.appendChild(el('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;', r.name + (r.me ? ' (나)' : '')));
          line.appendChild(el('span', 'flex:none;font-size:12px;color:#0369a1;white-space:nowrap;', cfg[2](r)));
          col.appendChild(line);
        });
        cols.appendChild(col);
      });
      box.appendChild(cols);
      if (!listening) box.appendChild(el('div', 'font-size:12px;color:#b45309;margin-top:8px;', '접속 서버에 연결되면 순위가 보여요.'));
      const close = el('button', 'margin-top:14px;width:100%;border:0;border-radius:12px;padding:10px;font:800 15px sans-serif;background:#0ea5e9;color:#fff;cursor:pointer;', '닫기');
      box.appendChild(close);
      bg.appendChild(box);
      close.addEventListener('click', () => bg.remove());
      bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
      ['pointerdown', 'touchstart'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      wrap.appendChild(bg);
    }

    // ---------- 진행 ----------
    function start(i) {
      const who = taken(i);
      if (who === 'player') { toast('🎣 다른 분이 이 구멍에서 낚시 중이에요. 얼음 위 빈 곳에서 F키를 누르면 새 구멍을 뚫을 수 있어요.'); return; }
      if (who && who !== 'me') { who.fishHole = null; who.mode = 'rest'; who.wait = 0.5; who.bubble = '😊'; who.bubbleTime = 2; } // 주민은 자리를 양보
      const s = stand(i), c = hole(i), av = state.avatar;
      try { ICE.reset(); } catch (e) { }
      av.x = s.x - 32; av.y = s.y - 90; av.vx = 0; av.vy = 0;
      av.direction = c.x > s.x ? 'right' : 'left';
      begin(i, c, false);
    }
    // [같이 낚시] 구멍이 차 있으면 연못 얼음 위 아무 데서나 새 구멍을 뚫는다
    function drill() {
      const av = state.avatar, fx = av.x + 32, fy = av.y + 90;
      const spots = HOLES.map((h, i) => hole(i));
      others().forEach(o => { if (Number(o.p.fishHole) === DRILL) { const c = holeOf(o); if (c) spots.push(c); } });
      const ok = c => inPond(c.x, c.y) && spots.every(s => Math.hypot(s.x - c.x, (s.y - c.y) * 1.4) > 120 * k());
      const pref = sideOf(av.direction);
      const dir = [pref, -pref].find(d => ok(drillAt(fx, fy, d)));
      if (!dir) { toast('🧊 여기는 구멍을 뚫기 어려워요. 얼음 한가운데 빈 곳으로 조금 옮겨 보세요.'); return; }
      try { ICE.reset(); } catch (e) { }
      av.vx = 0; av.vy = 0; av.direction = dir > 0 ? 'right' : 'left';
      begin(DRILL, drillAt(fx, fy, dir), true);
    }
    function begin(i, c, drilled) {
      me = { hole: i, c: c, phase: drilled ? 'drill' : 'wait', t: drilled ? 1.2 : waitTime(2, 7), since: performance.now() };
      holding = false;
      buildUi(); ui.box.style.display = 'flex';
      ui.meter.style.display = 'none'; ui.prog.style.display = 'none';
      ui.act.textContent = '🎣 챔질 (F / Space)';
      setMsg(drilled ? '🧊 얼음을 뚫는 중…' : '찌를 지켜보세요… 🎣');
      share({ fishHole: i === DRILL ? DRILL : i + 1 });
      if (drilled) beep([[150, 0.07, 'square'], [120, 0.07, 'square'], [170, 0.07, 'square'], [110, 0.07, 'square'], [160, 0.07, 'square'], [100, 0.1, 'square']]);
    }
    function stop(byUser) {
      if (!me) return;
      me = null; holding = false;
      HAPTIC.stop(); // [진동] 낚시를 그만두면 즉시 멈춤
      if (ui) ui.box.style.display = 'none';
      share({ fishHole: 0 });
      if (byUser) toast('🎣 낚시를 마쳤어요. 📖 도감은 다음에도 볼 수 있어요.');
    }
    function bite() {
      me.phase = 'bite'; me.t = 1.1;
      setMsg('❗ 입질이에요! 지금 누르세요!');
      ui.act.style.background = '#fde047';
      HAPTIC.buzz([220, 90, 220]); // [진동] 부르르-부르르: 물었어요!
      beep([[880, 0.09, 'square'], [1180, 0.12, 'square']]);
    }
    function hook() {
      const kd = pickKind();
      me.phase = 'reel'; me.kind = kd;
      me.zh = Math.max(0.2, 0.36 - 0.04 * kd.diff);
      me.z = 0.5 - me.zh / 2; me.zv = 0; me.fy = 0.5; me.fv = 0; me.ft = 0; me.goal = 0.5; me.prog = 0.3; me.hz = 0;
      ui.meter.style.display = 'block'; ui.prog.style.display = 'block';
      ui.zone.style.height = (me.zh * 100) + '%';
      ui.fish.textContent = kd.junk ? '❔' : (kd.gold ? '✨' : '🐟');
      ui.act.style.background = '#7dd3fc';
      ui.act.textContent = '🎣 당기기 (누르고 있기)';
      setMsg('물고기를 초록 칸 안에 붙잡아 두세요!');
      beep([[520, 0.08], [660, 0.1]]);
    }
    function press() {
      if (!me) return;
      if (performance.now() - me.since < 500) return; // 시작할 때 누른 F키가 이어서 눌린 것은 무시
      if (me.phase === 'drill') return;
      if (me.phase === 'wait') { setMsg('아직이에요… 찌가 크게 흔들리고 ❗가 뜨면 누르세요'); return; }
      if (me.phase === 'bite') hook();
    }
    function landed() {
      const kd = me.kind, cm = kd.junk ? 0 : Math.round(rand(kd.min, kd.max) * 10) / 10;
      const r = load();
      const isNew = !r.n[kd.id];
      const isBest = !kd.junk && cm > (r.best[kd.id] || 0) && !isNew;
      r.n[kd.id] = (r.n[kd.id] || 0) + 1; r.total = (r.total || 0) + 1;
      if (!kd.junk && cm > (r.best[kd.id] || 0)) r.best[kd.id] = cm;
      save(r);
      const top = rows('best')[0];
      const big = !kd.junk && (!!kd.gold || (!!top && cm > top.best)); // 황금빙어이거나 오늘의 최대어
      let note = big && !kd.gold ? '👑 오늘의 최대어예요!' : '';
      if (playing() && game && joinedId === game.id) {
        const pt = SCORE[kd.id] || 0;
        myScore += pt;
        share({ fishGameId: joinedId, fishScore: myScore });
        note = '🏁 대회 점수 +' + pt + '점 (합계 ' + myScore + '점)' + (note ? ' · ' + note : '');
      }
      if (!kd.junk) { postBoard(kd, cm); try { TOUR.mission('fish'); } catch (e) { } } // [오늘의 미션]
      resultCard(kd, cm, isNew, isBest, note);
      show = { kind: kd, cm: cm, t: 2.8 };
      splashes.push({ x: me.c.x, y: me.c.y, t: 0 });
      beep(kd.junk ? [[330, 0.12], [262, 0.2]] : [[660, 0.08], [880, 0.08], [1320, 0.18]]);
      // [진동] 잡았다! 짧게 세 번 + 길게(황금빙어는 더 화려하게, 꽝은 짧게 한 번)
      HAPTIC.stop();
      HAPTIC.buzz(kd.junk ? [60] : kd.gold ? [80, 50, 80, 50, 80, 50, 80, 120, 500] : [80, 60, 80, 60, 80, 120, 300]);
      share({ fishAt: Date.now(), fishKind: kd.id, fishCm: cm, fishBig: big });
      if (big) setTimeout(() => banner(clip(String(state.avatar.name || '나'), 12), kd, cm, kd.gold ? 'gold' : 'record'), 700);
      next('잡았어요! 다시 찌를 지켜보세요… 🎣');
    }
    function next(text) {
      me.phase = 'wait'; me.t = waitTime(3, 8);
      ui.meter.style.display = 'none'; ui.prog.style.display = 'none';
      ui.act.style.background = '#7dd3fc'; ui.act.textContent = '🎣 챔질 (F / Space)';
      setMsg(text);
    }

    function update(dt) {
      if (!listening) listen();
      boardT -= dt;
      if (boardT <= 0) { boardT = 3; watchBoard(); }
      tickGame();
      if (show) { show.t -= dt; if (show.t <= 0) show = null; }
      Object.keys(holds).forEach(id => { holds[id].t -= dt; if (holds[id].t <= 0) delete holds[id]; });
      for (let i = splashes.length - 1; i >= 0; i--) { splashes[i].t += dt; if (splashes[i].t > 0.9) splashes.splice(i, 1); }
      watchCatches();
      if (btnEl) btnEl.style.display = isWinterFloor() ? '' : 'none';
      if (playBtn) { playBtn.style.display = isAdmin() && isWinterFloor() ? '' : 'none'; playBtn.style.opacity = gameOn() ? '.45' : '1'; }
      if (!me) return;
      if (!isWinterFloor() || (typeof PORTAL !== 'undefined' && PORTAL.busy())) { stop(false); return; }
      const ks = state.keys || {};
      if (ks.ArrowUp || ks.ArrowDown || ks.ArrowLeft || ks.ArrowRight) { stop(true); return; } // 움직이면 낚시 끝
      const hold = holding || ks.Space || ks.KeyF;
      if (me.phase === 'drill') { me.t -= dt; if (me.t <= 0) { me.phase = 'wait'; me.t = waitTime(2, 6); setMsg('구멍이 뚫렸어요! 찌를 지켜보세요… 🎣'); } }
      else if (me.phase === 'wait') { me.t -= dt; if (me.t <= 0) bite(); }
      else if (me.phase === 'bite') { me.t -= dt; if (me.t <= 0) { beep([[300, 0.15]]); HAPTIC.buzz(300); next('앗, 놓쳤어요! 다시 기다려요… 🎣'); } }
      else if (me.phase === 'reel') {
        const kd = me.kind;
        // 초록 칸: 누르면 올라가고 떼면 내려간다
        me.zv += (hold ? 2.4 : -2.1) * dt;
        me.zv = Math.max(-1.1, Math.min(1.1, me.zv));
        me.z += me.zv * dt;
        if (me.z < 0) { me.z = 0; me.zv = Math.max(0, me.zv) * 0.3; }
        if (me.z > 1 - me.zh) { me.z = 1 - me.zh; me.zv = Math.min(0, me.zv) * 0.3; }
        // 물고기: 이리저리 도망
        me.ft -= dt;
        if (me.ft <= 0) { me.ft = rand(0.5, 1.6) / Math.sqrt(kd.diff); me.goal = rand(0.05, 0.95); }
        const sp = 0.25 + 0.16 * kd.diff;
        me.fv += ((me.goal - me.fy) * 4 - me.fv * 2.2) * dt * (0.8 + kd.diff * 0.35);
        me.fv = Math.max(-sp, Math.min(sp, me.fv));
        me.fy = Math.max(0.03, Math.min(0.97, me.fy + me.fv * dt));
        const inZone = me.fy >= me.z && me.fy <= me.z + me.zh;
        me.prog += (inZone ? 0.3 : -(0.16 + 0.04 * kd.diff)) * dt;
        ui.zone.style.bottom = (me.z * 100) + '%';
        ui.fish.style.bottom = (me.fy * 100) + '%';
        ui.progBar.style.height = Math.max(0, Math.min(1, me.prog)) * 100 + '%';
        ui.zone.style.background = inZone ? 'rgba(74,222,128,.7)' : 'rgba(74,222,128,.35)';
        // [진동] 걸려 있는 동안 톡톡톡: 칸 안이면 짧고 약하게, 칸 밖(도망치는 중)이면 길고 세게
        me.hz -= dt;
        if (me.hz <= 0) { if (inZone) { HAPTIC.buzz(35); me.hz = 0.45; } else { HAPTIC.buzz(110); me.hz = 0.26; } }
        if (me.prog >= 1) landed();
        else if (me.prog <= 0) { beep([[392, 0.1], [294, 0.22]]); HAPTIC.buzz(450); next('줄이 풀려 도망갔어요… 다시 기다려요 🎣'); }
      }
    }

    // ---------- 지도 위 그리기(낚싯대·찌·들어 올린 물고기) ----------
    function rod(fx, fy, c, phase, t) {
      const dir = c.x > fx ? 1 : -1;
      const hx = fx + dir * 14, hy = fy - 44;
      const bend = phase === 'reel' ? 26 : 8;
      const tx = c.x - dir * 10, ty = Math.min(hy, c.y) - 62 + (phase === 'reel' ? 18 + Math.sin(t * 18) * 4 : 0);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + tx) / 2, Math.min(hy, ty) - bend, tx, ty); ctx.stroke();
      // 낚싯줄과 찌
      let by = c.y - 4;
      if (phase === 'wait') by += Math.sin(t * 2.4) * 1.5;
      if (phase === 'bite') by += 5 + Math.sin(t * 30) * 3;
      const bx = c.x + (phase === 'reel' ? Math.sin(t * 9) * 10 : 0);
      ctx.strokeStyle = 'rgba(240,248,255,.9)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(bx, by - 2, 3.4, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - 2, 3.4, 0, Math.PI); ctx.fill();
      if (phase === 'bite' || phase === 'reel') { // 물보라
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5;
        const r = 6 + ((t * 30) % 10);
        ctx.beginPath(); ctx.ellipse(bx, by, r, r * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      if (phase === 'bite') {
        ctx.save(); ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#facc15';
        ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 4;
        ctx.strokeText('❗', fx + 34, fy - 112); ctx.fillText('❗', fx + 34, fy - 112); ctx.restore();
      }
    }
    function lifted(fx, fy, kd, t, cm) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      const y = fy - 150 + Math.sin(t * 6) * 2; // 이름표 위
      drawFish(ctx, fx, y, kd.junk ? 26 : 46, kd, false, t);
      if (cm) { // 크기 표시
        ctx.globalAlpha = 1; ctx.font = '800 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(15,23,42,.8)'; ctx.fillStyle = kd.gold ? '#fde047' : '#ffffff';
        ctx.strokeText(cm + 'cm', fx, y - 22); ctx.fillText(cm + 'cm', fx, y - 22);
      }
      ctx.restore();
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
    function label(x, y, txt) {
      ctx.save(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(txt).width + 18;
      ctx.fillStyle = 'rgba(15,23,42,.72)'; rr(x - w / 2, y - 15, w, 26, 13); ctx.fill();
      ctx.fillStyle = '#e0f2fe'; ctx.fillText(txt, x, y + 3); ctx.restore();
    }
    // 직접 뚫은 얼음 구멍(s: 0~1 크기)
    function drawHole(c, s) {
      const rx = 42 * k() * s, ry = 23 * k() * s;
      if (rx < 1) return;
      ctx.save();
      ctx.fillStyle = 'rgba(226,240,250,.7)'; ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * 1.12, ry * 1.2, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(c.x, c.y - ry * 0.3, 1, c.x, c.y, rx);
      g.addColorStop(0, '#5b7489'); g.addColorStop(0.7, '#3b5266'); g.addColorStop(1, '#283b4c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(186,230,253,.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(c.x, c.y + 1, rx * 0.9, ry * 0.8, 0, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.restore();
    }
    function chips(c, t) { // 얼음 뚫을 때 튀는 조각
      ctx.save(); ctx.fillStyle = 'rgba(240,249,255,.95)';
      for (let i = 0; i < 10; i++) {
        const a = i * 0.7 + t * 9, r = (10 + ((t * 80 + i * 13) % 34)) * k();
        ctx.fillRect(c.x + Math.cos(a) * r * 1.4, c.y - 6 + Math.sin(a) * r * 0.5 - ((t * 60 + i * 7) % 16), 3, 3);
      }
      ctx.restore();
    }
    function drawSplash(s) {
      const p = s.t / 0.9;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = 'rgba(224,242,254,.9)'; ctx.lineWidth = 2;
      const r = 10 + p * 46;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2, d = p * 40;
        ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.4 - Math.sin(p * Math.PI) * 36, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // 「오늘의 낚시왕」 나무 게시판(상위 3명)
    function drawSign() {
      const bx = SIGN.x * k(), by = SIGN.y * k(), w = 184, h = 116, x0 = bx - w / 2, y0 = by - 44 - h;
      ctx.save();
      ctx.fillStyle = 'rgba(30,41,59,.2)'; ctx.beginPath(); ctx.ellipse(bx, by, w * 0.42, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x0 + 22, y0 + h - 6, 10, 50); ctx.fillRect(x0 + w - 32, y0 + h - 6, 10, 50);
      const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#a86b3c'); g.addColorStop(1, '#7c4a26');
      ctx.fillStyle = g; rr(x0, y0, w, h, 10); ctx.fill();
      ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#f8fbff'; ctx.beginPath(); ctx.ellipse(bx, y0 + 1, w / 2 + 3, 7, 0, Math.PI, 0); ctx.fill(); // 지붕 위 눈
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde68a'; ctx.font = '800 14px "Noto Sans KR",sans-serif';
      ctx.fillText('🏆 오늘의 낚시왕', bx, y0 + 19);
      const top = rows('best').slice(0, 3);
      ctx.fillStyle = '#fff7ed'; ctx.font = '700 12px "Noto Sans KR",sans-serif';
      if (!top.length) { ctx.fillText('아직 기록이 없어요', bx, y0 + 52); ctx.fillText('첫 주인공이 되어 보세요!', bx, y0 + 72); }
      ctx.textAlign = 'left';
      top.forEach((r, i) => ctx.fillText(['🥇', '🥈', '🥉'][i] + ' ' + clip(r.name, 5) + ' · ' + r.kind + ' ' + r.best + 'cm', x0 + 10, y0 + 44 + i * 20));
      ctx.textAlign = 'center'; ctx.font = '600 10.5px "Noto Sans KR",sans-serif'; ctx.fillStyle = 'rgba(255,247,237,.75)';
      ctx.fillText(nearSign() ? 'F키(F버튼)로 전체 순위 보기' : '가까이 오면 전체 순위', bx, y0 + h - 11);
      ctx.restore();
    }
    // 캐릭터보다 아래 그리는 것: 게시판·직접 뚫은 구멍
    function drawUnder() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      drawSign();
      others().forEach(o => { if (Number(o.p.fishHole) === DRILL) { const c = holeOf(o); if (c) drawHole(c, 1); } });
      if (me && me.hole === DRILL) drawHole(me.c, me.phase === 'drill' ? Math.max(0.15, 1 - me.t / 1.2) : 1);
    }

    function draw() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      const t = performance.now() / 1000;
      const fx = state.avatar.x + 32, fy = state.avatar.y + 90;
      // 구멍 근처·얼음 위 안내
      if (!me) {
        const n = nearHole();
        if (n >= 0 && !taken(n)) { const c = hole(n); label(c.x, c.y - 46 + Math.sin(t * 3) * 2, '🎣 F키(F버튼)로 얼음낚시'); }
        else if (inPond(fx, fy)) label(fx, fy + 28, '🧊 F키(F버튼)로 얼음 뚫고 낚시');
      }
      // 주민
      villagers().forEach(v => {
        if (v.mode === 'fishing' && v.fishHole !== null && v.fishHole !== undefined && !(v.greet > 0)) rod(v.x, v.y, hole(v.fishHole), v.fishCatch > 0 ? 'reel' : 'wait', t + (v.fishPh || 0));
        if (v.fishCatch > 0 && v.fishKind) lifted(v.x, v.y, v.fishKind, t);
      });
      // 다른 접속자
      others().forEach(o => {
        const hi = Number(o.p.fishHole), c = holeOf(o);
        if (c && (hi === DRILL || Math.hypot(o.x - stand(hi - 1).x, o.y - stand(hi - 1).y) < 60)) rod(o.x, o.y, c, holds[o.id] ? 'reel' : 'wait', t + 1.3);
        if (holds[o.id]) lifted(o.x, o.y, holds[o.id].kind, t, holds[o.id].cm);
      });
      // 나
      if (me) { if (me.phase === 'drill') chips(me.c, t); else rod(fx, fy, me.c, me.phase, t); }
      if (show) lifted(fx, fy, show.kind, t, show.cm);
      splashes.forEach(drawSplash);
    }

    // F키·F버튼: 구멍 근처면 낚시 시작, 낚시 중이면 챔질
    function interact() {
      if (me) { press(); return true; }
      if (!isWinterFloor()) return false;
      const n = nearHole();
      if (n >= 0 && taken(n) !== 'player') { start(n); return true; }
      if (inPond(state.avatar.x + 32, state.avatar.y + 90)) { drill(); return true; } // 빈 구멍이 없으면 직접 뚫기
      if (nearSign()) { openBoard(); return true; }
      if (n >= 0) { start(n); return true; }
      return false;
    }
    function mount(addBtn) {
      btnEl = addBtn('🎣', '얼음낚시 (겨울왕국 연못의 얼음 구멍 근처나 얼음 위에서 F키) · 📖 도감·🏆 순위', () => {
        if (me) { stop(true); return; }
        if (!interact()) { toast('🎣 겨울왕국 오른쪽 아래 연못으로 가면 낚시할 수 있어요. (📖 도감을 함께 열어요)'); openBook(); }
      });
      btnEl.style.background = 'rgba(125,211,252,.35)';
      btnEl.style.display = 'none';
      playBtn = addBtn('🏁', '얼음낚시 대회 시작 (관리자 전용) · 10초 카운트다운 후 5분', startGame);
      playBtn.style.background = 'rgba(250,204,21,.45)';
      playBtn.style.display = 'none';
      window.addEventListener('keydown', e => {
        if (!me || e.repeat) return;
        if (e.code === 'Escape') stop(true);
        else if (e.code === 'Space') press(); // 스페이스: 챔질(낚시 중에는 점프 안 함)
      });
    }

    // 주민 낚시용: 빈 구멍 하나와 설 자리
    function freeHole(v) {
      const idx = HOLES.map((h, i) => i).filter(i => !taken(i, v));
      return idx.length ? idx[Math.floor(Math.random() * idx.length)] : -1;
    }

    return {
      update: update, draw: draw, drawUnder: drawUnder, interact: interact, mount: mount, busy: () => !!me, openBoard: openBoard, fireworks: fireworks,
      _game: g => { game = g; }, _board: b => { board = b; }, _state: () => ({ phase: phase(), score: myScore, result: result, board: rows('best') }), drill: drill, inPond: inPond,
      freeHole: freeHole, stand: stand, hole: hole, randomKind: () => { let x; do { x = pickKind(); } while (x.junk && Math.random() < 0.7); return x; },
      _me: () => me && { hole: me.hole, phase: me.phase, prog: me.prog }, _force: p => { if (me && p === 'bite') bite(); if (me && p === 'land' && me.phase === 'reel') me.prog = 1; }
    };
  })();

  /* =====================================================================
     [컬링] 겨울왕국 오른쪽 위 축제장 스케이트장에서 빨강·파랑 스톤을 번갈아 던진다.
     - 던지는 자리(핵) 근처에서 F키(모바일 F버튼·🥌 버튼) → ◀▶(방향키)로 방향 → 힘 게이지가 알맞을 때 던지기
       → 스톤이 미끄러지는 동안 누르고 있으면 스위핑(덜 멈춰서 더 멀리·곧게)
     - 한 엔드 8개(빨강부터 번갈아). 다 던지면 과녁 가운데에 더 가까운 팀이,
       상대 팀 가장 가까운 스톤보다 가까운 자기 스톤 수만큼 점수. 합계는 날짜가 바뀌면 0:0
     - 판은 RTDB curling 하나를 모두가 같이 쓴다. 던지기는 transaction으로 한 사람만 차지하고,
       모든 화면이 같은 방향·힘으로 같은 계산을 한다. 멈추면 던진 사람이 최종 위치를 기록(보정)
     - DB에 연결되지 않으면(규칙 미게시 등) 내 화면에서만 혼자 연습
     - 물리는 바닥 좌표(세로를 S로 편 평면)에서 계산하고, 그릴 때만 세로를 눌러 그린다
     ===================================================================== */
  const CURL = (() => {
    const S = 0.524;                                   // 지도 바닥의 세로 눌림 비율(원 → 가로:세로 1:0.524 타원)
    const A = [2590, 880], B = [3000, 650], D = [3360, 1255]; // 4000 기준 얼음 모서리(왼쪽·위·아래)
    const ag = [A[0], A[1] / S], bg = [B[0], B[1] / S], dg = [D[0], D[1] / S];
    const LEN = Math.hypot(dg[0] - ag[0], dg[1] - ag[1]);   // 긴 쪽 약 1051
    const WID = Math.hypot(bg[0] - ag[0], bg[1] - ag[1]);   // 짧은 쪽 약 600
    const U = [(dg[0] - ag[0]) / LEN, (dg[1] - ag[1]) / LEN];
    const W = [(bg[0] - ag[0]) / WID, (bg[1] - ag[1]) / WID];
    const HACK = 110, START = 165, HOG = 450, TEE = 820, BACK = 950, END = 985, HALF = 150; // 시트(긴 쪽 위치·반폭)
    const RS = 15, RINGS = [120, 80, 40, 14], FRIC = 150, FRIC_SWEEP = 100, STEP = 1 / 120, MAX_N = 8;
    const CM = 1.5;
    const QMAX = 110;                                  // 던지는 자리 좌우 이동 범위                                    // 바닥 1칸 ≈ 1.5cm(과녁 지름 3.6m 기준)

    let st = {};               // 공유 판(DB 모양 그대로): day,n,end,red,blue,stones,throw,last,endAt
    let sim = null, held = null, me = null;
    let ref = null, tried = false, dbOk = false, skew = 0, lastAt = 0, endSeen = -1, ui = null, board = null, btnEl = null;
    let holding = false, nextT = 0, sweepFx = [];
    let game = null, joinedId = '', myTeam = '', hud = null, hudTxt = null, goBtn = null, bigNum = null, resEl = null, result = null, dismissed = '', playBtn = null, lastKey = '';
    const doneIds = {};

    const k = () => (state.currentMapImg ? state.currentMapImg.width / 4000 : 1);
    const toScreen = (s, q) => { const kk = k(); return { x: (ag[0] + U[0] * s + W[0] * (WID / 2 + q)) * kk, y: (ag[1] + U[1] * s + W[1] * (WID / 2 + q)) * S * kk }; };
    function fromScreen(x, y) { const kk = k(), gx = x / kk - ag[0], gy = y / (S * kk) - ag[1]; return { s: gx * U[0] + gy * U[1], q: gx * W[0] + gy * W[1] - WID / 2 }; }
    const toast = m => { try { GUIDE.toast(m); } catch (e) { } };
    const share = patch => { if (typeof db === 'undefined' || !db || !state.mySessionId) return; try { db.ref('players/' + state.mySessionId).update(patch).catch(() => { }); } catch (e) { } };
    const serverNow = () => Date.now() + skew;
    const kstDay = () => { const d = new Date(serverNow() + 9 * 3600000); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };
    const r1 = v => Math.round(v * 10) / 10;
    const color = c => c === 'b' ? '🔵 파랑' : '🔴 빨강';
    const turnC = n => n % 2 ? 'b' : 'r';
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    let audio = null;
    function beep(notes) {
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        let t = audio.currentTime;
        notes.forEach(n => {
          const o = audio.createOscillator(), g = audio.createGain();
          o.type = n[2] || 'sine'; o.frequency.setValueAtTime(n[0], t);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + n[1] + 0.02);
          t += n[1] * 0.8;
        });
      } catch (e) { }
    }

    function fix(v) { // DB 값 정리
      v = v && typeof v === 'object' ? v : {};
      const o = { day: String(v.day || ''), n: Math.max(0, Math.min(MAX_N, Number(v.n) || 0)), end: Number(v.end) || 1, red: Number(v.red) || 0, blue: Number(v.blue) || 0, endAt: Number(v.endAt) || 0 };
      if (v.stones && typeof v.stones === 'object') o.stones = v.stones;
      if (v.throw && typeof v.throw === 'object') o.throw = v.throw;
      if (v.last && typeof v.last === 'object') o.last = { r: Number(v.last.r) || 0, b: Number(v.last.b) || 0 };
      if (v.mid) o.mid = String(v.mid).slice(0, 40);
      if (v.matchDone) o.matchDone = Number(v.matchDone) || 0;
      return o;
    }
    const dbOn = () => dbOk && !!ref;
    function listen() {
      tried = true;
      try {
        if (typeof db === 'undefined' || !db || !firebase.auth || !firebase.auth().currentUser) { tried = false; return; }
        db.ref('.info/serverTimeOffset').on('value', s => { skew = Number(s.val()) || 0; });
        ref = db.ref('curling');
        dbOk = true;
        ref.on('value', s => onState(s.val()), () => { dbOk = false; }); // 규칙이 없으면 혼자 연습
        db.ref('curlGame').on('value', s => { game = s.val(); }, () => { });
      } catch (e) { dbOk = false; }
    }
    function onState(v) {
      st = fix(v);
      const t = st.throw;
      if (t && !t.done && t.at !== lastAt) { lastAt = t.at; ensureSim(t); }
      if (t && t.done && held && held.at === t.at) held = null;
      if (st.n >= MAX_N && st.endAt && st.last) {
        if (endSeen === -1) endSeen = st.endAt;          // 들어오기 전에 끝난 엔드는 알리지 않는다
        else if (endSeen !== st.endAt) { endSeen = st.endAt; endCard(); }
      } else if (endSeen === -1) endSeen = 0;
      renderBoard(true);
    }

    // ---------- 계산 ----------
    function stonesNow() { return Object.keys(st.stones || {}).map(id => { const p = st.stones[id] || {}; return { s: Number(p.x) || 0, q: Number(p.y) || 0, c: p.c === 'b' ? 'b' : 'r', vs: 0, vq: 0 }; }); }
    function ensureSim(t) {
      if (!t || t.done) return;
      const mine = t.sid === state.mySessionId;
      if (sim && sim.at === t.at) { sim.mine = sim.mine || mine; return; }
      const a = Math.max(-30, Math.min(30, Number(t.ang) || 0)) * Math.PI / 180;
      const v0 = 260 + Math.max(0, Math.min(1, Number(t.pow) || 0)) * 400;
      const list = stonesNow();
      const q0 = Math.max(-QMAX, Math.min(QMAX, Number(t.q) || 0));
      list.push({ s: START, q: q0, c: t.c === 'b' ? 'b' : 'r', vs: Math.cos(a) * v0, vq: Math.sin(a) * v0, me: true });
      sim = { list: list, at: t.at, mine: mine, by: t.sid, name: String(t.name || '손님').slice(0, 20), n: Number(t.n) || 0, acc: 0, age: 0 };
      held = null;
      beep([[180, 0.25, 'triangle']]);
    }
    function physics(list, sweep) {
      list.forEach(p => {
        if (p.out || (!p.vs && !p.vq)) return;
        const sp = Math.hypot(p.vs, p.vq), f = (p.me && sweep ? FRIC_SWEEP : FRIC) * STEP;
        if (sp <= f) { p.vs = 0; p.vq = 0; return; }
        p.vs -= p.vs / sp * f; p.vq -= p.vq / sp * f;
        p.s += p.vs * STEP; p.q += p.vq * STEP;
        if (p.s > END || Math.abs(p.q) > HALF) { p.out = true; p.vs = 0; p.vq = 0; } // 시트 밖으로 나가면 빠진다
      });
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { // 부딪힘(같은 무게)
        const a = list[i], b = list[j];
        if (a.out || b.out) continue;
        const ds = b.s - a.s, dq = b.q - a.q, d = Math.hypot(ds, dq);
        if (d >= RS * 2 || d === 0) continue;
        const ns = ds / d, nq = dq / d, rel = (a.vs - b.vs) * ns + (a.vq - b.vq) * nq;
        if (rel > 0) {
          const jm = rel * (1 + 0.9) / 2;
          a.vs -= jm * ns; a.vq -= jm * nq; b.vs += jm * ns; b.vq += jm * nq;
          if (rel > 30) beep([[300 + Math.min(rel, 400), 0.06, 'square']]);
        }
        const o = (RS * 2 - d) / 2;
        a.s -= ns * o; a.q -= nq * o; b.s += ns * o; b.q += nq * o;
      }
    }
    function otherSweep(sid) { const p = state.otherPlayers && state.otherPlayers[sid]; return !!(p && p.curlSweep); }
    function stepSim(dt) {
      if (!sim) return;
      sim.age += dt; sim.acc += Math.min(dt, 0.1);
      const sw = sim.mine ? !!(me && me.phase === 'roll' && (holding || state.keys.Space || state.keys.KeyF)) : otherSweep(sim.by);
      if (sim.mine && me && sw !== me.sweep) { me.sweep = sw; share({ curlSweep: sw }); }
      sim.sweep = sw;
      while (sim.acc >= STEP) { sim.acc -= STEP; physics(sim.list, sw); }
      sim.list.forEach(p => { if (p.out) p.outT = (p.outT || 0) + dt; });
      const moving = sim.list.some(p => !p.out && (p.vs || p.vq));
      if (!moving || sim.age > 40) finish();
    }
    function score(stones) {
      const arr = Object.keys(stones).map(id => stones[id]).map(p => ({ c: p.c, d: Math.hypot(p.x - TEE, p.y) }))
        .filter(p => p.d <= RINGS[0] + RS).sort((a, b) => a.d - b.d);
      if (!arr.length) return { r: 0, b: 0 };
      let cnt = 0;
      for (const p of arr) { if (p.c !== arr[0].c) break; cnt++; }
      return { r: arr[0].c === 'r' ? cnt : 0, b: arr[0].c === 'b' ? cnt : 0 };
    }
    function finish() {
      const s = sim; sim = null;
      if (!s.mine) { held = (st.throw && st.throw.done && st.throw.at === s.at) ? null : s; return; } // 던진 사람의 최종 기록을 기다린다
      const th = s.list.find(p => p.me);
      let msg;
      if (th.out) msg = '스톤이 시트 밖으로 나가 빠졌어요 😅';
      else if (th.s < HOG) { th.out = true; msg = '빨간 선(호그 라인)을 넘지 못해 빠졌어요. 조금 더 세게!'; }
      else {
        const d = Math.hypot(th.s - TEE, th.q);
        msg = d <= RINGS[3] + RS ? '🎯 한가운데! 가운데에서 ' + Math.round(d * CM) + 'cm' : d <= RINGS[0] + RS ? '🥌 과녁 안! 가운데에서 ' + Math.round(d * CM) + 'cm' : '과녁 밖에 멈췄어요';
      }
      const stones = {}; let i = 0;
      s.list.forEach(p => { if (!p.out) stones['s' + (i++)] = { x: r1(p.s), y: r1(p.q), c: p.c }; });
      const n = s.n + 1;
      const patch = { stones: stones, n: n, 'throw/done': true };
      if (n >= MAX_N) { const sc = score(stones); patch.last = sc; patch.red = st.red + sc.r; patch.blue = st.blue + sc.b; patch.endAt = serverNow(); }
      if (n >= MAX_N && st.mid && game && st.mid === game.id && (st.end || 1) >= ENDS) patch.matchDone = serverNow(); // 대회 마지막 엔드
      if (dbOn()) ref.update(patch).catch(() => { });
      else { // 혼자 연습
        st.stones = stones; st.n = n; if (st.throw) st.throw.done = true;
        if (n >= MAX_N) { st.last = patch.last; st.red = patch.red; st.blue = patch.blue; st.endAt = patch.endAt; if (patch.matchDone) st.matchDone = patch.matchDone; endSeen = st.endAt; endCard(); }
      }
      if (me) { me.sweep = false; share({ curlSweep: false }); }
      stop();
      renderBoard(true);
      toast(msg);
    }

    // 엔드가 끝나고 9초 뒤 새 엔드(누구 화면이든 먼저 본 사람이 transaction으로 한 번만)
    function nextEnd() {
      const fn = cur => {
        cur = fix(cur);
        if (cur.n < MAX_N || serverNow() - cur.endAt < 9000) return;
        cur.n = 0; cur.end = (cur.end || 1) + 1; delete cur.stones; delete cur.throw;
        if (cur.matchDone) { delete cur.mid; delete cur.matchDone; cur.end = 1; cur.red = 0; cur.blue = 0; } // 대회가 끝나면 다시 자유 연습
        return cur;
      };
      if (dbOn()) ref.transaction(fn, () => { }, false);
      else { const r = fn(Object.assign({}, st)); if (r) { st = r; renderBoard(true); } }
    }

    // ---------- 내 던지기 ----------
    function nearHack(r) {
      if (!isWinterFloor() || !state.avatar) return false;
      const h = toScreen(HACK, 0), fx = state.avatar.x + 32, fy = state.avatar.y + 90;
      return Math.hypot(fx - h.x, (fy - h.y) * 1.3) < (r || 110);
    }
    function nearRink(m) {
      if (!isWinterFloor() || !state.avatar) return false;
      const p = fromScreen(state.avatar.x + 32, state.avatar.y + 90);
      return p.s > -m && p.s < LEN + m && Math.abs(p.q) < WID / 2 + m;
    }
    function begin() {
      const av = state.avatar, f = toScreen(HACK - 5, 0);
      try { ICE.reset(); } catch (e) { }
      av.x = f.x - 32; av.y = f.y - 90; av.vx = 0; av.vy = 0; av.direction = 'right';
      me = { phase: 'aim', ang: 0, q: 0, pt: Math.random() * 2, pow: 0, since: performance.now(), sweep: false };
      holding = false;
      buildUi(); ui.box.style.display = 'flex';
      setPhaseUi();
    }
    function stop() {
      me = null; holding = false;
      if (ui) ui.box.style.display = 'none';
    }
    function release() {
      if (!me || me.phase !== 'aim' || performance.now() - me.since < 400) return;
      if (sim || held) { toast('🥌 스톤이 멈출 때까지 잠깐만 기다려 주세요.'); return; }
      const t = { sid: state.mySessionId || 'me', name: String(state.avatar.name || '손님').slice(0, 40), c: 'r', ang: Math.round(me.ang * 100) / 100, q: r1(me.q), pow: Math.round(me.pow * 1000) / 1000, at: serverNow(), n: 0, done: false };
      const today = kstDay();
      let why = '';
      const fn = cur => {
        cur = fix(cur);
        if (cur.day !== today) cur = { day: today, n: 0, end: 1, red: 0, blue: 0, endAt: 0 }; // 날짜가 바뀌면 0:0
        if (cur.n >= MAX_N) { why = 'end'; return; }
        if (cur.mid && game && cur.mid === game.id && gphase() === 'count') { why = 'count'; return; }
        if (cur.mid && game && cur.mid === game.id && gphase() === 'play' && joinedId === game.id && myTeam !== turnC(cur.n) && teamHere(turnC(cur.n))) { why = 'team'; return; } // 대회 중에는 자기 팀 차례에
        const th = cur.throw;
        if (th && !th.done && serverNow() - Number(th.at) < 25000) { why = 'busy'; return; }
        t.n = cur.n; t.c = turnC(cur.n);
        cur.throw = t;
        return cur;
      };
      me.phase = 'wait'; setPhaseUi();
      const fail = () => {
        if (!me) return;
        me.phase = 'aim'; me.since = performance.now(); setPhaseUi();
        toast(why === 'end' ? '🥌 이번 엔드가 끝났어요. 곧 새 엔드가 시작돼요!' : why === 'count' ? '🥌 대회 시작 전이에요. 카운트다운이 끝나면 던져 주세요!' : why === 'team' ? '🥌 지금은 ' + color(turnC(st.n || 0)) + ' 팀 차례예요. 우리 팀 차례를 기다려 주세요!' : '🥌 다른 분이 던지는 중이에요. 잠시 뒤에 던져 주세요.');
      };
      const go = v => { try { TOUR.mission('curl'); } catch (e) { } st = fix(v); lastAt = t.at; ensureSim(st.throw); if (me) { me.phase = 'roll'; setPhaseUi(); } renderBoard(true); };
      if (dbOn()) ref.transaction(fn, (err, ok, snap) => { if (err || !ok) { if (err) why = why || 'busy'; fail(); return; } go(snap.val()); }, false);
      else { const r = fn(Object.assign({}, st)); if (!r) fail(); else go(r); }
    }

    // ---------- 화면 패널 ----------
    function buildUi() {
      if (ui) return ui;
      const wrap = document.getElementById('world-container') || document.body;
      const box = el('div', 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;display:none;flex-direction:column;align-items:stretch;gap:8px;padding:12px 14px;min-width:260px;' +
        'background:rgba(15,23,42,.8);border:1px solid rgba(186,230,253,.35);border-radius:18px;color:#fff;font:600 14px/1.4 sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);user-select:none;-webkit-user-select:none;');
      const msg = el('div', 'font-size:15px;text-align:center;min-height:21px;', '');
      const gauge = el('div', 'position:relative;height:16px;border-radius:9px;background:linear-gradient(90deg,#334155,#64748b);overflow:hidden;');
      const zone = el('div', 'position:absolute;top:0;bottom:0;left:35%;width:20.5%;background:rgba(74,222,128,.45);'); // 과녁에 닿는 힘(스위핑 없이)
      const mark = el('div', 'position:absolute;top:-1px;bottom:-1px;width:5px;margin-left:-2px;border-radius:3px;background:#fde047;box-shadow:0 0 8px #fde047;');
      gauge.appendChild(zone); gauge.appendChild(mark);
      const glab = el('div', 'display:flex;justify-content:space-between;font-size:11px;opacity:.75;margin-top:-4px;');
      glab.appendChild(el('span', '', '약')); glab.appendChild(el('span', '', '🎯 초록 = 과녁까지')); glab.appendChild(el('span', '', '강'));
      const row = el('div', 'display:flex;gap:6px;');
      const bs = 'border:0;border-radius:12px;padding:10px 12px;font:800 15px sans-serif;cursor:pointer;touch-action:none;';
      const sb = bs + 'flex:1;padding:8px 6px;font-size:13px;background:rgba(255,255,255,.16);color:#fff;';
      const left = el('button', sb, '◀ 왼쪽'), right = el('button', sb, '오른쪽 ▶');
      const up = el('button', sb, '↗ 각도'), down = el('button', sb, '↘ 각도');
      const mv = el('div', 'display:flex;gap:6px;');
      mv.appendChild(left); mv.appendChild(right); mv.appendChild(up); mv.appendChild(down);
      const act = el('button', bs + 'flex:1;background:#7dd3fc;color:#0f172a;', '🥌 던지기');
      row.appendChild(act);
      const quit = el('button', 'border:0;border-radius:10px;padding:6px;font:700 13px sans-serif;background:rgba(248,113,113,.35);color:#fff;cursor:pointer;', '✕ 그만하기');
      box.appendChild(msg); box.appendChild(gauge); box.appendChild(glab); box.appendChild(mv); box.appendChild(row); box.appendChild(quit);
      ['pointerdown', 'click', 'touchstart'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation()));
      let slide = 0, turn = 0;
      const press = (b, f) => { b.addEventListener('pointerdown', e => { e.preventDefault(); f(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => f(false))); };
      press(left, on => { slide = on ? -1 : 0; }); press(right, on => { slide = on ? 1 : 0; });
      press(up, on => { turn = on ? 1 : 0; }); press(down, on => { turn = on ? -1 : 0; });
      act.addEventListener('pointerdown', e => { e.preventDefault(); holding = true; if (me && me.phase === 'aim') release(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => act.addEventListener(ev, () => { holding = false; }));
      quit.addEventListener('click', () => { if (me && me.phase === 'roll') return; stop(); });
      wrap.appendChild(box);
      ui = { box: box, msg: msg, gauge: gauge, glab: glab, mark: mark, row: row, mv: mv, act: act, quit: quit, turn: () => turn, slide: () => slide };
      return ui;
    }
    function setPhaseUi() {
      if (!ui || !me) return;
      const aim = me.phase === 'aim', roll = me.phase === 'roll';
      ui.gauge.style.display = aim ? '' : 'none'; ui.glab.style.display = aim ? 'flex' : 'none';
      ui.mv.style.display = aim ? 'flex' : 'none';
      ui.quit.style.display = roll ? 'none' : '';
      ui.act.textContent = aim ? '🥌 던지기 (F / Space)' : roll ? '🧹 스위핑 (누르고 있기)' : '…';
      ui.act.style.background = roll ? '#fde047' : '#7dd3fc';
      const nc = turnC(st.n || 0);
      ui.msg.textContent = aim ? color(nc) + ' 차례 · ◀▶ 자리 · ▲▼ 각도 · 초록 칸에서 던지기!' : roll ? '누르고 있으면 덜 멈춰서 더 멀리·곧게 가요' : '던지는 중…';
    }
    function updateMe(dt) {
      if (!me) return;
      if (!isWinterFloor() || (typeof PORTAL !== 'undefined' && PORTAL.busy())) { stop(); return; }
      if (me.phase === 'aim') {
        const ks = state.keys || {};
        const mv = (ks.ArrowRight ? 1 : 0) - (ks.ArrowLeft ? 1 : 0) + (ui ? ui.slide() : 0); // 화면 오른쪽 = 시트의 +q 쪽(오른쪽 위)
        const tr = (ks.ArrowUp ? 1 : 0) - (ks.ArrowDown ? 1 : 0) + (ui ? ui.turn() : 0);
        me.q = Math.max(-QMAX, Math.min(QMAX, me.q + mv * 110 * dt));
        me.ang = Math.max(-10, Math.min(10, me.ang + tr * 7 * dt));
        const f = toScreen(HACK - 5, me.q), av = state.avatar; // 캐릭터도 같이 옆으로
        av.x = f.x - 32; av.y = f.y - 90;
        me.pt += dt;
        me.pow = 0.5 - 0.5 * Math.cos(me.pt * Math.PI * 2 / 1.9);
        if (ui) ui.mark.style.left = (me.pow * 100) + '%';
      }
    }

    // ---------- 점수판·엔드 결과 ----------
    function renderBoard(force) {
      const show = nearRink(260) || !!me;
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      if (!board) {
        board = el('div', 'position:absolute;right:80px;top:80px;z-index:65;display:none;min-width:210px;padding:10px 12px;border-radius:14px;background:rgba(15,23,42,.78);border:1px solid rgba(186,230,253,.3);color:#fff;font:600 13px/1.5 "Noto Sans KR",sans-serif;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.25);');
        wrap.appendChild(board);
      }
      board.style.display = show ? 'block' : 'none';
      if (!show && !force) return;
      const n = st.n || 0, dots = [];
      for (let i = 0; i < MAX_N; i++) dots.push(i < n ? (turnC(i) === 'b' ? '🔵' : '🔴') : '⚪');
      let line = '';
      if (sim && !sim.mine) line = '🥌 ' + sim.name + '님이 던지는 중…';
      else if (n >= MAX_N) line = '엔드 끝! 곧 새 엔드가 시작돼요';
      else line = '다음: ' + color(turnC(n)) + ' 차례';
      const match = !!(st.mid && game && st.mid === game.id);
      const txt = '🥌 컬링' + (match ? ' 대회' : '') + ' · ' + (st.end || 1) + '엔드' + (match ? '/' + ENDS : '') + (dbOn() ? '' : ' (혼자 연습)') + '\n' +
        '🔴 빨강 ' + (st.red || 0) + ' : ' + (st.blue || 0) + ' 파랑 🔵  ' + (match ? '(대회 점수)' : '(오늘 합계)') + '\n' + (match && myTeam ? '나는 ' + color(myTeam) + ' 팀\n' : '') + dots.join('') + '\n' + line +
        (st.last && n === 0 && st.end > 1 ? '\n지난 엔드: ' + (st.last.r ? '빨강 ' + st.last.r + '점' : st.last.b ? '파랑 ' + st.last.b + '점' : '점수 없음') : '');
      if (board.textContent !== txt) { board.style.whiteSpace = 'pre-line'; board.textContent = txt; }
    }
    function endCard() {
      if (!nearRink(500)) return;
      const wrap = document.getElementById('world-container');
      if (!wrap || !st.last) return;
      if (st.matchDone) return; // 대회 마지막 엔드는 대회 결과 카드가 대신 뜬다
      const L = st.last, win = L.r ? '🔴 빨강 ' + L.r + '점!' : L.b ? '🔵 파랑 ' + L.b + '점!' : '이번 엔드는 점수 없음';
      const c = el('div', 'position:absolute;left:50%;top:28%;transform:translate(-50%,-50%) scale(.7);z-index:9580;padding:16px 28px;border-radius:22px;text-align:center;color:#0f172a;' +
        'background:linear-gradient(160deg,#ffffff,#dbeafe);border:2px solid #60a5fa;box-shadow:0 18px 50px rgba(0,0,0,.35);font:800 15px/1.5 "Noto Sans KR",sans-serif;opacity:0;transition:all .3s cubic-bezier(.2,1.6,.4,1);pointer-events:none;');
      c.appendChild(el('div', 'font-size:14px;color:#475569;', '🥌 ' + (st.end || 1) + '엔드 결과'));
      c.appendChild(el('div', 'font-size:24px;font-weight:900;', win));
      c.appendChild(el('div', 'font-size:14px;color:#334155;', (st.mid ? '대회 점수' : '오늘 합계') + ' 빨강 ' + st.red + ' : ' + st.blue + ' 파랑'));
      wrap.appendChild(c);
      requestAnimationFrame(() => { c.style.opacity = '1'; c.style.transform = 'translate(-50%,-50%) scale(1)'; });
      setTimeout(() => { c.style.opacity = '0'; setTimeout(() => c.remove(), 350); }, 3800);
      beep([[523, 0.1], [659, 0.1], [784, 0.12], [1047, 0.28]]);
    }

    // ---------- 컬링 대회(전체 게임) ----------
    const ADMIN = 'admin@light4u.kr', GCD = 20, GMAX = 900, ENDS = 2;
    const isAdmin = () => String(state.userEmail || '').trim().toLowerCase() === ADMIN;
    function gphase() {
      if (!game || typeof game.startAt !== 'number' || !game.id) return '';
      if (doneIds[game.id] || (st.mid === game.id && st.matchDone)) return 'over';
      const t = (serverNow() - game.startAt) / 1000;
      if (t < -30 || t > GCD + GMAX) return '';
      return t < GCD ? 'count' : 'play';
    }
    const inMatch = () => gphase() === 'play' && st.mid === game.id;
    function toMap(s, q) { return { x: ag[0] + U[0] * s + W[0] * (WID / 2 + q), y: (ag[1] + U[1] * s + W[1] * (WID / 2 + q)) * S }; } // 4000 기준
    function goRink() {
      if (isWinterFloor()) { // 겨울왕국 안이면 바로 스케이트장 앞으로
        const f = toScreen(HACK - 60, 0), av = state.avatar;
        try { ICE.reset(); } catch (e) { }
        av.x = f.x - 32; av.y = f.y - 90; av.vx = 0; av.vy = 0;
        return;
      }
      const m = toMap(HACK - 60, 0);
      try { if (!PORTAL.busy()) PORTAL._go(WINTER_KEY, { fx: m.x / 4000, fy: m.y / 2667 }, '🥌 컬링 대회 스케이트장으로 가는 중…'); } catch (e) { }
    }
    function members(id) { // 이번 대회 팀원(나 포함)
      const out = [];
      if (joinedId === id && myTeam) out.push({ name: String(state.avatar.name || '나'), team: myTeam, me: true, floor: state.currentFloor, x: state.avatar.x, y: state.avatar.y });
      Object.keys(state.otherPlayers || {}).forEach(pid => {
        const p = state.otherPlayers[pid];
        if (pid === state.mySessionId || !p || p.curlGameId !== id || (p.curlTeam !== 'r' && p.curlTeam !== 'b')) return;
        out.push({ name: String(p.name || '손님').slice(0, 20), team: p.curlTeam, floor: p.floor, x: p.x, y: p.y });
      });
      return out;
    }
    function teamHere(c) { // 그 팀 사람이 스케이트장 근처에 있는지
      if (!isWinterFloor()) return true;
      return members(joinedId).some(m => {
        if (m.team !== c || m.floor !== WINTER_KEY) return false;
        const f = fromScreen(m.x + 32, m.y + 90);
        return f.s > -300 && f.s < LEN + 300 && Math.abs(f.q) < WID / 2 + 300;
      });
    }
    function join(id) {
      joinedId = id;
      let r = 0, b = 0;
      members(id).forEach(m => { if (!m.me) { if (m.team === 'b') b++; else r++; } });
      myTeam = r < b ? 'r' : b < r ? 'b' : (Math.random() < 0.5 ? 'r' : 'b'); // 적은 팀으로
      share({ curlGameId: id, curlTeam: myTeam });
      beep([[523, 0.1], [659, 0.1], [784, 0.16]]);
    }
    function startGame() {
      if (!isAdmin()) return;
      const p = gphase();
      if (p === 'count' || p === 'play') { toast('이미 컬링 대회가 진행 중이에요.'); return; }
      if (!dbOn()) { toast('접속 서버에 연결되지 않아 대회를 열 수 없어요. (DB 규칙 반영 필요)'); return; }
      if (!confirm('🥌 컬링 대회를 열까요?\n접속한 모든 분께 20초 동안 스케이트장으로 모이라는 안내 후,\n빨강·파랑 팀으로 나눠 ' + ENDS + '엔드(' + ENDS * MAX_N + '개)를 겨룹니다. 지금 판은 새로 시작해요.')) return;
      const id = 'c' + Date.now().toString(36);
      ref.set({ day: kstDay(), n: 0, end: 1, red: 0, blue: 0, endAt: 0, mid: id })
        .then(() => db.ref('curlGame').set({ startAt: firebase.database.ServerValue.TIMESTAMP, id: id, by: String(state.avatar.name || '').slice(0, 40) }))
        .catch(() => toast('대회를 열지 못했어요. (DB 규칙 반영 필요)'));
    }
    function tickGame() {
      const ph = gphase(), id = game && game.id;
      if ((ph === 'count' || ph === 'play') && id && joinedId !== id) join(id);
      if (id && !doneIds[id] && st.mid === id && st.matchDone) { // 대회 끝: 결과를 붙잡아 둔다(판은 곧 새로 시작)
        doneIds[id] = true;
        if (joinedId === id) {
          const ms = members(id).filter(m => m.floor === WINTER_KEY || m.me);
          result = { id: id, red: st.red, blue: st.blue, r: ms.filter(m => m.team === 'r').map(m => m.name + (m.me ? '(나)' : '')), b: ms.filter(m => m.team === 'b').map(m => m.name + (m.me ? '(나)' : '')), at: performance.now() };
          try { FISH.fireworks(4); } catch (e) { }
          beep([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.32]]);
        }
      }
      renderHud(ph);
    }
    function renderHud(ph) {
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      if (!hud) {
        hud = el('div', 'position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:9500;display:none;align-items:center;gap:10px;padding:8px 16px;border-radius:22px;background:rgba(30,58,138,.92);color:#fff;font:700 15px "Noto Sans KR",sans-serif;max-width:94vw;box-shadow:0 6px 20px rgba(0,0,0,.3);pointer-events:none;');
        hudTxt = el('span', 'text-align:center;');
        goBtn = el('button', 'pointer-events:auto;flex:none;border:0;border-radius:12px;padding:5px 12px;font:800 14px "Noto Sans KR",sans-serif;background:#facc15;color:#0f172a;cursor:pointer;', '🚀 스케이트장으로 가기');
        ['pointerdown', 'touchstart'].forEach(ev => goBtn.addEventListener(ev, e => e.stopPropagation()));
        goBtn.addEventListener('click', e => { e.stopPropagation(); goRink(); });
        hud.appendChild(hudTxt); hud.appendChild(goBtn);
        bigNum = el('div', 'position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:9500;pointer-events:none;display:none;color:#fff;font:900 110px "Outfit","Noto Sans KR",sans-serif;text-shadow:0 0 24px rgba(96,165,250,.95),0 6px 18px rgba(0,0,0,.5);');
        wrap.appendChild(hud); wrap.appendChild(bigNum);
      }
      let key = ph;
      if ((ph === 'count' || ph === 'play') && joinedId === game.id) {
        const t = (serverNow() - game.startAt) / 1000, sec = Math.max(1, Math.ceil(GCD - t)), near = nearRink(300);
        const mine = color(myTeam) + ' 팀';
        const txt = ph === 'count' ? '🥌 컬링 대회 시작까지 ' + sec + '초 · 나는 ' + mine + ' · 스케이트장으로 모이세요!'
          : '🥌 컬링 대회 ' + Math.min(st.end || 1, ENDS) + '/' + ENDS + '엔드 · 🔴 ' + (st.red || 0) + ' : ' + (st.blue || 0) + ' 🔵 · ' + (st.n >= MAX_N ? '엔드 정리 중' : '지금 ' + color(turnC(st.n || 0)) + ' 차례') + ' · 나는 ' + mine;
        key += txt + near;
        if (key !== lastKey) {
          hudTxt.textContent = txt;
          goBtn.style.display = near ? 'none' : '';
          bigNum.textContent = !near ? '' : ph === 'count' ? String(sec) : (t < GCD + 1.2 ? '시작!' : '');
          let n = 0;
          try { const sp = SNOW._state().phase; if (sp === 'count' || sp === 'play') n++; } catch (e) { }
          try { const fp = FISH._state().phase; if (fp === 'count' || fp === 'play') n++; } catch (e) { }
          hud.style.top = (14 + n * 46) + 'px';
        }
        hud.style.display = 'flex';
        bigNum.style.display = bigNum.textContent ? 'block' : 'none';
      } else { hud.style.display = 'none'; bigNum.style.display = 'none'; }
      lastKey = key;
      const showRes = result && game && result.id === game.id && dismissed !== result.id && performance.now() - result.at < 25000;
      if (showRes && !resEl) drawResult(wrap);
      if (!showRes && resEl) { resEl.remove(); resEl = null; }
    }
    function drawResult(wrap) {
      const R = result, win = R.red > R.blue ? '🔴 빨강 팀 우승!' : R.blue > R.red ? '🔵 파랑 팀 우승!' : '🤝 무승부!';
      resEl = el('div', 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9600;width:min(380px,88vw);max-height:72vh;overflow:auto;background:rgba(15,23,42,.95);border:1px solid rgba(147,197,253,.4);border-radius:18px;padding:18px;color:#fff;font:15px "Noto Sans KR",sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.45);text-align:center;');
      ['pointerdown', 'touchstart', 'click'].forEach(ev => resEl.addEventListener(ev, e => e.stopPropagation()));
      resEl.appendChild(el('div', 'font-weight:800;font-size:15px;opacity:.8;', '🏆 컬링 대회 결과'));
      resEl.appendChild(el('div', 'font-weight:900;font-size:26px;margin:6px 0;', win));
      resEl.appendChild(el('div', 'font-weight:900;font-size:22px;margin-bottom:10px;', '🔴 ' + R.red + ' : ' + R.blue + ' 🔵'));
      [['r', '🔴 빨강 팀', R.r], ['b', '🔵 파랑 팀', R.b]].forEach(t => {
        const box = el('div', 'text-align:left;padding:8px 10px;margin:4px 0;border-radius:10px;background:' + (t[0] === 'r' ? 'rgba(220,38,38,.22)' : 'rgba(37,99,235,.25)') + ';');
        box.appendChild(el('div', 'font-weight:800;margin-bottom:2px;', t[1]));
        box.appendChild(el('div', 'font-size:13px;opacity:.9;', t[2].length ? t[2].join(', ') : '(참가자 없음)'));
        resEl.appendChild(box);
      });
      const close = el('button', 'display:block;margin:12px auto 0;padding:8px 26px;border:0;border-radius:10px;background:#3b82f6;color:#fff;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer;', '닫기');
      close.onclick = e => { e.stopPropagation(); dismissed = R.id; if (resEl) { resEl.remove(); resEl = null; } };
      resEl.appendChild(close);
      wrap.appendChild(resEl);
    }

    function update(dt) {
      if (!tried) listen();
      tickGame();
      updateMe(dt);
      stepSim(dt);
      if (held && sim === null && performance.now() - (held.heldAt || (held.heldAt = performance.now())) > 10000) held = null;
      for (let i = sweepFx.length - 1; i >= 0; i--) { sweepFx[i].t += dt; if (sweepFx[i].t > 0.5) sweepFx.splice(i, 1); }
      if (btnEl) btnEl.style.display = isWinterFloor() ? '' : 'none';
      if (playBtn) { const on = gphase() === 'count' || gphase() === 'play'; playBtn.style.display = isAdmin() && isWinterFloor() ? '' : 'none'; playBtn.style.opacity = on ? '.45' : '1'; }
      nextT -= dt;
      if (nextT <= 0) {
        nextT = 1;
        if (isWinterFloor() && st.n >= MAX_N && !sim && serverNow() - st.endAt > 9000) nextEnd();
        renderBoard(false);
      }
    }

    // ---------- 그리기 ----------
    function line(s1, q1, s2, q2) { const a = toScreen(s1, q1), b = toScreen(s2, q2); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    function drawSheet() {
      const c = toScreen(TEE, 0), kk = k();
      ctx.save();
      const cols = ['rgba(37,99,235,.42)', 'rgba(255,255,255,.6)', 'rgba(220,38,38,.45)', 'rgba(255,255,255,.8)'];
      RINGS.forEach((r, i) => { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.ellipse(c.x, c.y, r * kk, r * S * kk, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(30,64,175,.28)';
      line(HACK, 0, BACK, 0); line(TEE, -HALF, TEE, HALF); line(BACK, -HALF, BACK, HALF);
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(30,64,175,.2)';
      line(60, -HALF, END, -HALF); line(60, HALF, END, HALF); // 시트 양옆(밖으로 나가면 빠짐)
      ctx.setLineDash([]);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(220,38,38,.5)'; line(HOG, -HALF, HOG, HALF);
      ctx.fillStyle = 'rgba(30,41,59,.75)'; // 핵(발 받침)
      [-9, 9].forEach(q => { const h = toScreen(HACK, q); ctx.fillRect(h.x - 5, h.y - 3, 10, 6); });
      ctx.restore();
    }
    function drawStone(p, a) {
      const pt = toScreen(p.s, p.q), kk = k(), rx = 17 * kk, ry = rx * S, h = 7 * kk, x = pt.x, y = pt.y;
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(15,23,42,.22)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2, rx * 1.06, ry * 1.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4b5563'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - rx, y - h, rx * 2, h);
      const g = ctx.createLinearGradient(x - rx, y - h - ry, x + rx, y - h + ry); g.addColorStop(0, '#e2e8f0'); g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - h, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      const col = p.c === 'b' ? '#2563eb' : '#dc2626';
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y - h, rx * 0.66, ry * 0.66, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(x, y - h, rx * 0.4, ry * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col; ctx.fillRect(x - rx * 0.5, y - h - 5, rx, 4); // 손잡이
      ctx.restore();
    }
    function shown() {
      if (sim) return sim.list;
      if (held) return held.list;
      return stonesNow();
    }
    // 캐릭터보다 먼저: 과녁·선·스톤
    function drawUnder() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      drawSheet();
      const list = shown().slice();
      if (me && (me.phase === 'aim' || me.phase === 'wait')) list.push({ s: START, q: me.q, c: turnC(st.n || 0) });
      list.sort((a, b) => toScreen(a.s, a.q).y - toScreen(b.s, b.q).y)
        .forEach(p => { const a = p.out ? Math.max(0, 1 - (p.outT || 0) / 0.6) : 1; if (a > 0) drawStone(p, a); });
      if (sim && sim.sweep) { // 스위핑: 스톤 앞 얼음에 솔질 자국
        const th = sim.list.find(p => p.me);
        if (th && !th.out && (th.vs || th.vq)) {
          const sp = Math.hypot(th.vs, th.vq) || 1, f = toScreen(th.s + th.vs / sp * 34, th.q + th.vq / sp * 34);
          if (Math.random() < 0.6) sweepFx.push({ x: f.x + (Math.random() - 0.5) * 22, y: f.y + (Math.random() - 0.5) * 8, t: 0 });
        }
      }
      ctx.save();
      sweepFx.forEach(s => { ctx.globalAlpha = 1 - s.t / 0.5; ctx.fillStyle = '#f0f9ff'; ctx.fillRect(s.x - 6, s.y - 1, 12, 2); });
      ctx.restore();
    }
    // 캐릭터 위: 조준선·안내·던지는 사람 이름
    function draw() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      if (me && me.phase === 'aim') {
        const a = me.ang * Math.PI / 180, L = (TEE + RINGS[0] - START) / Math.cos(a);
        ctx.save(); ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,204,21,.85)';
        line(START, me.q, START + Math.cos(a) * L, me.q + Math.sin(a) * L);
        ctx.setLineDash([]);
        const e = toScreen(START + Math.cos(a) * L, me.q + Math.sin(a) * L);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(e.x, e.y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (!me && nearHack(240)) {
        const h = toScreen(HACK, 0), t = performance.now() / 1000;
        const txt = '🥌 F키(F버튼)로 컬링';
        ctx.save(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        const w = ctx.measureText(txt).width + 18, y = h.y - 150 + Math.sin(t * 3) * 2;
        ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(h.x - w / 2, y - 15, w, 26, 13); else ctx.rect(h.x - w / 2, y - 15, w, 26); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.fillText(txt, h.x, y + 3); ctx.restore();
      }
      if (sim && !sim.mine) {
        const th = sim.list.find(p => p.me);
        if (th && !th.out) {
          const p = toScreen(th.s, th.q);
          ctx.save(); ctx.font = '700 12px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(15,23,42,.7)'; ctx.fillStyle = '#fff';
          ctx.strokeText(sim.name, p.x, p.y - 26); ctx.fillText(sim.name, p.x, p.y - 26); ctx.restore();
        }
      }
    }

    function interact() {
      if (me) { if (me.phase === 'aim') release(); return true; }
      if (!nearHack()) return false;
      begin();
      return true;
    }
    function mount(addBtn) {
      btnEl = addBtn('🥌', '컬링 (겨울왕국 축제장 스케이트장의 던지는 자리에서 F키)', () => {
        if (me) { if (me.phase !== 'roll') stop(); return; }
        if (!interact()) toast('🥌 겨울왕국 오른쪽 위 스케이트장 왼쪽 끝(검은 발 받침)으로 가면 컬링을 할 수 있어요.');
      });
      btnEl.style.background = 'rgba(147,197,253,.35)';
      btnEl.style.display = 'none';
      playBtn = addBtn('🏆', '컬링 대회 열기 (관리자 전용) · 20초 모이기 후 빨강·파랑 팀 ' + ENDS + '엔드', startGame);
      playBtn.style.background = 'rgba(96,165,250,.45)';
      playBtn.style.display = 'none';
      window.addEventListener('keydown', e => {
        if (!me || e.repeat) return;
        if (e.code === 'Escape' && me.phase !== 'roll') stop();
        else if (e.code === 'Space' && me.phase === 'aim') release();
      });
    }

    return {
      update: update, draw: draw, drawUnder: drawUnder, interact: interact, mount: mount, busy: () => !!me,
      _state: () => ({ st: st, sim: sim && { n: sim.list.length, mine: sim.mine, age: sim.age }, me: me && { phase: me.phase, ang: me.ang, pow: me.pow }, db: dbOn() }),
      _aim: (ang, pow, q) => { if (me && me.phase === 'aim') { me.ang = ang; me.q = q || 0; me.pt = Math.acos(1 - 2 * pow) * 1.9 / (Math.PI * 2); me.pow = pow; me.since = 0; release(); } },
      _hack: () => toScreen(HACK, 0), _game: g => { game = g; }, _team: () => ({ joinedId: joinedId, myTeam: myTeam, phase: gphase(), result: result }), _setSt: v => onState(v), _toScreen: toScreen, _fromScreen: fromScreen
    };
  })();

  /* =====================================================================
     [튜브 눈썰매] 겨울왕국 왼쪽 위 눈썰매장. 꼭대기(노란 튜브 근처)에서 F키(F버튼·🛷 버튼)로 튜브에 올라
     ◀▶로 출발 자리 → 출발 → 내려가며 ◀▶로 방향을 틀어 깃발 5쌍 사이를 통과 → 바닥 도착선까지의 시간
     - 기록 = 걸린 시간 + 놓친 깃발마다 1초. 낮을수록 좋다
     - 「오늘의 썰매왕」: RTDB sledBoard/{KST 날짜}/{익명 uid} (자기 줄만 쓰기), 도착선 왼쪽 아래 게시판
     - 타는 모습: players.sled(true/false)로 공유, 다른 화면에도 튜브가 보인다
     - 비탈은 비스듬히 그려져 있어 a(내리막 방향)·c(비탈 가로 방향) 두 축(서로 직각 아님)으로 계산
     ===================================================================== */
  const SLED = (() => {
    const O = [477, 484], D = [0.783, 0.6223], P = [0.8984, -0.4392]; // 4000 기준: 꼭대기 가운데·내리막·가로 방향
    const A0 = 90, AF = 850, CMIN = -285, CMAX = 195, C0 = -25, GW = 150;
    const GATES = [{ a: 230, c: -130 }, { a: 360, c: 55 }, { a: 490, c: -150 }, { a: 620, c: 40 }, { a: 750, c: -115 }];
    const G = 60, DRAG = 0.3, VMAX = 200, STEER = 750, LDAMP = 2.6, PEN = 1; // 한 번 타는 데 약 6초
    const SIGN = { x: 960, y: 1230 };
    const DIRS = ['down', 'left', 'up', 'right'];
    let me = null, ui = null, btnEl = null, tried = false, skew = 0;
    let board = {}, boardDay = '', boardRef = null, boardT = 0;
    let holdL = false, holdR = false;

    const k = () => (state.currentMapImg ? state.currentMapImg.width / 4000 : 1);
    const toXY = (a, c) => { const kk = k(); return { x: (O[0] + a * D[0] + c * P[0]) * kk, y: (O[1] + a * D[1] + c * P[1]) * kk }; };
    function fromXY(x, y) {
      const kk = k(), X = x / kk - O[0], Y = y / kk - O[1], det = D[0] * P[1] - D[1] * P[0];
      return { a: (X * P[1] - Y * P[0]) / det, c: (D[0] * Y - D[1] * X) / det };
    }
    const toast = m => { try { GUIDE.toast(m); } catch (e) { } };
    const share = patch => { if (typeof db === 'undefined' || !db || !state.mySessionId) return; try { db.ref('players/' + state.mySessionId).update(patch).catch(() => { }); } catch (e) { } };
    const myUid = () => { try { const u = firebase.auth().currentUser; return u ? u.uid : ''; } catch (e) { return ''; } };
    const boardId = () => myUid() || 'local'; // 연결이 없으면 내 화면에만 기록
    const kstDay = () => { const d = new Date(Date.now() + skew + 9 * 3600000); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };
    const clip = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
    const fmt = t => t.toFixed(2) + '초';
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    let audio = null;
    function beep(notes) {
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        let t = audio.currentTime;
        notes.forEach(n => {
          const o = audio.createOscillator(), g = audio.createGain();
          o.type = n[2] || 'sine'; o.frequency.setValueAtTime(n[0], t);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + n[1] + 0.02);
          t += n[1] * 0.8;
        });
      } catch (e) { }
    }

    // ---------- 썰매왕 순위판 ----------
    function listen() {
      tried = true;
      try {
        if (typeof db === 'undefined' || !db || !firebase.auth || !firebase.auth().currentUser) { tried = false; return; }
        db.ref('.info/serverTimeOffset').on('value', s => { skew = Number(s.val()) || 0; });
      } catch (e) { }
    }
    function watchBoard() {
      const d = kstDay();
      if (!tried || d === boardDay || typeof db === 'undefined' || !db) return;
      try { if (boardRef) boardRef.off(); } catch (e) { }
      boardDay = d; board = {};
      try { boardRef = db.ref('sledBoard/' + d); boardRef.on('value', s => { board = s.val() || {}; }, () => { }); } catch (e) { }
    }
    function rows() {
      const uid = boardId();
      return Object.keys(board || {}).map(id => { const r = board[id] || {}; return { me: id === uid, name: String(r.name || '손님').slice(0, 40), best: Number(r.best) || 0, gates: Number(r.gates) || 0, count: Number(r.count) || 0, at: Number(r.at) || 0 }; })
        .filter(r => r.best > 0).sort((a, b) => a.best - b.best || a.at - b.at);
    }
    function postBoard(total, gates) {
      const uid = boardId(), d = kstDay();
      const mine = (boardDay === d && board[uid]) || {};
      let best = Number(mine.best) || 0, bg = Number(mine.gates) || 0;
      if (!best || total < best) { best = total; bg = gates; }
      const row = { name: String(state.avatar.name || '손님').slice(0, 40), best: Math.round(best * 100) / 100, gates: bg, count: (Number(mine.count) || 0) + 1 };
      if (boardDay !== d) { boardDay = d; board = {}; }
      board[uid] = Object.assign({}, row, { at: Date.now() });
      if (!myUid() || typeof db === 'undefined' || !db) return;
      try { db.ref('sledBoard/' + d + '/' + uid).set(Object.assign({}, row, { at: firebase.database.ServerValue.TIMESTAMP })).catch(() => { }); } catch (e) { }
    }
    function openBoard() {
      watchBoard();
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:75;background:rgba(2,6,23,.55);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(92vw,400px);max-height:84vh;overflow:auto;padding:18px;border-radius:20px;background:linear-gradient(160deg,#f8fdff,#dbeafe);color:#0f172a;font:600 14px/1.4 sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4);');
      box.appendChild(el('div', 'font-size:19px;font-weight:900;margin-bottom:2px;', '🛷 오늘의 썰매왕'));
      box.appendChild(el('div', 'font-size:13px;color:#475569;margin-bottom:12px;', '기록 = 걸린 시간 + 놓친 깃발마다 1초 · 매일 밤 12시에 새로 시작해요'));
      const list = rows().slice(0, 10);
      if (!list.length) box.appendChild(el('div', 'font-size:13px;color:#64748b;padding:8px;background:#fff;border-radius:12px;', '아직 기록이 없어요. 첫 주인공이 되어 보세요!'));
      list.forEach((r, i) => {
        const line = el('div', 'display:flex;gap:8px;align-items:center;padding:7px 10px;margin:4px 0;border-radius:10px;background:' + (r.me ? '#e0f2fe' : '#fff') + ';');
        line.appendChild(el('span', 'width:28px;flex:none;font-weight:800;', ['🥇', '🥈', '🥉'][i] || (i + 1) + '.'));
        line.appendChild(el('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;', r.name + (r.me ? ' (나)' : '')));
        line.appendChild(el('span', 'flex:none;font-size:13px;color:#0369a1;font-weight:800;', fmt(r.best)));
        line.appendChild(el('span', 'flex:none;font-size:12px;color:#64748b;', '🚩' + r.gates + '/' + GATES.length));
        box.appendChild(line);
      });
      const close = el('button', 'margin-top:14px;width:100%;border:0;border-radius:12px;padding:10px;font:800 15px sans-serif;background:#0ea5e9;color:#fff;cursor:pointer;', '닫기');
      box.appendChild(close);
      bg.appendChild(box);
      close.addEventListener('click', () => bg.remove());
      bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
      ['pointerdown', 'touchstart'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      wrap.appendChild(bg);
    }

    // ---------- 타기 ----------
    function foot() { return { x: state.avatar.x + 32, y: state.avatar.y + 90 }; }
    function nearStart() {
      if (!isWinterFloor() || !state.avatar) return false;
      const f = foot(), p = fromXY(f.x, f.y);
      return p.a > -60 && p.a < 230 && p.c > CMIN - 40 && p.c < CMAX + 40;
    }
    function nearSign() {
      if (!isWinterFloor() || !state.avatar) return false;
      const f = foot();
      return Math.hypot(f.x - SIGN.x * k(), (f.y - SIGN.y * k()) * 1.3) < 120;
    }
    function place() {
      const p = toXY(me.a, me.c), av = state.avatar;
      av.x = p.x - 32; av.y = p.y - 90; av.vx = 0; av.vy = 0;
      try { syncMyPosition(); } catch (e) { }
    }
    function begin() {
      try { ICE.reset(); } catch (e) { }
      me = { phase: 'ready', a: A0, c: C0, va: 0, vc: 0, t: 0, passed: [], spin: 0, since: performance.now() };
      state.avatar.direction = 'down';
      place();
      share({ sled: true });
      buildUi(); ui.box.style.display = 'flex';
      setUi();
    }
    function go() {
      if (!me || me.phase !== 'ready' || performance.now() - me.since < 350) return;
      me.phase = 'run'; me.t = 0; me.va = 40;
      beep([[523, 0.08], [784, 0.14]]);
      setUi();
    }
    function end(quiet) {
      if (!me) return;
      me = null; holdL = holdR = false;
      share({ sled: false });
      if (ui) ui.box.style.display = 'none';
      try { ICE.reset(); } catch (e) { }
      if (!quiet) toast('🛷 다시 타려면 꼭대기 노란 튜브 근처로 올라가 F키를 누르세요.');
    }
    function finish() {
      const miss = GATES.filter((g, i) => !me.passed[i]).length, got = GATES.length - miss;
      const total = Math.round((me.t + miss * PEN) * 100) / 100;
      me.result = { time: me.t, miss: miss, got: got, total: total };
      const before = rows()[0];
      postBoard(total, got);
      try { TOUR.mission('sled'); } catch (e) { } // [오늘의 미션]
      const rk = rows().findIndex(r => r.me) + 1;
      resultCard(me.t, got, miss, total, rk, !before || total < before.best);
      beep([[659, 0.08], [880, 0.08], [1175, 0.2]]);
      // 바닥으로 이어서 미끄러진다
      const kk = k();
      me.vx = (me.va * D[0] + me.vc * P[0]) * kk; me.vy = (me.va * D[1] + me.vc * P[1]) * kk;
      me.phase = 'out';
      setUi();
    }
    function resultCard(time, got, miss, total, rk, top) {
      const wrap = document.getElementById('world-container') || document.body;
      const card = el('div', 'position:absolute;left:50%;top:22%;transform:translate(-50%,-50%) scale(.85);z-index:72;min-width:250px;padding:16px 22px;border-radius:20px;text-align:center;color:#0f172a;' +
        'background:linear-gradient(160deg,#ffffff,#e0f2fe);box-shadow:0 18px 50px rgba(2,32,71,.45);font:700 15px/1.5 sans-serif;opacity:0;transition:all .25s ease;pointer-events:none;');
      card.appendChild(el('div', 'font-size:14px;color:#475569;', '🛷 도착!'));
      card.appendChild(el('div', 'font-size:26px;font-weight:900;', fmt(total)));
      card.appendChild(el('div', 'font-size:13px;color:#334155;', '걸린 시간 ' + fmt(time) + ' · 🚩 깃발 ' + got + '/' + GATES.length + (miss ? ' (놓친 깃발 +' + miss * PEN + '초)' : ' 모두 통과!')));
      card.appendChild(el('div', 'font-size:13px;color:#b45309;margin-top:2px;', top && rk === 1 ? '👑 오늘의 썰매왕 1위!' : rk ? '오늘 ' + rk + '위' : ''));
      wrap.appendChild(card);
      requestAnimationFrame(() => { card.style.opacity = '1'; card.style.transform = 'translate(-50%,-50%) scale(1)'; });
      setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }, 3800);
      if (top && rk === 1) { try { FISH.fireworks(2.2); } catch (e) { } }
    }

    // ---------- 패널 ----------
    function buildUi() {
      if (ui) return ui;
      const wrap = document.getElementById('world-container') || document.body;
      const box = el('div', 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;display:none;flex-direction:column;align-items:stretch;gap:8px;padding:12px 14px;min-width:270px;' +
        'background:rgba(15,23,42,.8);border:1px solid rgba(186,230,253,.35);border-radius:18px;color:#fff;font:600 14px/1.4 sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);user-select:none;-webkit-user-select:none;');
      const msg = el('div', 'font-size:15px;text-align:center;min-height:21px;', '');
      const row = el('div', 'display:flex;gap:6px;');
      const bs = 'border:0;border-radius:12px;padding:11px 12px;font:800 15px sans-serif;cursor:pointer;touch-action:none;';
      const left = el('button', bs + 'background:rgba(255,255,255,.16);color:#fff;', '◀');
      const act = el('button', bs + 'flex:1;background:#7dd3fc;color:#0f172a;', '🛷 출발 (F / Space)');
      const right = el('button', bs + 'background:rgba(255,255,255,.16);color:#fff;', '▶');
      row.appendChild(left); row.appendChild(act); row.appendChild(right);
      const quit = el('button', 'border:0;border-radius:10px;padding:6px;font:700 13px sans-serif;background:rgba(248,113,113,.35);color:#fff;cursor:pointer;', '✕ 내리기');
      box.appendChild(msg); box.appendChild(row); box.appendChild(quit);
      ['pointerdown', 'click', 'touchstart'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation()));
      const press = (b, f) => { b.addEventListener('pointerdown', e => { e.preventDefault(); f(true); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => f(false))); };
      press(left, on => { holdL = on; }); press(right, on => { holdR = on; });
      act.addEventListener('pointerdown', e => { e.preventDefault(); go(); });
      quit.addEventListener('click', () => { if (me && me.phase === 'ready') end(true); });
      wrap.appendChild(box);
      ui = { box: box, msg: msg, act: act, quit: quit };
      return ui;
    }
    function setUi() {
      if (!ui || !me) return;
      ui.act.style.display = me.phase === 'ready' ? '' : 'none';
      ui.quit.style.display = me.phase === 'ready' ? '' : 'none';
      if (me.phase === 'ready') ui.msg.textContent = '◀▶로 출발 자리를 고르고 출발!';
    }
    function liveMsg() {
      if (!ui || !me) return;
      const got = me.passed.filter(Boolean).length, seen = me.passed.length;
      if (me.phase === 'run') ui.msg.textContent = '⏱ ' + fmt(me.t) + ' · 🚩 ' + got + '/' + seen + ' · ◀▶로 깃발 사이로!';
      else if (me.phase === 'out' && me.result) ui.msg.textContent = '🏁 기록 ' + fmt(me.result.total) + ' (깃발 ' + me.result.got + '/' + GATES.length + ')';
    }
    function steerIn() { const ks = state.keys || {}; return (ks.ArrowRight || holdR ? 1 : 0) - (ks.ArrowLeft || holdL ? 1 : 0); }

    function update(dt) {
      if (!tried) listen();
      boardT -= dt;
      if (boardT <= 0) { boardT = 3; watchBoard(); }
      if (btnEl) btnEl.style.display = isWinterFloor() ? '' : 'none';
      if (!me) return;
      if (!isWinterFloor() || (typeof PORTAL !== 'undefined' && PORTAL.busy())) { end(true); return; }
      const s = steerIn(), av = state.avatar;
      if (me.phase === 'ready') {
        me.c = Math.max(-250, Math.min(60, me.c + s * 160 * dt)); // 꼭대기 오른쪽엔 노란 튜브 장식
        place();
        return;
      }
      if (me.phase === 'run') {
        dt = Math.min(dt, 0.05);
        me.t += dt;
        me.va = Math.min(VMAX, me.va + (G - me.va * DRAG) * dt);
        me.vc += (s * STEER - me.vc * LDAMP) * dt;
        me.va = Math.max(40, me.va - Math.abs(me.vc) * 0.12 * dt); // 크게 꺾을수록 조금 느려진다
        const pa = me.a;
        me.a += me.va * dt; me.c += me.vc * dt;
        if (me.c < CMIN || me.c > CMAX) { // 울타리에 쿵: 튕기고 느려지며 빙글
          me.c = Math.max(CMIN, Math.min(CMAX, me.c)); me.vc = -me.vc * 0.4; me.va *= 0.82; me.spin = 0.7;
          beep([[110, 0.12, 'triangle']]);
        }
        GATES.forEach((g, i) => {
          if (pa < g.a && me.a >= g.a) {
            const ok = Math.abs(me.c - g.c) <= GW / 2;
            me.passed[i] = ok;
            beep(ok ? [[988, 0.06], [1319, 0.1]] : [[220, 0.14, 'square']]);
          }
        });
        if (me.spin > 0) { me.spin -= dt; av.direction = DIRS[Math.floor(performance.now() / 110) % 4]; }
        else av.direction = 'down';
        if (me.a >= AF) { place(); finish(); return; }
        place(); liveMsg();
        return;
      }
      if (me.phase === 'out') { // 도착선 아래로 미끄러지다 멈춤
        const sp = Math.hypot(me.vx, me.vy), dec = 380 * dt;
        let stopNow = sp <= dec;
        if (!stopNow) {
          me.vx -= me.vx / sp * dec; me.vy -= me.vy / sp * dec;
          const nx = av.x + me.vx * dt, ny = av.y + me.vy * dt;
          if (isColliding(nx, ny)) stopNow = true;
          else { av.x = nx; av.y = ny; try { syncMyPosition(); } catch (e) { } }
        }
        liveMsg();
        if (stopNow) { av.direction = 'down'; end(false); }
      }
    }


    // ---------- 주민 썰매(VILLAGERS가 부른다) ----------
    const vr = new Set();
    const vTop = () => toXY(A0 - 30, -60); // 주민이 걸어 올라올 꼭대기 자리
    function vBegin(v) {
      v.sl = { a: A0, c: -200 + Math.random() * 230, va: 40, vc: 0, skill: 0.45 + Math.random() * 0.5, gi: -1, off: 0, out: 0, seen: performance.now() };
      vr.add(v); v.dir = 'down';
    }
    function vStep(v, dt) { // true = 아직 타는 중
      const s = v.sl;
      if (!s) { vr.delete(v); return false; }
      dt = Math.min(dt, 0.05); s.seen = performance.now();
      if (s.a < AF) {
        const i = GATES.findIndex(g => g.a > s.a);
        if (i !== s.gi) { s.gi = i; s.off = Math.random() < s.skill ? (Math.random() - 0.5) * 50 : (Math.random() < 0.5 ? -1 : 1) * (95 + Math.random() * 40); }
        const tc = (i < 0 ? -40 : GATES[i].c) + s.off, st = s.c < tc - 12 ? 1 : s.c > tc + 12 ? -1 : 0;
        s.va = Math.min(VMAX * (0.85 + 0.15 * s.skill), s.va + (G - s.va * DRAG) * dt);
        s.vc += (st * STEER * (0.6 + 0.4 * s.skill) - s.vc * LDAMP) * dt;
        s.a += s.va * dt; s.c = Math.max(CMIN, Math.min(CMAX, s.c + s.vc * dt));
      } else {
        s.out += dt;
        if (s.out > 0.8) { vr.delete(v); v.sl = null; return false; }
        s.a += s.va * dt * (1 - s.out / 0.8);
      }
      const p = toXY(s.a, s.c); v.x = p.x; v.y = p.y; v.dir = 'down';
      return true;
    }

    // ---------- 그리기 ----------
    function lineAC(a1, c1, a2, c2) { const p = toXY(a1, c1), q = toXY(a2, c2); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    function flag(a, c, col) {
      const p = toXY(a, c);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 38); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(p.x, p.y - 38); ctx.lineTo(p.x + 18, p.y - 32); ctx.lineTo(p.x, p.y - 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(15,23,42,.18)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 1, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    function tube(x, y, front) {
      ctx.save();
      if (!front) {
        ctx.fillStyle = 'rgba(15,23,42,.22)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 3, 40, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.ellipse(x, y - 8, 38, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(x, y - 12, 36, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#431407'; ctx.beginPath(); ctx.ellipse(x, y - 13, 19, 7, 0, 0, Math.PI * 2); ctx.fill();
      } else { // 몸 앞을 가리는 튜브 앞쪽
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 15;
        ctx.beginPath(); ctx.ellipse(x, y - 12, 28, 10, 0, 0.05, Math.PI - 0.05); ctx.stroke();
        ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.ellipse(x, y - 15, 28, 10, 0, 0.1, Math.PI - 0.1); ctx.stroke();
        ctx.strokeStyle = 'rgba(254,240,138,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(x, y - 17, 28, 10, 0, 0.6, Math.PI - 0.6); ctx.stroke();
      }
      ctx.restore();
    }
    function riders() { // 튜브를 탄 다른 접속자
      const out = [];
      Object.keys(state.otherPlayers || {}).forEach(id => {
        const p = state.otherPlayers[id];
        if (!p || id === state.mySessionId || !p.sled || p.floor !== state.currentFloor || p.x === undefined) return;
        out.push({ x: (p.renderX !== undefined ? p.renderX : p.x) + 32, y: (p.renderY !== undefined ? p.renderY : p.y) + 90 });
      });
      const now = performance.now();
      vr.forEach(v => { if (!v.sl || now - v.sl.seen > 1500) vr.delete(v); else out.push({ x: v.x, y: v.y }); }); // 썰매 타는 주민
      return out;
    }
    function drawSign() {
      const bx = SIGN.x * k(), by = SIGN.y * k(), w = 184, h = 116, x0 = bx - w / 2, y0 = by - 44 - h;
      ctx.save();
      ctx.fillStyle = 'rgba(30,41,59,.2)'; ctx.beginPath(); ctx.ellipse(bx, by, w * 0.42, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x0 + 22, y0 + h - 6, 10, 50); ctx.fillRect(x0 + w - 32, y0 + h - 6, 10, 50);
      const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#a86b3c'); g.addColorStop(1, '#7c4a26');
      ctx.fillStyle = g; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, y0, w, h, 10); else ctx.rect(x0, y0, w, h); ctx.fill();
      ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#f8fbff'; ctx.beginPath(); ctx.ellipse(bx, y0 + 1, w / 2 + 3, 7, 0, Math.PI, 0); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde68a'; ctx.font = '800 14px "Noto Sans KR",sans-serif'; ctx.fillText('🛷 오늘의 썰매왕', bx, y0 + 19);
      const top = rows().slice(0, 3);
      ctx.fillStyle = '#fff7ed'; ctx.font = '700 12px "Noto Sans KR",sans-serif';
      if (!top.length) { ctx.fillText('아직 기록이 없어요', bx, y0 + 52); ctx.fillText('첫 주인공이 되어 보세요!', bx, y0 + 72); }
      ctx.textAlign = 'left';
      top.forEach((r, i) => ctx.fillText(['🥇', '🥈', '🥉'][i] + ' ' + clip(r.name, 6) + ' · ' + fmt(r.best), x0 + 12, y0 + 44 + i * 20));
      ctx.textAlign = 'center'; ctx.font = '600 10.5px "Noto Sans KR",sans-serif'; ctx.fillStyle = 'rgba(255,247,237,.75)';
      ctx.fillText(nearSign() ? 'F키(F버튼)로 전체 순위 보기' : '가까이 오면 전체 순위', bx, y0 + h - 11);
      ctx.restore();
    }
    // 캐릭터보다 먼저: 출발선·도착선·깃발·게시판·튜브 뒤쪽
    function drawUnder() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      ctx.save();
      ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(59,130,246,.55)';
      lineAC(A0 - 25, CMIN + 10, A0 - 25, CMAX - 10); // 출발선
      ctx.setLineDash([]);
      for (let i = 0; i < 16; i++) { // 체크무늬 도착선
        const c1 = CMIN + (CMAX - CMIN) * i / 16, c2 = CMIN + (CMAX - CMIN) * (i + 1) / 16;
        [0, 1].forEach(r => {
          const a1 = AF + r * 12, a2 = a1 + 12, p1 = toXY(a1, c1), p2 = toXY(a1, c2), p3 = toXY(a2, c2), p4 = toXY(a2, c1);
          ctx.fillStyle = (i + r) % 2 ? 'rgba(15,23,42,.65)' : 'rgba(255,255,255,.85)';
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.closePath(); ctx.fill();
        });
      }
      GATES.forEach((g, i) => {
        const st = me && me.passed[i] !== undefined ? (me.passed[i] ? '#22c55e' : '#94a3b8') : (i % 2 ? '#2563eb' : '#dc2626');
        ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(100,116,139,.35)';
        lineAC(g.a, g.c - GW / 2, g.a, g.c + GW / 2);
        ctx.setLineDash([]);
        flag(g.a, g.c - GW / 2, st); flag(g.a, g.c + GW / 2, st);
      });
      ctx.restore();
      drawSign();
      riders().forEach(r => tube(r.x, r.y, false));
      if (me) { const f = foot(); tube(f.x, f.y, false); }
    }
    // 캐릭터 위: 튜브 앞쪽·안내
    function draw() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      riders().forEach(r => tube(r.x, r.y, true));
      if (me) { const f = foot(); tube(f.x, f.y, true); }
      else if (nearStart()) {
        const s = toXY(A0, C0), t = performance.now() / 1000, txt = '🛷 F키(F버튼)로 튜브 썰매';
        ctx.save(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        const w = ctx.measureText(txt).width + 18, y = s.y - 70 + Math.sin(t * 3) * 2;
        ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(s.x - w / 2, y - 15, w, 26, 13); else ctx.rect(s.x - w / 2, y - 15, w, 26); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.fillText(txt, s.x, y + 3); ctx.restore();
      }
    }

    function interact() {
      if (me) { if (me.phase === 'ready') go(); return true; }
      if (nearStart()) { begin(); return true; }
      if (nearSign()) { openBoard(); return true; }
      return false;
    }
    function mount(addBtn) {
      btnEl = addBtn('🛷', '튜브 눈썰매 (겨울왕국 왼쪽 위 눈썰매장 꼭대기에서 F키) · 🛷 썰매왕 순위', () => {
        if (me) { if (me.phase === 'ready') end(true); return; }
        if (!interact()) { toast('🛷 겨울왕국 왼쪽 위 눈썰매장 꼭대기(노란 튜브)로 가면 탈 수 있어요. 오늘의 썰매왕 순위를 함께 열어요.'); openBoard(); }
      });
      btnEl.style.background = 'rgba(251,146,60,.35)';
      btnEl.style.display = 'none';
      window.addEventListener('keydown', e => {
        if (!me || e.repeat) return;
        if (e.code === 'Space' && me.phase === 'ready') go();
        else if (e.code === 'Escape' && me.phase === 'ready') end(true);
      });
    }

    return {
      update: update, draw: draw, drawUnder: drawUnder, interact: interact, mount: mount, busy: () => !!me, openBoard: openBoard,
      vTop: vTop, vBegin: vBegin, vStep: vStep, _vriders: () => vr.size,
      _me: () => me && { phase: me.phase, a: me.a, c: me.c, t: me.t, passed: me.passed.slice(), result: me.result },
      _start: () => toXY(A0, C0), _toXY: toXY, _fromXY: fromXY, _board: b => { board = b; boardDay = kstDay(); }, _rows: rows
    };
  })();


  /* =====================================================================
     [죽림 수련장 — 60초 죽림 베기] 겨울왕국 우상단 눈밭의 대나무 숲 (2026-12-26)
     - 1단계(이번): 대나무 숲(코드로 그림, 바람에 살랑)·표지판·놀이 창 틀. 숲 자리는 걸어 들어갈 수 없다(충돌 지도에 표시)
     - 2~4단계(예정): 60초 베기 본체 → 연출(진동·소리·등급) → 오늘의 죽림고수 순위판
     - 혼자 하는 놀이(다른 접속자 화면에는 보이지 않음). 기록은 이 기기(localStorage lh_bamboo_v1)
     ===================================================================== */
  const BAMBOO = (() => {
    const GROVE = { x0: 2980, x1: 3340, y0: 0, y1: 560 }; // 4000 기준: 걸어 들어갈 수 없는 영역(숲과 그 뒤쪽)
    const SIGN = { x: 2890, y: 340 };                       // 표지판이 서 있는 땅 위치(4000 기준) — 숲 왼쪽의 빈 눈밭
    const KEY = 'lh_bamboo_v1';
    let me = null, ui = null, btnEl = null;

    const k = () => (state.currentMapImg ? state.currentMapImg.width / 4000 : 1);
    const toast = m => { try { GUIDE.toast(m); } catch (e) { } };
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    function load() { let v = null; try { v = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } return v && typeof v === 'object' ? v : { best: 0, plays: 0 }; }

    // ---------- 오늘의 죽림고수 순위판 ----------
    // RTDB bambooBoard/{KST 날짜}/{익명 uid} = { name, best, combo, cuts, count, at } — 자기 줄만 쓸 수 있고 매일 밤 12시에 새 날짜로 시작.
    // 연결이 없으면(로그인 전·오프라인) 내 화면에만 기록한다.
    let tried = false, skew = 0, board = {}, boardDay = '', boardRef = null, boardT = 0;
    const myUid = () => { try { const u = firebase.auth().currentUser; return u ? u.uid : ''; } catch (e) { return ''; } };
    const boardId = () => myUid() || 'local';
    const kstDay = () => { const d = new Date(Date.now() + skew + 9 * 3600000); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };
    const clip = (t, n) => (t.length > n ? t.slice(0, n) + '…' : t);
    function listen() {
      tried = true;
      try {
        if (typeof db === 'undefined' || !db || !firebase.auth || !firebase.auth().currentUser) { tried = false; return; }
        db.ref('.info/serverTimeOffset').on('value', sn => { skew = Number(sn.val()) || 0; });
      } catch (e) { }
    }
    function watchBoard() {
      const d = kstDay();
      if (!tried || d === boardDay || typeof db === 'undefined' || !db) return;
      try { if (boardRef) boardRef.off(); } catch (e) { }
      boardDay = d; board = {};
      try { boardRef = db.ref('bambooBoard/' + d); boardRef.on('value', sn => { board = sn.val() || {}; }, () => { }); } catch (e) { }
    }
    function rows() { // 점수 높은 순(같으면 먼저 낸 순)
      const uid = boardId();
      return Object.keys(board || {}).map(id => { const r = board[id] || {}; return { me: id === uid, name: String(r.name || '손님').slice(0, 40), best: Number(r.best) || 0, combo: Number(r.combo) || 0, cuts: Number(r.cuts) || 0, count: Number(r.count) || 0, at: Number(r.at) || 0 }; })
        .filter(r => r.best > 0).sort((a, b) => b.best - a.best || a.at - b.at);
    }
    function postBoard(gm) {
      const uid = boardId(), d = kstDay();
      const mine = (boardDay === d && board[uid]) || {};
      const prev = Number(mine.best) || 0, better = gm.score > prev;
      const row = { name: String(state.avatar.name || '손님').slice(0, 40), best: better ? gm.score : prev, combo: better ? gm.bestCombo : (Number(mine.combo) || 0), cuts: better ? gm.cuts : (Number(mine.cuts) || 0), count: (Number(mine.count) || 0) + 1 };
      if (boardDay !== d) { boardDay = d; board = {}; }
      board[uid] = Object.assign({}, row, { at: Date.now() });
      if (!myUid() || typeof db === 'undefined' || !db) return;
      try { db.ref('bambooBoard/' + d + '/' + uid).set(Object.assign({}, row, { at: firebase.database.ServerValue.TIMESTAMP })).catch(() => { }); } catch (e) { }
    }
    function openBoard() {
      watchBoard();
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:75;background:rgba(2,6,23,.6);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(92vw,400px);max-height:84vh;overflow:auto;padding:18px;border-radius:20px;background:linear-gradient(160deg,#f0fdf4,#d1fae5);color:#052e16;font:600 14px/1.4 "Noto Sans KR",sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5);');
      box.appendChild(el('div', 'font-size:19px;font-weight:900;margin-bottom:2px;', '🎋 오늘의 죽림고수'));
      box.appendChild(el('div', 'font-size:13px;color:#166534;margin-bottom:12px;', '60초 베기 최고 점수 · 매일 밤 12시에 새로 시작해요'));
      const list = rows().slice(0, 10);
      if (!list.length) box.appendChild(el('div', 'font-size:13px;color:#15803d;padding:8px;background:#fff;border-radius:12px;', '아직 기록이 없어요. 첫 주인공이 되어 보세요!'));
      list.forEach((r, i) => {
        const line = el('div', 'display:flex;gap:8px;align-items:center;padding:7px 10px;margin:4px 0;border-radius:10px;background:' + (r.me ? '#bbf7d0' : '#fff') + ';');
        line.appendChild(el('span', 'width:28px;flex:none;font-weight:800;', ['🥇', '🥈', '🥉'][i] || (i + 1) + '.'));
        line.appendChild(el('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;', r.name + (r.me ? ' (나)' : '')));
        line.appendChild(el('span', 'flex:none;font-size:13px;color:#047857;font-weight:800;', r.best + '점'));
        line.appendChild(el('span', 'flex:none;font-size:12px;color:#64748b;', rankOf(r.best).e + ' 🔥' + r.combo));
        box.appendChild(line);
      });
      const close = el('button', 'margin-top:14px;width:100%;border:0;border-radius:12px;padding:10px;font:800 15px sans-serif;background:#10b981;color:#fff;cursor:pointer;', '닫기');
      box.appendChild(close);
      bg.appendChild(box);
      close.addEventListener('click', () => bg.remove());
      bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
      ['pointerdown', 'touchstart'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      wrap.appendChild(bg);
    }

    // 같은 숲이 매번 같은 모양이 되도록 고정 난수를 쓴다
    const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const STALKS = (() => {
      const r = rng(20261226), out = [];
      // [뒤줄(촘촘·어둡게), 가운데줄, 앞줄]: 소나무가 비치지 않도록 뒤줄은 빽빽하게
      [{ y: 462, gap: 24, h: [250, 310], w: [9, 12], shade: 0.62 }, { y: 502, gap: 33, h: [275, 340], w: [12, 15], shade: 0.8 }, { y: 540, gap: 44, h: [295, 365], w: [14, 18], shade: 1 }].forEach(row => {
        for (let x = GROVE.x0 + 12; x <= GROVE.x1 - 8; x += row.gap) {
          out.push({ x: x + (r() - 0.5) * row.gap * 0.5, y: row.y + (r() - 0.5) * 8, h: row.h[0] + r() * (row.h[1] - row.h[0]), w: row.w[0] + r() * (row.w[1] - row.w[0]), shade: row.shade, ph: r() * 6.28, hue: 92 + r() * 14 });
        }
      });
      out.sort((a, b) => a.y - b.y);
      return out;
    })();

    // ---------- 충돌 지도에 숲 자리를 막힌 곳으로 표시(겨울왕국 지도를 읽을 때 한 번) ----------
    function patchMask(mask, w, h) {
      if (!isWinterFloor() || !mask) return;
      const kk = w / 4000, x0 = Math.floor(GROVE.x0 * kk), x1 = Math.min(w, Math.ceil(GROVE.x1 * kk)), y0 = Math.floor(GROVE.y0 * kk), y1 = Math.min(h, Math.ceil(GROVE.y1 * kk));
      for (let y = y0; y < y1; y++) mask.fill(1, y * w + x0, y * w + x1);
    }

    // ---------- 그리기 ----------
    function leaf(x, y, ang, len, wid, col) {
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, nx = -Math.sin(ang) * wid, ny = Math.cos(ang) * wid;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + ex) / 2 + nx, (y + ey) / 2 + ny, ex, ey);
      ctx.quadraticCurveTo((x + ex) / 2 - nx, (y + ey) / 2 - ny, x, y);
      ctx.fill();
    }
    function stalk(s, t) {
      const seg = 7, amp = 7 + s.w * 0.25, pts = [];
      for (let i = 0; i <= seg; i++) {
        const f = i / seg;
        pts.push({ x: s.x + Math.sin(t * 1.25 + s.ph) * amp * f * f + Math.sin(t * 2.3 + s.ph * 2) * 2 * f, y: s.y - s.h * f });
      }
      const L = 30 * s.shade + 9, body = 'hsl(' + s.hue + ',46%,' + L + '%)', dark = 'hsl(' + s.hue + ',52%,' + (L - 11) + '%)', lite = 'hsl(' + (s.hue - 8) + ',55%,' + (L + 16) + '%)';
      // 눈 쌓인 밑동
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath(); ctx.ellipse(s.x, s.y + 4, s.w * 1.7 + 8, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'butt';
      for (let i = 0; i < seg; i++) {
        const a = pts[i], b = pts[i + 1], w = s.w * (1 - 0.28 * (i / seg));
        ctx.strokeStyle = body; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = lite; ctx.lineWidth = Math.max(2, w * 0.22);
        ctx.beginPath(); ctx.moveTo(a.x - w * 0.22, a.y); ctx.lineTo(b.x - w * 0.22, b.y); ctx.stroke();
        ctx.strokeStyle = dark; ctx.lineWidth = Math.max(3, w * 0.28); // 마디
        ctx.beginPath(); ctx.moveTo(b.x - w * 0.62, b.y); ctx.lineTo(b.x + w * 0.62, b.y); ctx.stroke();
      }
      // 잎: 위쪽 세 마디에서 아래로 늘어지게
      const lc = 'hsl(' + (s.hue + 8) + ',50%,' + (L + 4) + '%)', ld = 'hsl(' + (s.hue + 12) + ',55%,' + (L - 4) + '%)';
      for (let i = seg - 3; i <= seg; i++) {
        const p = pts[i], sway = Math.sin(t * 1.6 + s.ph + i) * 0.12, len = 46 + s.w * 1.6 - (seg - i) * 4;
        leaf(p.x, p.y, -0.25 + sway, len, 5.5, lc); leaf(p.x, p.y, Math.PI + 0.25 - sway, len, 5.5, ld);
        if (i >= seg - 1) { leaf(p.x, p.y, -0.95 + sway, len * 0.8, 5, ld); leaf(p.x, p.y, Math.PI + 0.95 - sway, len * 0.8, 5, lc); }
      }
      const tp = pts[seg];
      ctx.fillStyle = 'rgba(255,255,255,.92)'; // 꼭대기에 내려앉은 눈
      ctx.beginPath(); ctx.ellipse(tp.x, tp.y - 2, s.w * 0.9 + 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    function nearSign() {
      if (!isWinterFloor() || !state.avatar) return false;
      const fx = state.avatar.x + 32, fy = state.avatar.y + 90, kk = k();
      return Math.hypot(fx - SIGN.x * kk, (fy - SIGN.y * kk) * 1.3) < 150 * kk + 20;
    }
    function drawSign() {
      const kk = k(), bx = SIGN.x * kk, by = SIGN.y * kk, w = 196, h = 150, x0 = bx - w / 2, y0 = by - 44 - h;
      ctx.save();
      ctx.fillStyle = 'rgba(30,41,59,.2)'; ctx.beginPath(); ctx.ellipse(bx, by, w * 0.42, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4423'; ctx.fillRect(x0 + 24, y0 + h - 6, 10, 50); ctx.fillRect(x0 + w - 34, y0 + h - 6, 10, 50);
      const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#a86b3c'); g.addColorStop(1, '#7c4a26');
      ctx.fillStyle = g; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, y0, w, h, 10); else ctx.rect(x0, y0, w, h); ctx.fill();
      ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#f8fbff'; ctx.beginPath(); ctx.ellipse(bx, y0 + 1, w / 2 + 3, 7, 0, Math.PI, 0); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#bbf7d0'; ctx.font = '800 15px "Noto Sans KR",sans-serif'; ctx.fillText('🎋 죽림 수련장', bx, y0 + 20);
      ctx.fillStyle = '#fde68a'; ctx.font = '700 12px "Noto Sans KR",sans-serif'; ctx.fillText('오늘의 죽림고수', bx, y0 + 41);
      const top = rows().slice(0, 3);
      ctx.fillStyle = '#fff7ed'; ctx.font = '700 12px "Noto Sans KR",sans-serif';
      if (!top.length) { ctx.fillText('아직 기록이 없어요', bx, y0 + 66); ctx.fillText('첫 주인공이 되어 보세요!', bx, y0 + 85); }
      ctx.textAlign = 'left';
      top.forEach((r, i) => ctx.fillText(['🥇', '🥈', '🥉'][i] + ' ' + clip(r.name, 6) + ' · ' + r.best + '점', x0 + 14, y0 + 63 + i * 20));
      ctx.textAlign = 'center';
      const mine = load().best;
      ctx.font = '600 10.5px "Noto Sans KR",sans-serif'; ctx.fillStyle = '#bbf7d0';
      ctx.fillText(mine ? '내 최고 ' + mine + '점 · ' + rankOf(mine).n : '60초 대나무 베기', bx, y0 + h - 27);
      ctx.fillStyle = 'rgba(255,247,237,.8)';
      ctx.fillText(nearSign() ? 'F키(F버튼)로 시작' : '가까이 오면 시작할 수 있어요', bx, y0 + h - 11);
      ctx.restore();
    }
    // 캐릭터보다 먼저: 대나무 숲과 표지판(숲 자리는 걸어 들어갈 수 없으므로 앞뒤 가림이 필요 없다)
    function drawUnder() {
      if (!isWinterFloor() || !state.currentMapImg || !state.cam) return;
      const kk = k(), c = state.cam, t = performance.now() / 1000;
      const gx0 = (GROVE.x0 - 80) * kk, gx1 = (GROVE.x1 + 80) * kk, gy1 = (GROVE.y1 + 60) * kk;
      if (gx1 < c.x || gx0 > c.x + (c.w || 1920) || gy1 < c.y) return; // 화면 밖이면 건너뜀
      ctx.save();
      ctx.scale(kk, kk); // 4000 기준 좌표로 그린다
      STALKS.forEach(s => stalk(s, t));
      ctx.restore();
      drawSign();
    }

    // ---------- 놀이(60초 죽림 베기) ----------
    // 화면(캔버스) 400×210: 세 줄로 대나무가 내려오고, 칼날 선(BL)에 닿을 때 그 줄의 버튼을 누르면 벤다
    const SW = 400, SH = 210, BL = 150, LX = [67, 200, 333], WIN = 52;
    const GRADES = [{ d: 18, pt: 3, t: '정확!', c: '#fde047' }, { d: 34, pt: 2, t: '좋아요', c: '#86efac' }, { d: 52, pt: 1, t: '아슬!', c: '#fdba74' }];
    let DURATION = 60;
    let g = null, objs = [], fx = [], nextId = 1, spawnT = 0, lastLane = -1, sameRun = 0, flash = [0, 0, 0], cool = [0, 0, 0], go = 0;
    const mult = c => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
    const speedAt = t => 160 + 2.2 * t;                                   // 처음 느리고 갈수록 빨라진다(160 → 약 292)
    const intervalAt = t => Math.max(0.5, 1.0 - 0.0085 * t) + Math.random() * 0.18;
    const pickType = t => { const r = Math.random(); if (t > 6 && r < 0.14) return 'ice'; if (t > 4 && r > 0.92) return 'gold'; return 'bamboo'; };

    // 고수 등급(점수 기준): 정확하게 오래 이어 벨수록 높아진다. 죽림고수 = 거의 만점대
    const RANKS = [{ n: '초심', min: 0, e: '🌱' }, { n: '견습', min: 60, e: '🎋' }, { n: '중수', min: 140, e: '🥋' }, { n: '고수', min: 250, e: '🗡️' }, { n: '죽림고수', min: 400, e: '👑' }];
    const rankOf = sc => { let r = RANKS[0]; RANKS.forEach(x => { if (sc >= x.min) r = x; }); return r; };
    const nextRank = sc => RANKS.find(x => x.min > sc) || null;
    let shake = 0, redF = 0, banner = null;

    // ---------- 소리(파일 없이 합성)와 진동 ----------
    let audio = null;
    function ac() { try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); } catch (e) { } return audio; }
    function beep(notes) {
      try {
        if (!ac()) return;
        let t = audio.currentTime;
        notes.forEach(n => {
          const o = audio.createOscillator(), gn = audio.createGain();
          o.type = n[2] || 'sine'; o.frequency.setValueAtTime(n[0], t);
          gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.15, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
          o.connect(gn); gn.connect(audio.destination); o.start(t); o.stop(t + n[1] + 0.02);
          t += n[1] * 0.8;
        });
      } catch (e) { }
    }
    function swish(vol, f0) { // 칼이 지나가는 "쉬익" 소리: 짧은 잡음을 대역 필터로
      try {
        if (!ac()) return;
        const n = Math.floor(audio.sampleRate * 0.14), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const src = audio.createBufferSource(), bp = audio.createBiquadFilter(), gn = audio.createGain();
        src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 0.9;
        bp.frequency.setValueAtTime(f0, audio.currentTime); bp.frequency.exponentialRampToValueAtTime(f0 * 0.4, audio.currentTime + 0.14);
        gn.gain.value = vol; src.connect(bp); bp.connect(gn); gn.connect(audio.destination); src.start();
      } catch (e) { }
    }
    const buzz = pat => { try { HAPTIC.buzz(pat); } catch (e) { } };
    function milestone(c) {
      banner = { txt: '🔥 ' + c + '콤보!  점수 ×' + mult(c), t: 0, life: 1.1 };
      beep([[784, 0.07], [988, 0.07], [1319, 0.18]]); buzz([40, 40, 40]);
    }

    function newGame() {
      g = { t: 0, score: 0, combo: 0, bestCombo: 0, cuts: 0, miss: 0, perfect: 0, swing: 0, ice: 0 };
      objs = []; fx = []; spawnT = 0.5; lastLane = -1; sameRun = 0; flash = [0, 0, 0]; cool = [0, 0, 0]; go = 0; shake = 0; redF = 0; banner = null;
    }
    function spawn() {
      let lane; do { lane = Math.floor(Math.random() * 3); } while (lane === lastLane && sameRun >= 2);
      sameRun = lane === lastLane ? sameRun + 1 : 1; lastLane = lane;
      objs.push({ id: nextId++, lane: lane, y: -42, type: pickType(g.t), snow: Math.random() < 0.35, cut: false });
      if (g.t > 22 && Math.random() < 0.16) { // 가끔 다른 줄에 하나 더(동시에)
        let l2; do { l2 = Math.floor(Math.random() * 3); } while (l2 === lane);
        objs.push({ id: nextId++, lane: l2, y: -42, type: Math.random() < 0.2 ? 'ice' : 'bamboo', snow: Math.random() < 0.35, cut: false });
      }
    }
    function addText(x, y, txt, col, size) { fx.push({ k: 'text', x: x, y: y, txt: txt, col: col, size: size || 17, t: 0, life: 0.8 }); }
    function addCutFx(o) {
      const x = LX[o.lane], y = BL, gold = o.type === 'gold';
      fx.push({ k: 'half', x: x, y: y - 20, vx: -110, vy: -150, rot: 0, vr: -3.2, t: 0, life: 0.7, top: true, gold: gold, snow: o.snow });
      fx.push({ k: 'half', x: x, y: y + 20, vx: 100, vy: 30, rot: 0, vr: 2.6, t: 0, life: 0.7, top: false, gold: gold, snow: o.snow });
      for (let i = 0; i < (gold ? 12 : 7); i++) fx.push({ k: 'dot', x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 24, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 160, t: 0, life: 0.55, col: gold ? '#fde68a' : '#ffffff', r: 2 + Math.random() * 2 });
    }
    function addIceFx(o) {
      for (let i = 0; i < 9; i++) fx.push({ k: 'dot', x: LX[o.lane], y: BL, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 220, t: 0, life: 0.6, col: i % 2 ? '#bde7ff' : '#ffffff', r: 3 + Math.random() * 3 });
    }
    function missed(o) { g.miss++; g.combo = 0; addText(LX[o.lane], BL + 28, '놓침', '#cbd5e1', 15); beep([[220, 0.12]]); buzz(18); }
    function press(lane) {
      if (!me || me.phase !== 'play' || cool[lane] > 0) return;
      flash[lane] = 0.16;
      const near = objs.filter(o => o.lane === lane && !o.cut && Math.abs(o.y - BL) <= WIN)
        .sort((a, b) => (a.type === 'ice') - (b.type === 'ice') || Math.abs(a.y - BL) - Math.abs(b.y - BL));
      const o = near[0];
      if (!o) { // 헛베기
        g.swing++; g.combo = 0; g.score = Math.max(0, g.score - 1); cool[lane] = 0.2;
        addText(LX[lane], BL - 30, '헛!  -1', '#fca5a5', 15);
        swish(0.14, 1700); buzz(12);
        return;
      }
      o.cut = true;
      if (o.type === 'ice') { // 얼음덩이를 베면 감점
        g.ice++; g.combo = 0; g.score = Math.max(0, g.score - 3);
        addIceFx(o); addText(LX[lane], BL - 34, '얼음덩이! -3', '#93c5fd', 16);
        shake = 0.25; redF = 0.25; swish(0.3, 900); beep([[190, 0.14, 'sawtooth'], [130, 0.24, 'square']]); buzz(170);
        return;
      }
      const d = Math.abs(o.y - BL), gi = GRADES.findIndex(x => d <= x.d), gr = GRADES[gi];
      g.combo++; g.cuts++; if (gi === 0) g.perfect++;
      if (g.combo > g.bestCombo) g.bestCombo = g.combo;
      const base = o.type === 'gold' ? [10, 8, 6][gi] : gr.pt, pts = Math.round(base * mult(g.combo));
      g.score += pts;
      addCutFx(o); addText(LX[lane], BL - 36, (o.type === 'gold' ? '✨ ' : '') + gr.t + ' +' + pts, gr.c, o.type === 'gold' ? 19 : 17);
      swish(gi === 0 ? 0.5 : 0.36, gi === 0 ? 3400 : gi === 1 ? 2800 : 2200);
      if (o.type === 'gold') { beep([[1319, 0.07, 'triangle'], [1760, 0.07, 'triangle'], [2093, 0.26, 'triangle']]); buzz([30, 30, 60]); }
      else { beep(gi === 0 ? [[1175, 0.05, 'triangle'], [1568, 0.1, 'triangle']] : gi === 1 ? [[988, 0.08, 'triangle']] : [[740, 0.08, 'triangle']]); buzz(gi === 0 ? 28 : gi === 1 ? 20 : 14); }
      if (g.combo === 5 || g.combo === 10 || g.combo === 20) milestone(g.combo);
    }

    // ---------- 그리기(놀이 화면) ----------
    const BGSTALKS = (() => { const r = rng(777), o = []; for (let i = 0; i < 16; i++) o.push({ x: 8 + i * 25 + r() * 10, w: 3 + r() * 5, a: 0.12 + r() * 0.16 }); return o; })();
    function drawBamboo(c, x, y, o, sc) {
      const gold = o.type === 'gold', w = 30 * (sc || 1), h = 80 * (sc || 1);
      c.save(); c.translate(x, y);
      if (gold) { c.shadowColor = '#fde047'; c.shadowBlur = 16; }
      const gr = c.createLinearGradient(-w / 2, 0, w / 2, 0);
      if (gold) { gr.addColorStop(0, '#d99a00'); gr.addColorStop(0.45, '#fff0a0'); gr.addColorStop(1, '#e0a800'); }
      else { gr.addColorStop(0, '#2f8f2a'); gr.addColorStop(0.42, '#86e06a'); gr.addColorStop(1, '#2a7d27'); }
      c.fillStyle = gr; c.fillRect(-w / 2, -h / 2, w, h);
      c.shadowBlur = 0;
      c.fillStyle = gold ? 'rgba(146,96,0,.75)' : 'rgba(22,86,28,.8)';
      [-h * 0.18, h * 0.2].forEach(ny => c.fillRect(-w / 2 - 2, ny - 2, w + 4, 5)); // 마디
      c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-w / 2 + 4, -h / 2, 4, h);
      if (!gold) { // 잎 한 쌍
        c.fillStyle = '#5cc24a';
        c.beginPath(); c.moveTo(w / 2, -h * 0.18); c.quadraticCurveTo(w / 2 + 20, -h * 0.3, w / 2 + 26, -h * 0.1); c.quadraticCurveTo(w / 2 + 12, -h * 0.16, w / 2, -h * 0.18); c.fill();
      }
      if (o.snow) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(0, -h / 2, w / 2 + 3, 5, 0, 0, Math.PI * 2); c.fill(); }
      if (gold) { c.fillStyle = '#fff'; const sp = (performance.now() / 160) % 2; c.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(sp * 3)); c.fillRect(-1.5, -h / 2 - 10, 3, 10); c.fillRect(-6, -h / 2 - 6, 12, 3); c.globalAlpha = 1; }
      c.restore();
    }
    function drawIce(c, x, y) {
      c.save(); c.translate(x, y);
      const gr = c.createLinearGradient(-26, -26, 26, 26); gr.addColorStop(0, '#e8f7ff'); gr.addColorStop(0.5, '#9fd8f5'); gr.addColorStop(1, '#68b4e0');
      c.fillStyle = gr; c.strokeStyle = '#ffffff'; c.lineWidth = 3;
      c.beginPath(); if (c.roundRect) c.roundRect(-26, -26, 52, 52, 10); else c.rect(-26, -26, 52, 52); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -6); c.lineTo(0, 4); c.lineTo(-4, 16); c.moveTo(0, 4); c.lineTo(14, 8); c.stroke();
      c.fillStyle = '#1e3a5f'; c.font = '700 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✕', 0, -14);
      c.restore();
    }
    function render() {
      if (!ui || !ui.cv) return;
      const c = ui.cx;
      c.setTransform(ui.dpr, 0, 0, ui.dpr, 0, 0);
      if (shake > 0) c.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7); // 얼음덩이를 베면 화면이 흔들린다
      const bg = c.createLinearGradient(0, 0, 0, SH); bg.addColorStop(0, '#0b2a30'); bg.addColorStop(1, '#16493e');
      c.fillStyle = bg; c.fillRect(0, 0, SW, SH);
      const mg = c.createRadialGradient(352, 30, 2, 352, 30, 46); mg.addColorStop(0, 'rgba(255,250,220,.95)'); mg.addColorStop(0.25, 'rgba(255,250,220,.35)'); mg.addColorStop(1, 'rgba(255,250,220,0)');
      c.fillStyle = mg; c.fillRect(300, 0, 100, 80);
      BGSTALKS.forEach(b => { c.fillStyle = 'rgba(8,36,30,' + (0.5 + b.a) + ')'; c.fillRect(b.x, 0, b.w, SH); });
      LX.forEach((x, i) => { // 세 줄
        c.fillStyle = i === 1 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.035)'; c.fillRect(x - 64, 0, 128, SH);
        if (flash[i] > 0) { c.fillStyle = 'rgba(190,255,235,' + (flash[i] / 0.16 * 0.22) + ')'; c.fillRect(x - 64, 0, 128, SH); }
      });
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; [133, 267].forEach(x => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, SH); c.stroke(); });
      // 칼날 선
      const mm = g ? mult(g.combo) : 1, bc = mm >= 3 ? '#f0abfc' : mm >= 2 ? '#fde047' : mm >= 1.5 ? '#86efac' : '#c8ffee'; // 콤보가 높을수록 칼날 빛이 바뀐다
      c.save(); c.shadowColor = bc; c.shadowBlur = 10 + (mm - 1) * 7; c.strokeStyle = bc; c.lineWidth = mm >= 2 ? 4 : 3;
      c.beginPath(); c.moveTo(6, BL); c.lineTo(SW - 6, BL); c.stroke(); c.restore();
      LX.forEach(x => { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(x, BL, 28, 0, Math.PI * 2); c.stroke(); });
      // 물체
      objs.forEach(o => { if (o.cut) return; if (o.type === 'ice') drawIce(c, LX[o.lane], o.y); else drawBamboo(c, LX[o.lane], o.y, o); });
      // 베는 번쩍임
      LX.forEach((x, i) => { if (flash[i] > 0) { const a = flash[i] / 0.16; c.save(); c.globalAlpha = a; c.shadowColor = '#ffffff'; c.shadowBlur = 12; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 46 + (1 - a) * 20, BL - 44 + (1 - a) * 20); c.lineTo(x + 46, BL + 44); c.stroke(); c.restore(); } });
      // 효과
      fx.forEach(f => {
        const k2 = f.t / f.life, al = Math.max(0, 1 - k2);
        if (f.k === 'half') {
          c.save(); c.globalAlpha = al; c.translate(f.x, f.y); c.rotate(f.rot);
          const gr = c.createLinearGradient(-15, 0, 15, 0); if (f.gold) { gr.addColorStop(0, '#d99a00'); gr.addColorStop(0.5, '#fff0a0'); gr.addColorStop(1, '#e0a800'); } else { gr.addColorStop(0, '#2f8f2a'); gr.addColorStop(0.45, '#86e06a'); gr.addColorStop(1, '#2a7d27'); }
          c.fillStyle = gr; c.fillRect(-15, -20, 30, 40);
          c.fillStyle = f.gold ? 'rgba(146,96,0,.75)' : 'rgba(22,86,28,.8)'; c.fillRect(-17, f.top ? 6 : -8, 34, 5);
          c.restore();
        } else if (f.k === 'dot') { c.globalAlpha = al; c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
        else if (f.k === 'text') {
          c.save(); c.globalAlpha = Math.min(1, al * 1.6); c.font = '900 ' + f.size + 'px "Noto Sans KR",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText(f.txt, f.x, f.y); c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y); c.restore();
        }
      });
      if (redF > 0) { c.fillStyle = 'rgba(239,68,68,' + (redF / 0.25 * 0.32) + ')'; c.fillRect(0, 0, SW, SH); }
      if (g && me && me.phase === 'play' && DURATION - g.t <= 5) { // 마지막 5초: 가장자리가 붉게 깜빡
        c.save(); c.strokeStyle = 'rgba(248,113,113,' + (0.25 + 0.3 * Math.abs(Math.sin(g.t * 6))) + ')'; c.lineWidth = 8; c.strokeRect(0, 0, SW, SH); c.restore();
      }
      if (banner) {
        const k2 = banner.t / banner.life, sc = 0.7 + 0.5 * Math.min(1, banner.t / 0.18), al = Math.max(0, Math.min(1, (1 - k2) * 2.2));
        c.save(); c.globalAlpha = al; c.translate(SW / 2, 40); c.scale(sc, sc); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 25px "Noto Sans KR",sans-serif';
        c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText(banner.txt, 0, 0); c.fillStyle = '#fdba74'; c.fillText(banner.txt, 0, 0); c.restore();
      }
      // 카운트다운·시작 신호
      if (me && me.phase === 'count') {
        const n = Math.ceil(me.c);
        c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 84px "Outfit","Noto Sans KR",sans-serif';
        c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(String(n), SW / 2, 88); c.fillStyle = '#fde047'; c.fillText(String(n), SW / 2, 88); c.restore();
      } else if (go > 0) {
        c.save(); c.globalAlpha = Math.min(1, go * 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px "Noto Sans KR",sans-serif';
        c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText('시작!', SW / 2, 88); c.fillStyle = '#86efac'; c.fillText('시작!', SW / 2, 88); c.restore();
      }
    }

    // ---------- 놀이 창 ----------
    function setView(v) { // 'intro' | 'game' | 'result'
      ui.intro.style.display = v === 'intro' ? 'flex' : 'none';
      ui.game.style.display = v === 'game' ? 'flex' : 'none';
      ui.result.style.display = v === 'result' ? 'flex' : 'none';
    }
    function buildUi() {
      if (ui) return ui;
      const wrap = document.getElementById('world-container') || document.body;
      if (!document.getElementById('bb-style')) {
        const st = document.createElement('style'); st.id = 'bb-style';
        st.textContent = '@keyframes bbPop{0%{transform:scale(.2) rotate(-14deg);opacity:0}60%{transform:scale(1.2) rotate(5deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}@keyframes bbBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}';
        document.head.appendChild(st);
      }
      const box = el('div', 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;display:none;flex-direction:column;width:min(92vw,420px);box-sizing:border-box;padding:12px 14px;' +
        'background:rgba(15,23,42,.97);border:1px solid rgba(134,239,172,.45);border-radius:18px;color:#fff;font:600 14px/1.45 "Noto Sans KR",sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;');
      // (1) 소개
      const intro = el('div', 'display:flex;flex-direction:column;gap:10px;');
      intro.appendChild(el('div', 'font-size:17px;font-weight:900;color:#bbf7d0;', '🎋 죽림 수련장'));
      intro.appendChild(el('div', 'font-size:13.5px;color:#e2e8f0;white-space:pre-line;', '위에서 내려오는 대나무가 칼날 선에 닿을 때 베세요.\n◀ 왼쪽 · 가운데 · 오른쪽 ▶ 버튼 (PC: ← ↑(F) →)\n정확할수록 높은 점수, 연속으로 베면 콤보 점수!\n얼음덩이는 베면 감점, 황금 대나무는 10점! 제한 시간 60초'));
      intro.appendChild(el('div', 'font-size:12.5px;color:#a7f3d0;', '등급: ' + RANKS.map(r => r.e + r.n + (r.min ? '(' + r.min + ')' : '')).join(' → ')));
      const rec = el('div', 'font-size:13px;color:#fde68a;', '');
      const row = el('div', 'display:flex;gap:8px;');
      const vibBtn = () => { // 📳 진동 켜기/끄기(진동이 되는 휴대폰에서만 보임)
        if (!HAPTIC.can()) return null;
        const b = el('button', 'flex:0 0 auto;border:0;border-radius:12px;padding:12px 10px;font:800 13px sans-serif;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;touch-action:manipulation;', '');
        const sync = () => { b.textContent = HAPTIC.isOff() ? '📴 진동 꺼짐' : '📳 진동 켜짐'; b.style.opacity = HAPTIC.isOff() ? '.6' : '1'; };
        b.addEventListener('click', () => { HAPTIC.setOff(!HAPTIC.isOff()); sync(); if (!HAPTIC.isOff()) HAPTIC.test(); else toast('📴 진동을 껐어요. 다시 누르면 켜져요.'); });
        sync(); return b;
      };
      const start = el('button', 'flex:1;border:0;border-radius:12px;padding:12px;font:800 16px sans-serif;background:#4ade80;color:#052e16;cursor:pointer;touch-action:manipulation;', '▶ 시작');
      const quit = el('button', 'flex:0 0 auto;border:0;border-radius:12px;padding:12px 14px;font:800 14px sans-serif;background:rgba(248,113,113,.4);color:#fff;cursor:pointer;touch-action:manipulation;', '✕ 그만하기');
      row.appendChild(start); { const vb = vibBtn(); if (vb) row.appendChild(vb); } row.appendChild(quit);
      const boardBtn = el('button', 'border:0;border-radius:12px;padding:9px;font:800 14px sans-serif;background:rgba(253,224,71,.16);color:#fde68a;cursor:pointer;touch-action:manipulation;', '🏆 오늘의 죽림고수 순위 보기');
      boardBtn.addEventListener('click', () => openBoard());
      intro.appendChild(rec); intro.appendChild(boardBtn); intro.appendChild(row);
      // (2) 놀이 화면
      const game = el('div', 'display:none;flex-direction:column;gap:7px;');
      const hud = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:900;font-size:15px;');
      const timeEl = el('div', 'min-width:72px;color:#fde68a;', '⏱ 60');
      const comboEl = el('div', 'flex:1;text-align:center;color:#fb923c;font-size:14px;', '');
      const scoreEl = el('div', 'min-width:84px;text-align:right;color:#bbf7d0;', '점수 0');
      const stop = el('button', 'border:0;border-radius:9px;padding:3px 8px;font:800 12px sans-serif;background:rgba(248,113,113,.35);color:#fff;cursor:pointer;touch-action:manipulation;', '✕');
      hud.appendChild(timeEl); hud.appendChild(comboEl); hud.appendChild(scoreEl); hud.appendChild(stop);
      const bar = el('div', 'height:5px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden;');
      const barIn = el('div', 'height:100%;width:100%;background:linear-gradient(90deg,#4ade80,#fde047);');
      bar.appendChild(barIn);
      const cv = document.createElement('canvas'); const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = SW * dpr; cv.height = SH * dpr; cv.style.cssText = 'width:100%;height:auto;aspect-ratio:' + SW + '/' + SH + ';border-radius:12px;display:block;touch-action:none;';
      const pad = el('div', 'display:flex;gap:8px;');
      const mk = (lane, label, sub) => {
        const b = el('button', 'flex:1;border:0;border-radius:14px;padding:10px 4px;background:linear-gradient(180deg,#34d399,#059669);color:#052e16;font:900 22px sans-serif;cursor:pointer;touch-action:none;box-shadow:0 4px 0 #047857;-webkit-user-select:none;user-select:none;', label);
        b.appendChild(el('div', 'font:700 11px sans-serif;opacity:.75;margin-top:2px;', sub));
        const down = e => { e.preventDefault(); b.style.transform = 'translateY(3px)'; b.style.boxShadow = '0 1px 0 #047857'; press(lane); };
        const up = () => { b.style.transform = ''; b.style.boxShadow = '0 4px 0 #047857'; };
        b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
        return b;
      };
      pad.appendChild(mk(0, '◀', '왼쪽 (←)')); pad.appendChild(mk(1, '⬆', '가운데 (↑ F)')); pad.appendChild(mk(2, '▶', '오른쪽 (→)'));
      game.appendChild(hud); game.appendChild(bar); game.appendChild(cv); game.appendChild(pad);
      // (3) 결과
      const result = el('div', 'display:none;flex-direction:column;gap:10px;align-items:stretch;');
      const rTitle = el('div', 'font-size:17px;font-weight:900;color:#bbf7d0;text-align:center;', '🎋 수련 끝!');
      const rRank = el('div', 'font-size:30px;font-weight:900;text-align:center;color:#fff;line-height:1.2;', '');
      const rScore = el('div', 'font-size:42px;font-weight:900;text-align:center;color:#fde047;line-height:1.1;', '0점');
      const rNote = el('div', 'text-align:center;font-size:14px;color:#fde68a;min-height:20px;', '');
      const rToday = el('div', 'text-align:center;font-size:15px;font-weight:800;color:#bbf7d0;min-height:20px;', '');
      const rStats = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;font-size:13.5px;color:#e2e8f0;background:rgba(255,255,255,.07);border-radius:12px;padding:10px 12px;');
      const rRow = el('div', 'display:flex;gap:8px;');
      const again = el('button', 'flex:1;border:0;border-radius:12px;padding:12px;font:800 16px sans-serif;background:#4ade80;color:#052e16;cursor:pointer;touch-action:manipulation;', '🔁 다시 하기');
      const close = el('button', 'flex:0 0 auto;border:0;border-radius:12px;padding:12px 14px;font:800 14px sans-serif;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;touch-action:manipulation;', '닫기');
      const rBoard = el('button', 'flex:0 0 auto;border:0;border-radius:12px;padding:12px 10px;font:800 13px sans-serif;background:rgba(253,224,71,.18);color:#fde68a;cursor:pointer;touch-action:manipulation;', '🏆 순위');
      rBoard.addEventListener('click', () => openBoard());
      rRow.appendChild(again); rRow.appendChild(rBoard); { const vb2 = vibBtn(); if (vb2) rRow.appendChild(vb2); } rRow.appendChild(close);
      result.appendChild(rTitle); result.appendChild(rRank); result.appendChild(rScore); result.appendChild(rNote); result.appendChild(rToday); result.appendChild(rStats); result.appendChild(rRow);
      box.appendChild(intro); box.appendChild(game); box.appendChild(result);
      ['pointerdown', 'click', 'touchstart'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation()));
      quit.addEventListener('click', () => end(true));
      stop.addEventListener('click', () => end(true));
      close.addEventListener('click', () => end(true));
      start.addEventListener('click', () => startGame());
      again.addEventListener('click', () => startGame());
      wrap.appendChild(box);
      ui = { box: box, intro: intro, game: game, result: result, rec: rec, timeEl: timeEl, comboEl: comboEl, scoreEl: scoreEl, barIn: barIn, cv: cv, cx: cv.getContext('2d'), dpr: dpr,
        rRank: rRank, rScore: rScore, rNote: rNote, rToday: rToday, rStats: rStats, hud: { t: '', c: '', s: '' } };
      return ui;
    }
    function begin() {
      try { ICE.reset(); } catch (e) { }
      state.avatar.vx = 0; state.avatar.vy = 0; // 얼음에서 미끄러지던 기세를 멈춘다
      me = { phase: 'ready', since: performance.now() };
      state.avatar.direction = 'up';
      buildUi();
      const v = load();
      ui.rec.textContent = v.best ? '🏆 내 최고 ' + v.best + '점 · ' + rankOf(v.best).e + ' ' + rankOf(v.best).n : '아직 기록이 없어요. 첫 기록을 세워 보세요!';
      setView('intro');
      ui.box.style.display = 'flex';
    }
    function startGame() {
      if (!me) return;
      ac(); // 소리는 누르는 순간(사용자 동작) 준비해야 휴대폰에서 난다
      newGame(); render();
      me.phase = 'count'; me.c = 3;
      setView('game'); updateHud(true);
    }
    function finish() {
      me.phase = 'result';
      const v = load(), prevBest = v.best || 0, isNew = g.score > prevBest;
      if (isNew) v.best = g.score;
      v.plays = (v.plays || 0) + 1; v.cuts = (v.cuts || 0) + g.cuts;
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { }
      const acc = g.cuts + g.miss ? Math.round(g.cuts / (g.cuts + g.miss) * 100) : 0;
      const rk = rankOf(g.score), nx = nextRank(g.score), up = isNew && rk.min > rankOf(prevBest).min;
      if (g.score > 0) postBoard(g); // [순위판] 오늘의 내 최고 점수를 올린다(점수가 높을 때만 갱신, 판 수는 늘어남)
      const list = rows(), myRk = list.findIndex(r => r.me) + 1;
      ui.rToday.textContent = myRk ? '🏆 오늘의 죽림고수 ' + myRk + '위' + (list.length > 1 ? ' (' + list.length + '명 중)' : '') : '';
      ui.rRank.textContent = rk.e + ' ' + rk.n;
      ui.rScore.textContent = g.score + '점';
      ui.rNote.textContent = (isNew ? '🎉 새 기록이에요!' : '🏆 내 최고 기록 ' + v.best + '점') + (up ? '  ·  등급 UP!' : '') + (nx ? '  ·  다음 등급 ' + nx.e + nx.n + '까지 ' + (nx.min - g.score) + '점' : '  ·  최고 등급이에요!');
      ui.rStats.textContent = '';
      [['벤 대나무', g.cuts + '개'], ['놓친 대나무', g.miss + '개'], ['최고 콤보', g.bestCombo + '연속'], ['정확하게 벤 횟수', g.perfect + '번'], ['정확도', acc + '%'], ['감점(얼음·헛베기)', (g.ice + g.swing) + '번']]
        .forEach(r => { ui.rStats.appendChild(el('div', 'color:#cbd5e1;', r[0])); ui.rStats.appendChild(el('div', 'text-align:right;font-weight:800;', r[1])); });
      setView('result');
      ui.rRank.style.animation = 'none'; void ui.rRank.offsetWidth; ui.rRank.style.animation = 'bbPop .7s cubic-bezier(.2,1.4,.4,1) both';
      // 끝 연출: 새 기록이거나 고수 이상이면 폭죽, 소리·진동은 결과에 맞게
      if (isNew || rk.min >= 250 || (myRk === 1 && list.length > 1)) { try { FISH.fireworks(rk.min >= 400 || myRk === 1 ? 3.4 : 2.2); } catch (e) { } }
      beep(isNew ? [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.12], [1319, 0.12], [1568, 0.34]] : rk.min >= 140 ? [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]] : [[392, 0.12], [494, 0.2]]);
      buzz(isNew ? [60, 50, 60, 50, 60, 50, 250] : [120]);
    }
    function end(quiet) {
      if (!me) return;
      try { HAPTIC.stop(); } catch (e) { }
      me = null; g = null; objs = []; fx = [];
      if (ui) ui.box.style.display = 'none';
      if (!quiet) toast('🎋 다시 하려면 표지판 앞에서 F키를 누르세요.');
    }
    function interact() {
      if (me) { // 창이 열려 있으면 F는 놀이가 받는다(다른 놀이가 시작되지 않게)
        if (performance.now() - me.since < 500) return true;
        if (me.phase === 'play') press(1);
        else if (me.phase === 'ready' || me.phase === 'result') startGame();
        return true;
      }
      if (!nearSign()) return false;
      begin();
      return true;
    }
    function updateHud(force) {
      if (!ui || !g) return;
      const left = Math.max(0, Math.ceil(DURATION - g.t)), m = mult(g.combo);
      const t = '⏱ ' + left, c = g.combo >= 2 ? '🔥 ' + g.combo + '콤보' + (m > 1 ? ' ×' + m : '') : '', sc = '점수 ' + g.score;
      if (force || t !== ui.hud.t) { ui.timeEl.textContent = t; ui.hud.t = t; ui.timeEl.style.color = left <= 10 ? '#fca5a5' : '#fde68a'; ui.timeEl.style.animation = left <= 5 ? 'bbBeat 1s infinite' : 'none'; }
      if (force || c !== ui.hud.c) { ui.comboEl.textContent = c; ui.hud.c = c; }
      if (force || sc !== ui.hud.s) { ui.scoreEl.textContent = sc; ui.hud.s = sc; }
      ui.barIn.style.width = Math.max(0, (1 - g.t / DURATION) * 100) + '%';
    }
    function update(dt) {
      if (btnEl) btnEl.style.display = isWinterFloor() ? '' : 'none';
      if (isWinterFloor()) { if (!tried) listen(); boardT -= dt; if (boardT <= 0) { boardT = 3; watchBoard(); } } // 순위판 읽기(겨울왕국에 있을 때만)
      if (!me) return;
      if (!isWinterFloor() || (typeof PORTAL !== 'undefined' && PORTAL.busy())) { end(true); return; }
      if (me.phase === 'count') {
        me.c -= dt;
        const n = Math.ceil(me.c);
        if (n !== me.lastN && n > 0) { me.lastN = n; beep([[440, 0.09]]); buzz(10); }
        if (me.c <= 0) { me.phase = 'play'; go = 0.7; beep([[660, 0.1], [988, 0.22]]); buzz(40); }
      } else if (me.phase === 'play') {
        g.t += dt;
        const left = Math.ceil(DURATION - g.t);
        if (left !== g.lastSec) { g.lastSec = left; if (left <= 5 && left > 0) { beep([[1000, 0.05]]); buzz(8); } }
        spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = intervalAt(g.t); }
        const sp = speedAt(g.t);
        objs.forEach(o => { o.y += sp * dt; });
        objs = objs.filter(o => { if (o.cut) return false; if (o.y > BL + WIN + 4) { if (o.type !== 'ice') missed(o); return false; } return true; });
        updateHud(false);
        if (g.t >= DURATION) { finish(); return; }
      }
      if (me && (me.phase === 'count' || me.phase === 'play')) {
        go = Math.max(0, go - dt); shake = Math.max(0, shake - dt); redF = Math.max(0, redF - dt);
        if (banner) { banner.t += dt; if (banner.t >= banner.life) banner = null; }
        for (let i = 0; i < 3; i++) { flash[i] = Math.max(0, flash[i] - dt); cool[i] = Math.max(0, cool[i] - dt); }
        fx.forEach(f => { f.t += dt; if (f.k === 'half') { f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; } else if (f.k === 'dot') { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } else if (f.k === 'text') f.y -= 36 * dt; });
        fx = fx.filter(f => f.t < f.life);
        render();
      }
    }
    function mount(addBtn) {
      btnEl = addBtn('🎋', '죽림 수련장 (겨울왕국 우상단 눈밭 표지판 앞에서 F키)', () => {
        if (me) { end(true); return; }
        if (!interact()) toast('🎋 겨울왕국 위쪽, 축제 입구 오른쪽 눈밭의 "죽림 수련장" 표지판 앞에서 F를 누르면 시작해요.');
      });
      btnEl.style.background = 'rgba(74,222,128,.3)';
      btnEl.style.display = 'none';
      const LANE = { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, KeyW: 1, Space: 1, ArrowRight: 2, KeyD: 2 }; // F는 상호작용으로 따로 들어온다
      window.addEventListener('keydown', e => {
        if (!me || e.repeat || state.isChatting) return;
        if (e.code === 'Escape') { end(true); return; }
        if (e.code in LANE && performance.now() - me.since > 400) {
          if (me.phase === 'play') press(LANE[e.code]);
          else if (me.phase === 'result' && e.code === 'Space') startGame();
          e.preventDefault();
        }
      });
    }

    return {
      update: update, drawUnder: drawUnder, interact: interact, mount: mount, patchMask: patchMask, busy: () => !!me,
      _me: () => me && { phase: me.phase }, _sign: SIGN, _grove: GROVE, _near: nearSign, _open: begin, _close: () => end(true),
      _start: startGame, _press: press, _setDur: d => { DURATION = d; }, _spawn: (lane, type, y) => { objs.push({ id: nextId++, lane: lane, y: y === undefined ? BL - 120 : y, type: type || 'bamboo', snow: false, cut: false }); }, _hold: v => { spawnT = v ? 9999 : 0.3; }, _rank: sc => rankOf(sc), _ranks: RANKS, _board: b => { board = b; boardDay = kstDay(); }, _rows: rows, _openBoard: openBoard, _day: kstDay, _objs: () => objs.map(o => ({ lane: o.lane, dy: o.y - BL, type: o.type, cut: o.cut })),
      _g: () => g && { t: g.t, score: g.score, combo: g.combo, bestCombo: g.bestCombo, cuts: g.cuts, miss: g.miss, perfect: g.perfect, swing: g.swing, ice: g.ice }
    };
  })();

  /* =====================================================================
     [조각상 스탬프 투어 + 기념사진] 겨울왕국 얼음 조각상 광장(용·눈의 요정·북극곰·얼음 등대)
     - 조각상 앞에서 F키(F버튼·🏅 버튼) → 조각상이 깨어나는 연출 + 짧은 이야기 + 스탬프
     - 4개 모두 모으면 「겨울왕국 탐험가」 배지 + 폭죽. 스탬프는 이 기기(localStorage)에 남는다
     - 📸 기념사진: 지도(외부 주소라 화면 그대로는 저장 불가) → 같은 지도를 lh3 주소(교차 출처 허용)로 따로 받아
       캐릭터와 함께 액자 사진으로 합성, 내려받기
     - 다른 접속자 화면: players.tourFx("조각상|w" 깨우기, "조각상|p" 사진)·tourAt 로 깨어나는 연출과 플래시가 보인다
     ===================================================================== */
  const TOUR = (() => {
    // 4000 기준: c=받침 가운데(가까움 판단), box=사진 중심, 나머지는 연출 위치
    const ST = [
      { id: 'dragon', name: '얼음 용', emo: '🐉', with: '얼음 용과', c: [930, 1860], box: [965, 1740], mouth: [812, 1688],
        story: '겨울왕국을 지키는 얼음 용이에요. 차가워 보여도 친구를 지키는 마음은 누구보다 따뜻하답니다.' },
      { id: 'fairy', name: '눈의 요정', emo: '🧚', with: '눈의 요정과', c: [490, 2085], box: [525, 1960], hand: [560, 1890], head: [440, 1850],
        story: '눈송이를 하나하나 빚는 요정이에요. 똑같은 눈송이가 없듯, 우리 모두 저마다 소중해요.' },
      { id: 'bear', name: '북극곰', emo: '🐻‍❄️', with: '북극곰과', c: [1410, 2090], box: [1405, 1970], head: [1385, 1885], paw: [1300, 1968],
        story: '추운 날엔 꼭 안아 주는 북극곰이에요. 오늘 곁에 있는 사람에게 따뜻한 말 한마디 건네 볼까요?' },
      { id: 'tower', name: '얼음 등대', emo: '🗼', with: '얼음 등대와', c: [975, 2345], box: [955, 2185], top: [955, 2030],
        story: '어두운 밤길을 비추는 얼음 등대예요. 등대의집도 누군가의 길을 밝히는 따뜻한 불빛이 되고 싶어요.' }
    ];
    const KEY = 'lh_winter_stamps', R = 300, FX_SEC = 3;
    // 눈덩이 깨우기: 연속 5번(마지막 맞힌 뒤 4초 안에 다음 눈) → F키와 같은 깨어남, 계속 맞히면 계속 움직이고 10번에 한 번 더 크게
    const NEED = 5, BIG = 10, GAP = 4000;
    const TAG = { dragon: [900, 1590], fairy: [470, 1800], bear: [1390, 1820], tower: [955, 1985] }; // 횟수 표시 자리(4000 기준)
    const TONE = { dragon: { f: 110, type: 'triangle', len: 0.2, ring: 0 }, fairy: { f: 300, type: 'sine', len: 0.12, ring: 3 },
      bear: { f: 85, type: 'triangle', len: 0.16, ring: 0 }, tower: { f: 240, type: 'sine', len: 0.14, ring: 4 } };
    let combo = {};
    let fx = [], card = null, cardFor = null, btnEl = null, seen = {}, clean = null, cleanSrc = '', cleanWait = null;

    const k = () => (state.currentMapImg ? state.currentMapImg.width / 4000 : 1);
    const toast = m => { try { GUIDE.toast(m); } catch (e) { } };
    const share = patch => { if (typeof db === 'undefined' || !db || !state.mySessionId) return; try { db.ref('players/' + state.mySessionId).update(patch).catch(() => { }); } catch (e) { } };
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    function load() { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return { s: v.s || {}, done: !!v.done }; } catch (e) { return { s: {}, done: false }; } }
    function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { } }
    const count = v => ST.filter(s => v.s[s.id]).length;
    let audio = null;
    function chime(notes) {
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        let t = audio.currentTime;
        notes.forEach(n => {
          const o = audio.createOscillator(), g = audio.createGain();
          o.type = n[2] || 'sine'; o.frequency.setValueAtTime(n[0], t);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]);
          o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + n[1] + 0.02);
          t += n[1] * 0.7;
        });
      } catch (e) { }
    }

    function foot() { return { x: state.avatar.x + 32, y: state.avatar.y + 90 }; }
    function near() {
      if (!isWinterFloor() || !state.avatar) return null;
      const f = foot(), kk = k();
      let best = null, bd = R * kk;
      ST.forEach(s => { const d = Math.hypot(f.x - s.c[0] * kk, f.y - s.c[1] * kk); if (d < bd) { bd = d; best = s; } });
      return best;
    }

    // ---------- 깨우기 ----------
    function wake(s, mine) {
      fx = fx.filter(e => !(e.kind === 'w' && e.s === s));
      fx.push({ kind: 'w', s: s, t0: performance.now(), parts: [] });
      if (mine) {
        chime(s.id === 'dragon' ? [[392, 0.12, 'triangle'], [523, 0.12, 'triangle'], [784, 0.3]] : s.id === 'tower' ? [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.35]] : [[880, 0.08], [1175, 0.08], [1568, 0.25]]);
      }
    }
    function interact() { return false; } // F키로 깨우기는 없앴다(눈덩이로만)
    // 눈덩이 5번: 깨어남 + 스탬프 + 역할 카드(용=운세, 요정=소원 눈송이, 북극곰=명언 제조기, 등대=오늘의 미션)
    function awaken(s) {
      wake(s, true);
      share({ tourFx: s.id + '|w', tourAt: Date.now() });
      const v = load(), had = !!v.s[s.id];
      v.s[s.id] = Date.now();
      const n = count(v), first = !v.done && n === ST.length;
      if (first) v.done = true;
      save(v);
      mission('wake');
      if (first) setTimeout(badge, 1300);
      setTimeout(() => { if (!roleEl && isWinterFloor()) openRole(s, had ? '' : '🎉 스탬프를 받았어요!'); }, first ? 3600 : 1400);
    }

    // ================= 공용 도구 =================
    const ROLE_TITLE = { dragon: '오늘의 운세', fairy: '소원 눈송이', bear: '명언 제조기', tower: '오늘의 미션' };
    const todayKst = () => { const d = new Date(Date.now() + 9 * 3600000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
    function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    const pickR = (r, arr) => arr[Math.floor(r() * arr.length)];
    function wrapText(g, text, maxW) {
      const out = [];
      String(text).split('\n').forEach(par => {
        let line = '';
        for (const ch of par) { const t = line + ch; if (g.measureText(t).width > maxW && line) { out.push(line); line = ch === ' ' ? '' : ch; } else line = t; }
        out.push(line);
      });
      return out;
    }
    // 글자 카드 그림(미리보기와 저장이 같은 그림)
    function makeCard(theme, items, foot) {
      const W = 900, P = 60, m = document.createElement('canvas').getContext('2d');
      let y = P + 24; const L = [];
      items.forEach(it => {
        const font = (it.bold ? '800 ' : '600 ') + it.size + 'px "Noto Sans KR",sans-serif';
        m.font = font;
        const lines = wrapText(m, it.text, W - P * 2);
        L.push({ it: it, font: font, lines: lines, y: y });
        y += lines.length * it.size * 1.42 + (it.gap === undefined ? 14 : it.gap);
      });
      const H = Math.ceil(y + 96);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      const gr = g.createLinearGradient(0, 0, W * 0.4, H); gr.addColorStop(0, theme[0]); gr.addColorStop(1, theme[1]);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const rr = rng(H * 7 + W);
      for (let i = 0; i < 46; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.35 + rr() * 0.5) + ')'; g.beginPath(); g.arc(rr() * W, rr() * H, 2 + rr() * 5, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 8; g.strokeRect(18, 18, W - 36, H - 36);
      L.forEach(b => {
        g.font = b.font; g.fillStyle = b.it.color || '#0f172a'; g.textBaseline = 'top';
        g.textAlign = b.it.align === 'center' ? 'center' : 'left';
        b.lines.forEach((ln, i) => g.fillText(ln, b.it.align === 'center' ? W / 2 : P, b.y + i * b.it.size * 1.42));
      });
      g.font = '600 22px "Noto Sans KR",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#475569'; g.fillText(foot || '❄️ 등대의집 겨울왕국', W / 2, H - 64);
      return cv.toDataURL('image/jpeg', 0.92);
    }
    const bstyle = 'flex:1;border:0;border-radius:12px;padding:10px;font:800 14px sans-serif;cursor:pointer;';
    function showImage(body, url, fname, again, againTxt) {
      body.textContent = '';
      const img = el('img', 'width:100%;display:block;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.25);'); img.src = url; img.alt = '카드';
      const row = el('div', 'display:flex;gap:8px;margin-top:10px;');
      const dl = el('a', bstyle + 'background:#0ea5e9;color:#fff;text-align:center;text-decoration:none;', '💾 카드 저장'); dl.href = url; dl.download = fname;
      const ag = el('button', bstyle + 'background:#e2e8f0;color:#334155;', againTxt); ag.addEventListener('click', again);
      row.appendChild(dl); row.appendChild(ag); body.appendChild(img); body.appendChild(row);
    }
    function sel(opts, val) {
      const s = el('select', 'flex:1;min-width:0;padding:9px 6px;border-radius:10px;border:1px solid #93c5fd;background:#fff;font:700 15px sans-serif;color:#0f172a;');
      opts.forEach(o => { const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; if (String(o[0]) === String(val)) op.selected = true; s.appendChild(op); });
      return s;
    }
    function popBadge(emo, title, sub) {
      const wrap = document.getElementById('world-container') || document.body;
      const c = el('div', 'position:absolute;left:50%;top:26%;transform:translate(-50%,-50%) scale(.8);z-index:77;padding:18px 26px;border-radius:22px;text-align:center;' +
        'background:linear-gradient(160deg,#fff7d6,#fde68a);color:#78350f;font:800 15px/1.5 sans-serif;box-shadow:0 18px 50px rgba(120,53,15,.4);opacity:0;transition:all .3s ease;pointer-events:none;');
      c.appendChild(el('div', 'font-size:40px;', emo)); c.appendChild(el('div', 'font-size:21px;font-weight:900;', title)); c.appendChild(el('div', 'font-size:13.5px;', sub));
      wrap.appendChild(c);
      requestAnimationFrame(() => { c.style.opacity = '1'; c.style.transform = 'translate(-50%,-50%) scale(1)'; });
      setTimeout(() => { c.style.opacity = '0'; setTimeout(() => c.remove(), 350); }, 4200);
      try { FISH.fireworks(2.4); } catch (e) { }
      chime([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.15], [1319, 0.4]]);
    }

    // ================= 🐉 오늘의 운세 =================
    const ZOD = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
    const ZOD_T = ['영리하고 재치 있는', '성실하고 든든한', '용감하고 씩씩한', '온화하고 다정한', '당당하고 기운찬', '차분하고 지혜로운', '활기차고 자유로운', '따뜻하고 순한', '재주 많고 유쾌한', '부지런하고 꼼꼼한', '의리 있고 믿음직한', '복스럽고 너그러운'];
    const STAR = [['염소자리', '♑', '책임감 있는', 1, 19], ['물병자리', '♒', '아이디어가 반짝이는', 2, 18], ['물고기자리', '♓', '감수성이 풍부한', 3, 20], ['양자리', '♈', '열정 가득한', 4, 19], ['황소자리', '♉', '느긋하고 듬직한', 5, 20],
      ['쌍둥이자리', '♊', '호기심 많은', 6, 21], ['게자리', '♋', '정이 많은', 7, 22], ['사자자리', '♌', '당당하고 넉넉한', 8, 22], ['처녀자리', '♍', '꼼꼼하고 세심한', 9, 22], ['천칭자리', '♎', '균형 잡힌 멋쟁이', 10, 22], ['전갈자리', '♏', '집중력이 깊은', 11, 21], ['사수자리', '♐', '자유롭고 낙천적인', 12, 21]];
    function zodiacOf(y, m, d) { // 음력 설 기준(브라우저의 음력 달력으로 계산, 안 되면 양력 해 기준)
      let yy = y;
      try { const p = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric' }).formatToParts(new Date(y, m - 1, d, 12)).find(x => x.type === 'relatedYear'); if (p) yy = Number(p.value) || y; } catch (e) { }
      return ((yy - 4) % 12 + 12) % 12;
    }
    function starOf(m, d) { // 해당 월의 경계일 이전이면 앞 별자리
      let i = m - 1; return d <= STAR[i][4] ? STAR[i] : STAR[(i + 1) % 12];
    }
    function starIdx(m, d) { return d <= STAR[m - 1][4] ? m - 1 : m % 12; }
    const TOTAL = { high: ['오늘은 하는 일마다 술술 풀리는 날이에요. 마음먹은 일을 시작해 보세요.', '좋은 기운이 가득해요. 웃는 얼굴이 행운을 불러옵니다.', '반가운 소식이 찾아올 수 있는 날이에요. 전화기를 곁에 두세요.', '칭찬받을 일이 생겨요. 겸손하게 받으면 복이 두 배가 됩니다.', '막혔던 일이 풀리는 날이에요. 용이 뒤에서 힘을 보태고 있어요.'],
      mid: ['무난하고 평온한 하루예요. 작은 즐거움을 하나 찾아보세요.', '서두르지 않으면 좋은 결과가 따라와요. 한 걸음씩 가요.', '평범해서 더 고마운 날이에요. 곁의 사람에게 안부를 전해 보세요.', '차 한 잔의 여유가 행운을 부릅니다. 잠깐 쉬어 가세요.', '꾸준함이 힘이 되는 날이에요. 하던 일을 이어서 하면 좋아요.'],
      low: ['오늘은 천천히 가는 날이에요. 급할수록 돌아가면 길이 보입니다.', '마음이 조금 무거울 수 있어요. 따뜻한 음식과 가벼운 산책이 약이에요.', '욕심을 내려놓으면 마음이 편해지는 날이에요. 쉬는 것도 일이랍니다.', '작은 실수는 웃어넘기세요. 내일은 더 좋은 날이 됩니다.', '혼자 끙끙대지 말고 주변에 도움을 청해 보세요. 용이 응원해요.'] };
    const CATS = [
      ['재물', '💰', { high: ['뜻밖의 기쁜 소식이나 작은 행운이 있어요.', '아껴 둔 보람이 보이는 날이에요.', '좋은 선택을 하기 쉬운 날이에요.', '나눔이 복이 되어 돌아와요.'], mid: ['수입과 지출이 균형을 이뤄요.', '계획한 만큼만 쓰면 마음이 편해요.', '작은 절약이 큰 안심이 됩니다.', '급한 지출만 아니면 무난해요.'], low: ['충동구매는 한 번 더 생각해 보세요.', '큰 결정은 내일로 미루면 좋아요.', '지갑 단속이 필요한 날이에요.', '돈보다 마음 챙기기가 먼저예요.'] }],
      ['건강', '💪', { high: ['몸이 가볍고 기운이 넘쳐요. 가벼운 운동하기 좋아요.', '잠을 푹 잔 듯 개운한 하루예요.', '활력이 솟는 날이에요. 햇볕을 쬐어 보세요.', '입맛도 좋고 컨디션도 좋아요.'], mid: ['평소와 같은 컨디션이에요. 물을 자주 마셔요.', '스트레칭 한 번이면 더 좋아져요.', '무리하지 않으면 괜찮아요.', '따뜻한 차가 몸을 편하게 해 줘요.'], low: ['조금 피곤할 수 있어요. 일찍 쉬세요.', '찬바람을 조심하고 따뜻하게 입으세요.', '무리한 활동은 피하고 천천히 움직이세요.', '푹 자는 것이 오늘의 보약이에요.'] }],
      ['인연', '💞', { high: ['반가운 사람을 만나거나 연락이 올 수 있어요.', '웃음이 사람을 끌어당기는 날이에요.', '마음을 표현하면 따뜻하게 돌아와요.', '새로운 만남이 기분 좋은 인연이 돼요.'], mid: ['주변 사람과 평온하게 지내요.', '안부 인사 한마디가 관계를 단단하게 해요.', '들어 주는 것이 최고의 선물이에요.', '가까운 사람과 차 한 잔 어때요?'], low: ['말 한마디를 한 번 더 생각하고 하세요.', '오해는 솔직한 대화로 풀려요.', '혼자만의 시간도 필요한 날이에요.', '서운해도 먼저 웃어 주면 풀려요.'] }],
      ['일', '📌', { high: ['하던 일에 성과가 보여요. 자신감을 가져요.', '좋은 아이디어가 떠오르는 날이에요.', '도움 주는 사람이 나타나요.', '집중력이 좋아 마무리가 깔끔해요.'], mid: ['꾸준히 하면 결과가 따라와요.', '순서를 정리하면 훨씬 수월해요.', '한 가지씩 차근차근 끝내 보세요.', '동료와 나누면 일이 가벼워져요.'], low: ['서두르면 실수하기 쉬워요. 확인 한 번 더!', '어려우면 쉬운 일부터 시작해 보세요.', '혼자 짊어지지 말고 도움을 청하세요.', '오늘은 정리하고 쉬어 가는 날로 삼아요.'] }]];
    const ADV = ['따뜻한 물을 자주 마시면 행운이 오래가요.', '오늘 만나는 사람에게 먼저 인사해 보세요.', '깊게 숨을 세 번 쉬고 시작하면 일이 잘 풀려요.', '창문을 열어 신선한 공기를 마셔 보세요.', '고마운 사람 한 명을 떠올려 보세요.', '걷는 동안 하늘을 한 번 올려다보세요.', '좋아하는 노래를 흥얼거리면 기운이 나요.', '작은 약속 하나를 꼭 지켜 보세요.', '웃음은 용도 반하게 하는 힘이에요.', '저녁엔 일찍 쉬어 내일을 준비해요.'];
    const LCOL = ['하늘색', '연두색', '분홍색', '노란색', '보라색', '흰색', '주황색', '남색'];
    const LITEM = ['따뜻한 차', '털장갑', '작은 손거울', '좋아하는 노래', '수첩', '따뜻한 양말', '손수건', '과일 한 조각', '편지 한 줄', '화분'];
    const WD = ['일', '월', '화', '수', '목', '금', '토'];
    const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
    function fortuneCard(y, m, d) {
      const day = todayKst(), r = rng((y * 10000 + m * 100 + d) * 7919 + day * 31 + 17);
      const z = zodiacOf(y, m, d), st = STAR[starIdx(m, d)];
      const total = 2 + Math.floor(r() * 4), tier = n => n >= 4 ? 'high' : n === 3 ? 'mid' : 'low';
      const items = [
        { text: '🐉 오늘의 운세', size: 44, bold: true, align: 'center', color: '#0c4a6e', gap: 6 },
        { text: (() => { const t = new Date(Date.now() + 9 * 3600000); return t.getUTCFullYear() + '.' + String(t.getUTCMonth() + 1).padStart(2, '0') + '.' + String(t.getUTCDate()).padStart(2, '0') + ' (' + WD[t.getUTCDay()] + ')'; })(), size: 24, align: 'center', color: '#475569', gap: 22 },
        { text: ZOD[z] + '띠 · ' + st[1] + ' ' + st[0], size: 34, bold: true, align: 'center', color: '#0f172a', gap: 4 },
        { text: ZOD_T[z] + ' ' + ZOD[z] + '띠, ' + st[2] + ' ' + st[0], size: 22, align: 'center', color: '#475569', gap: 22 },
        { text: '총운  ' + stars(total), size: 36, bold: true, align: 'center', color: '#b45309', gap: 8 },
        { text: pickR(r, TOTAL[tier(total)]), size: 26, color: '#0f172a', gap: 22 }];
      CATS.forEach(c => { const s = 2 + Math.floor(r() * 4); items.push({ text: c[1] + ' ' + c[0] + '  ' + stars(s), size: 27, bold: true, color: '#0369a1', gap: 2 }); items.push({ text: pickR(r, c[2][tier(s)]), size: 24, color: '#334155', gap: 14 }); });
      const n1 = 1 + Math.floor(r() * 45); let n2 = 1 + Math.floor(r() * 45); if (n2 === n1) n2 = n1 % 45 + 1;
      items.push({ text: '🍀 행운의 색  ' + pickR(r, LCOL) + '\n🔢 행운의 숫자  ' + Math.min(n1, n2) + ', ' + Math.max(n1, n2) + '\n🎁 행운의 물건  ' + pickR(r, LITEM), size: 24, color: '#166534', gap: 18 });
      items.push({ text: '🐉 용의 한마디\n' + pickR(r, ADV), size: 26, bold: true, color: '#0c4a6e', gap: 8 });
      return makeCard(['#f0f9ff', '#bfdbfe'], items, '❄️ 등대의집 겨울왕국 · 재미로 보는 운세예요');
    }
    function roleDragon(body) {
      body.textContent = '';
      body.appendChild(el('div', 'text-align:center;font-size:13.5px;color:#334155;margin:6px 0 10px;', '생년월일을 고르면 용이 오늘의 운세를 말해 줘요.\n(생년월일은 저장하지 않아요)')).style.whiteSpace = 'pre-line';
      const cur = new Date(Date.now() + 9 * 3600000).getUTCFullYear();
      const ys = [], ms = [];
      for (let y = cur; y >= 1920; y--) ys.push([y, y + '년']);
      for (let i = 1; i <= 12; i++) ms.push([i, i + '월']);
      const row = el('div', 'display:flex;gap:6px;');
      const sy = sel(ys, 1960), sm = sel(ms, 1), sd = sel([], 1);
      const fillDays = () => {
        const n = new Date(Number(sy.value), Number(sm.value), 0).getDate(), keep = Number(sd.value) || 1;
        sd.textContent = '';
        for (let i = 1; i <= n; i++) { const op = document.createElement('option'); op.value = i; op.textContent = i + '일'; if (i === Math.min(keep, n)) op.selected = true; sd.appendChild(op); }
      };
      fillDays(); sy.addEventListener('change', fillDays); sm.addEventListener('change', fillDays);
      row.appendChild(sy); row.appendChild(sm); row.appendChild(sd);
      body.appendChild(row);
      const go = el('button', bstyle + 'display:block;width:100%;margin-top:12px;background:#0ea5e9;color:#fff;font-size:16px;', '🐉 오늘의 운세 보기');
      go.addEventListener('click', () => {
        body.textContent = ''; body.appendChild(el('div', 'text-align:center;padding:36px 0;font-size:15px;color:#475569;', '🐉 용이 운세를 읽는 중이에요…'));
        const y = Number(sy.value), m = Number(sm.value), d = Number(sd.value);
        setTimeout(() => { let url = ''; try { url = fortuneCard(y, m, d); } catch (e) { }
          if (!url) { body.textContent = '운세를 만들지 못했어요. 잠시 뒤 다시 해 주세요.'; return; }
          showImage(body, url, '등대의집_오늘의운세.jpg', () => roleDragon(body), '다른 생일로 보기'); chime([[784, 0.1], [988, 0.1], [1319, 0.3]]); }, 900);
      });
      body.appendChild(go);
    }

    // ================= 🐻‍❄️ 명언 제조기 =================
    const MOODS = [['😔', '기운이 없어요'], ['😊', '기뻐요'], ['😟', '걱정돼요'], ['🥰', '설레요'], ['🥺', '외로워요'], ['🙏', '고마워요']];
    const WANTS = [['🚶', '도전하고 싶어요'], ['☕', '푹 쉬고 싶어요'], ['🤝', '사람을 만나고 싶어요'], ['📚', '뭔가 배우고 싶어요'], ['🌿', '건강을 챙기고 싶어요'], ['🎁', '누군가를 돕고 싶어요']];
    const QA = [['눈 쌓인 길도 한 걸음씩 걸으면 끝이 나요.', '추운 날일수록 곰은 따뜻한 굴에서 힘을 모아요.', '오늘 기운이 없는 건, 내일 더 크게 웃으려는 준비예요.'],
      ['기쁜 날은 눈송이처럼 가볍게 날아올라요.', '웃음은 눈처럼 나눌수록 소복소복 쌓여요.', '지금 이 기쁨을 곰은 오래오래 기억해 둘게요.'],
      ['걱정은 눈덩이 같아서 굴릴수록 커지니, 잠시 멈춰 보세요.', '눈보라도 지나가요. 하늘은 늘 그 뒤에 파래요.', '한 번에 다 지려 하지 말고, 오늘 몫만 안아 봐요.'],
      ['설레는 마음은 첫눈이 오는 날의 숨결 같아요.', '두근거림은 마음이 새 길을 찾았다는 신호예요.', '설렘이 있는 사람은 겨울에도 봄을 걸어요.'],
      ['혼자인 날에도 눈은 당신 어깨에 살포시 내려앉아요.', '외로운 밤하늘에도 별은 빠짐없이 떠 있어요.', '곰이 곁에 있어요. 오늘은 같이 눈을 맞아요.'],
      ['고맙다는 말은 겨울을 녹이는 가장 따뜻한 입김이에요.', '감사는 마음의 난로예요. 켜 두면 온종일 따뜻해요.', '받은 마음을 기억하는 사람은 늘 부자예요.']];
    const QB = [['그러니 오늘, 아주 작은 첫걸음을 내디뎌 봐요.', '용기는 첫 발자국을 남길 때 생겨요.', '처음엔 서툴러도 괜찮아요. 눈길도 처음 걷는 발자국이 길이 돼요.'],
      ['그러니 오늘은 푹 쉬어도 좋아요. 쉼도 길의 일부예요.', '따뜻한 차 한 잔이면, 하루가 새로 시작돼요.', '쉬어 가는 곰이 겨울을 가장 멀리 가요.'],
      ['그러니 먼저 손을 내밀어 보세요. 따뜻한 손이 따뜻한 손을 만나요.', '안부 한마디가 겨울 길을 환하게 밝혀요.', '마음이 맞는 사람은 눈 오는 날 더 가까워져요.'],
      ['그러니 궁금한 것 하나만 오늘 배워 봐요.', '배움은 눈처럼 조금씩 쌓여 어느새 든든한 언덕이 돼요.', '아는 만큼 길이 넓어지고, 모르는 만큼 설렘이 남아요.'],
      ['그러니 오늘은 몸에게 따뜻한 말을 건네 주세요.', '가벼운 걸음 열 발이 마음을 맑게 해요.', '건강은 겨울을 이기는 가장 큰 눈사람이에요.'],
      ['그러니 작은 것 하나를 나눠 보세요. 나누면 곰의 겨울도 따뜻해요.', '도움은 눈 위에 남는 발자국처럼 오래 남아요.', '나눈 마음은 눈송이처럼 다시 돌아와 소복이 쌓여요.']];
    function quoteCard(mi, wi) {
      const q = QA[mi][Math.floor(Math.random() * 3)] + '\n' + QB[wi][Math.floor(Math.random() * 3)];
      return makeCard(['#eff6ff', '#c7d2fe'], [
        { text: '🐻‍❄️ 오늘의 곰 명언', size: 42, bold: true, align: 'center', color: '#1e3a8a', gap: 26 },
        { text: MOODS[mi][0] + ' ' + MOODS[mi][1] + ' · ' + WANTS[wi][0] + ' ' + WANTS[wi][1], size: 22, align: 'center', color: '#475569', gap: 34 },
        { text: '“', size: 80, bold: true, align: 'center', color: '#6366f1', gap: -14 },
        { text: q, size: 34, bold: true, align: 'center', color: '#0f172a', gap: 24 },
        { text: '— 겨울왕국 북극곰', size: 26, align: 'center', color: '#4338ca', gap: 10 }], '❄️ 등대의집 겨울왕국 · 곰이 만든 명언');
    }
    function chips(list, cur, onPick) {
      const box = el('div', 'display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px;');
      const bs = [];
      list.forEach((o, i) => {
        const b = el('button', 'border:0;border-radius:18px;padding:7px 12px;font:700 13.5px sans-serif;cursor:pointer;', o[0] + ' ' + o[1]);
        const look = () => bs.forEach((x, j) => { x.style.background = j === cur.v ? '#6366f1' : '#fff'; x.style.color = j === cur.v ? '#fff' : '#334155'; });
        b.addEventListener('click', () => { cur.v = i; look(); onPick(); }); bs.push(b); box.appendChild(b); setTimeout(look, 0);
      });
      return box;
    }
    function roleBear(body) {
      body.textContent = '';
      const a = { v: -1 }, b = { v: -1 };
      body.appendChild(el('div', 'text-align:center;font-size:13.5px;color:#334155;margin:6px 0 6px;', '오늘 기분과 하고 싶은 일을 고르면\n곰이 나만을 위한 명언을 만들어 줘요.')).style.whiteSpace = 'pre-line';
      body.appendChild(el('div', 'font-weight:800;font-size:13px;color:#334155;', '오늘 기분은?'));
      const go = el('button', bstyle + 'display:block;width:100%;margin-top:4px;background:#6366f1;color:#fff;font-size:16px;opacity:.45;', '⛄ 명언 만들기');
      const upd = () => { go.style.opacity = a.v >= 0 && b.v >= 0 ? '1' : '.45'; };
      body.appendChild(chips(MOODS, a, upd));
      body.appendChild(el('div', 'font-weight:800;font-size:13px;color:#334155;', '하고 싶은 일은?'));
      body.appendChild(chips(WANTS, b, upd));
      const make = () => {
        body.textContent = ''; const msg = el('div', 'text-align:center;padding:36px 0;font-size:15px;color:#475569;', '⛄ 눈덩이를 굴려 명언을 만드는 중…'); body.appendChild(msg);
        let n = 0; const iv = setInterval(() => { n++; msg.textContent = ['⛄', '⛄ ·', '⛄ · ·', '⛄ · · ·'][n % 4] + ' 눈덩이를 굴려 명언을 만드는 중…'; }, 250);
        setTimeout(() => { clearInterval(iv); let url = ''; try { url = quoteCard(a.v, b.v); } catch (e) { }
          if (!url) { body.textContent = '명언을 만들지 못했어요. 잠시 뒤 다시 해 주세요.'; return; }
          showImage(body, url, '등대의집_곰명언.jpg', make, '🔄 다시 만들기'); thud(ST[2], 2); chime([[523, 0.1], [784, 0.1], [1047, 0.3]]); }, 1300);
      };
      go.addEventListener('click', () => { if (a.v >= 0 && b.v >= 0) make(); else toast('🐻‍❄️ 기분과 하고 싶은 일을 하나씩 골라 주세요.'); });
      body.appendChild(go);
    }

    // ================= 🧚 소원 눈송이 =================
    const WISH = [['🌿', '건강', ['눈송이 하나마다 건강을 담아 보내요. 올겨울 감기 없이 포근하길.', '몸도 마음도 가벼워지는 한 해가 되길 빌어요.', '아침마다 개운하게 눈 뜨는 나날이 이어지길 바라요.']],
      ['🏠', '가족', ['가족 모두의 집 안에 따뜻한 불빛이 오래오래 켜져 있기를.', '함께 먹는 따뜻한 밥상이 늘 웃음으로 가득하길 빌어요.', '멀리 있어도 마음은 눈송이처럼 가족에게 닿기를.']],
      ['🤝', '친구', ['좋은 친구와 나누는 웃음이 올겨울 가장 큰 선물이 되기를.', '보고 싶은 얼굴에게 반가운 소식이 닿기를 빌어요.', '곁에 있는 사람이 오늘도 든든한 친구가 되어 주기를.']],
      ['💼', '일', ['하는 일마다 눈이 쌓이듯 보람이 차곡차곡 쌓이기를.', '어려운 일도 눈 녹듯 풀리고 좋은 사람이 함께하기를.', '수고한 만큼 따뜻한 인정이 돌아오기를 빌어요.']],
      ['💗', '마음', ['걱정은 눈처럼 녹고, 평온이 마음 가득 내려앉기를.', '오늘 하루 마음에 작은 별 하나가 뜨기를 바라요.', '스스로에게 “잘하고 있어”라고 말해 주는 날이 되기를.']]];
    function wishCard(i) {
      const w = WISH[i];
      return makeCard(['#fdf4ff', '#e0e7ff'], [
        { text: '🧚 소원 눈송이', size: 42, bold: true, align: 'center', color: '#6d28d9', gap: 22 },
        { text: '❄️', size: 90, align: 'center', gap: 16 },
        { text: w[0] + ' ' + w[1] + ' 소원', size: 32, bold: true, align: 'center', color: '#0f172a', gap: 24 },
        { text: w[2][Math.floor(Math.random() * 3)], size: 32, bold: true, align: 'center', color: '#1e293b', gap: 22 },
        { text: '— 눈의 요정이 눈송이에 담아 보냈어요', size: 22, align: 'center', color: '#6d28d9', gap: 10 }], '❄️ 등대의집 겨울왕국 · 소원 눈송이');
    }
    function roleFairy(body, s) {
      body.textContent = '';
      body.appendChild(el('div', 'text-align:center;font-size:13.5px;color:#334155;margin:6px 0 10px;', '소원을 하나 고르면 요정이 눈송이에 담아\n축복의 말과 함께 하늘로 올려 보내요.')).style.whiteSpace = 'pre-line';
      const grid = el('div', 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;');
      WISH.forEach((w, i) => {
        const b = el('button', 'border:0;border-radius:16px;padding:12px 16px;font:800 15px sans-serif;cursor:pointer;background:#fff;color:#6d28d9;box-shadow:0 3px 10px rgba(109,40,217,.18);', w[0] + ' ' + w[1]);
        b.addEventListener('click', () => {
          fx.push({ kind: 's', s: s, t0: performance.now() }); share({ tourFx: s.id + '|s', tourAt: Date.now() });
          chime([[1319, 0.1], [1568, 0.1], [2093, 0.3]]);
          let url = ''; try { url = wishCard(i); } catch (e) { }
          if (!url) { toast('🧚 카드를 만들지 못했어요. 다시 해 주세요.'); return; }
          showImage(body, url, '등대의집_소원눈송이.jpg', () => roleFairy(body, s), '🔄 다른 소원 빌기');
        });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    // ================= 🗼 오늘의 미션 =================
    const MKEY = 'lh_winter_mission';
    const MPOOL = [{ k: 'fish', n: 2, t: '🎣 물고기 2마리 낚기' }, { k: 'snowman', n: 1, t: '⛄ 눈사람 1개 만들기' }, { k: 'sled', n: 1, t: '🛷 눈썰매 한 번 끝까지 타기' },
      { k: 'curl', n: 2, t: '🥌 컬링 스톤 2번 던지기' }, { k: 'snow', n: 3, t: '❄️ 눈덩이로 주민·친구 3번 맞히기' }, { k: 'wake', n: 2, t: '🏅 조각상 2번 깨우기' }];
    function mState() { const d = todayKst(); let v = null; try { v = JSON.parse(localStorage.getItem(MKEY) || 'null'); } catch (e) { } return (v && v.d === d && v.p) ? v : { d: d, p: {}, got: false }; }
    function mToday() { const r = rng(todayKst() * 13 + 5), a = MPOOL.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, 3); }
    const mDone = (v, list) => list.filter(m => (v.p[m.k] || 0) >= m.n).length;
    function mission(key) {
      if (!isWinterFloor()) return;
      const list = mToday(), m = list.find(x => x.k === key);
      if (!m) return;
      const v = mState(), had = v.p[key] || 0;
      if (had >= m.n) return;
      v.p[key] = had + 1;
      const done = mDone(v, list);
      if (v.p[key] >= m.n) toast('🗼 미션 완료! ' + m.t + ' (' + done + '/3)'); else toast('🗼 미션 진행: ' + m.t + ' ' + v.p[key] + '/' + m.n);
      if (done === 3 && !v.got) { v.got = true; setTimeout(() => popBadge('🗼', '오늘의 등대지기!', '오늘의 미션 3개를 모두 마쳤어요'), 1200); }
      try { localStorage.setItem(MKEY, JSON.stringify(v)); } catch (e) { }
      mc.t = 0;
    }
    function roleTower(body) {
      body.textContent = '';
      const list = mToday(), v = mState(), done = mDone(v, list);
      body.appendChild(el('div', 'text-align:center;font-size:13.5px;color:#334155;margin:6px 0 10px;', '등대 불빛이 오늘의 미션 3개를 알려 줘요.\n하나 마칠 때마다 등대가 더 환해져요.')).style.whiteSpace = 'pre-line';
      list.forEach(m => {
        const p = Math.min(m.n, v.p[m.k] || 0), ok = p >= m.n;
        const row = el('div', 'display:flex;align-items:center;gap:8px;padding:9px 11px;margin:6px 0;border-radius:12px;background:' + (ok ? '#dcfce7' : '#fff') + ';');
        row.appendChild(el('span', 'font-size:20px;flex:none;', ok ? '✅' : '⬜'));
        row.appendChild(el('span', 'flex:1;min-width:0;font-weight:700;', m.t));
        row.appendChild(el('span', 'flex:none;font-size:13px;font-weight:800;color:' + (ok ? '#15803d' : '#0369a1') + ';', p + '/' + m.n));
        body.appendChild(row);
      });
      body.appendChild(el('div', 'text-align:center;font-weight:900;font-size:15px;margin-top:8px;color:' + (done === 3 ? '#b45309' : '#334155') + ';', done === 3 ? '🗼 오늘의 등대지기 완성! 오늘도 수고했어요' : '🗼 ' + done + '/3 완료 · 겨울왕국을 돌아다니며 채워 보세요'));
      body.appendChild(el('div', 'text-align:center;font-size:12px;color:#64748b;margin-top:6px;', '미션은 매일 바뀌어요 · 기록은 이 기기에 저장돼요'));
    }

    // ================= 역할 카드(창) =================
    let roleEl = null;
    function closeRole() { if (roleEl) { roleEl.remove(); roleEl = null; } }
    function openRole(s, flash) {
      closeRole(); closeCard();
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:74;background:rgba(2,6,23,.45);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(94vw,440px);max-height:92vh;overflow:auto;padding:16px;border-radius:20px;background:linear-gradient(160deg,#f8fdff,#dbeafe);color:#0f172a;font:600 14px/1.5 sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.45);');
      box.appendChild(el('div', 'font-size:19px;font-weight:900;text-align:center;', s.emo + ' ' + s.name + ' · ' + ROLE_TITLE[s.id]));
      if (flash) box.appendChild(el('div', 'text-align:center;font-size:13px;color:#b45309;font-weight:800;', flash));
      const body = el('div', ''); box.appendChild(body);
      ({ dragon: roleDragon, fairy: roleFairy, bear: roleBear, tower: roleTower })[s.id](body, s);
      const v = load(), n = count(v);
      box.appendChild(stampRow(v));
      box.appendChild(el('div', 'text-align:center;font-size:12.5px;color:' + (v.done ? '#b45309' : '#475569') + ';font-weight:800;', v.done ? '🏅 겨울왕국 탐험가 배지 획득!' : '스탬프 ' + n + '/' + ST.length));
      const row = el('div', 'display:flex;gap:8px;margin-top:10px;');
      const ph = el('button', bstyle + 'background:#0ea5e9;color:#fff;', '📸 기념사진 찍기'); ph.addEventListener('click', () => photo(s));
      const cl = el('button', bstyle + 'background:#e2e8f0;color:#334155;flex:0 0 76px;', '닫기'); cl.addEventListener('click', closeRole);
      row.appendChild(ph); row.appendChild(cl); box.appendChild(row);
      bg.appendChild(box);
      ['pointerdown', 'touchstart', 'click', 'keydown', 'keyup'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      bg.addEventListener('click', e => { if (e.target === bg) closeRole(); });
      wrap.appendChild(bg); roleEl = bg;
    }
    // 미션이 쌓인 만큼 등대 꼭대기가 더 환해진다(내 화면)
    const mc = { t: 0, n: 0 };
    function drawTowerLight(now) {
      if (now - mc.t > 1000) { mc.t = now; mc.n = mDone(mState(), mToday()); }
      if (mc.n <= 0) return;
      const s = ST[3], kk = k(), x = s.top[0] * kk, y = s.top[1] * kk, R0 = (50 + mc.n * 28) * kk;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(x, y, 0, x, y, R0);
      gr.addColorStop(0, 'rgba(254,240,138,' + (0.28 + 0.12 * mc.n) * (0.85 + 0.15 * Math.sin(now / 400)) + ')'); gr.addColorStop(1, 'rgba(254,240,138,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 소원 눈송이: 요정 손끝에서 떠오르는 눈송이
    function drawFlakes(e, now) {
      const s = e.s, kk = k(), t = (now - e.t0) / 4000;
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const tt = t - i * 0.04; if (tt < 0 || tt > 1) continue;
        ctx.globalAlpha = Math.min(1, (1 - tt) * 1.6);
        ctx.font = Math.round((16 + (i % 3) * 6) * kk) + 'px sans-serif';
        ctx.fillText('❄️', (s.hand[0] + (i - 6) * 9 + Math.sin(tt * 7 + i) * 34) * kk, (s.hand[1] - 20 - tt * 300) * kk);
      }
      ctx.restore();
    }

    // ---------- 눈덩이로 깨우기 ----------
    function ac() {
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        return audio;
      } catch (e) { return null; }
    }
    function thud(s, n) { // 퍽! 맞힐수록 음이 올라간다(조각상마다 소리 다름)
      const a = ac(); if (!a) return;
      const T = TONE[s.id] || TONE.dragon, t = a.currentTime, f = T.f * Math.pow(1.13, Math.max(0, n - 1));
      const tone = (type, f0, f1, dur, vol, delay) => {
        const o = a.createOscillator(), g = a.createGain(), st = t + (delay || 0);
        o.type = type; o.frequency.setValueAtTime(f0, st); o.frequency.exponentialRampToValueAtTime(f1, st + dur * 0.6);
        g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(vol, st + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        o.connect(g); g.connect(a.destination); o.start(st); o.stop(st + dur + 0.02);
      };
      tone(T.type, f * 1.9, f, T.len, 0.26);
      tone('square', 1400, 500, 0.025, 0.05);
      if (T.ring) tone('sine', f * T.ring, f * T.ring, 0.5, 0.07, 0.02);
    }
    function statues() { return isWinterFloor() ? ST : []; }
    function hitPoint(s) { const kk = k(); return { x: s.box[0] * kk, y: (s.box[1] + 40) * kk }; }
    function keepWake(s) { // 깨어난 뒤 계속 맞히면 연출이 이어진다
      const now = performance.now(), e = fx.find(x => x.kind === 'w' && x.s === s);
      if (e) e.t0 = now - Math.min(now - e.t0, 1400); else wake(s, false);
    }
    function snowHit(s) {
      if (!isWinterFloor()) return;
      const now = performance.now(), c = combo[s.id] || (combo[s.id] = { n: 0, last: 0, shared: 0 });
      if (now - c.last > GAP) c.n = 0;
      c.n++; c.last = now;
      fx.push({ kind: 'h', s: s, n: c.n, t0: now });
      try { HAPTIC.buzz(c.n >= NEED ? [40, 30, 40] : 35); } catch (e) { }
      if (c.n < NEED) { thud(s, c.n); return; }
      if (c.n === NEED) { thud(s, NEED); awaken(s); c.shared = now; return; }
      thud(s, 3 + (c.n % 3));
      keepWake(s);
      if (now - c.shared > 2500) { c.shared = now; share({ tourFx: s.id + '|w', tourAt: Date.now() }); }
      if (c.n === BIG) {
        fx.push({ kind: 'h', s: s, n: 9, t0: now });
        try { FISH.fireworks(1.6); } catch (e) { }
        chime([[523, 0.08], [784, 0.08], [1047, 0.08], [1568, 0.3]]);
        toast('🎉 ' + BIG + '번 연속! ' + s.name + '이(가) 신났어요!');
      }
    }

    // ---------- 스탬프 카드 ----------
    function closeCard() { if (card) { card.remove(); card = null; cardFor = null; } }
    function stampRow(v) {
      const row = el('div', 'display:flex;gap:8px;justify-content:center;margin:8px 0 2px;');
      ST.forEach(s => {
        const got = !!v.s[s.id];
        const b = el('div', 'width:52px;text-align:center;font-size:11px;color:' + (got ? '#0369a1' : '#94a3b8') + ';');
        const circ = el('div', 'width:44px;height:44px;margin:0 auto 2px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;' +
          (got ? 'background:radial-gradient(circle at 35% 30%,#fff,#bae6fd);border:2px solid #0ea5e9;transform:rotate(-8deg);' : 'background:#f1f5f9;border:2px dashed #cbd5e1;filter:grayscale(1);opacity:.55;'), s.emo);
        b.appendChild(circ); b.appendChild(el('div', '', s.name));
        row.appendChild(b);
      });
      return row;
    }
    function showCard(s, flash) {
      closeCard();
      const v = load(), n = count(v);
      const wrap = document.getElementById('world-container') || document.body;
      card = el('div', 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;width:min(92vw,380px);padding:14px 16px;border-radius:18px;' +
        'background:linear-gradient(160deg,#ffffff,#e0f2fe);color:#0f172a;font:600 14px/1.5 sans-serif;box-shadow:0 12px 34px rgba(2,32,71,.35);');
      cardFor = s;
      if (s) {
        card.appendChild(el('div', 'font-size:17px;font-weight:900;', s.emo + ' ' + s.name));
        if (flash) card.appendChild(el('div', 'font-size:13px;color:#b45309;font-weight:800;', flash));
        card.appendChild(el('div', 'font-size:13.5px;color:#334155;margin-top:4px;', s.story));
      } else {
        card.appendChild(el('div', 'font-size:17px;font-weight:900;', '🏅 겨울왕국 스탬프 투어'));
        card.appendChild(el('div', 'font-size:13px;color:#475569;', '광장의 얼음 조각상에 눈덩이(S키)를 연속 5번 맞히면 조각상이 깨어나 역할을 보여 줘요. 용=오늘의 운세 · 요정=소원 눈송이 · 북극곰=명언 제조기 · 등대=오늘의 미션'));
      }
      card.appendChild(stampRow(v));
      card.appendChild(el('div', 'text-align:center;font-size:12.5px;color:' + (v.done ? '#b45309' : '#475569') + ';font-weight:800;',
        v.done ? '🏅 겨울왕국 탐험가 배지 획득!' : '스탬프 ' + n + '/' + ST.length + ' · 모두 모으면 탐험가 배지'));
      const row = el('div', 'display:flex;gap:8px;margin-top:10px;');
      const bs = 'flex:1;border:0;border-radius:12px;padding:9px;font:800 14px sans-serif;cursor:pointer;';
      if (s) { const ph = el('button', bs + 'background:#0ea5e9;color:#fff;', '📸 기념사진 찍기'); ph.addEventListener('click', () => photo(s)); row.appendChild(ph); }
      const cl = el('button', bs + 'background:#e2e8f0;color:#334155;flex:' + (s ? '0 0 76px' : '1') + ';', '닫기');
      cl.addEventListener('click', closeCard); row.appendChild(cl);
      card.appendChild(row);
      ['pointerdown', 'click', 'touchstart'].forEach(ev => card.addEventListener(ev, e => e.stopPropagation()));
      wrap.appendChild(card);
    }
    function badge() {
      const wrap = document.getElementById('world-container') || document.body;
      const c = el('div', 'position:absolute;left:50%;top:26%;transform:translate(-50%,-50%) scale(.8);z-index:74;padding:18px 26px;border-radius:22px;text-align:center;' +
        'background:linear-gradient(160deg,#fff7d6,#fde68a);color:#78350f;font:800 15px/1.5 sans-serif;box-shadow:0 18px 50px rgba(120,53,15,.4);opacity:0;transition:all .3s ease;pointer-events:none;');
      c.appendChild(el('div', 'font-size:40px;', '🏅'));
      c.appendChild(el('div', 'font-size:21px;font-weight:900;', '겨울왕국 탐험가!'));
      c.appendChild(el('div', 'font-size:13.5px;', '얼음 조각상 4개를 모두 만났어요'));
      wrap.appendChild(c);
      requestAnimationFrame(() => { c.style.opacity = '1'; c.style.transform = 'translate(-50%,-50%) scale(1)'; });
      setTimeout(() => { c.style.opacity = '0'; setTimeout(() => c.remove(), 350); }, 4200);
      try { FISH.fireworks(2.6); } catch (e) { }
      chime([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.15], [1319, 0.4]]);
    }

    // ---------- 기념사진 ----------
    function cleanMap() { // 화면 지도와 같은 그림을 교차 출처 허용 주소로(사진 합성용)
      const img = state.currentMapImg;
      const m = img && String(img.src || '').match(/[?&]id=([\w-]+)/);
      if (!m) return Promise.reject(new Error('no map id'));
      if (clean && cleanSrc === m[1]) return Promise.resolve(clean);
      if (cleanWait && cleanSrc === m[1]) return cleanWait;
      cleanSrc = m[1];
      cleanWait = new Promise((res, rej) => {
        const c = new Image();
        c.crossOrigin = 'anonymous';
        c.onload = () => { clean = c; res(c); };
        c.onerror = () => { cleanWait = null; rej(new Error('map load')); };
        c.src = 'https:\/\/lh3.googleusercontent.com/d/' + m[1] + '=w2000';
      });
      return cleanWait;
    }
    function sprite(p) {
      const set = state.allBitmaps && state.allBitmaps[p.personality];
      if (!set) return null;
      return set[(p.direction || 'down') + '_2'] || set.down_2 || set.down_1 || null;
    }
    function compose(s, map) {
      const kk = k(), cs = map.width / state.currentMapImg.width, f0 = foot();
      const W = 760 * kk, H = 570 * kk;
      let cx = (s.box[0] * kk + f0.x) / 2, cy = (s.box[1] * kk + f0.y - 50 * kk) / 2;
      const rx = Math.max(0, Math.min(state.currentMapImg.width - W, cx - W / 2)), ry = Math.max(0, Math.min(state.currentMapImg.height - H, cy - H / 2));
      const PW = 960, PH = 720, M = 36, CAP = 120;
      const cv = document.createElement('canvas'); cv.width = PW + M * 2; cv.height = PH + M + CAP;
      const g = cv.getContext('2d'), sc = PW / W;
      g.fillStyle = '#fffdf8'; g.fillRect(0, 0, cv.width, cv.height);
      g.drawImage(map, rx * cs, ry * cs, W * cs, H * cs, M, M, PW, PH);
      // 사진 속 사람들(나 + 범위 안의 접속자), 뒤에 있는 사람부터
      const ppl = [{ x: state.avatar.x, y: state.avatar.y, personality: state.avatar.personality, direction: 'down', name: state.avatar.name, me: true }];
      Object.keys(state.otherPlayers || {}).forEach(id => {
        const p = state.otherPlayers[id];
        if (!p || id === state.mySessionId || p.floor !== state.currentFloor) return;
        const x = p.renderX !== undefined ? p.renderX : p.x, y = p.renderY !== undefined ? p.renderY : p.y;
        if (x + 64 > rx && x < rx + W && y + 96 > ry && y < ry + H) ppl.push({ x: x, y: y, personality: p.personality, direction: p.direction, name: p.name });
      });
      ppl.sort((a, b) => a.y - b.y);
      g.save(); g.beginPath(); g.rect(M, M, PW, PH); g.clip();
      ppl.forEach(p => {
        const bit = sprite(p); if (!bit) return;
        const x = M + (p.x - rx) * sc, y = M + (p.y - ry) * sc;
        g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(x + 32 * sc, y + 90 * sc, 20 * sc, 8 * sc, 0, 0, Math.PI * 2); g.fill();
        g.drawImage(bit, x, y, 64 * sc, 96 * sc);
        g.font = '700 ' + Math.round(13 * sc) + 'px "Noto Sans KR",sans-serif'; g.textAlign = 'center';
        g.lineWidth = 3 * sc; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(p.name || '', x + 32 * sc, y - 4 * sc);
        g.fillStyle = p.me ? '#0c4a6e' : '#334155'; g.fillText(p.name || '', x + 32 * sc, y - 4 * sc);
      });
      // 반짝이·가장자리 어둡게
      for (let i = 0; i < 26; i++) {
        const x = M + Math.random() * PW, y = M + Math.random() * PH * 0.8, r = 2 + Math.random() * 5;
        const gr = g.createRadialGradient(x, y, 0, x, y, r * 3); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3, 0, Math.PI * 2); g.fill();
      }
      const vg = g.createRadialGradient(M + PW / 2, M + PH / 2, PH * 0.45, M + PW / 2, M + PH / 2, PH * 0.85);
      vg.addColorStop(0, 'rgba(15,23,42,0)'); vg.addColorStop(1, 'rgba(15,23,42,.28)');
      g.fillStyle = vg; g.fillRect(M, M, PW, PH);
      g.restore();
      const d = new Date(), ds = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
      g.font = '700 22px monospace'; g.textAlign = 'right'; g.fillStyle = 'rgba(251,146,60,.95)'; g.fillText(ds, M + PW - 16, M + PH - 16);
      g.textAlign = 'left'; g.fillStyle = '#0f172a'; g.font = '900 30px "Noto Sans KR",sans-serif';
      g.fillText('❄️ 등대의집 겨울왕국', M + 4, M + PH + 52);
      g.fillStyle = '#475569'; g.font = '700 20px "Noto Sans KR",sans-serif';
      g.fillText(String(state.avatar.name || '손님').slice(0, 20) + ' · ' + s.with + ' 함께', M + 4, M + PH + 88);
      return cv.toDataURL('image/jpeg', 0.92);
    }
    function photo(s) {
      fx.push({ kind: 'p', x: foot().x, y: foot().y, t0: performance.now() });
      chime([[2000, 0.03, 'square'], [1200, 0.05, 'square']]);
      share({ tourFx: s.id + '|p', tourAt: Date.now() });
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:76;background:rgba(2,6,23,.6);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(94vw,560px);max-height:90vh;overflow:auto;padding:14px;border-radius:18px;background:#f8fafc;color:#0f172a;font:600 14px/1.4 sans-serif;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45);');
      const msg = el('div', 'padding:40px 0;font-size:15px;color:#475569;', '📸 사진을 만드는 중이에요…');
      box.appendChild(msg);
      const row = el('div', 'display:flex;gap:8px;margin-top:10px;');
      const bs = 'flex:1;border:0;border-radius:12px;padding:10px;font:800 15px sans-serif;cursor:pointer;text-decoration:none;display:block;';
      const close = el('button', bs + 'background:#e2e8f0;color:#334155;', '닫기');
      close.addEventListener('click', () => bg.remove());
      row.appendChild(close);
      box.appendChild(row);
      bg.appendChild(box);
      bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
      ['pointerdown', 'touchstart'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      wrap.appendChild(bg);
      cleanMap().then(map => {
        const url = compose(s, map);
        const img = el('img', 'width:100%;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.25);');
        img.src = url; img.alt = '기념사진';
        msg.replaceWith(img);
        const dl = el('a', bs + 'background:#0ea5e9;color:#fff;', '💾 사진 저장');
        dl.href = url; dl.download = '등대의집_겨울왕국_' + s.name.replace(/\s/g, '') + '.jpg';
        row.insertBefore(dl, close);
        box.insertBefore(el('div', 'font-size:12px;color:#64748b;margin-top:6px;', '휴대폰은 사진을 길게 눌러 저장할 수도 있어요'), row);
      }).catch(() => { msg.textContent = '사진을 만들지 못했어요. 잠시 뒤 다시 찍어 주세요.'; });
    }

    // ---------- 다른 접속자 ----------
    function watchOthers() {
      const ps = state.otherPlayers || {};
      Object.keys(ps).forEach(id => {
        const p = ps[id];
        if (!p || id === state.mySessionId || !p.tourAt) return;
        if (seen[id] === undefined) { seen[id] = p.tourAt; return; } // 들어오기 전 일은 다시 보여 주지 않는다
        if (p.tourAt === seen[id]) return;
        seen[id] = p.tourAt;
        if (p.floor !== state.currentFloor || !isWinterFloor() || Date.now() - p.tourAt > 15000) return;
        const [sid, kind] = String(p.tourFx || '').split('|'), s = ST.find(x => x.id === sid);
        if (!s) return;
        if (kind === 'w') wake(s, false);
        else if (kind === 's') fx.push({ kind: 's', s: s, t0: performance.now() });
        else if (kind === 'p') {
          const x = (p.renderX !== undefined ? p.renderX : p.x) + 32, y = (p.renderY !== undefined ? p.renderY : p.y) + 90;
          fx.push({ kind: 'p', x: x, y: y, t0: performance.now() });
        }
      });
    }

    function update() {
      if (btnEl) btnEl.style.display = isWinterFloor() ? '' : 'none';
      if (!isWinterFloor()) { closeCard(); closeRole(); fx = []; combo = {}; return; }
      watchOthers();
      if (card && cardFor && near() !== cardFor) closeCard(); // 멀어지면 카드 닫기
      const now = performance.now();
      fx = fx.filter(e => now - e.t0 < (e.kind === 'p' || e.kind === 'h' ? 700 : e.kind === 's' ? 4300 : FX_SEC * 1000));
    }

    // ---------- 그리기(캐릭터 위) ----------
    function star(x, y, r, a) {
      ctx.globalAlpha = a; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.35 : r, an = i * Math.PI / 4; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
      ctx.closePath(); ctx.fill();
    }
    function drawWake(e, now) {
      const s = e.s, kk = k(), t = (now - e.t0) / 1000, life = Math.min(1, (FX_SEC - t) / 0.6);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (s.id === 'dragon') { // 얼음 숨결
        if (t < 2.2) for (let i = 0; i < 4; i++) e.parts.push({ t0: t, a: Math.PI * (0.86 + (Math.random() - 0.5) * 0.22), v: 180 + Math.random() * 140, r: 4 + Math.random() * 6 });
        e.parts = e.parts.filter(q => t - q.t0 < 1.1);
        e.parts.forEach(q => {
          const dt = t - q.t0, x = s.mouth[0] * kk + Math.cos(q.a) * q.v * dt * kk, y = s.mouth[1] * kk + Math.sin(q.a) * q.v * dt * kk * 0.7 + 40 * dt * dt * kk;
          const r = (q.r + dt * 26) * kk, al = (1 - dt / 1.1) * 0.55;
          const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(224,242,254,' + al + ')'); gr.addColorStop(1, 'rgba(125,211,252,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        });
        const gl = ctx.createRadialGradient(s.mouth[0] * kk + 30 * kk, s.mouth[1] * kk - 20 * kk, 0, s.mouth[0] * kk + 30 * kk, s.mouth[1] * kk - 20 * kk, 90 * kk);
        gl.addColorStop(0, 'rgba(186,230,253,' + 0.35 * life + ')'); gl.addColorStop(1, 'rgba(186,230,253,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.mouth[0] * kk + 30 * kk, s.mouth[1] * kk - 20 * kk, 90 * kk, 0, Math.PI * 2); ctx.fill();
      } else if (s.id === 'fairy') { // 반짝이 가루
        if (t < 2.4 && Math.random() < 0.9) for (let i = 0; i < 2; i++) e.parts.push({ t0: t, x: s.hand[0] + (Math.random() - 0.5) * 30, y: s.hand[1], vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 90, c: Math.random() < 0.5 ? '255,240,180' : '200,240,255' });
        e.parts = e.parts.filter(q => t - q.t0 < 1.4);
        e.parts.forEach(q => {
          const dt = t - q.t0, x = (q.x + q.vx * dt) * kk, y = (q.y + q.vy * dt + 50 * dt * dt) * kk;
          ctx.fillStyle = 'rgb(' + q.c + ')'; star(x, y, (5 + 4 * Math.sin(dt * 12)) * kk, (1 - dt / 1.4) * 0.95);
        });
        ctx.globalAlpha = 1;
        const gl = ctx.createRadialGradient(s.head[0] * kk, s.head[1] * kk, 0, s.head[0] * kk, s.head[1] * kk, 120 * kk);
        gl.addColorStop(0, 'rgba(255,250,220,' + 0.28 * life + ')'); gl.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.head[0] * kk, s.head[1] * kk, 120 * kk, 0, Math.PI * 2); ctx.fill();
      } else if (s.id === 'bear') { // 하트 + 손 흔들기
        ctx.globalCompositeOperation = 'source-over';
        if (t < 2.3 && Math.random() < 0.12) e.parts.push({ t0: t, x: s.head[0] + (Math.random() - 0.5) * 70, s: 18 + Math.random() * 12 });
        e.parts = e.parts.filter(q => t - q.t0 < 1.6);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        e.parts.forEach(q => {
          const dt = t - q.t0;
          ctx.globalAlpha = Math.min(1, (1.6 - dt) * 1.5); ctx.font = Math.round(q.s * kk) + 'px sans-serif';
          ctx.fillText('💙', (q.x + Math.sin(dt * 5) * 8) * kk, (s.head[1] - 30 - dt * 70) * kk);
        });
        ctx.globalAlpha = life; ctx.font = Math.round(30 * kk) + 'px sans-serif';
        ctx.save(); ctx.translate(s.paw[0] * kk - 20 * kk, s.paw[1] * kk - 30 * kk); ctx.rotate(Math.sin(t * 10) * 0.5); ctx.fillText('👋', 0, 0); ctx.restore();
      } else if (s.id === 'tower') { // 등대 불빛
        const x = s.top[0] * kk, y = s.top[1] * kk, ang = t * 2.4;
        [0, Math.PI].forEach(o => {
          const a = ang + o, L = 420 * kk;
          const gr = ctx.createRadialGradient(x, y, 0, x, y, L); gr.addColorStop(0, 'rgba(254,240,138,' + 0.5 * life + ')'); gr.addColorStop(1, 'rgba(254,240,138,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a - 0.17) * L, y + Math.sin(a - 0.17) * L * 0.55); ctx.lineTo(x + Math.cos(a + 0.17) * L, y + Math.sin(a + 0.17) * L * 0.55); ctx.closePath(); ctx.fill();
        });
        const gl = ctx.createRadialGradient(x, y, 0, x, y, 70 * kk);
        gl.addColorStop(0, 'rgba(255,251,235,' + 0.85 * life + ')'); gl.addColorStop(0.4, 'rgba(253,224,71,' + 0.45 * life + ')'); gl.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 70 * kk, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // 맞힐 때마다: 얼음빛 물결 + 점점 밝아지는 조각상(횟수가 쌓일수록 흰색→하늘색→금빛)
    function drawHit(e, now) {
      const s = e.s, kk = k(), t = (now - e.t0) / 700, cx = s.box[0] * kk, cy = s.box[1] * kk, n = Math.min(e.n, 9);
      const col = n >= 5 ? '254,240,138' : n >= 4 ? '125,211,252' : n >= 3 ? '186,230,253' : '255,255,255';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const R0 = (120 + n * 14) * kk, gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0);
      gr.addColorStop(0, 'rgba(' + col + ',' + (0.2 + 0.07 * Math.min(n, 5)) * (1 - t) + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, R0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(' + col + ',' + (0.8 * (1 - t)) + ')'; ctx.lineWidth = (4 - 2 * t) * kk;
      const r = (30 + t * 150) * kk; ctx.beginPath(); ctx.ellipse(cx, cy + 20 * kk, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      if (n >= 4) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - t) + ')'; for (let i = 0; i < 7; i++) { const a = i * 0.9 + e.t0, rr = (40 + t * 90) * kk; star(cx + Math.cos(a) * rr, cy - t * 70 * kk + Math.sin(a) * rr * 0.5, (4 + (i % 3) * 2) * kk, 1 - t); } ctx.globalAlpha = 1; }
      ctx.restore();
    }
    // 연속 횟수 표시(❄ 5칸) + 쌓인 만큼 은은하게 빛남
    function drawCombo(s, c, now) {
      const left = 1 - (now - c.last) / GAP; if (left <= 0 || c.n <= 0) return;
      const kk = k(), p = TAG[s.id], x = p[0] * kk, y = p[1] * kk, done = c.n >= NEED;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const R0 = 150 * kk, gr = ctx.createRadialGradient(s.box[0] * kk, s.box[1] * kk, 0, s.box[0] * kk, s.box[1] * kk, R0);
      gr.addColorStop(0, 'rgba(' + (done ? '254,240,138' : '186,230,253') + ',' + 0.06 * Math.min(c.n, 6) * Math.min(1, left * 2) + ')'); gr.addColorStop(1, 'rgba(186,230,253,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.box[0] * kk, s.box[1] * kk, R0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.min(1, left * 3);
      const w = 5 * 26 + 18;
      ctx.fillStyle = 'rgba(15,23,42,.65)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - 16, w, 30, 15); else ctx.rect(x - w / 2, y - 16, w, 30); ctx.fill();
      ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 5; i++) { ctx.globalAlpha = Math.min(1, left * 3) * (i < c.n ? 1 : 0.28); ctx.fillText(done ? '⭐' : '❄️', x - 52 + i * 26, y); }
      if (c.n > NEED) { ctx.globalAlpha = Math.min(1, left * 3); ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#fde68a'; ctx.fillText('×' + c.n, x + w / 2 + 16, y); }
      ctx.restore();
    }
    function draw() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      const now = performance.now();
      try { drawTowerLight(now); } catch (e) { }
      ST.forEach(s => { const c = combo[s.id]; if (c) drawCombo(s, c, now); });
      fx.forEach(e => {
        if (e.kind === 's') { try { drawFlakes(e, now); } catch (err) { } return; }
        if (e.kind === 'h') { try { drawHit(e, now); } catch (err) { } return; }
        if (e.kind === 'w') { try { drawWake(e, now); } catch (err) { } return; }
        const t = (now - e.t0) / 700, r = 30 + t * 90; // 사진 플래시
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gr = ctx.createRadialGradient(e.x, e.y - 50, 0, e.x, e.y - 50, r);
        gr.addColorStop(0, 'rgba(255,255,255,' + (1 - t) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(e.x, e.y - 50, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - t; ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('📸', e.x + 30, e.y - 120 - t * 20);
        ctx.restore();
      });
      const s = near();
      if (s && !card) { // 안내
        const h = foot(), v = load(), txt = '❄️ 눈덩이(S)를 5번 맞혀 보세요 · ' + s.name + ' ' + ROLE_TITLE[s.id];
        ctx.save(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        const w = ctx.measureText(txt).width + 18, y = h.y - 150 + Math.sin(now / 330) * 2;
        ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(h.x - w / 2, y - 15, w, 26, 13); else ctx.rect(h.x - w / 2, y - 15, w, 26); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.fillText(txt, h.x, y + 3); ctx.restore();
      }
    }

    function mount(addBtn) {
      btnEl = addBtn('🏅', '겨울왕국 스탬프 투어 (얼음 조각상 광장에서 눈덩이 5번 맞히기) · 📸 기념사진', () => {
        if (card) { closeCard(); return; }
        showCard(null, '');
      });
      btnEl.style.display = 'none';
    }

    return {
      update: update, draw: draw, interact: interact, mount: mount, snowHit: snowHit, mission: mission, _role: id => openRole(ST.find(s => s.id === id), ''), _mtoday: () => mToday().map(m => m.k), _fortune: fortuneCard, _zod: (y, m, d) => ZOD[zodiacOf(y, m, d)] + '|' + STAR[starIdx(m, d)][0], statues: statues, hitPoint: hitPoint, _combo: () => combo, _near: () => { const s = near(); return s && s.id; }, _stamps: load,
      _reset: () => { try { localStorage.removeItem(KEY); } catch (e) { } }, _st: ST, _photo: id => photo(ST.find(s => s.id === id)), _wake: id => wake(ST.find(s => s.id === id), true)
    };
  })();

  /* =====================================================================
     [나만의 눈사람] 겨울왕국 눈밭에서 ⛄ 버튼(또는 아무것도 없는 곳에서 F키)
     - 방향키로 눈덩이를 굴리면 커진다(몸통 → 머리) → 꾸미기(모자·목도리·코·표정·팔) → 그 자리에 세움
     - 하루 1인 1개(다시 만들면 바뀜), 그날 밤 12시까지. RTDB snowmen/{KST날짜}/{익명 uid} (자기 것만 쓰기)
     - 남의 눈사람 앞 F키 → 👍 멋져요(snowLikes/{날짜}/{주인}/{내 uid}), 3개 이상이면 머리 위 ⭐
     - 썰매장·스케이트장·연못·조각상 광장·출입구 주변·벽에는 세울 수 없다. 글 입력 없음(고르기만)
     ===================================================================== */
  const SMAN = (() => {
    const BODY = [10, 20, 34], HEAD = [8, 13, 24], GROW = 0.018; // [시작, 최소, 최대] 반지름
    const OPT = {
      hat: [['beanie', '털모자'], ['santa', '산타모자'], ['fedora', '중절모'], ['none', '없음']],
      scarf: [['red', '빨강'], ['blue', '파랑'], ['green', '초록'], ['yellow', '노랑'], ['pink', '분홍']],
      nose: [['carrot', '당근'], ['button', '단추']],
      face: [['smile', '웃음'], ['wink', '윙크'], ['wow', '놀람']],
      arms: [['stick', '나뭇가지'], ['mitten', '장갑']]
    };
    const LABEL = { hat: '모자', scarf: '목도리', nose: '코', face: '표정', arms: '팔' };
    const COL = { red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15', pink: '#f472b6' };
    let men = {}, likes = {}, day = '', refs = [], tried = false, skew = 0, dayT = 0;
    let me = null, ui = null, btnEl = null, trail = [], lastF = null;

    const k = () => (state.currentMapImg ? state.currentMapImg.width / 4000 : 1);
    const toast = m => { try { GUIDE.toast(m); } catch (e) { } };
    const myUid = () => { try { const u = firebase.auth().currentUser; return u ? u.uid : ''; } catch (e) { return ''; } };
    const myId = () => myUid() || 'local';
    const kstDay = () => { const d = new Date(Date.now() + skew + 9 * 3600000); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };
    const clip = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
    function el(tag, css, text) { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    const pickOk = (key, v) => OPT[key].some(o => o[0] === v) ? v : OPT[key][0][0];
    function clean(r) { // DB에서 온 값을 안전하게
      r = r || {};
      return { name: String(r.name || '손님').slice(0, 40), x: Number(r.x) || 0, y: Number(r.y) || 0,
        b: Math.max(BODY[1], Math.min(BODY[2], Number(r.b) || BODY[1])), h: Math.max(HEAD[1], Math.min(HEAD[2], Number(r.h) || HEAD[1])),
        hat: pickOk('hat', r.hat), scarf: pickOk('scarf', r.scarf), nose: pickOk('nose', r.nose), face: pickOk('face', r.face), arms: pickOk('arms', r.arms), at: Number(r.at) || 0 };
    }
    const likeCount = id => Object.keys(likes[id] || {}).length;

    // ---------- DB ----------
    function listen() {
      tried = true;
      try {
        if (typeof db === 'undefined' || !db || !firebase.auth || !firebase.auth().currentUser) { tried = false; return; }
        db.ref('.info/serverTimeOffset').on('value', s => { skew = Number(s.val()) || 0; });
      } catch (e) { }
    }
    function watch() {
      const d = kstDay();
      if (d === day) return;
      refs.forEach(r => { try { r.off(); } catch (e) { } }); refs = [];
      day = d; men = {}; likes = {};
      if (!tried || typeof db === 'undefined' || !db) return;
      try {
        const a = db.ref('snowmen/' + d), b = db.ref('snowLikes/' + d);
        a.on('value', s => { const v = s.val() || {}; men = {}; Object.keys(v).forEach(id => { men[id] = clean(v[id]); }); }, () => { });
        b.on('value', s => { likes = s.val() || {}; }, () => { });
        refs = [a, b];
      } catch (e) { }
    }
    function save(o) {
      const id = myId(), row = { name: String(state.avatar.name || '손님').slice(0, 40), x: Math.round(o.x / k()), y: Math.round(o.y / k()), b: Math.round(o.b), h: Math.round(o.h), hat: o.hat, scarf: o.scarf, nose: o.nose, face: o.face, arms: o.arms };
      men[id] = clean(Object.assign({}, row, { at: Date.now() })); // 내 화면에는 바로 보이게
      if (!myUid() || typeof db === 'undefined' || !db) return;
      try { db.ref('snowmen/' + kstDay() + '/' + myUid()).set(Object.assign({}, row, { at: firebase.database.ServerValue.TIMESTAMP })).catch(() => toast('⛄ 눈사람을 저장하지 못했어요. 잠시 뒤 다시 만들어 주세요.')); } catch (e) { }
    }
    function like(id) {
      const m = men[id]; if (!m) return;
      if (id === myId()) { toast('⛄ 내 눈사람이에요 · 👍 ' + likeCount(id) + ' · ⛄ 버튼으로 새로 만들 수 있어요'); return; }
      const u = myUid();
      if (!u) { toast('👍 지금은 연결이 없어 멋져요를 줄 수 없어요.'); return; }
      if (likes[id] && likes[id][u]) { toast('👍 이미 ' + clip(m.name, 8) + '님 눈사람에 멋져요를 눌렀어요.'); return; }
      likes[id] = Object.assign({}, likes[id] || {}, { [u]: true });
      try { db.ref('snowLikes/' + kstDay() + '/' + id + '/' + u).set(true).catch(() => { }); } catch (e) { }
      toast('👍 ' + clip(m.name, 8) + '님 눈사람에 멋져요!');
      fxLike = { id: id, t0: performance.now() };
    }
    let fxLike = null;

    // ---------- 자리 ----------
    function foot() { return { x: state.avatar.x + 32, y: state.avatar.y + 90 }; }
    function whyNot(x, y) { // 세울 수 없는 이유(없으면 '')
      if (!isWinterFloor()) return '겨울왕국에서만 만들 수 있어요';
      const kk = k();
      try { if (isColliding(x - 32, y - 90)) return '벽·물건 자리에는 세울 수 없어요'; } catch (e) { }
      try { const p = SLED._fromXY(x, y); if (p.a > -90 && p.a < 960 && p.c > -340 && p.c < 270) return '썰매장에는 세울 수 없어요'; } catch (e) { }
      try { const q = CURL._fromScreen(x, y); if (q.s > -90 && q.s < 1110 && Math.abs(q.q) < 350) return '스케이트장 근처에는 세울 수 없어요'; } catch (e) { }
      try { if (FISH.inPond(x, y) || FISH.inPond(x, y + 60 * kk) || FISH.inPond(x, y - 60 * kk)) return '연못에는 세울 수 없어요'; } catch (e) { }
      try { if (TOUR._st.some(s => Math.hypot(x - s.c[0] * kk, y - s.c[1] * kk) < 290 * kk)) return '조각상 광장에는 세울 수 없어요'; } catch (e) { }
      const X = x / kk, Y = y / kk;
      if (X > 1680 && X < 2320 && Y < 1000) return '출입구 길에는 세울 수 없어요';
      if (X > 1450 && X < 2550 && Y >= 900 && Y < 1950) return '얼음성 주변에는 세울 수 없어요';
      const near = Object.keys(men).find(id => id !== myId() && Math.hypot(men[id].x * kk - x, men[id].y * kk - y) < 70 * kk);
      if (near) return '다른 눈사람과 너무 가까워요';
      return '';
    }
    function nearMan() {
      if (!isWinterFloor() || !state.avatar) return null;
      const f = foot(), kk = k();
      let best = null, bd = 90 * kk;
      Object.keys(men).forEach(id => { const m = men[id], d = Math.hypot(m.x * kk - f.x, m.y * kk - f.y); if (d < bd) { bd = d; best = id; } });
      return best;
    }

    // ---------- 굴리기 ----------
    function start() {
      if (!isWinterFloor()) { toast('⛄ 겨울왕국 눈밭에서 만들 수 있어요.'); return; }
      me = { stage: 'body', r: BODY[0], body: null, dir: 'down' };
      lastF = foot(); trail = [];
      buildUi(); ui.box.style.display = 'flex'; setUi();
      toast('⛄ 방향키로 눈밭을 굴려 눈덩이를 키워 보세요!');
    }
    function cancel() { me = null; if (ui) ui.box.style.display = 'none'; closeDeco(); }
    function ballAt() { // 눈덩이 땅 위치(캐릭터 앞)
      const f = foot(), r = me.r, d = me.dir;
      const v = d === 'left' ? [-1, 0] : d === 'right' ? [1, 0] : d === 'up' ? [0, -0.55] : [0, 0.55];
      return { x: f.x + v[0] * (r + 24), y: f.y + v[1] * (r + 24) + (d === 'up' ? -4 : 6) };
    }
    function next() {
      if (!me || deco) return;
      const lim = me.stage === 'body' ? BODY : HEAD;
      if (me.r < lim[1]) { toast('⛄ 조금 더 굴려서 키워 주세요.'); return; }
      if (me.stage === 'body') {
        const b = ballAt(), why = whyNot(b.x, b.y);
        if (why) { toast('⛄ ' + why + '. 다른 곳으로 굴려 주세요.'); return; }
        me.body = { x: b.x, y: b.y, r: me.r }; me.stage = 'head'; me.r = HEAD[0];
        toast('⛄ 몸통 완성! 이번엔 머리를 굴려 주세요.');
        setUi(); return;
      }
      openDeco();
    }
    function buildUi() {
      if (ui) return ui;
      const wrap = document.getElementById('world-container') || document.body;
      const box = el('div', 'position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;display:none;flex-direction:column;gap:8px;padding:12px 14px;min-width:280px;' +
        'background:rgba(15,23,42,.8);border:1px solid rgba(186,230,253,.35);border-radius:18px;color:#fff;font:600 14px/1.4 sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);');
      const msg = el('div', 'text-align:center;font-size:15px;', '');
      const bar = el('div', 'height:10px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden;position:relative;');
      const fill = el('div', 'height:100%;width:0;background:linear-gradient(90deg,#bae6fd,#ffffff);border-radius:6px;');
      const mark = el('div', 'position:absolute;top:-2px;bottom:-2px;width:2px;background:#fde047;');
      bar.appendChild(fill); bar.appendChild(mark);
      const row = el('div', 'display:flex;gap:6px;');
      const bs = 'border:0;border-radius:12px;padding:10px 12px;font:800 14px sans-serif;cursor:pointer;';
      const ok = el('button', bs + 'flex:1;background:#7dd3fc;color:#0f172a;', '');
      const no = el('button', bs + 'background:rgba(248,113,113,.4);color:#fff;', '✕ 그만');
      row.appendChild(ok); row.appendChild(no);
      box.appendChild(msg); box.appendChild(bar); box.appendChild(row);
      ['pointerdown', 'click', 'touchstart'].forEach(ev => box.addEventListener(ev, e => e.stopPropagation()));
      ok.addEventListener('click', next); no.addEventListener('click', cancel);
      wrap.appendChild(box);
      ui = { box: box, msg: msg, fill: fill, mark: mark, ok: ok };
      return ui;
    }
    function setUi() {
      if (!ui || !me) return;
      const lim = me.stage === 'body' ? BODY : HEAD, pct = (me.r - lim[0]) / (lim[2] - lim[0]);
      ui.fill.style.width = Math.round(pct * 100) + '%';
      ui.mark.style.left = Math.round((lim[1] - lim[0]) / (lim[2] - lim[0]) * 100) + '%';
      const big = me.r >= lim[1];
      ui.msg.textContent = (me.stage === 'body' ? '① 몸통' : '② 머리') + ' 굴리기 · 방향키로 눈밭을 돌아다녀요' + (me.r >= lim[2] ? ' (최대!)' : '');
      ui.ok.textContent = me.stage === 'body' ? '✔ 몸통 세우기 (F)' : '✔ 머리 올리기 (F)';
      ui.ok.style.opacity = big ? '1' : '.45';
    }

    // ---------- 꾸미기 ----------
    let deco = null;
    function closeDeco() { if (deco) { deco.bg.remove(); deco = null; } }
    function openDeco() {
      if (deco) return;
      const o = { hat: 'beanie', scarf: 'red', nose: 'carrot', face: 'smile', arms: 'stick', b: me.body.r, h: me.r };
      const wrap = document.getElementById('world-container') || document.body;
      const bg = el('div', 'position:absolute;inset:0;z-index:76;background:rgba(2,6,23,.55);display:flex;align-items:center;justify-content:center;');
      const box = el('div', 'width:min(94vw,420px);max-height:90vh;overflow:auto;padding:16px;border-radius:20px;background:linear-gradient(160deg,#f8fdff,#dbeafe);color:#0f172a;font:600 14px/1.4 sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.4);');
      box.appendChild(el('div', 'font-size:19px;font-weight:900;text-align:center;', '⛄ 눈사람 꾸미기'));
      const cv = el('canvas', 'display:block;margin:6px auto;width:180px;height:200px;background:radial-gradient(circle at 50% 80%,#ffffff,#e0f2fe);border-radius:14px;');
      cv.width = 360; cv.height = 400;
      box.appendChild(cv);
      const paint = () => { const g = cv.getContext('2d'); g.clearRect(0, 0, 360, 400); const sc = 150 / (o.b * 2 + o.h * 2 + 20); drawMan(g, 180, 360, o, sc * 2, 1); };
      Object.keys(OPT).forEach(key => {
        const row = el('div', 'display:flex;align-items:center;gap:6px;margin:6px 0;flex-wrap:wrap;');
        row.appendChild(el('span', 'width:52px;flex:none;font-size:13px;font-weight:800;color:#334155;', LABEL[key]));
        const btns = [];
        OPT[key].forEach(([val, txt]) => {
          const b = el('button', 'border:0;border-radius:10px;padding:6px 10px;font:700 13px sans-serif;cursor:pointer;', txt);
          if (key === 'scarf') { b.style.borderLeft = '10px solid ' + COL[val]; }
          const look = () => btns.forEach(x => { const on = x.v === o[key]; x.b.style.background = on ? '#0ea5e9' : '#fff'; x.b.style.color = on ? '#fff' : '#334155'; });
          b.addEventListener('click', () => { o[key] = val; look(); paint(); });
          btns.push({ b: b, v: val }); row.appendChild(b);
          setTimeout(look, 0);
        });
        box.appendChild(row);
      });
      const row = el('div', 'display:flex;gap:8px;margin-top:12px;');
      const ok = el('button', 'flex:1;border:0;border-radius:12px;padding:11px;font:900 15px sans-serif;background:#0ea5e9;color:#fff;cursor:pointer;', '⛄ 완성! 세우기');
      const back = el('button', 'border:0;border-radius:12px;padding:11px 14px;font:800 14px sans-serif;background:#e2e8f0;color:#334155;cursor:pointer;', '취소');
      row.appendChild(ok); row.appendChild(back); box.appendChild(row);
      bg.appendChild(box);
      ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev => bg.addEventListener(ev, e => e.stopPropagation()));
      ok.addEventListener('click', () => {
        const b = me.body;
        save(Object.assign({}, o, { x: b.x, y: b.y }));
        closeDeco(); me = null; if (ui) ui.box.style.display = 'none';
        toast('⛄ 눈사람 완성! 오늘 밤 12시까지 모두에게 보여요.');
        try { TOUR.mission('snowman'); } catch (e) { } // [오늘의 미션]
        try { FISH.fireworks(1.4); } catch (e) { }
      });
      back.addEventListener('click', () => closeDeco());
      wrap.appendChild(bg);
      deco = { bg: bg };
      paint();
    }

    // ---------- 그리기 ----------
    function ball(g, x, y, r) {
      const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#f1f5f9'); gr.addColorStop(1, '#cbd5e1');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(148,163,184,.55)'; g.lineWidth = 1; g.stroke();
    }
    // (x,y)=땅에 닿는 곳, o=모양, sc=배율
    function drawMan(g, x, y, o, sc, alpha) {
      const rb = o.b * sc, rh = o.h * sc, by = y - rb * 0.92, hy = by - rb * 0.82 - rh * 0.8, col = COL[o.scarf] || COL.red;
      g.save(); g.globalAlpha = alpha === undefined ? 1 : alpha;
      g.fillStyle = 'rgba(30,41,59,.18)'; g.beginPath(); g.ellipse(x, y, rb * 1.05, rb * 0.36, 0, 0, Math.PI * 2); g.fill();
      [-1, 1].forEach(s => { // 팔
        const x0 = x + s * rb * 0.75, y0 = by - rb * 0.3, x1 = x + s * rb * 1.75, y1 = by - rb * 0.95;
        g.strokeStyle = '#6b4423'; g.lineWidth = Math.max(1.5, 2.6 * sc); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        if (o.arms === 'mitten') { g.fillStyle = col; g.beginPath(); g.ellipse(x1, y1, 4.5 * sc, 5.5 * sc, s * 0.5, 0, Math.PI * 2); g.fill(); }
        else { g.beginPath(); g.moveTo(x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7); g.lineTo(x1 + s * 2 * sc, y0 + (y1 - y0) * 0.7 - 7 * sc); g.stroke(); }
      });
      ball(g, x, by, rb);
      g.fillStyle = '#1f2937';
      [-0.45, -0.05, 0.35].forEach(t => { g.beginPath(); g.arc(x, by + rb * t, Math.max(1.2, 2.2 * sc), 0, Math.PI * 2); g.fill(); });
      ball(g, x, hy, rh);
      // 목도리
      g.strokeStyle = col; g.lineWidth = Math.max(2, 5 * sc); g.lineCap = 'round';
      g.beginPath(); g.ellipse(x, hy + rh * 0.82, rh * 0.95, rh * 0.28, 0, 0.1, Math.PI - 0.1); g.stroke();
      g.fillStyle = col; g.beginPath(); g.moveTo(x + rh * 0.35, hy + rh * 0.95); g.lineTo(x + rh * 0.75, hy + rh * 1.0); g.lineTo(x + rh * 0.7, hy + rh * 1.85); g.lineTo(x + rh * 0.42, hy + rh * 1.8); g.closePath(); g.fill();
      // 얼굴
      g.fillStyle = '#111827';
      const ey = hy - rh * 0.15, er = Math.max(1.2, 2.1 * sc);
      g.beginPath(); g.arc(x - rh * 0.33, ey, er, 0, Math.PI * 2); g.fill();
      if (o.face === 'wink') { g.strokeStyle = '#111827'; g.lineWidth = Math.max(1, 1.6 * sc); g.beginPath(); g.arc(x + rh * 0.33, ey + er * 0.6, er * 1.4, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      else { g.beginPath(); g.arc(x + rh * 0.33, ey, er, 0, Math.PI * 2); g.fill(); }
      if (o.face === 'wow') { g.beginPath(); g.ellipse(x, hy + rh * 0.48, rh * 0.13, rh * 0.17, 0, 0, Math.PI * 2); g.fill(); }
      else for (let i = 0; i < 5; i++) { const a = Math.PI * (0.2 + i * 0.15); g.beginPath(); g.arc(x + Math.cos(a) * rh * 0.45, hy + rh * 0.05 + Math.sin(a) * rh * 0.45, Math.max(0.9, 1.4 * sc), 0, Math.PI * 2); g.fill(); }
      // 코
      if (o.nose === 'carrot') { g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(x, hy - rh * 0.02); g.lineTo(x + rh * 0.78, hy + rh * 0.17); g.lineTo(x, hy + rh * 0.2); g.closePath(); g.fill(); }
      else { g.fillStyle = '#7c2d12'; g.beginPath(); g.arc(x, hy + rh * 0.1, Math.max(1.6, 2.8 * sc), 0, Math.PI * 2); g.fill(); }
      // 모자
      let top = hy - rh;
      if (o.hat === 'beanie') {
        g.fillStyle = col; g.beginPath(); g.arc(x, hy - rh * 0.42, rh * 0.86, Math.PI, 0); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - rh * 0.9, hy - rh * 0.5, rh * 1.8, rh * 0.22);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, hy - rh * 1.3, rh * 0.22, 0, Math.PI * 2); g.fill();
        top = hy - rh * 1.55;
      } else if (o.hat === 'santa') {
        g.fillStyle = '#dc2626'; g.beginPath(); g.moveTo(x - rh * 0.85, hy - rh * 0.5); g.quadraticCurveTo(x, hy - rh * 2.3, x + rh * 1.0, hy - rh * 1.55); g.lineTo(x + rh * 0.85, hy - rh * 0.5); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, hy - rh * 0.5, rh * 0.95, rh * 0.2, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + rh * 1.0, hy - rh * 1.55, rh * 0.2, 0, Math.PI * 2); g.fill();
        top = hy - rh * 1.95;
      } else if (o.hat === 'fedora') {
        g.fillStyle = '#1f2937'; g.beginPath(); g.ellipse(x, hy - rh * 0.62, rh * 1.25, rh * 0.28, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); if (g.roundRect) g.roundRect(x - rh * 0.68, hy - rh * 1.42, rh * 1.36, rh * 0.85, rh * 0.25); else g.rect(x - rh * 0.68, hy - rh * 1.42, rh * 1.36, rh * 0.85); g.fill();
        g.fillStyle = col; g.fillRect(x - rh * 0.68, hy - rh * 0.88, rh * 1.36, rh * 0.18);
        top = hy - rh * 1.5;
      }
      g.restore();
      return top;
    }
    function drawLabel(x, y, m, id) {
      const n = likeCount(id), txt = clip(m.name, 8) + '님의 눈사람' + (n ? ' · 👍' + n : '');
      ctx.save(); ctx.font = '700 11px "Noto Sans KR",sans-serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(txt).width + 12;
      ctx.fillStyle = id === myId() ? 'rgba(14,116,144,.78)' : 'rgba(15,23,42,.6)';
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - 14, w, 18, 9); else ctx.rect(x - w / 2, y - 14, w, 18); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y - 1);
      if (n >= 3) { ctx.font = '18px sans-serif'; ctx.fillText('⭐', x, y - 20 + Math.sin(performance.now() / 300) * 2); }
      ctx.restore();
    }
    function drawUnder() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      const kk = k(), now = performance.now();
      trail = trail.filter(t => now - t.t < 8000);
      trail.forEach(t => { ctx.fillStyle = 'rgba(148,163,184,' + (0.22 * (1 - (now - t.t) / 8000)) + ')'; ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r * 0.8, t.r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); });
      Object.keys(men).sort((a, b) => men[a].y - men[b].y).forEach(id => {
        const m = men[id], x = m.x * kk, y = m.y * kk;
        if (me && id === myId()) return; // 새로 만드는 중이면 예전 것은 숨김
        let sc = 1;
        if (fxLike && fxLike.id === id) { const t = (now - fxLike.t0) / 600; if (t < 1) sc = 1 + Math.sin(t * Math.PI) * 0.12; else fxLike = null; }
        const top = drawMan(ctx, x, y, m, sc, 1);
        drawLabel(x, top - 6, m, id);
      });
      if (me && me.body) { // 세워 둔 몸통
        const b = me.body;
        ctx.fillStyle = 'rgba(30,41,59,.18)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * 1.05, b.r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
        ball(ctx, b.x, b.y - b.r * 0.92, b.r);
      }
      if (me) { const b = ballAt(); if (b.y <= foot().y) drawBall(b); }
    }
    function drawBall(b) { // 굴리는 눈덩이(무늬가 돈다)
      const r = me.r, cy = b.y - r * 0.92;
      ctx.fillStyle = 'rgba(30,41,59,.16)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, r * 1.0, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ball(ctx, b.x, cy, r);
      ctx.fillStyle = 'rgba(148,163,184,.5)';
      for (let i = 0; i < 4; i++) { const a = me.spin + i * Math.PI / 2; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, Math.max(1, r * 0.08), 0, Math.PI * 2); ctx.fill(); }
    }
    function draw() {
      if (!isWinterFloor() || !state.currentMapImg) return;
      if (me) { const b = ballAt(); if (b.y > foot().y) drawBall(b); }
      if (!me && !deco) {
        const id = nearMan();
        if (id) {
          const f = foot(), mine = id === myId(), txt = mine ? '⛄ 내 눈사람 · 👍 ' + likeCount(id) : '👍 F키(F버튼): 멋져요';
          ctx.save(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
          const w = ctx.measureText(txt).width + 18, y = f.y - 150 + Math.sin(performance.now() / 330) * 2;
          ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(f.x - w / 2, y - 15, w, 26, 13); else ctx.rect(f.x - w / 2, y - 15, w, 26); ctx.fill();
          ctx.fillStyle = '#e0f2fe'; ctx.fillText(txt, f.x, y + 3); ctx.restore();
        }
      }
    }

    function update(dt) {
      if (!tried) listen();
      dayT -= dt; if (dayT <= 0) { dayT = 3; watch(); }
      if (btnEl) btnEl.style.display = isWinterFloor() ? '' : 'none';
      if (!me) return;
      if (!isWinterFloor()) { cancel(); return; }
      const f = foot(), d = Math.hypot(f.x - lastF.x, f.y - lastF.y);
      if (d > 0.5 && d < 60) {
        me.dir = state.avatar.direction || me.dir;
        const lim = me.stage === 'body' ? BODY : HEAD;
        me.r = Math.min(lim[2], me.r + d * GROW);
        me.spin = (me.spin || 0) + d / Math.max(6, me.r);
        const b = ballAt();
        if (!trail.length || Math.hypot(trail[trail.length - 1].x - b.x, trail[trail.length - 1].y - b.y) > 10) trail.push({ x: b.x, y: b.y, r: me.r, t: performance.now() });
        if (trail.length > 300) trail.shift();
        setUi();
      }
      lastF = f;
    }
    function interact() {
      if (deco) return true;
      if (me) { next(); return true; }
      const id = nearMan();
      if (id) { like(id); return true; }
      if (isWinterFloor() && !(state.activeZone && state.activeZone.url)) { start(); return true; }
      return false;
    }
    function mount(addBtn) {
      btnEl = addBtn('⛄', '나만의 눈사람 만들기 (겨울왕국 눈밭) · 남의 눈사람 앞 F키 = 👍 멋져요', () => {
        if (me) { toast('⛄ 지금 만드는 중이에요. 그만하려면 ✕ 그만을 눌러 주세요.'); return; }
        start();
      });
      btnEl.style.display = 'none';
    }
    // 주민 구경: 근처 눈사람 옆 자리
    function spotNear(x, y) {
      const kk = k(), ids = Object.keys(men).filter(id => Math.hypot(men[id].x * kk - x, men[id].y * kk - y) < 1400 * kk);
      if (!ids.length) return null;
      const m = men[ids[Math.floor(Math.random() * ids.length)]], s = Math.random() < 0.5 ? -1 : 1;
      return { x: m.x * kk + s * 60 * kk, y: m.y * kk + 20 * kk, mx: m.x * kk, my: m.y * kk };
    }

    return {
      update: update, draw: draw, drawUnder: drawUnder, interact: interact, mount: mount, spotNear: spotNear,
      _me: () => me && { stage: me.stage, r: me.r, body: me.body }, _men: () => men, _likes: () => likes, _why: whyNot, _next: next,
      _deco: () => !!deco, _setMen: (m, l) => { men = m; likes = l || {}; day = kstDay(); }
    };
  })();

  function drawMyChatBubble() {
    drawSpeechBubble(state.avatar, state.avatar.message, state.avatar.msgTime);
  }

  function draw() {
    const vW = state.vpW || window.innerWidth;
    const vH = state.vpH || window.innerHeight;

    if (!state.mapLoaded || !state.currentMapImg) {
      if (bgCtx) { bgCtx.fillStyle = '#111'; bgCtx.fillRect(0, 0, vW, vH); }
      // [v12.1] 추가 안내 텍스트가 겹치지 않도록 깔끔한 배경만 노출
      return;
    }

    // [v12.5] 캔버스 분리 클리어
    if (bgCtx) bgCtx.clearRect(0, 0, vW, vH);
    ctx.clearRect(0, 0, vW, vH);

    // [휴대폰 확대·축소] Z = 지도 배율. sW·sH = 지금 화면에 보이는 지도 넓이(버튼 등 화면 장치는 배율과 무관)
    const Z = state.zoom || 1, sW = vW / Z, sH = vH / Z;
    const camX = Math.max(0, Math.min(state.currentMapImg.width - sW, state.avatar.x - sW / 2 + 32 + (state.camOffset ? state.camOffset.x : 0)));
    const camY = Math.max(0, Math.min(state.currentMapImg.height - sH, state.avatar.y - sH / 2 + 48 + (state.camOffset ? state.camOffset.y : 0)));
    state.cam = { x: camX, y: camY, z: Z, w: sW, h: sH }; // [길잡이] 지도 클릭 위치 계산용

    // [v12.5] 원경 배경 분리 렌더링
    if (bgCtx) {
      bgCtx.save(); bgCtx.scale(Z, Z); bgCtx.translate(-camX, -camY);
      bgCtx.drawImage(state.currentMapImg, 0, 0);
      bgCtx.restore();
    }

    ctx.save(); ctx.scale(Z, Z); ctx.translate(-camX, -camY);

    // 1. Z-Index 1단계: 벽 뒤에 놓인 시설물(분수대·시네마)
    const onMain = isMainFloor(); // [겨울왕국] 분수대·시네마·챗봇은 마을(1층)에만 있다
    if (onMain) { drawFountain(true); drawCinema(true); }

    // 2. Z-Index 2단계: 건물 벽, 창문 틀, 난간 등 전경 레이어(foregroundCanvas)를 덮어씌움
    if (state.foregroundCanvas) {
      ctx.drawImage(state.foregroundCanvas, 0, 0);
    }
    try { ICEFX.draw(camX, camY, sW, sH); } catch (e) { } // [겨울왕국] 얼음 조각상 움직임·윤기
    GUIDE.draw(); // [길잡이] 남은 길·도착 표시
    PORTAL.draw(); // [겨울왕국] 출입구 표지
    try { FISH.drawUnder(); } catch (e) { } // [같이 낚시] 낚시왕 게시판·직접 뚫은 구멍
    try { CURL.drawUnder(); } catch (e) { } // [컬링] 과녁·스톤
    try { SLED.drawUnder(); } catch (e) { } // [튜브 눈썰매] 깃발·도착선·튜브
    try { SMAN.drawUnder(); } catch (e) { } // [눈사람] 눈사람·굴리는 눈덩이
    try { BAMBOO.drawUnder(); } catch (e) { } // [죽림 수련장] 대나무 숲·표지판

    // 벽면 영역에 있는 캐릭터: 발보다 아래까지 내려온 벽에만 가려진다(OCC)
    ['behind', 'front'].forEach(sort => {
      VILLAGERS.draw(true, sort);
      drawOtherPlayers(true, sort);
      OCC.run(state.avatar, () => drawAvatar(true, sort));
      if (onMain) { OCC.run(state.aiBot, () => drawAIBot(true, sort)); OCC.run(state.aiBot2, () => drawAIBot2(true, sort)); }
    });

    // 3. Z-Index 3단계: 건물 벽 앞(도로 등)에 서 있는 플레이어들을 최종 렌더링
    VILLAGERS.draw(false, 'behind');
    drawOtherPlayers(false, 'behind');
    drawAvatar(false, 'behind');
    if (onMain) { drawAIBot(false, 'behind'); drawAIBot2(false, 'behind'); drawFountain(false); drawCinema(false); }
    VILLAGERS.draw(false, 'front');
    drawOtherPlayers(false, 'front');
    drawAvatar(false, 'front');
    if (onMain) { drawAIBot(false, 'front'); drawAIBot2(false, 'front'); }


    FISH.draw(); // [얼음낚시] 낚싯대·찌·잡은 물고기
    try { CURL.draw(); } catch (e) { } // [컬링] 조준선·안내
    try { SLED.draw(); } catch (e) { } // [튜브 눈썰매] 튜브 앞쪽·안내
    try { TOUR.draw(); } catch (e) { } // [조각상 스탬프 투어] 깨어나기·플래시·안내
    try { SMAN.draw(); } catch (e) { } // [눈사람] 앞쪽 눈덩이·안내
    SKYFX.lights(camX, camY, sW, sH); // [하늘 연출] 밤 불빛·등대 빛

    // 4. 이펙트 및 말풍선 렌더링 (항상 최상단 노출)
    if (state.avatar.isFiring) drawJangPung(state.avatar.x, state.avatar.y + state.avatar.jumpY, state.avatar.fireDirection, state.avatar.fireType);
    SNOW.draw(); // [눈싸움] 눈덩이·머리 위 눈
    VILLAGERS.drawBubbles();
    drawMyChatBubble();

    // [v11.2] 대화 가능 시 보조 시각 가이드 (연결선) - 방해되지 않도록 매우 흐리게
    if (state.nearestPlayer) {
      const p = state.nearestPlayer;
      ctx.save();
      ctx.strokeStyle = "rgba(0,122,255,0.15)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(state.avatar.x + 32, state.avatar.y + 48);
      ctx.lineTo(p.x + 32, p.y + 48);
      ctx.stroke();
      ctx.restore();
    }

    // [신규] 맵상의 특수 마커 애니메이션 (챌린지 부스 3D 글자 등)
    drawSpecialMarkers();

    ctx.restore();

    SKYFX.weather(camX, camY, vW, vH, Z); // [하늘 연출] 눈·비

    // [v35.5] 미니맵 업데이트 호출
    updateMiniMap();
  }

  /**
   * [v35.5] 실시간 미니맵 네비게이션 렌더러
   */
  function updateMiniMap() {
    const miniWrap = document.getElementById('meta-mini-map-wrap');
    if (!miniWrap || miniWrap.offsetParent === null) return; // 화면에 안 보이면 스킵

    const miniCanvas = document.getElementById('mini-map-canvas');
    if (!miniCanvas) return;
    const mCtx = miniCanvas.getContext('2d');
    const mLoc = document.getElementById('mini-map-location-text');

    if (!state.currentMapImg) {
      mCtx.fillStyle = '#000';
      mCtx.fillRect(0, 0, miniCanvas.width, miniCanvas.height);
      return;
    }

    // 캔버스 크기 동기화 (처음 한 번 또는 맵 변경 시)
    if (miniCanvas.width === 0 || state.mapChanged) {
      miniCanvas.width = 260;
      miniCanvas.height = 180;
      state.mapChanged = false;
    }

    mCtx.clearRect(0, 0, miniCanvas.width, miniCanvas.height);

    // 1. 전체 맵 축소 렌더링
    const scale = Math.min(miniCanvas.width / state.currentMapImg.width, miniCanvas.height / state.currentMapImg.height);
    const mWidth = state.currentMapImg.width * scale;
    const mHeight = state.currentMapImg.height * scale;
    const offsetX = (miniCanvas.width - mWidth) / 2;
    const offsetY = (miniCanvas.height - mHeight) / 2;

    mCtx.globalAlpha = 0.6;
    mCtx.drawImage(state.currentMapImg, offsetX, offsetY, mWidth, mHeight);
    mCtx.globalAlpha = 1.0;

    VILLAGERS.drawMini(mCtx, offsetX, offsetY, scale); // [마을 주민] 초록색 점

    // 2. 다른 플레이어들 위치 표기 (파란색 점)
    if (state.otherPlayers) {
      Object.values(state.otherPlayers).forEach(op => {
        if (!op || op.floor !== state.currentFloor) return; // 같은 층에 있는 플레이어만 표기
        const opX = offsetX + ((op.x || 0) + 32) * scale;
        const opY = offsetY + ((op.y || 0) + 48) * scale;

        mCtx.shadowBlur = 8;
        mCtx.shadowColor = "#00bfff";
        mCtx.fillStyle = "rgba(0, 191, 255, 0.9)";
        mCtx.beginPath();
        mCtx.arc(opX, opY, 3.5, 0, Math.PI * 2);
        mCtx.fill();

        mCtx.strokeStyle = "#ffffff";
        mCtx.lineWidth = 1;
        mCtx.stroke();
        mCtx.shadowBlur = 0;
      });
    }

    // 3. 나의 위치 표기 (빨간색 깜빡이는 점)
    const myX = offsetX + (state.avatar.x + 32) * scale;
    const myY = offsetY + (state.avatar.y + 48) * scale;

    const time = Date.now();
    const pulse = Math.sin(time / 200) * 0.5 + 0.5;

    mCtx.shadowBlur = 10;
    mCtx.shadowColor = "#ff3b3b";
    mCtx.fillStyle = `rgba(255, 59, 59, ${0.5 + pulse * 0.5})`;
    mCtx.beginPath();
    mCtx.arc(myX, myY, 4, 0, Math.PI * 2);
    mCtx.fill();

    // 테두리 강조
    mCtx.strokeStyle = "#fff";
    mCtx.lineWidth = 1;
    mCtx.stroke();
    mCtx.shadowBlur = 0;

    // 4. [신규] 현재 화면 시야 범위 (뷰포트) 미니맵 표시
    const vW = state.vpW || window.innerWidth;
    const vH = state.vpH || window.innerHeight;
    const zm = state.zoom || 1, seenW = vW / zm, seenH = vH / zm; // [휴대폰 확대·축소] 보이는 지도 넓이
    const curCamX = Math.max(0, Math.min(state.currentMapImg.width - seenW, state.avatar.x - seenW / 2 + 32 + (state.camOffset ? state.camOffset.x : 0)));
    const curCamY = Math.max(0, Math.min(state.currentMapImg.height - seenH, state.avatar.y - seenH / 2 + 48 + (state.camOffset ? state.camOffset.y : 0)));

    const vpX = offsetX + curCamX * scale;
    const vpY = offsetY + curCamY * scale;
    const vpW_mini = seenW * scale;
    const vpH_mini = seenH * scale;

    mCtx.strokeStyle = "rgba(0, 242, 255, 0.85)";
    mCtx.lineWidth = 1.5;
    mCtx.fillStyle = "rgba(0, 242, 255, 0.12)";
    mCtx.fillRect(vpX, vpY, vpW_mini, vpH_mini);
    mCtx.strokeRect(vpX, vpY, vpW_mini, vpH_mini);

    // 미니맵 마우스 클릭 & 드래그 탐색 리스너 최초 1회 바인딩
    if (!miniCanvas._hasClickListener) {
      miniCanvas._hasClickListener = true;
      miniCanvas.style.cursor = 'crosshair';

      let isMiniDragging = false;

      const handleMiniMove = (e) => {
        if (!state.currentMapImg) return;
        const rect = miniCanvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        const curScale = Math.min(miniCanvas.width / state.currentMapImg.width, miniCanvas.height / state.currentMapImg.height);
        const curOffX = (miniCanvas.width - state.currentMapImg.width * curScale) / 2;
        const curOffY = (miniCanvas.height - state.currentMapImg.height * curScale) / 2;

        const targetMapX = (clickX - curOffX) / curScale;
        const targetMapY = (clickY - curOffY) / curScale;

        // 클릭/드래그 위치가 화면 중앙에 오도록 목표 오프셋 계산
        if (state.targetCamOffset) {
          state.targetCamOffset.x = targetMapX - (state.avatar.x + 32);
          state.targetCamOffset.y = targetMapY - (state.avatar.y + 48);
        }
      };

      miniCanvas.addEventListener('mousedown', e => {
        if (e.button !== 0) return;
        isMiniDragging = true;
        handleMiniMove(e);
      });

      window.addEventListener('mousemove', e => {
        if (isMiniDragging) {
          handleMiniMove(e);
        }
      });

      window.addEventListener('mouseup', () => {
        if (isMiniDragging) {
          isMiniDragging = false;
        }
      });
    }

    // 5. 현재 층 및 위치 텍스트 업데이트
    const floorNames = { '1': '본관 1층', '2': '본관 2층', '3': '별관', 'outside': '야외 광장', '겨울왕국': '❄️ 겨울왕국' };
    const curFloor = floorNames[state.currentFloor] || `층: ${state.currentFloor}`;
    const zoneName = state.activeZone ? ` [${state.activeZone.place}]` : "";
    mLoc.innerText = `${curFloor}${zoneName}`;
  }

  /**
   * [신규] 3D 회전 챌린지 간판 렌더러
   */
  function drawSpecialMarkers() {
    if (!state.specialMarkers) return;

    state.specialMarkers.forEach(m => {
      if (m.floor !== state.currentFloor || !m.active) return;

      const time = Date.now();
      const floatY = Math.sin(time / 800) * 5; // [v35.4] 더 천천히, 더 작게 위아래 흔들림 (800ms, 5px)

      ctx.save();
      ctx.translate(m.x, m.y + floatY);

      // 1. 그림자/바닥 광채
      const grad = ctx.createRadialGradient(0, 40 - floatY, 5, 0, 40 - floatY, 30);
      grad.addColorStop(0, 'rgba(0, 255, 255, 0.3)');
      grad.addColorStop(1, 'rgba(0, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 40 - floatY, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. 텍스트 처리 (회전 제거, 정면 고정)

      // 외곽광채 (Neon Glow)
      ctx.shadowBlur = 15;
      ctx.shadowColor = m.shadow || "#00f2ff";

      // 텍스트 박스/배경 (반투명 블랙 또는 실린더 그라데이션)
      ctx.font = "bold 16px 'Inter', sans-serif";
      const txt = m.text;
      const tw = ctx.measureText(txt).width + 24;
      const th = 32;

      if (m.type === 'cylindrical') {
        // [신규] 실린더형 디자인: 좌우로 어두워지는 그라데이션으로 입체감 부여
        const grad3d = ctx.createLinearGradient(-tw / 2, 0, tw / 2, 0);
        grad3d.addColorStop(0, 'rgba(0, 0, 0, 0.9)');   // 왼쪽 어둠
        grad3d.addColorStop(0.2, 'rgba(20, 20, 30, 0.7)');
        grad3d.addColorStop(0.5, 'rgba(40, 60, 80, 0.5)'); // 중앙 밝음 (반사광)
        grad3d.addColorStop(0.8, 'rgba(20, 20, 30, 0.7)');
        grad3d.addColorStop(1, 'rgba(0, 0, 0, 0.9)');   // 오른쪽 어둠
        ctx.fillStyle = grad3d;

        // 약간 더 둥글게 처리 (실린더 느낌)
        roundRect(ctx, -tw / 2, -th / 2, tw, th, 15);
      } else {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        roundRect(ctx, -tw / 2, -th / 2, tw, th, 8);
      }
      ctx.fill();

      // 테두리 (네온 효과 강화)
      ctx.strokeStyle = m.color || "#00f2ff";
      ctx.lineWidth = m.type === 'cylindrical' ? 3 : 2;
      ctx.stroke();

      if (m.type === 'cylindrical') {
        // 실린더 상하단에 하이라이트 추가
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-tw / 2 + 10, -th / 2 + 2);
        ctx.lineTo(tw / 2 - 10, -th / 2 + 2);
        ctx.stroke();
      }

      // 실제 텍스트
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, 0, 0);

      ctx.restore();
    });
  }

  function gameLoop() {
    if (!state.isRunning) return;
    const now = Date.now();
    const dt = Math.min((now - state.lastFrameTime) / 1000, 0.1); // 초 단위 델타타임 (최대 0.1초 제한)
    state.lastFrameTime = now;

    update(dt);
    draw();
    requestAnimationFrame(gameLoop);
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    // [v12.5] 원경 캔버스 동기화 스케일링
    if (bgCanvas) {
      bgCanvas.width = Math.round(w * dpr);
      bgCanvas.height = Math.round(h * dpr);
      bgCanvas.style.width = w + 'px';
      bgCanvas.style.height = h + 'px';
      if (bgCtx) bgCtx.scale(dpr, dpr);
    }

    state.vpW = w;
    state.vpH = h;
    if (ctx) ctx.scale(dpr, dpr);
  }

  /* ════════════════════════════════════════════════════════════
     [휴대폰 최적화 2026-12-19] 터치 기기에서 메타버스 화면 맞춤
     - 휴대폰 가로: 화면을 "세로 약 480px 노트북" 크기로 맞춰 글자·창·공지가 PC와 같은 비율로 보이게 한다
       (창마다 따로 고치지 않아도 전부 비율대로 줄어든다. 지도도 더 넓게 보인다)
     - 휴대폰 세로: "가로로 돌려 주세요" 안내
     - 태블릿·PC: 기존과 같다
  ════════════════════════════════════════════════════════════ */
  /* ════════════════════════════════════════════════════════════
     [진동 2026-12-19] 휴대폰 진동(안드로이드 크롬·삼성 인터넷). 아이폰은 웹 진동을 막아 두어 동작하지 않는다
     - 낚시(입질·줄다리기·잡음·놓침)와 눈싸움(내가 맞음)에서만 쓴다
     - 메타버스에 들어온 터치 기기에서만, 켜기/끄기는 이 기기에 기억(lh_haptic_off)
  ════════════════════════════════════════════════════════════ */
  const HAPTIC = (function () {
    const KEY = 'lh_haptic_off';
    let off = false;
    try { off = localStorage.getItem(KEY) === '1'; } catch (e) { }
    const can = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' && document.body.classList.contains('touch-ui');
    // 어떤 브라우저에서 보고 있는지(앱 안 브라우저는 진동을 막는 경우가 많다)
    function where() {
      const ua = navigator.userAgent || '';
      if (/KAKAOTALK/i.test(ua)) return '카카오톡 안 브라우저';
      if (/NAVER\(inapp|NAVER/i.test(ua) && /inapp/i.test(ua)) return '네이버 앱 안 브라우저';
      if (/Instagram|FBAN|FBAV|Line\//i.test(ua)) return '앱 안 브라우저';
      if (/; wv\)/.test(ua)) return '앱 안 브라우저';
      if (/SamsungBrowser/i.test(ua)) return '삼성 인터넷';
      if (/Chrome/i.test(ua)) return '크롬';
      return '이 브라우저';
    }
    let warned = false;
    function say(t) { try { GUIDE.toast(t); } catch (e) { } }
    function buzz(p) {
      if (off || !can()) return false;
      let r = false;
      try { r = navigator.vibrate(p); } catch (e) { r = false; }
      // 브라우저가 진동을 거절하면(앱 안 브라우저 등) 한 번만 알려 준다
      if (r === false && !warned && p !== 0) { warned = true; say('📴 ' + where() + '에서는 진동이 막혀 있어요. 크롬이나 삼성 인터넷으로 열면 진동이 와요.'); }
      return r;
    }
    function stop() { if (!can()) return; try { navigator.vibrate(0); } catch (e) { } }
    function setOff(v) { off = !!v; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) { } if (off) stop(); }
    // 켤 때 바로 시험: 브라우저가 받아들였는지 화면에 알려 준다
    function test() {
      let r = false;
      try { r = navigator.vibrate([200, 80, 200]); } catch (e) { r = false; }
      if (r) say('📳 진동 켜짐 (' + where() + ') · 지금 부르르 느껴지지 않으면 휴대폰 설정의 진동(무음·방해 금지·진동 세기)을 확인해 주세요.');
      else say('📴 ' + where() + '에서는 진동이 막혀 있어요. 크롬이나 삼성 인터넷으로 열면 진동이 와요.');
      return r;
    }
    return { buzz: buzz, stop: stop, can: can, isOff: () => off, setOff: setOff, test: test, where: where };
  })();

  const MOBILE_UI = (function () {
    const VH = 480; // 휴대폰 가로에서 맞출 세로 높이(CSS px)
    let on = false, lastContent = '', timer = null;
    const isTouch = () => {
      try { return (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) && window.matchMedia('(hover: none)').matches; } catch (e) { return false; }
    };
    function apply() {
      if (!on) return;
      const vp = document.getElementById('viewport-meta') || document.querySelector('meta[name="viewport"]');
      const sw = screen.width || window.innerWidth, sh = screen.height || window.innerHeight;
      const longS = Math.max(sw, sh), shortS = Math.min(sw, sh);
      let land = true;
      try { land = window.matchMedia('(orientation: landscape)').matches; } catch (e) { land = window.innerWidth >= window.innerHeight; }
      const phone = shortS < 600;
      let content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
      if (phone && land && shortS < VH) {
        const sc = Math.round(shortS / VH * 1000) / 1000;
        const w = Math.round(longS / sc);
        content = 'width=' + w + ', initial-scale=' + sc + ', minimum-scale=' + sc + ', maximum-scale=' + sc + ', user-scalable=no, viewport-fit=cover';
      }
      document.body.classList.toggle('mui-portrait', phone && !land);
      if (vp && content !== lastContent) { lastContent = content; vp.setAttribute('content', content); }
    }
    function enter() {
      const vp = document.getElementById('viewport-meta') || document.querySelector('meta[name="viewport"]');
      if (!isTouch()) { // PC: 기존과 같음
        if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
        return;
      }
      on = true;
      document.body.classList.add('touch-ui');
      if (!document.getElementById('mui-rotate')) {
        const d = document.createElement('div');
        d.id = 'mui-rotate';
        d.innerHTML = '<div class="mui-rotate-icon">📱</div><div class="mui-rotate-title">휴대폰을 가로로 돌려 주세요</div><div class="mui-rotate-sub">메타버스는 가로 화면에서 더 편하게 움직일 수 있어요</div>';
        document.body.appendChild(d);
      }
      apply();
      const later = () => { clearTimeout(timer); timer = setTimeout(apply, 250); };
      window.addEventListener('orientationchange', later);
      window.addEventListener('resize', later);
    }
    /* [전체 화면 2026-12-19] 안드로이드: 입장 버튼을 누르는 순간 전체 화면(주소창 숨김) + 가로 고정.
       아이폰 사파리는 웹페이지 전체 화면을 막아 두어 불가 → 홈 화면에 추가(앱 설치)로 연다. */
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
    const fsOk = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    function goFull() {
      if (!isTouch() || !fsOk() || fsEl()) return;
      const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) return;
      try {
        const p = req.call(el, { navigationUI: 'hide' });
        const lock = () => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } };
        if (p && p.then) p.then(lock).catch(() => { }); else lock();
      } catch (e) { }
    }
    function exitFull() {
      try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { }
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex && fsEl()) { try { const p = ex.call(document); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
    }
    function mountFsButton() {
      if (!fsOk() || document.getElementById('fs-toggle-btn')) return;
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'fs-toggle-btn';
      const sync = () => { const f = !!fsEl(); b.textContent = f ? '🗗' : '⛶'; b.title = f ? '전체 화면 끄기' : '전체 화면(주소창 숨기기)'; };
      b.addEventListener('click', e => { e.stopPropagation(); if (fsEl()) exitFull(); else goFull(); b.blur(); });
      document.addEventListener('fullscreenchange', sync);
      document.addEventListener('webkitfullscreenchange', sync);
      sync();
      document.body.appendChild(b);
    }
    return { enter: function () { enter(); if (on) mountFsButton(); }, isOn: () => on, full: goFull };
  })();

  /* ════════════════════════════════════════════════════════════
     [휴대폰 최적화 2026-12-19] 두 손가락 확대·축소(지도만)
     - 지도 위에서 엄지·검지를 벌리면 커지고 좁히면 작아진다. 천천히 따라간다
     - 버튼·방향키·미니맵 같은 화면 장치는 그대로(지도 캔버스만 확대)
     - 확대 중에는 "🔍 원래 크기" 버튼으로 되돌린다
  ════════════════════════════════════════════════════════════ */
  const PINCH = (function () {
    const MIN = 0.6, MAX = 1.8;
    let d0 = 0, z0 = 1, active = false, chip = null, inited = false;
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const onMap = (t, wrap) => t.target === wrap || (t.target && (t.target.tagName === 'CANVAS'));
    // 지도보다 크게 보이지 않도록 최소 배율을 지도 크기에 맞춘다
    function minZoom() {
      const m = state.currentMapImg, vW = state.vpW || innerWidth, vH = state.vpH || innerHeight;
      if (!m) return MIN;
      return Math.max(MIN, vW / m.width, vH / m.height);
    }
    function setTarget(z) {
      state.zoomTarget = Math.max(minZoom(), Math.min(MAX, z));
      showChip();
    }
    function showChip() {
      if (!chip) {
        chip = document.createElement('button');
        chip.type = 'button'; chip.id = 'zoom-reset-chip';
        chip.addEventListener('click', e => { e.stopPropagation(); state.zoomTarget = 1; showChip(); });
        const wrap = document.getElementById('world-container');
        if (wrap) wrap.appendChild(chip);
      }
      const z = state.zoomTarget || 1;
      chip.textContent = '🔍 ' + Math.round(z * 100) + '% · 원래 크기';
      chip.style.display = Math.abs(z - 1) < 0.02 ? 'none' : 'block';
    }
    function init() {
      if (inited) return;
      const wrap = document.getElementById('world-container');
      if (!wrap) return;
      inited = true;
      wrap.addEventListener('touchstart', e => {
        if (e.touches.length === 2 && onMap(e.touches[0], wrap) && onMap(e.touches[1], wrap)) {
          active = true; d0 = dist(e.touches[0], e.touches[1]) || 1; z0 = state.zoomTarget || state.zoom || 1;
          state.pinching = true;
          e.preventDefault();
        }
      }, { passive: false });
      wrap.addEventListener('touchmove', e => {
        if (!active || e.touches.length < 2) return;
        e.preventDefault();
        setTarget(z0 * dist(e.touches[0], e.touches[1]) / d0);
      }, { passive: false });
      const end = e => {
        if (!active || e.touches.length >= 2) return;
        active = false;
        // 손을 뗀 직후의 톡(클릭)이 "걸어가기"로 잘못 처리되지 않게 잠깐 막는다
        state.pinchEndAt = Date.now();
        setTimeout(() => { state.pinching = false; }, 350);
      };
      wrap.addEventListener('touchend', end, { passive: false });
      wrap.addEventListener('touchcancel', end, { passive: false });
    }
    // 매 프레임: 목표 배율로 천천히 다가간다
    function step(dt) {
      const t = state.zoomTarget || 1, z = state.zoom || 1;
      if (Math.abs(t - z) < 0.002) { state.zoom = t; return; }
      state.zoom = z + (t - z) * Math.min(1, dt * 7);
    }
    return { init: init, step: step };
  })();

  /**
   * [v15.0] 모바일 가상 컨트롤러 엔진
   */
  function initMobileControls() {
    const zone = document.getElementById('joystick-zone');
    if (!zone) return;

    /* [휴대폰 최적화 2026-12-19] 십자 방향키(▲▼◀▶)
       - 방향키 판 위에서 엄지를 미끄러뜨리면 누른 방향으로 바뀐다(대각선 사이는 두 방향 동시)
       - 처음 누른 손가락만 따라간다(오른쪽 버튼과 동시에 누를 수 있음) */
    zone.innerHTML = '<div class="dpad-ring"></div>'
      + '<div class="dpad-key dpad-up" data-k="ArrowUp"><span>▲</span></div>'
      + '<div class="dpad-key dpad-down" data-k="ArrowDown"><span>▼</span></div>'
      + '<div class="dpad-key dpad-left" data-k="ArrowLeft"><span>◀</span></div>'
      + '<div class="dpad-key dpad-right" data-k="ArrowRight"><span>▶</span></div>'
      + '<div class="dpad-center"></div>';
    const DIRS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    const keyEls = {};
    zone.querySelectorAll('.dpad-key').forEach(el => { keyEls[el.dataset.k] = el; });
    let padId = null;
    const setDir = (on) => {
      DIRS.forEach(k => {
        const v = on.indexOf(k) > -1;
        state.keys[k] = v;
        if (keyEls[k]) keyEls[k].classList.toggle('on', v);
      });
    };
    const dirFrom = (cx, cy) => {
      const r = zone.getBoundingClientRect();
      const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      if (Math.sqrt(dx * dx + dy * dy) < r.width * 0.09) return []; // 가운데는 멈춤
      const a = Math.atan2(dy, dx) * 180 / Math.PI; // 오른쪽 0°, 아래 90°
      const sec = Math.round(((a + 360) % 360) / 45) % 8; // 8방향
      return [['ArrowRight'], ['ArrowRight', 'ArrowDown'], ['ArrowDown'], ['ArrowDown', 'ArrowLeft'],
        ['ArrowLeft'], ['ArrowLeft', 'ArrowUp'], ['ArrowUp'], ['ArrowUp', 'ArrowRight']][sec];
    };
    const pick = (list) => { for (let i = 0; i < list.length; i++) if (list[i].identifier === padId) return list[i]; return null; };
    zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (padId !== null || state.isChatting) return;
      const t = e.changedTouches[0];
      padId = t.identifier;
      setDir(dirFrom(t.clientX, t.clientY));
    }, { passive: false });
    zone.addEventListener('touchmove', (e) => {
      const t = pick(e.changedTouches);
      if (!t) return;
      e.preventDefault();
      setDir(state.isChatting ? [] : dirFrom(t.clientX, t.clientY));
    }, { passive: false });
    const padEnd = (e) => { if (!pick(e.changedTouches)) return; padId = null; setDir([]); };
    zone.addEventListener('touchend', padEnd, { passive: false });
    zone.addEventListener('touchcancel', padEnd, { passive: false });
    window.addEventListener('blur', () => { padId = null; setDir([]); });

    /* 행동 버튼 = PC 키보드와 똑같이 동작 (S 눈 던지기, J 점프=스페이스, X·Z 발사, F 상호작용)
       → 낚시 챔질·컬링 던지기·썰매 출발처럼 스페이스를 쓰는 놀이도 J로 된다 */
    const pressKey = (btn, code, key) => {
      if (!btn) return;
      let held = false;
      const down = (e) => {
        if (e) e.preventDefault();
        if (held) return;
        held = true; btn.classList.add('pressed');
        window.dispatchEvent(new KeyboardEvent('keydown', { code: code, key: key, bubbles: true }));
      };
      const up = (e) => {
        if (e) e.preventDefault();
        if (!held) return;
        held = false; btn.classList.remove('pressed');
        window.dispatchEvent(new KeyboardEvent('keyup', { code: code, key: key, bubbles: true }));
      };
      btn.addEventListener('touchstart', down, { passive: false });
      btn.addEventListener('touchend', up, { passive: false });
      btn.addEventListener('touchcancel', up, { passive: false });
      btn.addEventListener('mousedown', down);
      btn.addEventListener('mouseup', up);
      btn.addEventListener('mouseleave', up);
    };
    pressKey(document.getElementById('m-btn-s'), 'KeyS', 's');
    pressKey(document.getElementById('m-btn-j'), 'Space', ' ');
    pressKey(document.getElementById('m-btn-x'), 'KeyX', 'x');
    pressKey(document.getElementById('m-btn-z'), 'KeyZ', 'z');
    pressKey(document.getElementById('m-btn-f'), 'KeyF', 'f');
    const btnEnter = document.getElementById('m-btn-enter');

    PINCH.init();

    // 💬(엔터) 버튼: 채팅 열기/전송
    if (btnEnter) {
      btnEnter.onclick = (e) => {
        if (e) e.preventDefault();
        if (state.isChatting) sendChat();
        else openChat();
      };
    }
  }

  /* ============================================================ 
   * [v10.0] 스마트 스크롤 & 홈페이지 데이터 렌더링
   * ============================================================ */

  function smoothScroll(targetId) {
    // [v26.1] 프로그램 관련 ID인 경우 슬라이더 인덱스 먼저 전환
    if (targetId.startsWith('program-')) {
      const slides = document.querySelectorAll('.program-slide');
      slides.forEach((s, idx) => {
        if (s.id === targetId) {
          switchProgram(idx);
        }
      });
      // 슬라이더를 돌린 후 페이지 스크롤 타겟은 프로그램 섹션으로 고정
      targetId = 'sec-programs';
    }

    const el = document.getElementById(targetId);
    if (!el) return;
    const headerOffset = 72; // GNB height
    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }

  // GNB 스크롤 이벤트 감지
  window.addEventListener('scroll', () => {
    const header = document.getElementById('gnb');
    const topBtn = document.getElementById('scrollTopBtn');
    const sideDots = document.getElementById('side-dots-nav');
    const quickMenu = document.getElementById('quick-menu-nav');

    if (window.scrollY > 50) {
      header.classList.add('scrolled');
      if (topBtn) topBtn.classList.add('show');
      if (sideDots) sideDots.classList.add('visible');
      if (quickMenu) quickMenu.classList.add('visible');
    } else {
      header.classList.remove('scrolled');
      if (topBtn) topBtn.classList.remove('show');
      if (sideDots) sideDots.classList.remove('visible');
      if (quickMenu) quickMenu.classList.remove('visible');
    }

    // 좌측 점 네비게이터 Active 갱신 로직
    if (sideDots) {
      const SNAP_SECTIONS = [
        'sec-hero', 'sec-about', 'sec-notices', 'sec-hof',
        'sec-programs', 'sec-newsletter', 'sec-gallery'
      ];
      const viewMid = window.scrollY + window.innerHeight / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      SNAP_SECTIONS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const mid = top + el.offsetHeight / 2;
        const dist = Math.abs(viewMid - mid);
        if (dist < bestDist) { bestDist = dist; bestIdx = idx; }
      });
      const dots = sideDots.querySelectorAll('.dot-item');
      dots.forEach((dot, idx) => {
        if (idx === bestIdx) dot.classList.add('active');
        else dot.classList.remove('active');
      });
    }
  });

  /* ============================================================
   * [v28.2] 섹션 휠 스냅 네비게이션 엔진
   * 마우스 휠 1회 = 다음/이전 섹션으로 부드럽게 이동
   * ============================================================ */
  (function initSectionSnapScroll() {
    // 스냅 대상 섹션 ID 순서 (히어로 포함)
    const SNAP_SECTIONS = [
      'sec-hero',
      'sec-about',
      'sec-notices',
      'sec-hof',
      'sec-programs',
      'sec-newsletter',  // [순서변경] 전자소식지가 갤러리 앞로
      'sec-gallery',     // [순서변경] 갤러리가 전자소식지 뒤로 (index 6)
      'sec-footer'
    ];

    let isScrolling = false;       // 스냅 이동 중 여부 (중복 이벤트 방지)
    const SCROLL_COOLDOWN = 900;   // 다음 스냅까지 대기 시간(ms) — 애니메이션 완료 고려
    const GNB_HEIGHT = 72;         // GNB 높이

    // 현재 가장 많이 보이는 섹션 인덱스 계산
    function getCurrentSectionIndex() {
      const viewMid = window.scrollY + window.innerHeight / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      SNAP_SECTIONS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const mid = top + el.offsetHeight / 2;
        const dist = Math.abs(viewMid - mid);
        if (dist < bestDist) { bestDist = dist; bestIdx = idx; }
      });
      return bestIdx;
    }

    // 목표 섹션으로 스냅 이동
    function snapToSection(idx) {
      if (idx < 0 || idx >= SNAP_SECTIONS.length) return;
      const el = document.getElementById(SNAP_SECTIONS[idx]);
      if (!el) return;

      const targetTop = el.getBoundingClientRect().top + window.scrollY;
      // 히어로(첫 섹션)는 헤더 오프셋 없이 맨 위로
      const offset = idx === 0 ? 0 : GNB_HEIGHT;

      isScrolling = true;
      window.scrollTo({ top: targetTop - offset, behavior: 'smooth' });

      setTimeout(() => { isScrolling = false; }, SCROLL_COOLDOWN);
    }

    // 섹션 내부에 스크롤 가능한 요소가 있고 아직 끝에 닿지 않았으면 true
    function isSectionInternallyScrollable(el, direction) {
      // 게시판 테이블, 갤러리, 뉴스레터 그리드, 명예의 전당 뷰 등 내부 스크롤 감지
      const scrollables = el.querySelectorAll('.table-wrap, .gallery-full-container, .newsletter-grid, .hof-full-view');
      for (const s of scrollables) {
        const { scrollTop, scrollHeight, clientHeight } = s;
        if (direction > 0 && scrollTop + clientHeight < scrollHeight - 4) return true;
        if (direction < 0 && scrollTop > 4) return true;
      }
      return false;
    }

    // 휠 이벤트 핸들러
    function onWheel(e) {
      // 메타버스 월드가 활성화된 경우 스냅 비활성화
      const worldContainer = document.getElementById('world-container');
      if (worldContainer && worldContainer.style.display !== 'none') return;

      // 챗봇, 모달 등 오버레이 활성화 시 스냅 비활성화
      const openModal = document.querySelector('.modal-backdrop.open, .lightbox-modal.open');
      if (openModal) return;

      // [v34.16] 챗봇 사이드바 내부 스크롤 시 홈페이지 스냅 스크롤 방지
      const chatbotSidebar = document.getElementById('chatbot-sidebar');
      if (chatbotSidebar && chatbotSidebar.classList.contains('open')) {
        // 이벤트 타겟이 챗봇 사이드바 내부라면 홈페이지 스크롤 로직 중단
        if (chatbotSidebar.contains(e.target)) return;
      }

      const direction = e.deltaY > 0 ? 1 : -1;
      const currentIdx = getCurrentSectionIndex();

      // [순서변경 v34.11] 활동갤러리는 이제 index 6으로 이동 → 6 이상일 때 자연 스크롤 예외 적용
      if (currentIdx >= 6) {
        if (direction > 0) return; // 아래로 갈 때는 무조건 자연 스크롤

        // 위로 갈 때: 현재 위치가 갤러리 최상단보다 아래라면 자연 스크롤로 올라감
        const galleryEl = document.getElementById('sec-gallery');
        if (galleryEl && window.scrollY > galleryEl.offsetTop + 10) {
          return;
        }
      }

      if (isScrolling) {
        e.preventDefault();
        return;
      }

      const currentEl = document.getElementById(SNAP_SECTIONS[currentIdx]);

      // 현재 섹션 내부 스크롤이 아직 남아 있으면 자연 스크롤 허용
      if (currentEl && isSectionInternallyScrollable(currentEl, direction)) return;

      e.preventDefault();
      snapToSection(currentIdx + direction);
    }

    // passive: false 로 등록해야 preventDefault() 가 동작
    window.addEventListener('wheel', onWheel, { passive: false });

    // 외부에서 호출 가능하도록 전역 노출 (smoothScroll 연동)
    window.snapToSectionById = function (id) {
      const idx = SNAP_SECTIONS.indexOf(id);
      if (idx >= 0) snapToSection(idx);
    };
  })();





  // [v34.0] 활동갤러리 카테고리 버튼 렌더러 (순서 최적화: loadHomepageData보다 위로 이동)
  const GALLERY_CATEGORIES = ['전체', '일상생활', '교육/재활', '야외활동', '행사/이벤트', '나눔/소통'];
  window.currentGalleryCategory = GALLERY_CATEGORIES[0]; // '전체'로 초기화

  function renderGalleryCategoryButtons() {
    const navTarget = document.getElementById('gallery-nav-target');
    if (!navTarget) return;

    let html = '';
    GALLERY_CATEGORIES.forEach(cat => {
      // [v34.13] 문자열 공백 제거 후 비교 (안정성 강화)
      const activeClass = (cat.trim() === window.currentGalleryCategory.trim()) ? 'active' : '';
      html += `<button class="a-nav-btn ${activeClass}" onclick="switchGalleryCategory('${cat}')">${cat}</button>`;
    });
    navTarget.innerHTML = html;
  }

  function switchGalleryCategory(cat) {
    window.currentGalleryCategory = cat;
    renderGalleryCategoryButtons(); // 버튼 상태 업데이트

    const searchInput = document.getElementById('gallery-search-input');
    if (searchInput) searchInput.value = '';

    filterGallery();
  }

  // 애니메이션 관찰자 (섹션 페이드인)
  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  function loadHomepageData() {
    // [v34.0] 갤러리/공지사항 카테고리 버튼 초기화 (데이터 로드 전 선제 렌더링)
    if (typeof renderGalleryCategoryButtons === 'function') renderGalleryCategoryButtons();
    if (typeof renderNoticeCategoryButtons === 'function') renderNoticeCategoryButtons();

    // 1. 페이지 로드 애니메이션 등록
    document.querySelectorAll('.page-section').forEach(sec => animObserver.observe(sec));
    const overlayContent = document.querySelector('.overlay-content');
    if (overlayContent) setTimeout(() => overlayContent.classList.add('fade-visible'), 100);

    // 2. 공지사항 / 갤러리 / 전자소식지 로드 (스피너 없이 배경에서 로드)
    if (typeof google !== 'undefined' && google.script) {
      google.script.run.withSuccessHandler(renderNotices).getNoticeList();
      google.script.run.withSuccessHandler(initGallery).getGalleryImages();
      google.script.run.withSuccessHandler(renderNewsletter).getNewsletterList();
      google.script.run.withSuccessHandler(renderAboutUs).getAboutUsList();
      google.script.run.withSuccessHandler(renderPrograms).getProgramsList();
      google.script.run.withSuccessHandler(renderHallOfFame).getHallOfFameList(); // [명예의전당 로드]
    }
  }

  // ── [신규] 명예의 전당 렌더링 (v33.0)
  let currentHofCategory = null;
  let allHofData = null;
  let currentHofIdx = 0; // [v33.0] 애니메이션 방향 판별용

  function renderHallOfFame(data) {
    if (!data) return;
    allHofData = data;

    const navTarget = document.getElementById('hof-nav-target');
    if (!navTarget) return;

    // 카테고리 탭 생성 (J열 분류 기반)
    let navHtml = '';
    const categories = data.categories || [];

    // 기본적으로 첫 번째 카테고리 선택
    if (!currentHofCategory && categories.length > 0) {
      currentHofCategory = categories[0];
      currentHofIdx = 0;
    }

    categories.forEach((cat, idx) => {
      const activeClass = (cat === currentHofCategory) ? 'active' : '';
      navHtml += `<button class="a-nav-btn ${activeClass}" onclick="switchHof('${cat}', ${idx})">${cat}</button>`;
    });
    navTarget.innerHTML = navHtml;

    // 메인 뷰 렌더링
    updateHofView();
  }

  function switchHof(category, newIdx) {
    currentHofIdx = newIdx;
    currentHofCategory = category;

    // 1. 버튼 활성화 상태 업데이트
    const btns = document.querySelectorAll('#hof-nav-target .a-nav-btn');
    btns.forEach((btn, i) => btn.classList.toggle('active', i === newIdx));

    // 2. 데이터 즉시 업데이트 (애니메이션 삭제)
    updateHofView();
  }

  function updateHofView() {
    const mainView = document.getElementById('hof-main-view');
    if (!mainView || !allHofData) return;

    // [v33.3] 국장님 오더: 기업 4열(이미지), 개인 3열(이름만) 분기
    const filtered = allHofData.allItems.filter(item => item.category === currentHofCategory);
    const isIndividual = currentHofCategory.includes('개인') || currentHofCategory.includes('정기');
    const colCount = isIndividual ? 9 : 4;

    let html = `<div class="hof-ticker-container cols-${colCount}" id="hof-grid-grid">`;

    if (filtered.length === 0) {
      html += `<p style="grid-column: span ${colCount}; text-align:center; padding:100px; color:#888;">등록된 데이터가 없습니다.</p>`;
    } else {
      for (let col = 0; col < colCount; col++) {
        const colItems = filtered.filter((_, idx) => idx % colCount === col);

        if (colItems.length === 0) {
          html += `<div class="hof-ticker-track track-${col + 1}"></div>`;
          continue;
        }

        // 무한 루프 렌더링용 복제 (개인은 더 촘촘하게)
        let displayItems = [...colItems];
        while (displayItems.length < (isIndividual ? 15 : 10)) {
          displayItems = [...displayItems, ...colItems];
        }
        displayItems = [...displayItems, ...displayItems];

        // [v33.4] 국장님 오더: 개인 후원자 배경 이미지 5종 (Thumbnail 방식으로 안정성 강화)
        const nameBgs = [
          'https://drive.google.com/thumbnail?id=1z1tiTy4bVmU70X2OGpHe6wE4QInVh-uY&sz=w1000',
          'https://drive.google.com/thumbnail?id=1_wkRywF7IpOK8f7sPpV13as4G-Spzw4h&sz=w1000',
          'https://drive.google.com/thumbnail?id=1163EvMgfYMzcikn4P2DnACsyGlh1J3aL&sz=w1000',
          'https://drive.google.com/thumbnail?id=1pIdz3-ilr17PIKVUv2ACMbtlpwsRMSUK&sz=w1000',
          'https://drive.google.com/thumbnail?id=1kbVPj4uxkJglNQq7vpEw6ZnLPKwdOpzv&sz=w1000'
        ];

        html += `<div class="hof-ticker-track track-${col + 1}">`;
        displayItems.forEach((item, idx) => {
          if (isIndividual) {
            // 개인 후원자: 이름 + 랜덤 배경 (인덱스 기반 분산)
            const bgUrl = nameBgs[(idx + col) % nameBgs.length];
            html += `<div class="hof-ticker-item name-only" style="background-image: url('${bgUrl}');">${escapeChatHtml_(item.name)}</div>`;
          } else {
            // 기업 후원자: 이미지 카드 노출
            const linkAttr = item.link ? `onclick="window.open('${item.link}', '_blank')"` : '';
            const logoUrl = item.logoUrl || 'https://via.placeholder.com/300x150?text=Lighthouse';
            html += `
              <div class="hof-ticker-item" ${linkAttr}>
                <img src="${escapeChatHtml_(logoUrl)}" alt="${escapeChatHtml_(item.name)}">
              </div>
            `;
          }
        });
        html += `</div>`;
      }
    }

    html += `</div>`;
    mainView.innerHTML = html;
  }

  // ── 갤러리 데이터 및 더보기 상태
  let ALL_GALLERY_DATA = [];
  let FILTERED_GALLERY_DATA = [];
  let galleryItemsToShow = 20;

  function initGallery(data) {
    ALL_GALLERY_DATA = data || [];
    FILTERED_GALLERY_DATA = [...ALL_GALLERY_DATA];
    renderGallery();
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    const moreBtnContainer = document.getElementById('gallery-more-container');
    if (!grid) return;

    if (FILTERED_GALLERY_DATA.length === 0) {
      grid.innerHTML = `
        <div class="no-result-container">
          <p>검색 결과가 없거나 등록된 사진이 없습니다.</p>
          <small>다른 검색어를 입력해 보세요.</small>
        </div>
      `;
      if (moreBtnContainer) moreBtnContainer.style.display = 'none';
      return;
    }

    const itemsToDisplay = FILTERED_GALLERY_DATA.slice(0, galleryItemsToShow);
    let html = '';

    const now = new Date(); // [신규] 시간 비교용 현재 시간

    itemsToDisplay.forEach((item, idx) => {
      let titleSafe = item.name ? item.name.replace(/'/g, "\\'") : '';
      let dateSafe = item.date ? item.date.replace(/'/g, "\\'") : '';

      // [신규] 24시간 내 등록(NEW) 뱃지 로직
      let isNewGallery = false;
      if (item.date) {
        const postDate = new Date(item.date);
        const diff = now - postDate;
        // 등록일 기준 7일(일주일) 이내면 true
        if (diff > 0 && diff < 7 * 24 * 60 * 60 * 1000) {
          isNewGallery = true;
        }
      }
      const newBadgeHtml = isNewGallery ? '<div class="gallery-new-badge">NEW</div>' : '';

      html += `
        <div class="gallery-item" onclick="openLightbox('${item.url}', '${titleSafe}', '${dateSafe}', ${idx})">
          ${newBadgeHtml}
          <img src="${item.url}" loading="lazy" alt="Gallery Image">
          <div class="gallery-overlay">
            <div class="gallery-title-text">${escapeChatHtml_(item.name)}</div>
            <div class="gallery-date-text">${escapeChatHtml_(item.date)}</div>
          </div>
        </div>
      `;
    });

    grid.innerHTML = html;

    // 더보기 버튼 노출 여부 결정
    if (moreBtnContainer) {
      if (galleryItemsToShow < FILTERED_GALLERY_DATA.length) {
        moreBtnContainer.style.display = 'block';
      } else {
        moreBtnContainer.style.display = 'none';
      }
    }
  }

  function loadMorePhotos() {
    galleryItemsToShow += 20;
    renderGallery();
  }

  function filterGallery() {
    const keyword = (document.getElementById('gallery-search-input').value || '').toLowerCase().trim();
    galleryItemsToShow = 20; // 검색 시 처음부터 다시 보여줌

    let baseData = [...ALL_GALLERY_DATA];

    // [v34.4] 카테고리 필터 (H열 기준)
    if (window.currentGalleryCategory && window.currentGalleryCategory !== '전체') {
      baseData = baseData.filter(item => (item.category || '').includes(window.currentGalleryCategory));
    }

    if (!keyword) {
      FILTERED_GALLERY_DATA = baseData;
    } else {
      FILTERED_GALLERY_DATA = baseData.filter(item => {
        const title = (item.name || '').toLowerCase();
        const date = (item.date || '').toLowerCase();
        return title.includes(keyword) || date.includes(keyword);
      });
    }
    renderGallery();
  }

  /* 카테고리 렌더러 이동됨 */

  // [v34.0] GNB 메가메뉴 전용 명예의 전당 이름으로 찾기
  function switchHofByName(catName) {
    if (!allHofData || !allHofData.categories) return;
    const targetIdx = allHofData.categories.findIndex(c => c.includes(catName));
    if (targetIdx > -1) {
      switchHof(allHofData.categories[targetIdx], targetIdx);
    }
  }

  // [v34.0] GNB 메가메뉴 전용 프로그램 전환
  function switchProgram(idx) {
    if (typeof window.switchPrograms === 'function') {
      window.switchPrograms(idx);
    }
  }

  // ── 기관소개 렌더링 (v27.0 - 프리미엄 슬라이더)
  let currentAboutIndex = 0;
  window._aboutData = []; // GNB 드롭다운 연동용

  function renderAboutUs(data) {
    const container = document.getElementById('about-us-content');
    if (!container) return;
    if (!data || data.length === 0) {
      container.innerHTML = '<p style="padding:60px; color:#888; text-align:center;">등록된 기관소개 내용이 없습니다.</p>';
      return;
    }

    window._aboutData = data; // 탭 연동용 전역 저장

    // 1. 탭 네비게이션 버튼 생성 (target div 가 있으면 거기에)
    const navTarget = document.getElementById('about-nav-target');
    let navHtml = '';
    data.forEach((item, idx) => {
      navHtml += `<button class="a-nav-btn ${idx === currentAboutIndex ? 'active' : ''}" onclick="switchAbout(${idx})">${escapeChatHtml_(item.title)}</button>`;
    });

    if (navTarget) navTarget.innerHTML = navHtml;

    // 2. 슬라이더 윈도우 생성
    let sliderHtml = `
      <div class="about-window">
        <div id="about-slider" class="about-slider">
    `;

    data.forEach((item, idx) => {
      let imageUrl = item.imageUrl ? item.imageUrl.trim() : '';
      let isEmbed = false;

      // URL 파싱 (canva / drive)
      if (imageUrl.includes('canva.link/')) {
        const m = imageUrl.match(/canva\.link\/([-\w]+)/);
        if (m) imageUrl = "https://www.canva.com/design/" + m[1] + "/view?embed";
        isEmbed = true;
      } else if (imageUrl.includes('drive.google.com')) {
        const m = imageUrl.match(/[-\w]{25,}/);
        if (m) imageUrl = "https://drive.google.com/thumbnail?id=" + m[0] + "&sz=w1200";
      } else if (imageUrl.includes('canva.com') || imageUrl.includes('/view?embed')) {
        isEmbed = true;
      }

      let mediaHtml = '';
      if (imageUrl) {
        if (isEmbed) {
          mediaHtml = `<div class="a-media-frame about-iframe-wrap"><iframe src="${imageUrl}" allowfullscreen="allowfullscreen" allow="fullscreen"></iframe></div>`;
        } else {
          mediaHtml = `<div class="a-media-frame"><img src="${imageUrl}"></div>`;
        }
      }

      // 텍스트 내용 (이미지 아래 표시)
      const textHtml = item.content
        ? `<div class="a-card-text">${item.content}</div>`
        : '';

      const subId = 'about-' + (item.title || '').replace(/\s+/g, '');
      sliderHtml += `
        <div id="${subId}" class="about-slide ${idx === currentAboutIndex ? 'active' : ''}">
          <div class="a-card-content">
            ${mediaHtml}
            ${textHtml}
          </div>
        </div>
      `;
    });

    sliderHtml += `</div></div>`;
    container.innerHTML = (navTarget ? '' : `<div class="about-nav">${navHtml}</div>`) + sliderHtml;

    // 초기 배치
    setTimeout(() => {
      switchAbout(currentAboutIndex);
      window.removeEventListener('resize', reCenterAbout);
      window.addEventListener('resize', reCenterAbout);
    }, 200);
  }

  function reCenterAbout() {
    switchAbout(currentAboutIndex);
  }

  // 슬라이드 전환 로직
  function switchAbout(index) {
    const slides = document.querySelectorAll('.about-slide');
    const btns = document.querySelectorAll('.a-nav-btn');
    if (slides.length === 0) return;

    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    currentAboutIndex = index;

    btns.forEach((btn, i) => btn.classList.toggle('active', i === index));
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  }

  function moveAbout(delta) {
    switchAbout(currentAboutIndex + delta);
  }

  // GNB 드롭다운 연동 — 해당 탭으로 스크롤 + 슬라이드 전환
  function scrollToAboutTab(titleKey) {
    smoothScroll('sec-about');
    const doSwitch = () => {
      if (!window._aboutData || window._aboutData.length === 0) return;
      const idx = window._aboutData.findIndex(item =>
        (item.title || '').replace(/\s+/g, '') === titleKey.replace(/\s+/g, '')
      );
      if (idx >= 0) switchAbout(idx);
    };
    // 스크롤 후 약간 지연하여 슬라이드 전환
    setTimeout(doSwitch, 400);
  }

  /**
   * [v31.0] 공지사항 페이지네이션 렌더러 (9단위 블록 방식)
   * 국장님 오더: 그룹당 9개 페이지 노출 + 좌우 화살표 9칸 이동
   */
  function renderNoticePagination(totalItems) {
    const wrap = document.getElementById('notice-pagination');
    if (!wrap) return;

    const totalPages = Math.ceil(totalItems / noticeItemsPerPage);
    if (totalPages <= 1) {
      wrap.innerHTML = '';
      return;
    }

    // 9개 단위의 블록 계산
    const PAGE_BLOCK_SIZE = 9;
    const currentBlock = Math.floor((noticeCurrentPage - 1) / PAGE_BLOCK_SIZE);
    const startPage = currentBlock * PAGE_BLOCK_SIZE + 1;
    const endPage = Math.min(startPage + PAGE_BLOCK_SIZE - 1, totalPages);

    let html = '<div class="pagination-inner" style="display:flex; align-items:center; gap:5px;">';

    // [이전] 버튼
    if (startPage > 1) {
      html += `<button class="page-btn arrow" onclick="changeNoticePage(${startPage - 1})">◀</button>`;
    }

    // [숫자] 버튼
    for (let i = startPage; i <= endPage; i++) {
      const activeClass = (i === noticeCurrentPage) ? 'active' : '';
      html += `<button class="page-btn num ${activeClass}" onclick="changeNoticePage(${i})">${i}</button>`;
    }

    // [다음] 버튼
    if (endPage < totalPages) {
      html += `<button class="page-btn arrow" onclick="changeNoticePage(${endPage + 1})">▶</button>`;
    }

    html += '</div>';
    wrap.innerHTML = html;
  }

  function changeNoticePage(p) {
    noticeCurrentPage = p;
    displayNoticePage(p);
    // 페이지 변경 시 섹션 상단으로 부드럽게 스크롤 (필요시)
    // const sec = document.getElementById('sec-notices');
    // if(sec) sec.scrollIntoView({ behavior: 'smooth' });
  }

  // ── 프로그램 렌더링 (v26.0)
  // ── 프로그램 렌더링 (v26.0 - 프리미엄 슬라이더)
  let currentProgramIndex = 0;

  function renderPrograms(data) {
    const container = document.getElementById('programs-content');
    if (!container) return;
    if (!data || data.length === 0) {
      container.innerHTML = '<p style="padding:60px; color:#888; text-align:center;">등록된 프로그램 내용이 없습니다.</p>';
      return;
    }

    // 1. 네비게이션 버튼 생성 (상단 중앙 타겟 전용)
    const navTarget = document.getElementById('programs-nav-target');
    let navHtml = '';
    data.forEach((item, idx) => {
      navHtml += `<button class="p-nav-btn ${idx === currentProgramIndex ? 'active' : ''}" onclick="switchProgram(${idx})">${escapeChatHtml_(item.title)}</button>`;
    });

    if (navTarget) navTarget.innerHTML = navHtml;

    // 2. 슬라이더 윈도우 및 슬라이더 생성
    let sliderHtml = `
      <div class="programs-window">
        <div class="p-arrow prev" onclick="moveProgram(-1)">‹</div>
        <div class="p-arrow next" onclick="moveProgram(+1)">›</div>
        <div id="programs-slider" class="programs-slider">
    `;

    data.forEach((item, idx) => {
      let imageUrl = item.imageUrl ? item.imageUrl.trim() : '';
      let isEmbed = false;

      if (imageUrl.includes('canva.link/')) {
        const canvaCodeMatch = imageUrl.match(/canva\.link\/([-\w]+)/);
        if (canvaCodeMatch) imageUrl = "https://www.canva.com/design/" + canvaCodeMatch[1] + "/view?embed";
        isEmbed = true;
      } else if (imageUrl.includes('drive.google.com')) {
        const driveIdMatch = imageUrl.match(/[-\w]{25,}/);
        if (driveIdMatch) imageUrl = "https://drive.google.com/thumbnail?id=" + driveIdMatch[0] + "&sz=w1200";
      } else if (imageUrl.includes('canva.com') || imageUrl.includes('/view?embed')) {
        isEmbed = true;
      }

      let mediaHtml = '';
      if (imageUrl) {
        if (isEmbed) {
          mediaHtml = `<div class="p-media-frame about-iframe-wrap"><iframe src="${imageUrl}" allowfullscreen="allowfullscreen" allow="fullscreen"></iframe></div>`;
        } else {
          mediaHtml = `<div class="p-media-frame"><img src="${imageUrl}" style="width:100%; display:block;"></div>`;
        }
      }

      const subId = 'program-' + (item.title || '').replace(/\s+/g, '');
      sliderHtml += `
        <div id="${subId}" class="program-slide ${idx === currentProgramIndex ? 'active' : ''}">
          <div class="p-card-content">
            <div class="p-card-info">
              <h3 class="p-card-title">${escapeChatHtml_(item.title)}</h3>
            </div>
            <div class="p-card-media">
              ${mediaHtml}
            </div>
            <div class="p-card-info">
              <div class="p-card-desc">${item.content}</div>
            </div>
          </div>
        </div>
      `;
    });

    sliderHtml += `</div></div>`;
    container.innerHTML = sliderHtml;

    // 초기 정렬 (중앙 배치)
    setTimeout(() => {
      switchProgram(currentProgramIndex);
      // 창 크기 조절 시 리밸런싱
      window.removeEventListener('resize', reCenterSlider);
      window.addEventListener('resize', reCenterSlider);
    }, 200);
  }

  function reCenterSlider() {
    switchProgram(currentProgramIndex);
  }

  // 슬라이드 전환 로직
  function switchProgram(index) {
    const slides = document.querySelectorAll('.program-slide');
    const btns = document.querySelectorAll('.p-nav-btn');
    if (slides.length === 0) return;

    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;

    currentProgramIndex = index;

    btns.forEach((btn, i) => btn.classList.toggle('active', i === index));
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  }

  function moveProgram(delta) {
    switchProgram(currentProgramIndex + delta);
  }


  // ── 공지사항 데이터 및 페이지네이션 상태
  let ALL_NOTICES_DATA = [];
  let noticeCurrentPage = 1;
  const NOTICE_PAGE_SIZE = 11;

  function renderNotices(data) {
    const tbody = document.getElementById('notice-tbody');
    if (!tbody) return;
    if (!data || data.length === 0) {
      let html = '<tr><td colspan="5" class="loading-cell" style="padding:40px;">등록된 공지사항이 없습니다.</td></tr>';
      const emptyRowsCount = NOTICE_PAGE_SIZE - 1;
      for (let i = 0; i < emptyRowsCount; i++) {
        html += `
          <tr style="cursor: default;">
            <td style="color:rgba(255,255,255,0.1);">-</td>
            <td style="color:rgba(255,255,255,0.1);">-</td>
            <td></td>
            <td style="color:rgba(255,255,255,0.1);">-</td>
            <td style="color:rgba(255,255,255,0.1);">-</td>
          </tr>
        `;
      }
      tbody.innerHTML = html;
      document.getElementById('notice-pagination').innerHTML = '';
      return;
    }

    // [정렬 로직] 중요공지(isPinned) true인 것을 최상단으로, 그 다음은 날짜 역순(num 기준)
    const sortedData = [...data].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.num - a.num; // 동일 조건이면 num(최신행)이 큼 = 위로
    });

    ALL_NOTICES_DATA = sortedData;
    currentNoticeCategory = NOTICE_CATEGORIES[0]; // '전체'로 초기화 강제 (배열 참조)

    // [v28.0] 공지사항 카테고리 버튼 생성
    renderNoticeCategoryButtons();

    FILTERED_NOTICES_DATA = [...ALL_NOTICES_DATA]; // 초기 필터용 데이터 설정
    displayNoticePage(1);

    // [v30.0] 평택대 스타일 이미지 팝업 엔진 실행 (독립 연동)
    initMainNoticePopup();
  }

  // [v28.0] 공지사항 카테고리 버튼 렌더러
  const NOTICE_CATEGORIES = ['전체', '채용공고', '입찰/계약', '운영/행정', '교육/프로그램', '소식/홍보'];
  let currentNoticeCategory = NOTICE_CATEGORIES[0]; // '전체'로 초기화
  function renderNoticeCategoryButtons() {
    const navTarget = document.getElementById('notice-nav-target');
    if (!navTarget) return;

    let html = '';
    NOTICE_CATEGORIES.forEach(cat => {
      // [v34.13] 문자열 공백 제거 후 비교 (안정성 강화)
      const activeClass = (cat.trim() === currentNoticeCategory.trim()) ? 'active' : '';
      html += `<button class="a-nav-btn ${activeClass}" onclick="switchNoticeCategory('${cat}')">${cat}</button>`;
    });
    navTarget.innerHTML = html;
  }

  function switchNoticeCategory(cat) {
    currentNoticeCategory = cat;
    renderNoticeCategoryButtons();
    filterNotices(); // 카테고리 변경 시 필터 즉시 적용
  }

  // [v28.0] 공지사항 검색 필터 (카테고리 + 검색어 병합)
  let FILTERED_NOTICES_DATA = [];
  function filterNotices() {
    const searchInput = document.getElementById('notice-search-input');
    const keyword = (searchInput ? searchInput.value : '').toLowerCase().trim();

    FILTERED_NOTICES_DATA = ALL_NOTICES_DATA.filter(item => {
      // 1. 카테고리 필터 (C열 'type' 필드 기준)
      const matchCategory = (currentNoticeCategory === '전체') || (item.type === currentNoticeCategory);

      // 2. 검색어 필터
      const matchKeyword = !keyword ||
        (item.title || '').toLowerCase().includes(keyword) ||
        (item.content || '').toLowerCase().includes(keyword);

      return matchCategory && matchKeyword;
    });

    noticeCurrentPage = 1;
    displayNoticePage(1);
  }

  function displayNoticePage(page) {
    noticeCurrentPage = page;
    const tbody = document.getElementById('notice-tbody');
    if (!tbody) return;

    const start = (page - 1) * NOTICE_PAGE_SIZE;
    const end = start + NOTICE_PAGE_SIZE;
    const pagedData = FILTERED_NOTICES_DATA.slice(start, end);

    if (pagedData.length === 0) {
      let html = '<tr><td colspan="5" style="padding:40px; color:#888;">검색 결과가 없습니다.</td></tr>';
      // [v34.4] 결과가 0개여도 높이 고정 (1칸은 안내문구, 나머지 10칸 빈칸)
      const emptyRowsCount = NOTICE_PAGE_SIZE - 1;
      for (let i = 0; i < emptyRowsCount; i++) {
        html += `
          <tr style="cursor: default;">
            <td style="color:rgba(255,255,255,0.1);">-</td>
            <td style="color:rgba(255,255,255,0.1);">-</td>
            <td></td>
            <td style="color:rgba(255,255,255,0.1);">-</td>
            <td style="color:rgba(255,255,255,0.1);">-</td>
          </tr>
        `;
      }
      tbody.innerHTML = html;
      return;
    }

    let html = '';
    const now = new Date();

    pagedData.forEach((item, idx) => {
      const realIdx = ALL_NOTICES_DATA.indexOf(item); // 현재 페이지 내 인덱스를 전체 배열 기준 인덱스로 변환
      const isUrgent = item.type === '긴급' || item.isPinned;
      const rowClass = item.isPinned ? 'notice-important-row' : '';
      const colorStyle = 'color: #333333;'; // 국장님 오더: Bright Mode 적용에 맞춰 구분열(카테고리) 텍스트를 검정 계열로 통일

      // [NEW] 정확한 7일(일주일) 체크
      let isNewPost = false;
      if (item.date) {
        const postDate = new Date(item.date);
        const diff = now - postDate;
        if (diff > 0 && diff < 7 * 24 * 60 * 60 * 1000) isNewPost = true;
      }

      // 중요공지 및 NEW 뱃지 조합
      const pinnedTag = item.isPinned ? '<span class="badge-important">중요</span>' : '';
      const newTag = isNewPost ? '<span class="badge-new">NEW</span>' : '';

      html += `
        <tr class="${rowClass}" onclick="openNoticeDetail(${realIdx})">
          <td>${item.isPinned ? '📌' : escapeChatHtml_(item.num)}</td>
          <td><span class="category-badge" style="${colorStyle}">${escapeChatHtml_(item.type)}</span></td>
          <td style="text-align:left; padding-left:15px;">
            ${pinnedTag}${escapeChatHtml_(item.title)}${newTag}
          </td>
          <td>${escapeChatHtml_(String(item.date || '').split(' ')[0])}</td>
          <td>${item.attachment ? '<span class="badge-file">FILE</span>' : '-'}</td>
        </tr>
      `;
    });

    // [v34.4] 국장님 오더: 데이터가 11개(NOTICE_PAGE_SIZE) 미만일 경우 빈 행을 추가하여 표 높이 고정 유지
    const emptyRowsCount = NOTICE_PAGE_SIZE - pagedData.length;
    for (let i = 0; i < emptyRowsCount; i++) {
      html += `
        <tr style="cursor: default;">
          <td style="color:rgba(255,255,255,0.1);">-</td>
          <td style="color:rgba(255,255,255,0.1);">-</td>
          <td></td>
          <td style="color:rgba(255,255,255,0.1);">-</td>
          <td style="color:rgba(255,255,255,0.1);">-</td>
        </tr>
      `;
    }

    tbody.innerHTML = html;
    renderNoticePagination();
  }

  /**
   * [v31.1] 공지사항 페이지네이션 렌더러 (9단위 블록 방식)
   * 국장님 오더: 그룹당 9개 페이지 노출 + 좌우 화살표 9칸 이동
   */
  function renderNoticePagination() {
    const paginContainer = document.getElementById('notice-pagination');
    if (!paginContainer) return;

    const totalPages = Math.ceil(FILTERED_NOTICES_DATA.length / NOTICE_PAGE_SIZE);
    if (totalPages <= 1) {
      paginContainer.innerHTML = '';
      return;
    }

    // 9개 단위의 블록 계산
    const PAGE_BLOCK_SIZE = 9;
    const currentBlock = Math.floor((noticeCurrentPage - 1) / PAGE_BLOCK_SIZE);
    const startPage = currentBlock * PAGE_BLOCK_SIZE + 1;
    const endPage = Math.min(startPage + PAGE_BLOCK_SIZE - 1, totalPages);

    let html = '<div class="pagination-inner" style="display:flex; align-items:center; justify-content:center; gap:8px;">';

    // [이전] 버튼 (◀)
    if (startPage > 1) {
      html += `<button class="page-num-btn arrow" onclick="displayNoticePage(${startPage - 1})">◀</button>`;
    }

    // [숫자] 버튼
    for (let i = startPage; i <= endPage; i++) {
      const activeClass = (i === noticeCurrentPage) ? 'active' : '';
      html += `<button class="page-num-btn ${activeClass}" onclick="displayNoticePage(${i})">${i}</button>`;
    }

    // [다음] 버튼 (▶)
    if (endPage < totalPages) {
      html += `<button class="page-num-btn arrow" onclick="displayNoticePage(${endPage + 1})">▶</button>`;
    }

    html += '</div>';
    paginContainer.innerHTML = html;
  }

  // 공지 첨부파일: 한 셀에 링크가 여러 개면 모두 표시하고, 드라이브 파일은 실제 파일 이름으로 다운로드 링크를 만든다.
  function renderNoticeAttachments(attachEl, raw) {
    attachEl.innerHTML = '';
    const urls = String(raw || '').split(/[\s,;]+/).filter(function (u) { return /^https?:/i.test(u); });
    if (!urls.length) return;
    const hr = document.createElement('hr');
    hr.style.cssText = 'margin:20px 0; border-color:#eee';
    attachEl.appendChild(hr);
    const token = String(Date.now()) + Math.random();
    attachEl.dataset.token = token;
    const links = [];
    const ids = [];
    urls.forEach(function (u, i) {
      const m = u.match(/\/d\/([-\w]{20,})/) || u.match(/[?&]id=([-\w]{20,})/);
      const id = (m && u.indexOf('drive.google.com') >= 0) ? m[1] : '';
      const isImg = /\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(u) || u.indexOf('lh3.googleusercontent') >= 0;
      if (isImg) {
        const img = document.createElement('img');
        img.src = u;
        img.style.cssText = 'max-width:100%; border-radius:12px; margin-top:10px; display:block;';
        attachEl.appendChild(img);
        return;
      }
      const a = document.createElement('a');
      a.href = id ? ('https:\/\/drive.google.com/uc?export=download&id=' + id) : u;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.cssText = 'display:block; color:var(--jh-blue); font-weight:700; margin:6px 0; word-break:break-all;';
      a.textContent = urls.length > 1 ? ('📎 첨부파일 ' + (i + 1)) : '📎 첨부 파일 다운로드';
      attachEl.appendChild(a);
      if (id) { links.push({ id: id, a: a }); ids.push(id); }
    });
    if (!ids.length) return;
    try {
      google.script.run.withSuccessHandler(function (names) {
        if (attachEl.dataset.token !== token || !names) return;
        links.forEach(function (l) { if (names[l.id]) l.a.textContent = '📎 ' + names[l.id]; });
      }).getAttachmentNames(ids);
    } catch (e) { /* 이름 조회 실패 시 기본 문구 유지 */ }
  }

  // 공지 상세 팝업 열기
  function openNoticeDetail(idx) {
    const item = ALL_NOTICES_DATA[idx];
    if (!item) return;
    const modal = document.getElementById('noticeDetailModal');
    if (!modal) return;
    document.getElementById('nDetail-title').innerText = item.title || '제목 없음';
    document.getElementById('nDetail-meta').innerText = '구분: ' + (item.type || '-') + ' | 게시일: ' + (item.date || '-');
    document.getElementById('nDetail-content').innerText = item.content || '상세 내용이 없습니다.';
    const attachEl = document.getElementById('nDetail-attachment');
    if (item.attachment && item.attachment !== 'null') { renderNoticeAttachments(attachEl, item.attachment); } else { attachEl.innerHTML = ''; }
    openModal('noticeDetailModal');
  }

  /* [이전 renderGallery 함수는 제거됨 - 상단 initGallery/renderGallery로 통합됨] */

  // [전자소식지] 렌더링 (세로형 그리드 방식 복구)
  let ALL_NEWSLETTER_DATA = [];
  function renderNewsletter(data) {
    if (data) ALL_NEWSLETTER_DATA = data;
    renderNewsletterUI();
  }

  function renderNewsletterUI() {
    const grid = document.getElementById('newsletter-grid');
    if (!grid) return;

    if (ALL_NEWSLETTER_DATA.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1; color:#888; padding:100px; text-align:center;">등록된 전자소식지가 없습니다.</div>';
      return;
    }

    let html = '';
    ALL_NEWSLETTER_DATA.forEach(item => {
      let thumbUrl = item.thumbUrl || '';
      if (thumbUrl.includes('drive.google.com')) {
        const idMatch = thumbUrl.match(/[-\w]{25,}/);
        if (idMatch) thumbUrl = "https://drive.google.com/thumbnail?id=" + idMatch[0] + "&sz=w600";
      }

      html += `
        <a class="newsletter-card" href="${item.link || '#'}" target="_blank">
          <div class="newsletter-thumb">
            <img src="${escapeChatHtml_(thumbUrl)}" alt="${escapeChatHtml_(item.title)}" loading="lazy">
            <div class="newsletter-overlay"><span class="nl-view-btn">VIEW</span></div>
          </div>
          <div class="newsletter-info">
            <div class="newsletter-title" title="${escapeChatHtml_(item.title)}">${escapeChatHtml_(item.title)}</div>
            <div class="newsletter-date">${escapeChatHtml_(item.date)}</div>
          </div>
        </a>
      `;
    });
    grid.innerHTML = html;
  }

  // ── [신규] 챗봇 기능 로직
  function toggleChatbot() {
    const sidebar = document.getElementById('chatbot-sidebar');
    if (sidebar) sidebar.classList.toggle('open');
  }

  // [국장님 오더] 챗봇 창 외부 클릭 시 닫기
  window.addEventListener('mousedown', function (e) {
    const sidebar = document.getElementById('chatbot-sidebar');
    const trigger = document.getElementById('chatbot-trigger');

    // 사이드바가 열려있고, 클릭한 대상이 사이드바 내부가 아니며, 트리거 버튼도 아닐 때 닫기
    if (sidebar && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && !trigger.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    }
  });

  function sendChatMessage() {
    const input = document.getElementById('chatbot-input');
    const msg = input.value.trim();
    if (!msg) return;

    appendChat('user', msg);
    input.value = '';

    // [국장님 오더] 백엔드 AI 연동 (지침서 기반 답변 + 생각 중 인디케이터)
    const loadingId = 'bot-loading-' + Date.now();
    const typingIndicator = `
      <div id="${loadingId}" class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    appendChat('bot', typingIndicator, true); // 세 번째 인자로 로딩 여부 전달

    google.script.run
      .withSuccessHandler(function (response) {
        const loadingEl = document.getElementById(loadingId);
        if (loadingEl) {
          const bubble = loadingEl.parentElement;
          bubble.classList.remove('loading-bubble'); // 로딩 클래스 제거
          bubble.innerHTML = renderBotHtml_(response);
        }
      })
      .withFailureHandler(function (err) {
        const loadingEl = document.getElementById(loadingId);
        if (loadingEl) {
          const bubble = loadingEl.parentElement;
          bubble.classList.remove('loading-bubble'); // 로딩 클래스 제거
          bubble.innerHTML = "죄송합니다. 서비스 연결에 실패했습니다.";
        }
      })
      .processChatbotMessage(msg);
  }

  // 챗봇 표시용: 문자열을 HTML로 해석하지 않도록 먼저 이스케이프한다(챗봇 답변·입력의 코드 실행 차단, 2026-11-24).
  function escapeChatHtml_(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  // 봇 답변: 이스케이프한 뒤 https 링크와 줄바꿈만 살린다.
  function renderBotHtml_(text) {
    let processed = escapeChatHtml_(text);
    // 1. [텍스트](URL) 패턴 (공백/줄바꿈 허용)
    processed = processed.replace(/\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-link">$1</a>');
    // 2. [텍스트: URL] 패턴 (콜론 구분, 공백/줄바꿈 허용)
    processed = processed.replace(/\[([^\]:]+):\s*[\s\n]*(https?:\/\/[^\s\]]+)[\s\n]*\]/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-link">$1</a>');
    // 3. 생 URL 탐지 (앞서 변환된 <a> 태그 제외)
    processed = processed.replace(/(?<!href=")(?<!">)(https?:\/\/[^\s<\]\)\n]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" class="chat-link">$1</a>');
    return processed.replace(/\n/g, '<br>');
  }

  function appendChat(role, text, isLoading = false) {
    const container = document.getElementById('chatbot-messages');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'chat-bubble ' + role + (isLoading ? ' loading-bubble' : '');

    // 로딩 표시는 내부에서 만든 HTML, 나머지는 이스케이프한 뒤 표시(저장형·반사형 XSS 차단)
    let processed;
    if (isLoading) processed = text;
    else if (role === 'bot') processed = renderBotHtml_(text);
    else processed = escapeChatHtml_(text);

    div.innerHTML = processed;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  }

  // 라이트박스 로직
  /* ────────────────────────────────────────────
   * [v36.2] 라이트박스 — 좌우 화살표 탐색 지원
   * FILTERED_GALLERY_DATA 배열을 기준으로 인덱스 이동
   * ──────────────────────────────────────────── */
  let _lbIndex = 0;   // 현재 보여지는 이미지 인덱스

  function openLightbox(url, title, date, indexHint) {
    const modal = document.getElementById('lightbox-modal');
    if (!modal) return;

    // 인덱스 결정: 외부에서 직접 인덱스를 넘기거나, URL로 탐색
    const data = (typeof FILTERED_GALLERY_DATA !== 'undefined' && FILTERED_GALLERY_DATA.length > 0)
      ? FILTERED_GALLERY_DATA : [];

    if (typeof indexHint === 'number') {
      _lbIndex = indexHint;
    } else {
      const found = data.findIndex(d => d.url === url);
      _lbIndex = found >= 0 ? found : 0;
    }

    _lbShowCurrent(data);
    modal.classList.add('open');

    // 키보드 지원 (중복 등록 방지)
    document.removeEventListener('keydown', _lbKeyHandler);
    document.addEventListener('keydown', _lbKeyHandler);
  }

  function _lbShowCurrent(data) {
    if (!data || data.length === 0) return;
    const item = data[_lbIndex];
    if (!item) return;

    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');
    const counter = document.getElementById('lightbox-counter');

    // 이미지 페이드 전환
    if (img) {
      img.style.opacity = '0';
      img.src = item.url;
      img.onload = () => { img.style.opacity = '1'; };
      img.onerror = () => { img.style.opacity = '1'; };
    }
    if (caption) caption.innerText = item.name || '';
    if (counter) counter.innerText = `${_lbIndex + 1} / ${data.length}`;

    // 화살표 활성화 토글
    const btnL = document.querySelector('.lightbox-arrow-left');
    const btnR = document.querySelector('.lightbox-arrow-right');
    if (btnL) btnL.disabled = (_lbIndex === 0);
    if (btnR) btnR.disabled = (_lbIndex === data.length - 1);
  }

  function prevLightbox() {
    const data = (typeof FILTERED_GALLERY_DATA !== 'undefined') ? FILTERED_GALLERY_DATA : [];
    if (_lbIndex > 0) { _lbIndex--; _lbShowCurrent(data); }
  }

  function nextLightbox() {
    const data = (typeof FILTERED_GALLERY_DATA !== 'undefined') ? FILTERED_GALLERY_DATA : [];
    if (_lbIndex < data.length - 1) { _lbIndex++; _lbShowCurrent(data); }
  }

  function _lbKeyHandler(e) {
    if (!document.getElementById('lightbox-modal')?.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevLightbox(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextLightbox(); }
    if (e.key === 'Escape') { closeLightbox(); }
  }

  function closeLightbox() {
    const modal = document.getElementById('lightbox-modal');
    if (modal) modal.classList.remove('open');
    document.removeEventListener('keydown', _lbKeyHandler);
  }

  // 로드 후 데이터 가져오기 실행
  window.addEventListener('DOMContentLoaded', () => {
    loadHomepageData();
  });

  /* ════════════════════════
     [MODAL LOGIC]
  ════════════════════════ */
  function openExitModal() {
    const modal = document.getElementById('meta-exit-modal');
    if (modal) modal.classList.add('open');
  }

  function closeExitModal() {
    const modal = document.getElementById('meta-exit-modal');
    if (modal) modal.classList.remove('open');
  }

  function confirmExit() {
    // [BGM] 퇴장 시 배경음악 정지
    try { BGM.stop(); } catch (e) { console.warn('[BGM] 정지 실패:', e); }

    // [모니터링] 메타버스 퇴장 및 체류시간 로그 기록
    try {
      Monitoring.logMetaverseExit();
    } catch (e) { console.warn("메타버스 퇴장 로깅 오류:", e); }

    // 1. Firebase 실시간 데이터베이스에서 나 자신 제거 (Cleanup)
    if (state.mySessionId && db) {
      db.ref('players/' + state.mySessionId).remove().then(() => {
        // [v25.1] GAS 환경 리로드 문제 해결을 위해 명시적 URL 이동 (국장님 제공 주소)
        const homeUrl = 'https://light4u.kr/'; // GitHub Pages 홈으로 복귀
        if (window.top) {
          window.top.location.href = homeUrl;
        } else {
          location.href = homeUrl;
        }
      }).catch(err => {
        console.error("퇴장 세션 정리 실패:", err);
        const homeUrl = 'https://light4u.kr/'; // GitHub Pages 홈으로 복귀
        if (window.top) window.top.location.href = homeUrl;
        else location.href = homeUrl;
      });
    } else {
      const homeUrl = 'https://light4u.kr/'; // GitHub Pages 홈으로 복귀
      if (window.top) window.top.location.href = homeUrl;
      else location.href = homeUrl;
    }
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('open');

      // [v35.0] 메타버스 진입 포털 루프 및 스타일 정리
      if (id === 'metaverseEntryModal') {
        const modalBox = modal.querySelector('.metaverse-modal-box');
        if (modalBox) {
          modalBox.classList.remove('portal-active');
        }
        if (portalAnimId) {
          cancelAnimationFrame(portalAnimId);
          portalAnimId = null;
        }
        portalParticles = [];
        const canvas = document.getElementById('portalCanvas');
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
  }

  function checkCloseModal(e, id) {
    if (e.target.id === id) closeModal(id);
  }

  /**
   * [신규] 푸터 메뉴 팝업 열기
   */
  function openFooterModal(type) {
    const titleEl = document.getElementById('footermodal-title');
    const bodyEl = document.getElementById('footermodal-body');
    let title = '';
    let content = '';

    if (type === 'privacy') {
      title = '개인정보처리방침';
      content = `
        <div style="font-size:14px; color:#555; line-height:1.75; word-break:keep-all;">
          <p style="font-size:15px; color:#111; font-weight:700; margin:0 0 6px;">사회복지법인 예맥재단 등대의집 개인정보 처리방침</p>
          <p style="margin:0 0 14px;">사회복지법인 예맥재단 등대의집(이하 “등대의집”)은 홈페이지(light4u.kr)와 메타버스·AI 챗봇 서비스(이하 “홈페이지”)를 운영하면서 정보주체의 자유와 권리 보호를 위해 「개인정보 보호법」 및 관계 법령이 정한 바를 준수하여 적법하게 개인정보를 처리하고 안전하게 관리하고 있습니다. 이에 「개인정보 보호법」 제30조에 따라 개인정보의 처리와 보호에 관한 절차 및 기준을 안내하고, 관련 고충을 신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보 처리방침을 수립·공개합니다.</p>
          <p style="margin:0 0 6px; color:#111; font-weight:700;">시행일: 2026년 11월 24일</p>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">1. 개인정보의 처리 목적</h4>
          <p>등대의집은 다음의 목적을 위하여 개인정보를 처리합니다. 처리한 개인정보는 목적 이외의 용도로 사용하지 않으며, 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의 동의를 받는 등 필요한 조치를 이행합니다.</p>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>홈페이지 서비스 제공 및 안정적 운영: 이용 현황 파악, 오류 확인과 서비스 개선, 접속 통계</li>
            <li>메타버스 서비스 제공: 입장 시 선택한 역할과 표시 이름, 위치, 채팅 메시지를 같은 공간의 다른 이용자에게 실시간으로 보여 주기 위함</li>
            <li>직원 확인: 직원이 메타버스에 입장할 때 구글 계정으로 직원 여부를 확인하기 위함</li>
            <li>AI 챗봇 안내: 이용자가 입력한 질문에 시설 안내 답변을 제공하기 위함</li>
            <li>신청서 접수 연결: 후원·자원봉사 신청서(구글폼) 링크 제공 (신청서의 개인정보 처리는 5항 참고)</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">2. 처리하는 개인정보의 항목</h4>
          <p>등대의집은 목적 달성에 필요한 최소한의 개인정보만 처리하며, 처리 항목은 다음과 같습니다.</p>
          <table style="width:100%; border-collapse:collapse; font-size:13px; margin:8px 0;">
            <thead><tr style="background:#f1f3f5; color:#111;"><th style="border:1px solid #dee2e6; padding:6px 8px; text-align:left;">구분</th><th style="border:1px solid #dee2e6; padding:6px 8px; text-align:left;">처리 항목</th><th style="border:1px solid #dee2e6; padding:6px 8px; text-align:left;">수집 방법</th></tr></thead>
            <tbody>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px;">홈페이지 접속</td><td style="border:1px solid #dee2e6; padding:6px 8px;">접속 일시, 접속 구분(홈페이지/메타버스), 방문자 유형(일반/직원), 접속 기기 종류, 브라우저·운영체제 정보, 유입 경로, 체류 시간, 접속 계정 표시(일반 방문자는 익명 또는 선택한 이름, 직원은 확인된 이름과 이메일)</td><td style="border:1px solid #dee2e6; padding:6px 8px;">접속 시 자동 수집</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px;">메타버스</td><td style="border:1px solid #dee2e6; padding:6px 8px;">선택한 역할, 표시 이름, 화면 속 위치, 채팅 메시지, 실시간 접속 식별값(익명 인증 값)</td><td style="border:1px solid #dee2e6; padding:6px 8px;">이용 시</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px;">AI 챗봇</td><td style="border:1px solid #dee2e6; padding:6px 8px;">입력창에 입력한 질문 내용</td><td style="border:1px solid #dee2e6; padding:6px 8px;">이용 시</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px;">직원 입장</td><td style="border:1px solid #dee2e6; padding:6px 8px;">구글 계정 이메일 주소, 직원 명단상의 이름 (직원의 접속기록에도 함께 기록됩니다)</td><td style="border:1px solid #dee2e6; padding:6px 8px;">구글 로그인</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px;">이용자 기기 저장</td><td style="border:1px solid #dee2e6; padding:6px 8px;">직원 계정 힌트, 배경음악 설정, 팝업 “오늘 하루 보지 않기” 설정 (이용자 기기의 브라우저에만 저장되며 등대의집 서버로 전송되지 않음)</td><td style="border:1px solid #dee2e6; padding:6px 8px;">브라우저 저장소</td></tr>
            </tbody>
          </table>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>위 항목은 서비스 제공과 안전한 운영을 위해 정보주체의 동의 없이 처리합니다. 법적 근거는 「개인정보 보호법」 제15조제1항제4호(서비스 제공에 필요한 처리) 및 제6호(등대의집의 정당한 이익)입니다.</li>
            <li>챗봇 입력창과 메타버스 채팅에 <strong>본인 또는 타인의 주민등록번호, 연락처, 건강정보 등 민감한 정보를 입력하지 마십시오.</strong></li>
            <li>주민등록번호 등 고유식별정보는 홈페이지에서 수집하지 않습니다.</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">3. 개인정보의 처리 및 보유 기간</h4>
          <table style="width:100%; border-collapse:collapse; font-size:13px; margin:8px 0;">
            <tbody>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px; width:32%; background:#f8f9fa;">홈페이지 접속기록</td><td style="border:1px solid #dee2e6; padding:6px 8px;">1년 보관 후 지체 없이 파기합니다. 1년이 지난 기록은 정기 점검 시 파기합니다.</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px; background:#f8f9fa;">메타버스 접속 정보(위치·표시 이름·채팅)</td><td style="border:1px solid #dee2e6; padding:6px 8px;">접속을 종료하면 즉시 삭제됩니다. 비정상 종료로 남은 정보는 주기적으로 정리합니다.</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px; background:#f8f9fa;">AI 챗봇 질문</td><td style="border:1px solid #dee2e6; padding:6px 8px;">등대의집 시트·데이터베이스에는 저장하지 않습니다. 외부 AI 서비스의 처리는 10항을 따릅니다.</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px; background:#f8f9fa;">직원 계정 정보</td><td style="border:1px solid #dee2e6; padding:6px 8px;">직원 명단에 등재된 기간 동안 보유하고, 퇴직 등으로 명단에서 삭제되면 파기합니다.</td></tr>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px; background:#f8f9fa;">이용자 기기 저장 정보</td><td style="border:1px solid #dee2e6; padding:6px 8px;">이용자가 직접 삭제하거나 브라우저 설정에서 지울 때까지 이용자 기기에 보관됩니다.</td></tr>
            </tbody>
          </table>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">4. 개인정보의 파기 절차 및 방법</h4>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>등대의집은 보유기간의 경과, 처리 목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 파기합니다.</li>
            <li>다른 법령에 따라 보존해야 하는 경우에는 별도로 분리하여 보관하고, 그 근거와 항목·기간을 3항에 적습니다. (현재 홈페이지에는 해당 사항이 없습니다.)</li>
            <li><strong>파기절차</strong>: 파기 사유가 발생한 개인정보를 선정하고, 개인정보 보호책임자의 승인을 받아 파기합니다.</li>
            <li><strong>파기방법</strong>: 전자적 파일 형태의 정보는 복원할 수 없도록 삭제하고, 종이 문서는 분쇄하거나 소각합니다.</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">5. 신청서(구글폼)를 통한 개인정보 처리</h4>
          <p>홈페이지에는 후원신청서와 자원봉사활동일지로 연결되는 링크가 있습니다. 이 신청서에 입력하신 정보는 <strong>각 신청서의 개인정보 수집·이용 동의서에 따라</strong> 처리되며, 처리 항목·목적·보유기간·제3자 제공·위탁에 관한 사항은 신청서 화면의 동의서에서 확인하실 수 있습니다. 신청서는 구글폼으로 운영되어 입력 정보가 구글 서버에 저장됩니다(7항 참고). 문의: 사무국 (전화 041-582-4496, 이메일 light4495@light4u.kr)</p>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">6. 개인정보 처리업무의 위탁</h4>
          <p>등대의집은 원활한 서비스 제공을 위해 다음과 같이 개인정보 처리업무를 위탁하고 있습니다.</p>
          <table style="width:100%; border-collapse:collapse; font-size:13px; margin:8px 0;">
            <thead><tr style="background:#f1f3f5; color:#111;"><th style="border:1px solid #dee2e6; padding:6px 8px; text-align:left;">수탁자</th><th style="border:1px solid #dee2e6; padding:6px 8px; text-align:left;">위탁하는 업무</th></tr></thead>
            <tbody>
              <tr><td style="border:1px solid #dee2e6; padding:6px 8px;">Google LLC (Google Cloud, Firebase, Google Workspace)</td><td style="border:1px solid #dee2e6; padding:6px 8px;">홈페이지 데이터의 저장·처리(구글 시트, Apps Script, Firebase 실시간 데이터베이스·인증, 구글 드라이브), 직원 구글 로그인, 신청서(구글폼) 운영 — 국외 위탁·보관은 7항에서 안내합니다.</td></tr>
            </tbody>
          </table>
          <p style="font-size:13px;">※ 후원금 출금 대행 등 신청서에 관한 위탁은 각 신청서의 동의서에서 안내합니다.</p>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">7. 개인정보의 국외 이전</h4>
          <p>등대의집은 서비스 제공을 위해 아래와 같이 개인정보를 국외로 이전(처리위탁·보관)하고 있습니다.</p>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li><strong>국외이전의 법적 근거</strong>: 「개인정보 보호법」 제28조의8제1항제3호(정보주체와의 계약의 체결·이행을 위한 처리위탁·보관). 같은 조 제2항 각 호의 사항을 이 방침으로 공개합니다.</li>
            <li><strong>이전하는 개인정보 항목</strong>: 2항의 접속기록, 메타버스 이용 정보, 직원 계정(이메일), AI 챗봇 질문 내용, 구글폼 신청서 입력 정보</li>
            <li><strong>이전되는 국가</strong>: 미국 등 구글 데이터센터가 있는 국가</li>
            <li><strong>이전 시기 및 방법</strong>: 서비스 이용 시점에 정보통신망을 통해 전송</li>
            <li><strong>이전받는 자</strong>: Google LLC (미국). 개인정보 관련 문의는 policies.google.com 에서 하실 수 있습니다.</li>
            <li><strong>이전받는 자의 이용 목적 및 보유·이용 기간</strong>: 서비스 저장·처리 목적으로, 3항의 기간 동안 보유합니다.</li>
            <li><strong>이전을 거부하는 방법·절차 및 거부의 효과</strong>: 이전을 원하지 않으시면 챗봇·메타버스 등 서비스 이용을 중단하시거나 13항의 책임자에게 요청하실 수 있습니다. 거부하시면 해당 서비스를 이용하실 수 없습니다.</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">8. 개인정보의 안전성 확보조치</h4>
          <p>등대의집은 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고 있습니다.</p>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li><strong>관리적 조치</strong>: 개인정보 취급자 최소화, 접근 권한 관리</li>
            <li><strong>기술적 조치</strong>: 관리자 화면의 서버 인증과 로그인 실패 제한, 비밀값의 서버 분리 보관, 입력값 검증과 화면 출력 시 코드 실행 차단, 데이터베이스 접근 규칙 설정, 접속기록의 보관 및 점검, 정기 보안 점검</li>
            <li><strong>물리적 조치</strong>: 자체 전산실 없이 구글 클라우드를 이용합니다.</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">9. 개인정보 자동 수집 장치(접속기록·쿠키 등)의 설치·운영 및 거부</h4>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>등대의집은 서비스 운영을 위해 홈페이지 접속 시 <strong>접속기록(접속 일시, 기기 종류, 브라우저·운영체제, 유입 경로, 체류 시간)</strong>을 자동으로 수집합니다.</li>
            <li>이용자 기기의 브라우저 저장소와 Firebase 익명 인증 값을 사용합니다. 목적은 직원 로그인 편의(계정 힌트), 배경음악·팝업 설정 유지, 메타버스 접속 구분입니다. 광고 목적의 쿠키나 제3자 행태정보 수집은 하지 않습니다.</li>
            <li><strong>거부 방법</strong>: 브라우저 설정에서 쿠키·사이트 데이터를 차단하거나 삭제할 수 있습니다. 차단하시면 직원 로그인 편의나 설정 유지가 되지 않을 수 있습니다.
              <br>· 크롬: 설정 &gt; 개인정보 및 보안 &gt; 서드 파티 쿠키 / 엣지: 설정 &gt; 쿠키 및 사이트 권한 / 사파리(모바일): 설정 &gt; 앱 &gt; 사파리 &gt; 고급 &gt; 모든 쿠키 차단</li>
            <li>접속기록은 서비스의 안정성과 보안을 위한 기본 정보이므로 개별 거부 기능은 제공하지 않습니다. 원하지 않으시면 홈페이지 이용을 중단하셔야 합니다.</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">10. AI 챗봇 서비스에 관한 사항</h4>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li><strong>의도된 용도</strong>: 등대의집 소개, 프로그램·후원·봉사·찾아오시는 길 등 시설 안내 질문에 답하는 챗봇입니다. 상담·진단·법률·의료 판단을 위한 서비스가 아닙니다.</li>
            <li><strong>입력 정보의 처리</strong>: 입력하신 질문은 답변 생성을 위해 구글의 생성형 AI(Gemini) 서비스로 전송됩니다. 등대의집은 질문과 답변을 자체 시트·데이터베이스에 저장하지 않습니다.</li>
            <li><strong>구글의 활용</strong>: 챗봇에 입력한 질문은 구글의 서비스 개선에 활용될 수 있습니다. 원하지 않으시면 챗봇을 이용하지 않으시거나 13항의 책임자에게 요청해 주십시오.</li>
            <li><strong>주의</strong>: 챗봇에는 이름·연락처·주민등록번호·건강정보 등 개인을 알아볼 수 있는 정보를 입력하지 마십시오.</li>
            <li>챗봇은 이용자의 권리·의무에 중대한 영향을 미치는 자동화된 결정을 하지 않습니다.</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">11. 정보주체와 법정대리인의 권리·의무 및 행사방법</h4>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>정보주체는 등대의집에 대해 언제든지 개인정보 열람·정정·삭제·처리정지 및 동의 철회를 요구할 수 있습니다. 14세 미만 아동은 법정대리인이 행사합니다.</li>
            <li>권리 행사는 서면, 전화, 전자우편 등으로 하실 수 있으며, 등대의집은 지체 없이 조치하겠습니다. 대리인을 통하는 경우 「개인정보 처리 방법에 관한 고시」 [별지 11] 서식의 위임장이 필요합니다.</li>
            <li>열람 및 처리정지 요구는 「개인정보 보호법」 제35조제4항, 제37조제2항에 따라 제한될 수 있고, 다른 법령에서 수집 대상으로 명시한 개인정보는 삭제를 요구할 수 없습니다.</li>
            <li>권리 행사를 한 사람이 본인 또는 정당한 대리인인지 확인하며, 청구를 받은 날부터 10일 이내에 회신하겠습니다.</li>
            <li>홈페이지에는 회원가입이 없어 직접 조회·수정하는 기능이 없습니다. 일반 방문자의 접속기록은 익명이거나 선택한 이름이라 개인을 직접 식별하기 어렵기 때문에 본인임을 확인할 수 있는 경우에 한해 처리합니다. 직원의 접속기록에는 이름과 이메일이 함께 기록되므로 직원은 본인 확인 후 열람·삭제를 요청할 수 있습니다.</li>
            <li>접수·처리 부서: 사무국 (전화 041-582-4496, 이메일 light4495@light4u.kr, 주소 충남 천안시 서북구 직산읍 성진로410-11)</li>
          </ul>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">12. 개인정보 처리방침의 변경</h4>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>이 개인정보 처리방침은 <strong>2026년 11월 24일</strong>부터 적용됩니다.</li>
            <li>처리하는 개인정보의 항목이나 목적 등 정보주체의 권리에 중대한 영향을 미치는 변경이 있을 때에는 개정 전 또는 개정 즉시 홈페이지 공지·팝업으로 변경 전·후를 비교하여 안내합니다.</li>
          </ul>
          <details style="margin:10px 0 0; border:1px solid #dee2e6; border-radius:6px; padding:8px 12px;">
            <summary style="cursor:pointer; color:#111; font-weight:700;">이전 개인정보 처리방침 보기 (2026년 11월 24일 이전 적용, 시행일 확인 불가)</summary>
            <div style="margin-top:8px;">
              <p><strong>1. 개인정보의 처리 목적</strong><br>등대의집은 개인정보를 고유 목적 사업 수행 및 원활한 상담 제공을 위해 처리합니다. 처리한 개인정보는 목적 이외의 용도로는 사용되지 않으며 이용 목적이 변경될 시에는 사전동의를 구할 예정입니다.</p>
              <p><strong>2. 처리하는 개인정보의 항목</strong><br>성명, 연락처, 이메일 주소 등 상담 및 서비스 제공을 위해 필요한 최소한의 개인정보를 수집하고 있습니다.</p>
              <p><strong>3. 개인정보의 보유 및 이용기간</strong><br>이용자의 개인정보는 원칙적으로 개인정보의 수집 및 이용목적이 달성되면 지체 없이 파기합니다.</p>
              <p>※ 자세한 내용은 관내 게시된 상세 방침을 참고해 주시기 바랍니다.</p>
            </div>
          </details>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">13. 개인정보 보호책임자</h4>
          <p>등대의집은 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.</p>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li><strong>개인정보 보호책임자</strong>: 정은주 (원장)</li>
            <li><strong>연락처</strong>: 전화 041-582-4495, 이메일 light4495@light4u.kr, 팩스 041-581-9451</li>
            <li><strong>개인정보 보호 담당부서</strong>: 사무국 (전화 041-582-4496)</li>
          </ul>
          <p>정보주체는 등대의집의 서비스를 이용하시면서 발생한 모든 개인정보 보호 관련 문의, 불만처리, 피해구제 등에 관한 사항을 위 책임자 및 담당부서에 문의하실 수 있으며, 등대의집은 지체 없이 답변 및 처리하겠습니다.</p>

          <h4 style="color:#111; margin-top:22px; margin-bottom:8px;">14. 권익침해 구제방법</h4>
          <p>정보주체는 개인정보 침해로 인한 분쟁 해결, 상담 등 피해 구제를 받고자 하는 경우 아래 기관에 신청하실 수 있습니다.</p>
          <ul style="margin:6px 0 0 18px; padding:0;">
            <li>개인정보 분쟁조정위원회: (국번 없이) 1833-6972 (www.kopico.go.kr)</li>
            <li>개인정보침해 신고센터: (국번 없이) 118 (privacy.kisa.or.kr)</li>
            <li>경찰청: (국번 없이) 182 (ecrm.police.go.kr)</li>
          </ul>
        </div>
      `;
    } else if (type === 'terms') {
      title = '이용약관';
      content = `
        <div style="font-size:14px; color:#555; line-height:1.7;">
          <h4 style="color:#111; margin-bottom:10px;">제 1 조 (목적)</h4>
          <p>본 약관은 등대의집(이하 "시설")이 운영하는 웹사이트에서 제공하는 인터넷 관련 서비스의 이용조건 및 절차, 시설과 이용자의 권리, 의무, 책임사항을 규정함을 목적으로 합니다.</p>
          <h4 style="color:#111; margin-top:20px; margin-bottom:10px;">제 2 조 (이용자의 의무)</h4>
          <p>이용자는 본 약관 및 관계 법령에서 규정한 사항을 준수해야 하며, 기타 시설의 업무에 방해되는 행위를 하여서는 안 됩니다.</p>
          <h4 style="color:#111; margin-top:20px; margin-bottom:10px;">제 3 조 (서비스의 중단)</h4>
          <p>시설은 컴퓨터 등 정보통신설비의 보수점검, 교체 및 고장, 통신의 두절 등의 사유가 발생한 경우에는 서비스의 제공을 일시적으로 중단할 수 있습니다.</p>
        </div>
      `;
    } else if (type === 'no-email') {
      title = '이메일무단수집거부';
      content = `
        <div style="font-size:14px; color:#555; line-height:1.7; text-align:center; padding: 20px 0;">
          <div style="font-size:40px; margin-bottom:20px;">🚫</div>
          <p style="font-size:16px; font-weight:700; color:#d32f2f; margin-bottom:15px;">이메일 주소 무단 수집을 거부합니다.</p>
          <p>본 웹사이트에 게시된 이메일 주소가 전자우편 수집 프로그램이나 그 밖의 기술적 장치를 이용하여 무단으로 수집되는 것을 거부하며, 이를 위반 시 정보통신망법에 의해 형사 처벌됨을 유념하시기 바랍니다.</p>
          <p style="margin-top:10px; font-size:12px; color:#999;">[게시일 2026년 4월 14일]</p>
        </div>
      `;
    } else if (type === 'map') {
      title = '찾아오시는 길';
      content = `
        <div style="font-size:14px; color:#333;">
          <!-- 구글 지도 API 임베드 (주소 기반) -->
          <div style="width:100%; height:320px; border-radius:12px; overflow:hidden; border:1px solid #ddd; margin-bottom:25px;">
            <iframe 
              src="https://maps.google.com/maps?q=%EC%B6%A9%EC%B2%AD%EB%82%A8%EB%8F%84%20%EC%B2%9C%EC%95%88%EC%8B%9C%20%EC%84%9C%EB%B6%81%EA%B5%AC%20%EC%84%B1%EC%A7%84%EB%A1%9C%20410-11&t=&z=17&ie=UTF8&iwloc=&output=embed" 
              width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
          </div>

          <div style="margin-bottom:20px;">
            <h4 style="font-size:16px; color:#004282; margin-bottom:12px; display:flex; align-items:center; gap:8px;">
               <span style="font-size:18px;">🚗</span> 자가용 이용 시
            </h4>
            <table style="width:100%; border-collapse:collapse; border-top:2px solid #004282; font-size:13.5px;">
              <tr>
                <td style="padding:15px; border-bottom:1px solid #eee; background:#f9f9f9; width:100px; font-weight:700; text-align:center; color:#d35400;">천안 IC</td>
                <td style="padding:15px; border-bottom:1px solid #eee; line-height:1.6;">천안고가도로 ➔ 천안터널 통과 후 1번국도 우회전(평택방면) 直進 후 1번국도 내 복지관사거리에서 34번국도로 우회전 ➔ 입장방면 直進 후 ➔ 남서울대학교, 삼육식품, 사조산업을 지나 우회전 ➔ <strong style="color:#27ae60;">등대의 집</strong></td>
              </tr>
              <tr>
                <td style="padding:15px; border-bottom:1px solid #eee; background:#f9f9f9; font-weight:700; text-align:center; color:#d35400;">안성 IC</td>
                <td style="padding:15px; border-bottom:1px solid #eee; line-height:1.6;">38번국도 내 비전지하차도사거리에서 1번국도 좌회전 ➔ 천안방면 直進 후 1번국도 내 복지관사거리에서 34번국도로 좌회전 ➔ 입장방면 直進 후 남서울대학교, 사조산업을 지나 우회전 ➔ <strong style="color:#27ae60;">등대의 집</strong></td>
              </tr>
              <tr>
                <td style="padding:15px; border-bottom:1px solid #eee; background:#f9f9f9; font-weight:700; text-align:center; color:#d35400;">북천안 IC</td>
                <td style="padding:15px; border-bottom:1px solid #eee; line-height:1.6;">입장·진천방향 우회전 ➔ 우측 입장방면으로 나와 다리 밑 신호에서 좌회전 ➔ 200m앞 좌측에 <strong style="color:#27ae60;">등대의 집</strong></td>
              </tr>
            </table>
          </div>

          <div>
            <h4 style="font-size:16px; color:#004282; margin-bottom:12px; display:flex; align-items:center; gap:8px;">
               <span style="font-size:18px;">🚌</span> 대중교통 이용 시
            </h4>
            <table style="width:100%; border-collapse:collapse; border-top:2px solid #004282; font-size:13.5px;">
              <tr>
                <td style="padding:15px; border-bottom:1px solid #eee; background:#f9f9f9; width:100px; font-weight:700; text-align:center; color:#2980b9;">버스 노선</td>
                <td style="padding:15px; border-bottom:1px solid #eee; line-height:1.6;">
                  성환 ➔ 입장방면 : 160번, 162번, 164번<br>
                  입장 ➔ 성환방면 : 161번, 163번, 165번
                </td>
              </tr>
              <tr>
                <td style="padding:15px; border-bottom:1px solid #eee; background:#f9f9f9; font-weight:700; text-align:center; color:#2980b9;">성환역</td>
                <td style="padding:15px; border-bottom:1px solid #eee; line-height:1.6;">
                  성환역 2번 출구로 나와서 입장방면 버스 이용 (160번, 162번, 164번)
                </td>
              </tr>
            </table>
          </div>
        </div>
      `;
    }

    if (titleEl) titleEl.innerText = title;
    if (bodyEl) bodyEl.innerHTML = content;
    openModal('footerMenuModal');
  }

  /**
   * [v22.0] 통합 로딩 스피너 제어 (국장님 요청 반영)
   */
  function toggleGlobalLoader(show, text) {
    const loader = document.getElementById('global-loader');
    const txt = document.getElementById('loader-text');
    if (!loader) return;
    if (show) {
      if (txt && text) txt.innerText = text;
      loader.classList.add('active');
    } else {
      loader.classList.remove('active');
    }
  }

  /* ════════════════════════════════════════
   * ★ [v30.0] 평택대 스타일 이미지 배너 팝업 엔진
   * ════════════════════════════════════════ */
  function initMainNoticePopup() {
    // 서버에서 '팝업공지' 전용 시트 데이터 로드 후, 오늘 하루 숨긴 카드를 뺀 나머지만 표시
    // (전체를 숨겼어도 데이터는 받아 둔다. 퀵 메뉴 POPUP 버튼과 개수 표시에 쓴다.)
    if (typeof google !== 'undefined' && google.script) {
      google.script.run
        .withSuccessHandler(banners => {
          if (!banners || banners.length === 0) return;
          renderPTUPopup(banners, true);
        })
        .getPopupBannerList();
    }
  }

  // [카드별 숨김] 카드 하나하나의 '오늘 하루 보지 않기' 기한을 { 카드키: 만료시각 } 형태로 저장한다.
  const POPUP_HIDE_KEY = 'hideMainPopupCards';
  const POPUP_HIDE_MS = 24 * 60 * 60 * 1000;

  function popupCardKey(banner) {
    return String(banner.img) + '|' + String(banner.linkNum);
  }

  function readPopupHidden() {
    const now = new Date().getTime();
    const alive = {};
    try {
      const saved = JSON.parse(localStorage.getItem(POPUP_HIDE_KEY) || '{}');
      Object.keys(saved || {}).forEach(k => {
        if (typeof saved[k] === 'number' && saved[k] > now) alive[k] = saved[k];
      });
    } catch (e) { /* 저장값이 깨졌거나 저장소를 못 쓰면 숨김 없음으로 본다 */ }
    return alive;
  }

  function isPopupCardHidden(banner) {
    return !!readPopupHidden()[popupCardKey(banner)];
  }

  // 체크칸을 누르는 즉시 그 카드에만 적용한다. 체크를 풀면 숨김도 풀린다.
  function setPopupCardHidden(idx, hide) {
    const banner = _cachedBanners && _cachedBanners[idx];
    if (!banner) return;
    const hidden = readPopupHidden();
    if (hide) hidden[popupCardKey(banner)] = new Date().getTime() + POPUP_HIDE_MS;
    else delete hidden[popupCardKey(banner)];
    try { localStorage.setItem(POPUP_HIDE_KEY, JSON.stringify(hidden)); } catch (e) { /* 저장소 차단 시 이번 화면에서만 동작 */ }
  }

  /**
   * [신규] 퀴 메뉴 POPUP 버튼클릭 시 원래 팝업을 강제 재엸
   * - localStorage 숨기기 무시
   * - 변수에 배너 데이터가 이미 로드되어 있으면 바로 올림, 없으면 서버에서 다시 가져와 올림
   */
  let _cachedBanners = null;  // 서버에서 가져온 배너 데이터 캐시

  function reopenMainPopup() {
    const overlay = document.getElementById('main-notice-popup');
    if (!overlay) return;

    // 닫았던 카드까지 전부 새로 그려 다시 연다. (연속 2회 rAF로 스우시 애니메이션 재시작)
    const refresh = () => {
      clearTimeout(_popupCloseTimer);
      overlay.style.opacity = '';
      overlay.classList.remove('active');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          renderPTUPopup(_cachedBanners);
        });
      });
    };

    if (_cachedBanners && _cachedBanners.length > 0) {
      // 이미 데이터 있으면 바로 재실행
      refresh();
    } else {
      // 캐시 없으면 서버에서 새로 로드
      if (typeof google !== 'undefined' && google.script) {
        google.script.run
          .withSuccessHandler(banners => {
            if (!banners || banners.length === 0) return;
            renderPTUPopup(banners);
          })
          .getPopupBannerList();
      }
    }
  }

  // [v32.6] 팝업 배너 스크롤 (viewport 기준 타겟팅)
  function scrollPtu(dir) {
    const viewport = document.getElementById('ptu-banner-viewport');
    if (viewport) {
      // 카드 넓이(PC 380, 휴대폰 300) + 간격(25)만큼 이동
      const card = viewport.querySelector('.ptu-banner-item:not(.ptu-card-closed)');
      viewport.scrollBy({ left: dir * ((card ? card.offsetWidth : 380) + 25), behavior: 'smooth' });
    }
  }

  // 표시 중인 카드 수에 맞춰 화살표와 정렬을 맞춘다. (카드를 닫을 때도 다시 호출)
  function syncPopupLayout(count) {
    const container = document.getElementById('ptu-banner-container');
    const viewport = document.getElementById('ptu-banner-viewport');
    if (!container || !viewport) return;

    // 카드가 화면 폭에 다 들어가지 않으면 화살표 등장 (PC는 4장부터, 휴대폰은 2장부터)
    const first = container.querySelector('.ptu-banner-item:not(.ptu-card-closed):not(.ptu-card-closing)');
    const cardW = first ? first.offsetWidth : 380;
    const useArrows = count > 1 && (count * cardW + (count - 1) * 25) > viewport.clientWidth;
    const arrowL = document.getElementById('ptu-arrow-left');
    const arrowR = document.getElementById('ptu-arrow-right');
    if (arrowL) arrowL.style.display = useArrows ? 'flex' : 'none';
    if (arrowR) arrowR.style.display = useArrows ? 'flex' : 'none';

    // 다 들어가면 컨테이너 안에서 가운데 정렬, 넘치면 왼쪽 정렬 + 무한 증식 너비
    if (useArrows) {
      container.style.width = 'max-content';
      container.style.justifyContent = 'flex-start';
    } else {
      container.style.width = '100%';
      container.style.justifyContent = 'center';
      viewport.scrollLeft = 0;
    }
  }

  // respectHidden: true면 오늘 하루 숨긴 카드는 빼고 그린다(접속 시). 퀵 메뉴로 다시 열 때는 전부 그린다.
  function renderPTUPopup(banners, respectHidden) {
    _cachedBanners = banners;  // 캐시 저장
    const container = document.getElementById('ptu-banner-container');
    const viewport = document.getElementById('ptu-banner-viewport');
    if (!container || !viewport) return;

    // 퀴 메뉴 및더 수 브브 자동 업데이트
    const badge = document.getElementById('popup-quick-badge');
    if (badge) badge.textContent = banners.length;

    let html = '';
    let shown = 0;
    banners.forEach((item, idx) => {
      const hiddenToday = isPopupCardHidden(item);
      if (respectHidden && hiddenToday) return;
      shown++;
      html += `
        <div class="ptu-banner-item">
          <div class="ptu-banner-content" onclick="openPopupDetailByNum('${item.linkNum}')">
            <img src="${item.img}" alt="공지 팝업 ${idx + 1}">
          </div>
          <div class="ptu-banner-footer">
            <label class="ptu-hide-today-item">
              <input type="checkbox" class="popup-hide-today-chk" ${hiddenToday ? 'checked' : ''} onchange="setPopupCardHidden(${idx}, this.checked)"> 오늘 하루 보지 않기
            </label>
            <button class="ptu-close-btn-item" onclick="closePopupCard(this)">✕ 닫기</button>
          </div>
        </div>
      `;
    });
    container.innerHTML = html;
    if (shown === 0) return;  // 전부 오늘 하루 숨김이면 팝업을 띄우지 않는다

    // 팝업 표시 (카드 폭을 재야 하므로 표시한 뒤에 정렬을 맞춘다)
    const overlay = document.getElementById('main-notice-popup');
    if (overlay) {
      overlay.classList.add('active');
    }
    syncPopupLayout(shown);
  }

  // 카드 한 장만 닫는다. 마지막 카드를 닫으면 팝업 전체를 닫는다.
  function closePopupCard(btn) {
    const card = btn.closest('.ptu-banner-item');
    const container = document.getElementById('ptu-banner-container');
    if (!card || !container || card.classList.contains('ptu-card-closing')) return;

    const remaining = container.querySelectorAll('.ptu-banner-item:not(.ptu-card-closing):not(.ptu-card-closed)').length - 1;
    if (remaining <= 0) {
      closeMainPopup();
      return;
    }

    card.classList.add('ptu-card-closing');
    setTimeout(() => {
      card.classList.remove('ptu-card-closing');
      card.classList.add('ptu-card-closed');
      syncPopupLayout(remaining);
    }, 250);
  }

  function openPopupDetailByNum(num) {
    if (!num || num === 'null') return;

    // 1. 공지사항 데이터에서 해당 번호(A열) 찾기
    const itemIdx = ALL_NOTICES_DATA.findIndex(n => n.num == num);
    if (itemIdx >= 0) {
      closeMainPopup();
      // 해당 섹션으로 이동 후 상세 모달 오픈
      if (typeof smoothScroll === 'function') smoothScroll('sec-notices');
      setTimeout(() => {
        if (typeof openNoticeDetail === 'function') openNoticeDetail(itemIdx);
      }, 500);
    } else {
      // 만약 데이터를 아직 못 불러왔다면 잠시 후 재시도
      alert('공지 데이터를 불러오는 중입니다. 잠시 후 다시 클릭해 주세요.');
    }
  }

  let _popupCloseTimer = null;

  // 팝업 전체를 닫는다. (마지막 카드를 닫을 때, 카드를 눌러 공지 상세로 이동할 때)
  function closeMainPopup() {
    const overlay = document.getElementById('main-notice-popup');

    if (overlay) {
      overlay.style.opacity = '0';
      clearTimeout(_popupCloseTimer);
      _popupCloseTimer = setTimeout(() => {
        overlay.classList.remove('active');
        overlay.style.opacity = '';
      }, 400);
    }
  }

  // [신규 v2] 메타버스 진입 프리미엄 팝업 — position:fixed + display 직접 제어 방식
  function checkMetaverseNotice() {
    console.log("🔔 메타버스 팝업 공지 체크 시작...");

    try {
      google.script.run
        .withSuccessHandler(function (notices) {
          try { GUIDE.setMetaNotices(notices); } catch (e) { }
          console.log("🔔 서버에서 받은 공지 목록:", JSON.stringify(notices));

          // [수정] 각 행별(Row 2, Row 3, Row 4) 체크박스 상태에 따라 독립적으로 네온사인 활성화
          if (state.specialMarkers && state.specialMarkers.length >= 3) {
            // 초기화
            state.specialMarkers[0].active = false;
            state.specialMarkers[1].active = false;
            state.specialMarkers[2].active = false;

            if (notices && notices.length > 0) {
              notices.forEach(n => {
                if (n.id === 2) state.specialMarkers[0].active = true; // 2행 (챌린지)
                if (n.id === 3) state.specialMarkers[1].active = true; // 3행 (직원채용)
                if (n.id === 4) state.specialMarkers[2].active = true; // 4행 (현장실습)
              });
            }
          }

          if (notices && notices.length > 0) {
            showMetaDropNotices(notices);
          } else {
            console.warn("🔔 활성 공지가 없습니다 (체크박스 미체크 또는 시트 데이터 없음).");
          }
        })
        .withFailureHandler(function (error) {
          console.error("🔔 getMetaverseNoticeList 호출 실패:", error);
        })
        .getMetaverseNoticeList();
    } catch (e) {
      console.error("🔔 checkMetaverseNotice 예외:", e);
    }
  }

  function showMetaDropNotices(notices) {
    console.log("🔔 공지 팝업 렌더링 시작 (개수: " + notices.length + ")");
    const container = document.getElementById('meta-notice-top-container');
    if (!container) {
      console.error("❌ #meta-notice-top-container를 찾을 수 없습니다!");
      return;
    }

    container.innerHTML = ''; // 초기화
    container.style.display = 'flex';

    notices.forEach((n, idx) => {
      const noticeEl = document.createElement('div');
      noticeEl.className = 'meta-drop-notice';
      if (n.id === 3) noticeEl.classList.add('notice-pink'); // 직원채용은 핑크색

      const contentHtml = escapeChatHtml_(n.content).replace(/\n/g, '<br>');

      noticeEl.innerHTML = `
        <div class="drop-notice-header">
          <span class="drop-notice-icon">${n.id === 3 ? '📋' : '🔔'}</span>
          <span class="drop-notice-title">${escapeChatHtml_(n.title || '공지사항')}</span>
        </div>
        <div class="drop-notice-body">${contentHtml}</div>
      `;

      container.appendChild(noticeEl);
    });

    // 11초 뒤, 나올 때의 역순(마지막 카드부터)으로 0.2초 간격을 두고 위로 올라가며 사라진다 (2026-12-20)
    // 들어오는 애니메이션(both)이 끝 위치를 붙잡고 있어 transform만 바꾸면 움직이지 않으므로, 나가는 애니메이션으로 바꾼다
    setTimeout(() => {
      const cards = Array.from(container.children);
      cards.reverse().forEach((el, i) => {
        el.style.animationDelay = (i * 0.2) + 's';
        el.classList.add('leaving');
      });
      setTimeout(() => {
        container.innerHTML = '';
        container.style.display = 'none';
      }, 600 + Math.max(0, cards.length - 1) * 200 + 50);
    }, 11000);
  }

  /**
   * [v34.5] 푸터 서명 타이핑 효과 (코딩하는 사회복지사 장진현)
   */
  /**
   * [v34.8] 상단 이동 버튼 로직
   */
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 스크롤 감지하여 버튼 표시/숨김 및 하단 스크롤 유도 아이콘 숨김
  window.addEventListener('scroll', () => {
    const btn = document.getElementById('scrollTopBtn');
    if (btn) {
      if (window.scrollY > 300) btn.style.display = 'flex';
      else btn.style.display = 'none';
    }

    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
      if (window.scrollY > 100) scrollIndicator.classList.add('hidden');
      else scrollIndicator.classList.remove('hidden');
    }
  });
  /**
   * [v35.5] 헤더 디지털 시계 — 심플 텍스트 스타일
   *   위: 14:52:49  /  아래: 2026.05.19 TUE
   */
  function updateHeaderClock() {
    const clockEl = document.getElementById('header-clock');
    if (!clockEl) return;

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const date = String(now.getDate()).padStart(2, '0');
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const day = dayNames[now.getDay()];

    clockEl.innerHTML = `
      <div class="clock-time-simple">${hours}:${minutes}:${seconds}</div>
      <div class="clock-date-simple">${year}.${month}.${date} ${day}</div>
    `;
  }


  // 매 초마다 시계 업데이트
  setInterval(updateHeaderClock, 1000);
  updateHeaderClock(); // 최초 실행

  /* ════════════════════════════════════════════════════════════
   * [신규 v35.4] 실시간 날씨 및 초미세먼지 연동 (Open-Meteo API)
   * - 등대의집 정밀 좌표: 위도 36.9176, 경도 127.2078 (천안 성환읍)
   * - Promise.all 병렬 fetch + 15분 캐싱 + 이중 try-catch Failsafe
   * ════════════════════════════════════════════════════════════ */

  // ── 캐싱 키 상수 ──
  const _WX_CACHE_KEY = 'wxCache_v1';
  const _WX_CACHE_TTL = 15 * 60 * 1000; // 15분

  // ── WMO 날씨 코드 → 이모지 변환 ──
  function _wmoToEmoji(code) {
    if (code === 0) return '☀️';
    if (code <= 2) return '🌤️';
    if (code === 3) return '☁️';
    if (code >= 45 && code <= 48) return '🌫️';
    if (code >= 51 && code <= 55) return '🌦️';
    if (code >= 56 && code <= 57) return '🌧️';
    if (code >= 61 && code <= 65) return '🌧️';
    if (code >= 66 && code <= 67) return '🌨️';
    if (code >= 71 && code <= 77) return '❄️';
    if (code >= 80 && code <= 82) return '🌧️';
    if (code >= 85 && code <= 86) return '🌨️';
    if (code >= 95 && code <= 99) return '⛈️';
    return '🌡️';
  }

  // ── PM2.5 값 → 등급 객체 변환 ──
  function _pm25Grade(pm25) {
    if (pm25 === null || pm25 === undefined) return { cls: 'good', label: '좋음' };
    if (pm25 <= 15) return { cls: 'good', label: `좋음 ${pm25}㎍` };
    if (pm25 <= 35) return { cls: 'moderate', label: `보통 ${pm25}㎍` };
    if (pm25 <= 75) return { cls: 'bad', label: `나쁨 ${pm25}㎍` };
    return { cls: 'very-bad', label: `매우나쁨 ${pm25}㎍` };
  }

  // ── DOM 업데이트 헬퍼 ──
  function _applyWeatherDOM(emoji, tempStr, grade) {
    const iconEl = document.getElementById('weather-icon-el');
    const tempEl = document.getElementById('weather-temp-el');
    const dotEl = document.getElementById('dust-dot-el');
    const textEl = document.getElementById('dust-text-el');
    if (iconEl) iconEl.textContent = emoji;
    if (tempEl) tempEl.textContent = tempStr;
    if (dotEl) { dotEl.className = 'dust-dot ' + grade.cls; }
    if (textEl) textEl.textContent = grade.label;
  }

  // ── Failsafe 기본값 렌더링 ──
  function _applyWeatherFallback() {
    _applyWeatherDOM('🌡️', '--°C', { cls: 'good', label: '--' }); // 못 받았을 때 가짜 값을 보이지 않는다
  }

  // ── 메인 날씨 업데이트 함수 ──
  function updateWeather() {
    try {
      // fetch 미지원 환경 즉시 Failsafe
      if (typeof fetch === 'undefined') {
        _applyWeatherFallback();
        return;
      }

      // 캐시 확인 (15분 이내라면 API 호출 없이 캐시 사용)
      try {
        const cached = localStorage.getItem(_WX_CACHE_KEY);
        if (cached) {
          const obj = JSON.parse(cached);
          if (Date.now() - obj.ts < _WX_CACHE_TTL) {
            _applyWeatherDOM(obj.emoji, obj.tempStr, obj.grade);
            return;
          }
        }
      } catch (_) { /* 캐시 읽기 실패 시 무시하고 API 호출 진행 */ }

      // ── API 병렬 호출 ──
      const LAT = 36.9176, LON = 127.2078;
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&timezone=Asia%2FSeoul`;
      const dustUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=pm2_5&timezone=Asia%2FSeoul`;

      Promise.all([
        fetch(weatherUrl).then(r => r.json()),
        fetch(dustUrl).then(r => r.json())
      ])
        .then(([wx, aq]) => {
          try {
            const temp = wx.current.temperature_2m;
            const code = wx.current.weather_code;
            const pm25 = aq.current && aq.current.pm2_5 !== undefined
              ? Math.round(aq.current.pm2_5) : null;

            const emoji = _wmoToEmoji(code);
            const tempStr = temp !== undefined ? `${Math.round(temp * 10) / 10}°C` : '--°C';
            const grade = _pm25Grade(pm25);

            _applyWeatherDOM(emoji, tempStr, grade);

            // 캐시 저장
            try {
              localStorage.setItem(_WX_CACHE_KEY, JSON.stringify({
                ts: Date.now(), emoji, tempStr, grade
              }));
            } catch (_) { /* 저장 실패 무시 */ }
          } catch (e) {
            console.warn('[날씨] 파싱 실패, Failsafe 적용:', e);
            _applyWeatherFallback();
          }
        })
        .catch(err => {
          console.warn('[날씨] fetch 실패, Failsafe 적용:', err);
          _applyWeatherFallback();
        });

    } catch (e) {
      console.warn('[날씨] 예기치 않은 오류, Failsafe 적용:', e);
      _applyWeatherFallback();
    }
  }

  // ── 초기 실행 및 15분 갱신 주기 설정 (이중 try-catch 보호) ──
  try { updateWeather(); } catch (_) { _applyWeatherFallback(); }
  try { setInterval(updateWeather, _WX_CACHE_TTL); } catch (_) { }

  /**
   * [v34.10] 관련기관링크 로드 및 이동 기능
   */
  function loadAgencyLinks() {
    if (typeof google !== 'undefined' && google.script) {
      google.script.run.withSuccessHandler((links) => {
        const select = document.getElementById('agencySelect');
        if (!select) return;

        // 기존 옵션 유지하며 데이터 기반으로 옵션 생성
        select.innerHTML = '<option value="">관련 기관 선택</option>';

        links.forEach(link => {
          const opt = document.createElement('option');
          opt.value = link.url;
          opt.innerText = link.name;
          select.appendChild(opt);
        });
      }).getAgencyLinks();
    }
  }

  function goToAgencyLink() {
    const select = document.getElementById('agencySelect');
    if (!select || !select.value) {
      alert('이동하실 기관을 선택해주세요.');
      return;
    }
    window.open(select.value, '_blank');
  }

  // 초기 로딩 시 관련기관 링크 불러오기
  loadAgencyLinks();

  /**
   * [v34.12] 챗봇 말풍선 주기적 멘트 로직
   */
  const CHAT_HINTS = [
    "자원봉사 문의는 어떠세요? 🙋",
    "후원 방법이 궁금하신가요? ❤️",
    "등대의집 소식이 궁금해요! 📰",
    "메타버스 이용 가이드 드릴까요? 🌐",
    "시설 이용 안내 도와드려요! 🏢",
    "무엇이든 물어보세요! 🤖"
  ];

  function rotateChatBubble() {
    const bubble = document.getElementById('chatbot-bubble');
    if (!bubble) return;

    // 이미 말풍선이 보이는 중이면 숨겼다 바꿈
    bubble.classList.remove('show');

    setTimeout(() => {
      const randIdx = Math.floor(Math.random() * CHAT_HINTS.length);
      bubble.innerText = CHAT_HINTS[randIdx];
      bubble.classList.add('show');

      // 5초 후에 다시 숨김
      setTimeout(() => {
        bubble.classList.remove('show');
      }, 5000);
    }, 600);
  }

  // 20초마다 실행 (사용자 방해 최소화)
  setInterval(rotateChatBubble, 20000);
  // 첫 실행은 4초 후
  setTimeout(rotateChatBubble, 4000);

  /* ════════════════════════════════════════════════
   * [AI센터] 메타버스 AI 챗봇 엔진
   * F키 → openAIChatbot() → 글래스모피즘 모달 등장
   * ════════════════════════════════════════════════ */

  let _aiChatInited = false; // 환영메시지 중복 방지

  function openAIChatbot() {
    const modal = document.getElementById('metaAIChatModal');
    if (!modal) return;

    // 키 상태 전체 초기화 (아바타 이동 차단)
    for (let k in state.keys) state.keys[k] = false;

    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 10);

    // 최초 1회 환영 메시지
    if (!_aiChatInited) {
      _aiChatInited = true;
      setTimeout(() => {
        appendAIMsg('bot', '안녕하세요! 저는 등대의집 AI 어시스턴트입니다. 🤖\n후원, 봉사, 프로그램, 시설 이용 등 무엇이든 편하게 물어보세요!');
      }, 300);
    }

    // 입력창 포커스
    setTimeout(() => {
      const input = document.getElementById('ai-chat-input');
      if (input) input.focus();
    }, 400);
  }

  function closeAIChatbot() {
    const modal = document.getElementById('metaAIChatModal');
    if (!modal) return;
    modal.classList.remove('show');
    setTimeout(() => { modal.style.display = 'none'; }, 300);
  }

  function sendAIChat() {
    const input = document.getElementById('ai-chat-input');
    if (!input) return;
    const msg = input.value.trim();
    if (!msg) return;

    input.value = '';
    appendAIMsg('user', msg);

    // 로딩 dot 표시
    const loadingId = 'ai-loading-' + Date.now();
    appendAIMsg('loading', '', loadingId);

    if (typeof google !== 'undefined' && google.script) {
      google.script.run
        .withSuccessHandler(function (response) {
          removeAIMsg(loadingId);
          appendAIMsg('bot', response || '죄송합니다. 잠시 후 다시 시도해주세요.');
        })
        .withFailureHandler(function () {
          removeAIMsg(loadingId);
          appendAIMsg('bot', '⚠️ 연결 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        })
        .processChatbotMessage(msg);
    } else {
      removeAIMsg(loadingId);
      appendAIMsg('bot', '현재 데모 환경입니다. 배포 후 실제 AI와 연결됩니다.');
    }
  }

  function appendAIMsg(type, text, id) {
    const log = document.getElementById('ai-chat-log');
    if (!log) return;

    const div = document.createElement('div');
    div.className = 'ai-msg ai-msg-' + type;
    if (id) div.id = id;

    if (type === 'loading') {
      div.innerHTML = '<span class="ai-typing"><span></span><span></span><span></span></span>';
    } else {
      // 줄바꿈 처리
      div.innerHTML = escapeChatHtml_(text).replace(/\n/g, '<br>');
    }

    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function removeAIMsg(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  /* ════════════════════════════════════════════════════════
   * ★ [v36.1] 좌측 이동형 직원 아바타 가이드 엔진
   *    - 기관소개 / 공지사항 / 명예의 전당 / 주요 프로그램 / 전자소식지
   *    - 직원 랜덤 선택 → 섹션 스크롤 시 좌측 이동 + AI 말풍선
   * ════════════════════════════════════════════════════════ */
  (function initAvatarGuide() {

    // 활동 대상 섹션 정의 (기관소개 ~ 전자소식지)
    const GUIDE_SECTIONS = [
      { id: 'sec-about', menuName: '기관소개' },
      { id: 'sec-notices', menuName: '공지사항' },
      { id: 'sec-hof', menuName: '명예의 전당' },
      { id: 'sec-programs', menuName: '주요 프로그램' },
      { id: 'sec-newsletter', menuName: '전자소식지' }
    ];

    let selectedStaffName = null;     // 오늘 선택된 직원 이름
    let selectedFolderId = null;      // 해당 직원 캐릭터 폴더 ID
    let avatarFrames = {};            // 로드된 캐릭터 이미지 (down_1, down_2, down_3 등)
    let currentSection = null;        // 현재 활성 섹션 ID
    let isWalking = false;
    let walkInterval = null;
    let walkFrame = 1;
    let walkDir = 'down';             // 걷는 방향
    let msgCache = {};                // 섹션별 AI 멘트 캐시

    // ── 1. 직원 랜덤 선택 ─────────────────────────────
    function pickRandomStaff() {
      const configs = state.staffConfigs;
      if (!configs || Object.keys(configs).length === 0) return false;
      const names = Object.keys(configs).filter(n => configs[n].folderId);
      if (names.length === 0) return false;

      // 매 접속 시 완전 랜덤 선택 (Math.random 사용)
      const picked = names[Math.floor(Math.random() * names.length)];

      selectedStaffName = picked;
      selectedFolderId = configs[picked].folderId;
      return true;
    }

    // ── 2. 캐릭터 이미지 로드 (getAvatarAssets 재활용) ─
    function loadAvatarFrames(callback) {
      if (!selectedFolderId) { callback(false); return; }
      if (typeof google === 'undefined' || !google.script) { callback(false); return; }

      google.script.run
        .withSuccessHandler(assets => {
          if (!assets || Object.keys(assets).length === 0) { callback(false); return; }
          avatarFrames = {};
          let loaded = 0;
          const keys = Object.keys(assets);
          keys.forEach(k => {
            const img = new Image();
            img.onload = () => { avatarFrames[k] = img.src; loaded++; if (loaded === keys.length) callback(true); };
            img.onerror = () => { loaded++; if (loaded === keys.length) callback(true); };
            img.src = assets[k];
          });
        })
        .withFailureHandler(() => callback(false))
        .getAvatarAssets(selectedFolderId);
    }

    // ── 3. 아바타 이미지 CSS 설정 ─────────────────────
    function setAvatarFrame(dir, frameNum) {
      const charEl = document.getElementById('avatar-guide-char');
      if (!charEl) return;
      const key = dir + '_' + frameNum;
      if (avatarFrames[key]) {
        charEl.style.backgroundImage = `url('${avatarFrames[key]}')`;
      } else if (avatarFrames[dir + '_1']) {
        charEl.style.backgroundImage = `url('${avatarFrames[dir + '_1']}')`;
      }
    }

    // ── 4. 걷기 애니메이션 시작 / 정지 ──────────────
    const SEQ = [1, 2, 3, 2];
    function startWalking(dir) {
      if (isWalking && walkDir === dir) return;
      stopWalking();
      isWalking = true;
      walkDir = dir;
      walkFrame = 0;
      const guide = document.getElementById('avatar-guide');
      if (guide) guide.classList.add('walking');
      walkInterval = setInterval(() => {
        setAvatarFrame(walkDir, SEQ[walkFrame % 4]);
        walkFrame++;
      }, 225); // 150ms → 225ms (50% 느리게)
    }

    function stopWalking() {
      isWalking = false;
      clearInterval(walkInterval);
      walkInterval = null;
      const guide = document.getElementById('avatar-guide');
      if (guide) guide.classList.remove('walking');
      setAvatarFrame(walkDir, 1);
    }

    // ── 5. 아바타 위치 계산 및 이동 ──────────────────
    function getAvatarTargetTop(sectionId) {
      const sec = document.getElementById(sectionId);
      const wrap = document.getElementById('homepage-wrap');
      if (!sec || !wrap) return 300;
      const secRect = sec.getBoundingClientRect();
      const wrapRect = wrap.getBoundingClientRect();
      // 섹션 안에서 상단 30% 지점 정도에 위치
      return (secRect.top - wrapRect.top) + sec.offsetHeight * 0.25;
    }

    function moveAvatarToSection(sectionId, dir) {
      const guide = document.getElementById('avatar-guide');
      if (!guide) return;

      const targetTop = getAvatarTargetTop(sectionId);
      const currentTop = parseInt(guide.style.top) || 0;
      const dist = Math.abs(targetTop - currentTop);

      // 거리 비례로 걷기 시간 조절 (최소 600ms, 최대 2100ms) — 50% 느리게
      const walkTime = Math.min(2100, Math.max(600, dist * 0.75));

      startWalking(dir);
      guide.style.top = targetTop + 'px';

      setTimeout(() => {
        stopWalking();
        setAvatarFrame('down', 1); // 정지 후 정면 바라보기
      }, walkTime);
    }

    // ── 6. AI 말풍선 멘트 표시 ────────────────────────
    function showBubble(text) {
      const bubble = document.getElementById('avatar-speech-bubble');
      if (!bubble) return;
      bubble.classList.remove('show');
      bubble.textContent = text; // AI 안내 문구는 글자로만 표시(HTML 해석 차단)
      setTimeout(() => bubble.classList.add('show'), 100);
    }

    function showTypingBubble() {
      // 점 세 개는 요소로 직접 만든다(showBubble은 글자만 표시)
      const bubble = document.getElementById('avatar-speech-bubble');
      if (!bubble) return;
      const dots = document.createElement('div');
      dots.className = 'avatar-typing-dots';
      for (let i = 0; i < 3; i++) dots.appendChild(document.createElement('span'));
      bubble.textContent = '';
      bubble.appendChild(dots);
      bubble.classList.add('show');
    }

    function fetchAndShowMessage(sectionId, menuName) {
      if (msgCache[sectionId]) {
        showBubble(msgCache[sectionId]);
        return;
      }
      showTypingBubble();
      if (typeof google === 'undefined' || !google.script) {
        const fallbacks = {
          'sec-about': '🏢 기관소개입니다! 등대의집의 설립 목적과 운영 철학, 조직 구성을 확인해 보세요. 더 자세한 사항은 저를 클릭해서 AI 챗봇에게 물어보세요! 😊',
          'sec-notices': '📋 공지사항입니다! 최근 올라온 새 소식을 확인해 보세요. 더 자세한 사항은 저를 클릭해서 AI 챗봇에게 물어보세요! 😊',
          'sec-hof': '🏆 명예의 전당입니다! 저희 기관을 후원해주신 소중한 분들의 명단입니다. 더 자세한 사항은 저를 클릭해서 AI 챗봇에게 물어보세요! 😊',
          'sec-programs': '🎯 주요 프로그램입니다! 등대의집에서 운영 중인 다양한 복지 프로그램을 확인해 보세요. 더 자세한 사항은 저를 클릭해서 AI 챗봇에게 물어보세요! 😊',
          'sec-newsletter': '📰 전자소식지입니다! 등대의집의 따뜻한 소식을 담은 소식지를 클릭해서 읽어보세요. 더 자세한 사항은 저를 클릭해서 AI 챗봇에게 물어보세요! 😊'
        };
        const msg = fallbacks[sectionId] || `${menuName} 섹션입니다. 저를 클릭해서 챗봇에게 물어보세요! 😊`;
        msgCache[sectionId] = msg;
        showBubble(msg);
        return;
      }
      google.script.run
        .withSuccessHandler(msg => {
          if (!msg) msg = `${menuName}입니다. 자세한 내용은 저를 클릭해 AI 챗봇에게 물어보세요! 😊`;
          msgCache[sectionId] = msg;
          showBubble(msg);
        })
        .withFailureHandler(() => {
          const msg = `${menuName}입니다. 자세한 내용은 저를 클릭해 챗봇에게 물어보세요! 😊`;
          msgCache[sectionId] = msg;
          showBubble(msg);
        })
        .getAvatarIntroForMenu(menuName);
    }

    // ── 7. 섹션 진입 감지 (IntersectionObserver) ─────
    function setupSectionObserver() {
      const GUIDE_SECTION_IDS = GUIDE_SECTIONS.map(s => s.id);
      let lastIdx = -1;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const sectionId = entry.target.id;
          const secInfo = GUIDE_SECTIONS.find(s => s.id === sectionId);
          if (!secInfo) return;
          if (currentSection === sectionId) return;

          const newIdx = GUIDE_SECTION_IDS.indexOf(sectionId);
          const dir = (newIdx > lastIdx) ? 'down' : 'up';
          lastIdx = newIdx;
          currentSection = sectionId;

          // 말풍선 숨기기
          const bubble = document.getElementById('avatar-speech-bubble');
          if (bubble) bubble.classList.remove('show');

          // 이동 후 말풍선 표시
          moveAvatarToSection(sectionId, dir);
          setTimeout(() => {
            fetchAndShowMessage(sectionId, secInfo.menuName);
          }, 1000);
        });
      }, { threshold: 0.35 });

      GUIDE_SECTION_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    // ── 8. 초기화 ─────────────────────────────────────
    function init() {
      const guide = document.getElementById('avatar-guide');
      if (!guide) return;

      // staffConfigs 준비 대기 (최대 10초)
      let attempts = 0;
      const waitForStaff = setInterval(() => {
        attempts++;
        const ready = state.staffConfigs && Object.keys(state.staffConfigs).length > 0;
        if (ready || attempts > 50) {
          clearInterval(waitForStaff);
          if (!ready) return; // staffConfigs 없으면 아바타 비활성화

          if (!pickRandomStaff()) return;

          loadAvatarFrames(success => {
            if (!success || Object.keys(avatarFrames).length === 0) return;

            // 초기 위치 (첫 번째 대상 섹션 근처)
            const firstSec = document.getElementById(GUIDE_SECTIONS[0].id);
            const wrap = document.getElementById('homepage-wrap');
            if (firstSec && wrap) {
              const wrapRect = wrap.getBoundingClientRect();
              const secRect = firstSec.getBoundingClientRect();
              guide.style.top = (secRect.top - wrapRect.top + 80) + 'px';
            } else {
              guide.style.top = '400px';
            }

            // 초기 프레임 세팅
            setAvatarFrame('down', 1);

            // 이름 툴팁 추가
            guide.title = `오늘의 가이드: ${selectedStaffName}`;

            // 섹션 감지 시작
            setupSectionObserver();

            // 초기 인사 말풍선 표시 (1.5초 후)
            setTimeout(() => {
              showBubble(`안녕하세요? 오늘의 가이드 ${selectedStaffName}입니다 😊`);
              // 7초 후 말풍선 자동 숨김
              setTimeout(() => {
                const bubble = document.getElementById('avatar-speech-bubble');
                if (bubble) bubble.classList.remove('show');
              }, 7000);
            }, 1500);
          });
        }
      }, 200);
    }

    // DOMContentLoaded 이후 실행 보장
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }

  })(); // initAvatarGuide 즉시 실행 함수 끝

  /* ════════════════════════════════════════════════════════════
     [ADMIN MONITORING DASHBOARD SCRIPT]
  ════════════════════════════════════════════════════════════ */
  let currentAdminPassword = "";
  let cachedMonitoringLogs = [];
  let currentFilterType = 'ALL';

  function openAdminAuthModal() {
    const modal = document.getElementById('admin-auth-modal');
    const input = document.getElementById('admin-pw-input');
    const err = document.getElementById('admin-auth-error');
    if (input) input.value = '';
    if (err) err.innerText = '';
    if (modal) modal.classList.add('open');
    setTimeout(() => { if (input) input.focus(); }, 150);
  }

  function closeAdminAuthModal() {
    const modal = document.getElementById('admin-auth-modal');
    if (modal) modal.classList.remove('open');
  }

  function submitAdminAuth() {
    const input = document.getElementById('admin-pw-input');
    const err = document.getElementById('admin-auth-error');
    const val = input ? input.value.trim() : '';
    if (!val) {
      if (err) err.innerText = '비밀번호를 입력해주세요.';
      return;
    }
    if (!(typeof google !== 'undefined' && google.script && google.script.run)) {
      if (err) err.innerText = '서버에 연결할 수 없습니다.';
      return;
    }
    if (err) err.innerText = '확인 중...';
    // 비밀번호 검증은 서버에서만 한다(화면 코드에는 비밀번호를 두지 않는다).
    google.script.run
      .withSuccessHandler(res => {
        if (!res || !res.success) {
          if (err) err.innerText = '⛔ 비밀번호가 일치하지 않습니다.';
          if (input) { input.value = ''; input.focus(); }
          return;
        }
        if (err) err.innerText = '';
        currentAdminPassword = val;
        if (input) input.value = '';
        closeAdminAuthModal();
        openAdminDashboard();
      })
      .withFailureHandler(() => {
        if (err) err.innerText = '서버 통신 에러가 발생했습니다.';
      })
      .getMonitoringLogs(val);
  }

  function openAdminDashboard() {
    const modal = document.getElementById('admin-dashboard-modal');
    if (modal) modal.classList.add('open');
    refreshMonitoringDashboard();
  }

  function closeAdminDashboard() {
    const modal = document.getElementById('admin-dashboard-modal');
    if (modal) modal.classList.remove('open');
  }

  function refreshMonitoringDashboard() {
    const loading = document.getElementById('admin-table-loading');
    const table = document.getElementById('admin-log-table');
    const empty = document.getElementById('admin-table-empty');
    if (loading) loading.style.display = 'flex';
    if (table) table.style.display = 'none';
    if (empty) empty.style.display = 'none';

    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler(res => {
          if (!res || !res.success) {
            if (loading) loading.style.display = 'none';
            if (empty) {
              empty.style.display = 'flex';
              empty.innerHTML = `<p style="color:#ef4444;">⚠️ 오류: ${res ? res.message : '데이터를 가져오지 못했습니다.'}</p>`;
            }
            return;
          }
          renderMonitoringDashboard(res);
        })
        .withFailureHandler(err => {
          console.error("대시보드 데이터 로드 실패:", err);
          if (loading) loading.style.display = 'none';
          if (empty) {
            empty.style.display = 'flex';
            empty.innerHTML = `<p style="color:#ef4444;">⚠️ 서버 통신 에러가 발생했습니다.</p>`;
          }
        })
        .getMonitoringLogs(currentAdminPassword);
    }
  }

  function renderMonitoringDashboard(data) {
    const loading = document.getElementById('admin-table-loading');
    if (loading) loading.style.display = 'none';

    const summary = data.summary || { total: 0, today: 0, metaverse: 0, devices: {} };
    const logs = data.logs || [];
    cachedMonitoringLogs = logs;

    // 요약 카드 업데이트
    const totalEl = document.getElementById('stat-total-val');
    const todayEl = document.getElementById('stat-today-val');
    const metaEl = document.getElementById('stat-metaverse-val');
    const devPillsEl = document.getElementById('stat-device-pills');
    if (totalEl) totalEl.innerText = Number(summary.total || 0).toLocaleString() + '회';
    if (todayEl) todayEl.innerText = Number(summary.today || 0).toLocaleString() + '명';
    if (metaEl) metaEl.innerText = Number(summary.metaverse || 0).toLocaleString() + '회';
    if (devPillsEl) {
      const dev = summary.devices || {};
      devPillsEl.innerHTML =
        `<span class="dev-pill">PC: ${dev.PC || 0}</span>` +
        `<span class="dev-pill">모바일: ${dev.Mobile || 0}</span>` +
        (dev.Tablet > 0 ? `<span class="dev-pill">태블릿: ${dev.Tablet}</span>` : '');
    }

    // 탭 카운트
    let homeCount = 0, metaCount = 0;
    logs.forEach(item => {
      if (item.accessType && item.accessType.includes('메타버스')) metaCount++;
      else homeCount++;
    });
    const cntAll = document.getElementById('filter-cnt-all');
    const cntHome = document.getElementById('filter-cnt-home');
    const cntMeta = document.getElementById('filter-cnt-meta');
    if (cntAll) cntAll.innerText = logs.length;
    if (cntHome) cntHome.innerText = homeCount;
    if (cntMeta) cntMeta.innerText = metaCount;

    filterMonitoringLogs(currentFilterType);
  }

  function filterMonitoringLogs(category, btnEl) {
    currentFilterType = category || 'ALL';
    if (btnEl) {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      btnEl.classList.add('active');
    }

    const table = document.getElementById('admin-log-table');
    const empty = document.getElementById('admin-table-empty');
    const tbody = document.getElementById('admin-log-tbody');
    if (!tbody) return;

    let filtered = cachedMonitoringLogs;
    if (currentFilterType === '홈페이지') {
      filtered = cachedMonitoringLogs.filter(l => !(l.accessType && l.accessType.includes('메타버스')));
    } else if (currentFilterType === '메타버스') {
      filtered = cachedMonitoringLogs.filter(l => l.accessType && l.accessType.includes('메타버스'));
    }

    if (filtered.length === 0) {
      if (table) table.style.display = 'none';
      if (empty) { empty.style.display = 'flex'; empty.innerHTML = '<p>해당 조건의 로그가 없습니다.</p>'; }
      return;
    }

    if (table) table.style.display = 'table';
    if (empty) empty.style.display = 'none';

    // 접속기록 값은 방문자가 보낸 값이므로 HTML로 해석되지 않게 글자로만 표시한다(저장형 XSS 차단, 2026-11-24).
    const escLog = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    tbody.innerHTML = filtered.map(row => {
      const isMeta = row.accessType && String(row.accessType).includes('메타버스');
      const isStaff = row.userType && String(row.userType).includes('직원');
      const isMob = row.device && (String(row.device).includes('Mobile') || String(row.device).includes('Tablet'));
      const accessBadge = isMeta
        ? '<span class="log-badge badge-meta">메타버스</span>'
        : '<span class="log-badge badge-home">홈페이지</span>';
      const userBadge = isStaff
        ? '<span class="log-badge badge-staff">직원</span>'
        : '<span class="log-badge badge-guest">일반</span>';
      const devBadge = isMob
        ? `<span class="log-badge badge-mobile">${escLog(row.device)}</span>`
        : `<span class="log-badge badge-pc">${escLog(row.device || 'PC')}</span>`;
      return `<tr>
        <td style="color:#64748b;font-family:monospace;font-size:0.8rem;">${escLog(row.timestamp || '-')}</td>
        <td>${accessBadge}</td>
        <td>${userBadge}</td>
        <td style="font-weight:600;color:#0f172a;">${escLog(row.account || '-')}</td>
        <td>${devBadge}</td>
        <td style="color:#475569;">${escLog(row.browserOs || '-')}</td>
        <td style="color:#2563eb;">${escLog(row.referrer || '-')}</td>
        <td style="font-weight:700;text-align:right;">${row.stayDuration ? escLog(row.stayDuration) + 's' : '-'}</td>
        <td style="color:#334155;">${escLog(row.notes || '-')}</td>
      </tr>`;
    }).join('');
  }

