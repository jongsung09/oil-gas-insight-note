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

    // ---------- 아이 친화 음성: 게임의 모든 읽어주기에 한국어 여성 음성 + 밝은 톤 적용 ----------
    (function () {
      try {
        var ss = window.speechSynthesis; if (!ss || ss.__fbVoice) return;
        var FEMALE = /yuna|유나|sunhi|선히|heami|혜미|seoyeon|서연|google.*(한국|korean)|korean.*female|female/i, MALE = /injoon|인준|hyunsu|현수|male(?!.*fe)|남/i;
        var pick = function () {
          var vs = (ss.getVoices && ss.getVoices() || []).filter(function (x) { return /^ko([-_]|$)/i.test(x.lang || ""); });
          return vs.filter(function (x) { return FEMALE.test(x.name); })[0] || vs.filter(function (x) { return !MALE.test(x.name); })[0] || vs[0] || null;
        };
        var orig = ss.speak.bind(ss);
        ss.speak = function (u) {
          try { u.lang = "ko-KR"; u.pitch = 1.35; u.rate = 1.0; u.volume = 1; } catch (e) {}
          try { var v = pick(); if (v) u.voice = v; } catch (e) {}
          return orig(u);
        };
        ss.__fbVoice = true;
        if (ss.addEventListener) ss.addEventListener("voiceschanged", function () {});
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
      ".fb-react{width:max-content;max-width:92vw;position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:70;pointer-events:none;text-align:center;animation:fbpop 1.9s ease forwards}",
      ".fb-react .fb-big{font-size:84px;line-height:1}.fb-react .fb-msg{display:inline-block;margin-top:4px;background:#fff;border:3px solid #ffd23f;border-radius:20px;padding:6px 18px;font-size:26px;font-weight:700;color:#2b2d42;word-break:keep-all}",
      ".fb-react.fb-sad .fb-msg{border-color:#8fb4ff}",
      "@keyframes fbpop{0%{opacity:0;transform:translateX(-50%) scale(.5)}15%{opacity:1;transform:translateX(-50%) scale(1.15)}30%{transform:translateX(-50%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1)}}",
      "@keyframes fbtear{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(46px)}}",
      "#fb-panel{background:#fff;border:3px solid #2f6fde;border-radius:20px;padding:14px;margin-top:14px;font-size:16px}",
      "#fb-panel h2{font-size:20px;margin:0 0 8px}",
      "#fb-panel button{font:inherit;background:#2f6fde;color:#fff;border:0;border-radius:12px;padding:10px 14px;margin:4px 6px 4px 0;min-height:44px;cursor:pointer}",
      "#fb-panel button.fb-danger{background:#8a93a6}",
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
    // ---------- 정답/오답 연출 (게임 로직은 건드리지 않음) ----------
    var reactTimer = null;
    var react = function (el, right) {
      try {
        var old = doc.getElementById("fb-react"); if (old) old.remove();
        var r = doc.createElement("div"); r.id = "fb-react"; r.className = "fb-react" + (right ? "" : " fb-sad");
        var msgs = right ? ["와, 맞았어요! 최고예요!", "우와, 정답이에요! 대단해요!", "짝짝짝! 잘했어요!"] : ["괜찮아요, 우리 다시 한번 해볼까요?"];
        var msg = msgs[Math.floor(Math.random() * msgs.length)];
        r.innerHTML = '<div class="fb-big">' + (right ? "😄" : "😢") + '</div><div class="fb-msg"></div>';
        r.lastChild.textContent = msg;
        doc.body.appendChild(r);
        clearTimeout(reactTimer); reactTimer = setTimeout(function () { r.remove(); }, 2000);
        speak(msg);
        if (el && el.animate) {
          if (right) el.animate([{ transform: "scale(1)" }, { transform: "scale(1.4) rotate(-4deg)" }, { transform: "scale(1.25) rotate(3deg)" }, { transform: "scale(1.3)" }], { duration: 1200, easing: "ease-out", fill: "forwards" });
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
      if (now === "right") react(el, true); else if (now === "oops") react(el, false);
      if (!stage) return;
      if (now === "right") { attemptNo++; fb.answer(stage, "q" + (correctInStage + 1), true, attemptNo); correctInStage++; attemptNo = 0; attemptsInStage++; }
      else if (now === "oops") { attemptNo++; attemptsInStage++; fb.answer(stage, "q" + (correctInStage + 1), false, attemptNo); }
    };
    var scan = function () {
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
    mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    doc.addEventListener("visibilitychange", function () { if (doc.visibilityState === "hidden") fb.endSession("close"); });
    scan();
    window.__fb = fb;   // 시험·점검용
  } catch (err) { try { console.warn("[feedback bridge]", err); } catch (e) {} }
})();
