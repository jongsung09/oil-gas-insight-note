/* ===== 브리지: 번들된 게임(HTML) 화면을 관찰해 평가·행동 기록을 붙인다 =====
   게임 소스 없이 완성본(HTML)에 붙이는 방식이다. 게임이 이미 달아 둔 data-testid 와
   class(choice-right / choice-oops)만 읽고, 게임 코드는 건드리지 않는다.
   브리지가 실패해도 게임은 그대로 동작하도록 모든 부분을 try/catch 로 감쌌다. */
(function () {
  "use strict";
  try {
    var fb = createFeedbackStore({ storage: (function () { try { var s = window.localStorage; s.getItem("x"); return s; } catch (e) { return null; } })() || undefined });
    var doc = document;
    var stage = null, enteredAt = 0, attemptsInStage = 0, attemptNo = 0, correctInStage = 0;
    var seenResult = null;
    var elState = new WeakMap();

    var speak = function (t) { try { var u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} };

    // ---------- 아이 친화 음성 + 차례대로 말하기 ----------
    // 1) 한국어 여성 음성·밝은 톤  2) 말이 겹치거나 끊기지 않도록 한 줄 세우기(문장 사이 쉼)
    // 3) 정답이면 축하 말 → 쉼 → 설명 순서, 다음 문제로 넘어가는 시점도 말이 끝난 뒤로 늦춘다.
    var GAP = 650, CHEER_MIN_MS = 1600;
    var TTS = null, VOICES = ["airy", "glassy", "rounded", "buttery"], VOICE_LABEL = { airy: "가볍고 밝은 목소리", glassy: "맑고 또렷한 목소리", rounded: "부드럽고 둥근 목소리", buttery: "따뜻하고 매끄러운 목소리", device: "기기 기본 음성" };
    // 기기 음성 선택: "dev:<voiceURI>"(이 기기의 한국어 목소리 하나), "tone:<이름>"(기본 목소리에 높낮이·속도만 바꾼 것)
    var TONES = { high: { label: "아주 밝고 높은 목소리", pitch: 1.6, rate: 1.0 }, bright: { label: "밝은 목소리", pitch: 1.35, rate: 0.95 }, calm: { label: "차분한 보통 목소리", pitch: 1.0, rate: 0.95 }, deep: { label: "낮고 느린 목소리", pitch: 0.75, rate: 0.85 } };
    var getVoice = function () { try { var v = localStorage.getItem("fb.voice"); if (v === "device" || VOICES.indexOf(v) >= 0 || /^dev:./.test(v) || (/^tone:/.test(v) && TONES[v.slice(5)])) return v; } catch (e) {} return "airy"; };
    var setVoice = function (v) { try { localStorage.setItem("fb.voice", v); } catch (e) {} };
    try { if (window.claude && window.claude.use) window.claude.use("tts").then(function (t) { TTS = t || null; }, function () {}); } catch (e) {}
    var speechBusy = function () { return false; };
    (function () {
      try {
        var ss = window.speechSynthesis; if (!ss || ss.__fbVoice) return;
        var FEMALE = /yuna|유나|sunhi|선히|heami|혜미|seoyeon|서연|google.*(한국|korean)|korean.*female|female/i, MALE = /injoon|인준|hyunsu|현수|male(?!.*fe)|남/i;
        var pick = function () {
          var vs = (ss.getVoices && ss.getVoices() || []).filter(function (x) { return /^ko([-_]|$)/i.test(x.lang || ""); });
          return vs.filter(function (x) { return FEMALE.test(x.name); })[0] || vs.filter(function (x) { return !MALE.test(x.name); })[0] || vs[0] || null;
        };
        var oSpeak = ss.speak.bind(ss), oCancel = ss.cancel.bind(ss);
        var oSet = window.setTimeout.bind(window), oClear = window.clearTimeout.bind(window);
        var q = [], cur = null, gapping = false, startT = null, holdUntil = 0;
        var MI = "아쉬워요. 한 번 더 찾아볼까요?";
        var step = function () {
          if (cur || gapping || !q.length) return;
          if (Date.now() < holdUntil) { if (!startT) startT = oSet(function () { startT = null; step(); }, holdUntil - Date.now() + 20); return; }   // 효과음이 끝난 뒤에 말하기
          var it = q.shift(); cur = it; var u = it.u, done = false;
          var end = function () { if (done) return; done = true; oClear(it.t); if (cur === it) cur = null; gapping = true; oSet(function () { gapping = false; step(); }, GAP); };
          u.onend = end; u.onerror = end;
          it.end = end;
          var browserSpeak = function () {
            var vn = getVoice(), tone = /^tone:/.test(vn) ? TONES[vn.slice(5)] : null, dev = null;
            if (/^dev:/.test(vn)) { try { dev = (ss.getVoices() || []).filter(function (x) { return x.voiceURI === vn.slice(4) || x.name === vn.slice(4); })[0] || null; } catch (e) {} }
            try { u.lang = "ko-KR"; u.pitch = tone ? tone.pitch : dev ? 1.1 : 1.35; u.rate = tone ? tone.rate : 0.95; u.volume = 1; } catch (e) {}
            try { var v = dev || pick(); if (v) u.voice = v; } catch (e) {}
            oClear(it.t); it.t = oSet(end, Math.max(1500, String(u.text || "").length * 330) + 3000);   // 끝 신호가 안 오는 기기 대비
            try { oSpeak(u); } catch (e) { end(); }
          };
          var voiceName = getVoice();
          if (TTS && voiceName !== "device") {                         // 밝은 합성 목소리(Claude 음성)
            it.tts = true; it.t = oSet(end, 30000);
            try {
              TTS.speak(String(u.text || ""), { voice: voiceName, language: "ko", rate: 1.0 }).then(function () { end(); }, function (e) {
                if (it.cancelled || done) return;
                var c = e && e.code;
                if (c === "not_granted" || c === "unavailable" || c === "capability_disabled" || c === "capability_removed") TTS = null;   // 쓸 수 없으면 기기 음성으로
                it.tts = false; browserSpeak();
              });
              return;
            } catch (e) { it.tts = false; }
          }
          browserSpeak();
        };
        var kick = function () { if (startT) return; startT = oSet(function () { startT = null; step(); }, 60); };   // 연출 말이 먼저 끼어들 틈
        ss.speak = function (u) {
          try {
            var t = String(u.text || "");
            if (t.indexOf(MI) === 0) t = t.slice(MI.length).trim();          // 오답 기본 문구는 연출 말과 겹치므로 힌트만 남긴다
            else if (/^맞아요!\s*/.test(t)) t = t.replace(/^맞아요!\s*/, ""); // 정답 인사는 연출 말이 대신한다
            if (!t) return; u.text = t;
          } catch (e) {}
          q.push({ u: u }); kick();
        };
        ss.cancel = function () {
          q.length = 0; gapping = false;
          var it = cur; cur = null;
          if (it) { it.cancelled = true; it.u.onend = null; it.u.onerror = null; oClear(it.t); if (it.tts && TTS) { try { TTS.stop(); } catch (e) {} } }
          try { oCancel(); } catch (e) {}
        };
        window.__fbSay = function (text) {            // 연출 말: 맨 앞에 끼워 넣는다
          var u = new SpeechSynthesisUtterance(text); q.unshift({ u: u }); kick();
        };
        window.__fbHold = function (ms) { holdUntil = Math.max(holdUntil, Date.now() + ms); };
        window.__fbKoVoices = function () { try { return (ss.getVoices() || []).filter(function (x) { return /^ko([-_]|$)/i.test(x.lang || ""); }); } catch (e) { return []; } };
        window.__fbPreview = function (v) {            // 보호자 화면에서 목소리 들어 보기
          setVoice(v); ss.cancel(); window.__fbSay("안녕! 꼬마 중장비 아카데미에 온 걸 환영해요. 우와, 정답이에요!");
        };
        speechBusy = function () { return !!(cur || gapping || q.length || startT || Date.now() < holdUntil); };
        // 정답 뒤 다음 문제로 넘어가는 게임의 타이머(1.6초)를, 말이 모두 끝난 뒤로 늦춘다
        window.setTimeout = function (fn, ms) {
          var rest = Array.prototype.slice.call(arguments, 2);
          if (ms === 1600 && typeof fn === "function") {
            var st = { dead: false }, t0 = Date.now(), id;
            var wait = function () {
              if (st.dead) return;
              if ((speechBusy() || Date.now() - t0 < CHEER_MIN_MS) && Date.now() - t0 < 12000) { st.id = oSet(wait, 150); return; }
              st.id = oSet(function () { if (!st.dead) fn.apply(null, rest); }, GAP);
            };
            st.id = oSet(wait, 400); id = st.id; pend[id] = st; return id;
          }
          return oSet.apply(null, [fn, ms].concat(rest));
        };
        var pend = {};
        window.clearTimeout = function (id) { var st = pend[id]; if (st) { st.dead = true; oClear(st.id); delete pend[id]; } return oClear(id); };
        ss.__fbVoice = true;
      } catch (e) {}
    })();

    // ---------- 스타일 ----------
    var st = doc.createElement("style");
    st.textContent = [
      "#fb-sheet{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;justify-content:center;padding:10px 10px calc(10px + env(safe-area-inset-bottom,0px));pointer-events:none}",
      "#fb-sheet .fb-card{pointer-events:auto;width:min(100%,640px);background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:3px solid #ffd23f;border-radius:26px;padding:12px 14px 8px;box-shadow:0 8px 0 rgba(43,45,66,.18);animation:fbup .35s ease-out}",
      "@keyframes fbup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}",
      ".fb-question{font-size:24px;font-weight:700;text-align:center;margin:0 0 8px;color:#2b2d42}",
      ".fb-faces{display:flex;gap:10px;justify-content:center}",
      ".fb-face{flex:1;max-width:180px;min-height:96px;background:#fff;border:3px solid #ffd23f;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px;box-shadow:0 5px 0 rgba(43,45,66,.18)}",
      ".fb-face:active{transform:scale(.96);background:#fff3c4}",
      ".fb-emoji{font-size:46px;line-height:1}.fb-cap{font-size:15px;font-weight:700;word-break:keep-all;text-align:center}",
      ".fb-skip{display:block;margin:6px auto 0;background:none;border:0;color:#5b6477;font-size:15px;text-decoration:underline;min-height:44px;padding:0 16px}",
      ".fb-thanks{text-align:center;font-size:26px;font-weight:700;padding:14px 0;color:#2b2d42}",
      ".fb-react{width:max-content;max-width:92vw;position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:70;pointer-events:none;text-align:center;animation:fbpop 2.6s ease forwards}",
      ".fb-react .fb-big{font-size:84px;line-height:1}.fb-react .fb-msg{display:inline-block;margin-top:4px;background:#fff;border:3px solid #ffd23f;border-radius:20px;padding:6px 18px;font-size:26px;font-weight:700;color:#2b2d42;word-break:keep-all}",
      ".fb-react.fb-sad .fb-msg{border-color:#8fb4ff}",
      "@keyframes fbpop{0%{opacity:0;transform:translateX(-50%) scale(.5)}15%{opacity:1;transform:translateX(-50%) scale(1.15)}30%{transform:translateX(-50%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1)}}",
      "@keyframes fbtear{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(46px)}}",
      "#fb-panel{background:#fff;border:3px solid #2f6fde;border-radius:20px;padding:14px;margin-top:14px;font-size:16px}",
      "#fb-panel h2{font-size:20px;margin:0 0 8px}",
      "#fb-panel button{font:inherit;background:#2f6fde;color:#fff;border:0;border-radius:12px;padding:10px 14px;margin:4px 6px 4px 0;min-height:44px;cursor:pointer}",
      "#fb-panel button.fb-danger,#fb-panel button.fb-alt{background:#8a93a6}",
      "#fb-panel .fb-h3{font-size:16px;margin:10px 0 2px}",
      "#fb-panel textarea{width:100%;box-sizing:border-box;height:90px;font:12px monospace;border-radius:10px;border:2px solid #cfd8ee;padding:6px;margin-top:6px}",
      "#fb-panel table{border-collapse:collapse;margin:6px 0}#fb-panel td,#fb-panel th{border:1px solid #dde3f3;padding:4px 10px;text-align:center}",
      "#fb-panel .fb-note{font-size:13px;color:#5b6477;margin:6px 0 0}"
    ].join("");
    (doc.head || doc.documentElement).appendChild(st);

    // ---------- 아이용 평가 시트 ----------
    var closeSheet = function () { var s = doc.getElementById("fb-sheet"); if (s) s.remove(); };
    var showSheet = function (build) {
      closeSheet();
      var wrap = doc.createElement("div"); wrap.id = "fb-sheet";
      var card = doc.createElement("div"); card.className = "fb-card"; wrap.appendChild(card);
      doc.body.appendChild(wrap); build(card);
    };
    var thanks = function (card, msg, next) {
      card.innerHTML = '<div class="fb-thanks">' + msg + "</div>";
      setTimeout(function () { next ? next() : closeSheet(); }, 1100);
    };
    var askFace = function (stageId, next) {
      showSheet(function (card) {
        renderFacePrompt(card, {
          question: "재미있었어요?", speak: speak,
          onSelect: function (v) { fb.rateFace(stageId, v); thanks(card, "고마워요! ⭐", next); },
          onSkip: function () { fb.skipFace(stageId); closeSheet(); if (next) next(); }
        });
      });
    };
    var askLike = function () {
      showSheet(function (card) {
        renderFacePrompt(card, {
          question: "또 하고 싶어요?", speak: speak,
          onSelect: function (v) { fb.rateLike(v === 3 ? 1 : 0); thanks(card, "고마워요! ⭐"); },
          onSkip: function () { fb.skipLike(); closeSheet(); }
        });
      });
    };

    // ---------- 화면 관찰 ----------
    var stageOf = function () {
      var els = doc.querySelectorAll("[data-testid]");
      for (var i = 0; i < els.length; i++) { var m = /^stage-(\d+)$/.exec(els[i].getAttribute("data-testid")); if (m) return "stage" + m[1]; }
      return null;
    };
    // ---------- 효과음 (WebAudio로 만든 짧은 소리. 파일·저작권 문제 없음) ----------
    var sfxOn = function () { try { return localStorage.getItem("fb.sfx") !== "off"; } catch (e) { return true; } };
    var actx = null;
    var tone = function (t0, freq, dur, type, vol) {
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = freq; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.start(t0); o.stop(t0 + dur + 0.05);
    };
    var playSfx = function (kind) {
      try {
        if (!sfxOn()) return 0;
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return 0;
        if (!actx) actx = new AC(); if (actx.resume) actx.resume();
        var t = actx.currentTime + 0.02;
        if (kind === "win") {            // 빵~빠라바~밤! 밝은 팡파르
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(t + i * 0.11, f, 0.16, "triangle", 0.22); });
          [1046.5, 1318.5, 1568].forEach(function (f) { tone(t + 0.52, f, 0.75, "triangle", 0.16); tone(t + 0.52, f / 2, 0.75, "sine", 0.1); });
          [2093, 2637, 3136, 2637, 3136, 4186].forEach(function (f, i) { tone(t + 0.62 + i * 0.07, f, 0.12, "sine", 0.05); });   // 반짝반짝
          return 1250;
        }
        tone(t, 523.25, 0.22, "sine", 0.12); tone(t + 0.2, 440, 0.32, "sine", 0.1);   // 부드럽게 내려오는 두 음 (다시 해 보자)
        return 650;
      } catch (e) { return 0; }
    };

    // ---------- 정답/오답 연출 (게임 로직은 건드리지 않음) ----------
    var reactTimer = null;
    // 정답 때 키운 카드는 다음 문제로 넘어가기 전에 반드시 원래 크기로 되돌린다.
    // (fill:"forwards" 애니메이션은 끝나도 남고, 게임이 같은 자리의 카드를 다음 문제에 다시 쓰기 때문)
    var grow = null, growEl = null, growTimer = null;
    var clearGrow = function () {
      try { clearTimeout(growTimer); if (grow) grow.cancel(); } catch (e) {}
      grow = null; growEl = null;
    };
    var react = function (el, right) {
      try {
        clearGrow();
        var old = doc.getElementById("fb-react"); if (old) old.remove();
        var r = doc.createElement("div"); r.id = "fb-react"; r.className = "fb-react" + (right ? "" : " fb-sad");
        var msgs = right ? ["우와~ 정답이에요! 정말 잘했어요!", "짝짝짝! 정답이에요! 최고예요!", "와아~ 맞혔어요! 정말 대단해요!"] : ["괜찮아요~ 우리 다시 한번 해볼까요?"];
        var msg = msgs[Math.floor(Math.random() * msgs.length)];
        r.innerHTML = '<div class="fb-big">' + (right ? "😄" : "😢") + '</div><div class="fb-msg"></div>';
        r.lastChild.textContent = msg;
        doc.body.appendChild(r);
        clearTimeout(reactTimer); reactTimer = setTimeout(function () { r.remove(); }, 2600);
        var hold = playSfx(right ? "win" : "oops");
        if (hold && window.__fbHold) window.__fbHold(hold);
        if (window.__fbSay) window.__fbSay(msg); else speak(msg);
        if (el && el.animate) {
          if (right) { grow = el.animate([{ transform: "scale(1)" }, { transform: "scale(1.4) rotate(-4deg)" }, { transform: "scale(1.25) rotate(3deg)" }, { transform: "scale(1.3)" }], { duration: 1200, easing: "ease-out", fill: "forwards" }); growEl = el; growTimer = setTimeout(clearGrow, 2200); }
          else el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(0)" }], { duration: 450 });
          var b = el.getBoundingClientRect(), f = doc.createElement("div");
          f.textContent = right ? "😄" : "😢"; f.setAttribute("aria-hidden", "true");
          f.style.cssText = "position:fixed;z-index:71;pointer-events:none;font-size:44px;left:" + (b.left + b.width / 2 - 22) + "px;top:" + (b.top + (right ? -10 : b.height * 0.2)) + "px;animation:" + (right ? "fbpop" : "fbtear") + " 1.6s ease forwards";
          if (right) f.style.transform = "none";
          doc.body.appendChild(f); setTimeout(function () { f.remove(); }, 1700);
        }
      } catch (e) {}
    };
    var onChoice = function (el, cls) {
      var prev = elState.get(el);
      var now = /\bchoice-right\b/.test(cls) ? "right" : /\bchoice-oops\b/.test(cls) ? "oops" : "";
      if (now === prev) return; elState.set(el, now);
      if (prev === "right" && now === "" && el === growEl) clearGrow();   // 다음 문제로 바뀌며 정답 표시가 사라지면 크기도 원래대로
      if (now === "right") react(el, true); else if (now === "oops") react(el, false);
      if (!stage) return;
      if (now === "right") { attemptNo++; fb.answer(stage, "q" + (correctInStage + 1), true, attemptNo); correctInStage++; attemptNo = 0; attemptsInStage++; }
      else if (now === "oops") { attemptNo++; attemptsInStage++; fb.answer(stage, "q" + (correctInStage + 1), false, attemptNo); }
    };
    var scan = function () {
      if (growEl && (!growEl.isConnected || !/\bchoice-right\b/.test(growEl.getAttribute("class") || ""))) clearGrow();   // 카드가 사라졌거나 정답 표시가 없어졌으면 정리
      var s = stageOf();
      if (s !== stage) {
        stage = s; attemptsInStage = 0; attemptNo = 0; correctInStage = 0; seenResult = null;
        if (stage) { fb.enterStage(stage); enteredAt = Date.now(); }
        closeSheet();
      }
      var pass = doc.querySelector('[data-testid="result-pass"]');
      var fail = doc.querySelector('[data-testid="result-fail"]');
      if (stage && pass && seenResult !== "pass") {
        seenResult = "pass";
        fb.completeStage(stage, Math.max(1, attemptsInStage), Math.max(0, Date.now() - enteredAt));
        var last = stage === "stage6";
        askFace(stage, last ? function () { fb.endSession("finish"); askLike(); } : null);
      } else if (stage && fail && seenResult !== "fail") { seenResult = "fail"; }
      if (!pass && !fail) seenResult = null;
      var pd = doc.querySelector('[data-testid="parent-dashboard"]');
      if (pd && !doc.getElementById("fb-panel")) buildPanel(pd); else if (!pd) { var p = doc.getElementById("fb-panel"); if (p) p.remove(); }
    };

    // ---------- 보호자 화면 패널 ----------
    var summarize = function () {
      var ev = fb.getEvents(), cnt = { 3: 0, 2: 0, 1: 0 }, skipped = 0, like = [0, 0];
      ev.forEach(function (e) {
        if (e.type === "rating_face") { if (e.value) cnt[e.value]++; else skipped++; }
        if (e.type === "rating_like" && e.value !== undefined) like[e.value]++;
      });
      var sessions = {}; ev.forEach(function (e) { sessions[e.session_id] = 1; });
      return { n: ev.length, sessions: Object.keys(sessions).length, cnt: cnt, skipped: skipped, like: like };
    };
    var buildPanel = function (anchor) {
      var p = doc.createElement("section"); p.id = "fb-panel"; p.setAttribute("data-testid", "fb-panel");
      var render = function () {
        var s = summarize();
        p.innerHTML = '<h2>아이 평가 기록</h2>' +
          '<p>기록 ' + s.n + '건 · 플레이 ' + s.sessions + '번</p>' +
          '<table><tr><th>😊 재미있었어요</th><th>😐 보통이에요</th><th>🤔 조금 어려웠어요</th><th>건너뜀</th></tr><tr><td>' + s.cnt[3] + '</td><td>' + s.cnt[2] + '</td><td>' + s.cnt[1] + '</td><td>' + s.skipped + '</td></tr></table>' +
          '<p>또 하고 싶어요: 예 ' + s.like[1] + ' / 아니요 ' + s.like[0] + '</p>' +
          '<div><button id="fb-csv" type="button">CSV 내려받기</button><button id="fb-copy" type="button">CSV 보기·복사</button><button id="fb-clear" type="button" class="fb-danger">기록 지우기</button></div>' +
          '<div id="fb-out"></div>' +
          '<h3 class="fb-h3">읽어 주는 목소리</h3><div id="fb-voices"></div>' +
          '<p class="fb-note">이름·계정·기기 정보는 저장하지 않으며, 이 기기 안에만 보관됩니다. 분석 노트북에 CSV를 올리면 분포와 행동 지표를 볼 수 있어요.</p>';
        p.querySelector("#fb-csv").onclick = function () {
          var csv = fb.exportCSV(), msg = p.querySelector("#fb-out");
          var fallback = function () { try { downloadText(doc, "feedback.csv", csv); } catch (e) { showText(); } };
          try {
            if (window.claude && window.claude.use) {
              window.claude.use("downloads").then(function (d) {
                if (!d) return fallback();
                return d.save({ filename: "feedback.csv", data: "\uFEFF" + csv }).then(function () { msg.textContent = "저장했어요."; }, function (e) {
                  var c = e && e.code;
                  if (c === "declined") msg.textContent = "저장을 취소했어요.";
                  else if (c === "rate_limited") msg.textContent = "잠시 후 다시 눌러 주세요.";
                  else showText();
                });
              }, fallback);
            } else fallback();
          } catch (e) { fallback(); }
        };
        var vp = p.querySelector("#fb-voices"), cur = getVoice();
        var addVoiceBtn = function (id, label) {
          var b = doc.createElement("button"); b.type = "button"; b.textContent = (id === cur ? "✓ " : "") + label + " 들어보기";
          b.className = id === cur ? "" : "fb-alt"; b.setAttribute("data-voice", id);
          b.onclick = function () { if (window.__fbPreview) window.__fbPreview(id); render(); };
          vp.appendChild(b);
        };
        if (TTS) VOICES.forEach(function (v) { addVoiceBtn(v, VOICE_LABEL[v]); });
        addVoiceBtn("device", VOICE_LABEL.device);
        if (!TTS) {   // 단독 HTML: 이 기기에 있는 한국어 목소리와 높낮이 4가지를 고를 수 있게 한다
          Object.keys(TONES).forEach(function (k) { addVoiceBtn("tone:" + k, TONES[k].label); });
          var kov = window.__fbKoVoices ? window.__fbKoVoices() : [];
          kov.forEach(function (x) { addVoiceBtn("dev:" + (x.voiceURI || x.name), x.name); });
          var nt = doc.createElement("p"); nt.className = "fb-note";
          nt.textContent = kov.length ? "이 기기에서 찾은 한국어 목소리 " + kov.length + "개와 높낮이 4가지를 고를 수 있어요." : "이 기기에서 한국어 목소리를 찾지 못했어요. 높낮이 4가지만 고를 수 있어요. 목소리 종류는 기기·브라우저 설정에서 한국어 음성을 추가하면 늘어나요.";
          vp.appendChild(nt);
        }
        var sb = doc.createElement("button"); sb.type = "button"; sb.className = sfxOn() ? "" : "fb-alt";
        sb.textContent = "효과음(빵빠레) " + (sfxOn() ? "켜짐 ✓" : "꺼짐");
        sb.onclick = function () { try { localStorage.setItem("fb.sfx", sfxOn() ? "off" : "on"); } catch (e) {} if (sfxOn()) playSfx("win"); render(); };
        vp.appendChild(sb);
        var showText = function () { var o = p.querySelector("#fb-out"); o.innerHTML = '<textarea readonly></textarea>'; var t = o.firstChild; t.value = fb.exportCSV(); t.focus(); t.select(); };
        p.querySelector("#fb-copy").onclick = showText;
        p.querySelector("#fb-clear").onclick = function () { if (confirm("평가 기록을 모두 지울까요?")) { fb.clear(); fb.newSession(); render(); } };
      };
      render(); anchor.appendChild(p);
    };

    // ---------- 시작 ----------
    fb.newSession();
    doc.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-testid]") : null;
      if (!t) return;
      var id = t.getAttribute("data-testid");
      if (id === "retry-btn" && stage) { fb.retry(stage); correctInStage = 0; attemptNo = 0; }
      if (id === "first-page-btn") { fb.endSession("home"); fb.newSession(); }
    }, true);
    var pending = false;
    var mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === "attributes" && m.target.getAttribute && /^choice-/.test(m.target.getAttribute("data-testid") || "")) onChoice(m.target, m.target.getAttribute("class") || "");
      });
      if (!pending) { pending = true; setTimeout(function () { pending = false; try { scan(); } catch (e) {} }, 60); }
    });
    try { if (window.speechSynthesis && window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener("voiceschanged", function () { try { var pn = doc.getElementById("fb-panel"); if (pn) { pn.remove(); scan(); } } catch (e) {} }); } catch (e) {}
    mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    doc.addEventListener("visibilitychange", function () { if (doc.visibilityState === "hidden") fb.endSession("close"); });
    scan();
    window.__fb = fb;   // 시험·점검용
  } catch (err) { try { console.warn("[feedback bridge]", err); } catch (e) {} }
})();
