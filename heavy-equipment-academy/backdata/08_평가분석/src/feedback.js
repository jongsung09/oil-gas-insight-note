// 꼬마 중장비 아카데미 - 아이 평가·행동 기록 모듈 (의존성 없음, ES module)
// 원칙
//  1) 개인정보를 받지 않는다: 이름·계정·기기 식별자 없음. 세션 id는 매번 새로 만든 난수.
//  2) 저장은 기기 안(localStorage)에만 한다. 서버로 보내지 않는다.
//  3) 내보내기는 보호자 화면에서 사람이 직접 한다(CSV/JSON 내려받기).
//  4) 평가는 건너뛸 수 있고, 틀림·낮은 점수에 부정적 표현을 쓰지 않는다.
//  5) 저장값이 손상되어도 게임이 멈추지 않는다(불러올 때 검증하고 버림).

export const STORAGE_KEY = "feedback.v1";
export const MAX_EVENTS = 5000;
export const MAX_COMMENT = 200;

// 표정 값: 3 = 좋아요, 2 = 보통, 1 = 어려웠어요  (빨간색·X 표시 없이 중립 문구)
export const FACE = Object.freeze({ GOOD: 3, OK: 2, HARD: 1 });
export const FACE_LABEL = Object.freeze({ 3: "재미있었어요", 2: "보통이에요", 1: "조금 어려웠어요" });
export const AGE_BANDS = Object.freeze(["3-4", "5-6", "unknown"]);

// 기록할 수 있는 이벤트 종류와, 종류별 허용 필드(그 외 필드는 버린다)
const SCHEMA = Object.freeze({
  session_start: ["age_band"],
  session_end: ["reason"],            // "home" | "close" | "finish"
  stage_enter: ["stage_id"],
  stage_complete: ["stage_id", "attempts", "duration_ms"],
  question_answer: ["stage_id", "question_id", "correct", "attempt_no"],
  retry: ["stage_id"],
  rating_face: ["stage_id", "value", "skipped"],
  rating_like: ["value", "skipped"],  // value: 1 = 또 하고 싶어요, 0 = 아니에요
  parent_comment: ["text"],
});
export const EVENT_TYPES = Object.freeze(Object.keys(SCHEMA));

const newId = () => {
  const c = globalThis.crypto;
  if (c && c.randomUUID) return c.randomUUID();
  return "s" + Math.random().toString(36).slice(2) + Date.now().toString(36);
};

const isInt = (v) => Number.isInteger(v);

// 이벤트 1건을 검증·정리한다. 올바르지 않으면 null.
export function sanitizeEvent(raw) {
  if (!raw || typeof raw !== "object") return null;
  const type = raw.type;
  if (!EVENT_TYPES.includes(type)) return null;
  if (typeof raw.session_id !== "string" || raw.session_id.length === 0 || raw.session_id.length > 80) return null;
  if (!isInt(raw.ts) || raw.ts < 0) return null;
  const out = { ts: raw.ts, session_id: raw.session_id, type };
  for (const k of SCHEMA[type]) {
    const v = raw[k];
    if (v === undefined || v === null) continue;
    switch (k) {
      case "value":
        if (type === "rating_face") { if (![1, 2, 3].includes(v)) return null; }
        else if (![0, 1].includes(v)) return null;
        out.value = v; break;
      case "skipped": out.skipped = v === true; break;
      case "correct": out.correct = v === true; break;
      case "attempts": case "attempt_no": case "duration_ms":
        if (!isInt(v) || v < 0 || v > 1e9) return null; out[k] = v; break;
      case "age_band": out.age_band = AGE_BANDS.includes(v) ? v : "unknown"; break;
      case "reason": out.reason = ["home", "close", "finish"].includes(v) ? v : "close"; break;
      case "text": out.text = String(v).slice(0, MAX_COMMENT); break;
      default: // stage_id, question_id
        if (typeof v !== "string" || v.length > 60) return null; out[k] = v;
    }
  }
  // 점수형 평가는 값이 없고 건너뛰지도 않았다면 의미가 없다
  if ((type === "rating_face" || type === "rating_like") && out.value === undefined && !out.skipped) return null;
  return out;
}

export function loadEvents(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!data || data.v !== 1 || !Array.isArray(data.events)) return [];
    return data.events.map(sanitizeEvent).filter(Boolean).slice(-MAX_EVENTS);
  } catch { return []; }
}

export function createFeedbackStore({ storage, now = () => Date.now(), uuid = newId } = {}) {
  const mem = new Map();
  const store = storage || { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  let events = loadEvents(store);
  let sessionId = uuid();
  const persist = () => {
    try { store.setItem(STORAGE_KEY, JSON.stringify({ v: 1, events })); } catch { /* 저장 불가: 메모리에만 유지 */ }
  };
  const log = (type, data = {}) => {
    const ev = sanitizeEvent({ ...data, type, ts: now(), session_id: sessionId });
    if (!ev) return false;
    events.push(ev);
    if (events.length > MAX_EVENTS) events = events.slice(-MAX_EVENTS);
    persist();
    return true;
  };
  return {
    sessionId: () => sessionId,
    newSession(ageBand = "unknown") { sessionId = uuid(); return log("session_start", { age_band: ageBand }); },
    endSession(reason = "close") { return log("session_end", { reason }); },
    enterStage: (stage_id) => log("stage_enter", { stage_id }),
    completeStage: (stage_id, attempts, duration_ms) => log("stage_complete", { stage_id, attempts, duration_ms }),
    answer: (stage_id, question_id, correct, attempt_no) => log("question_answer", { stage_id, question_id, correct, attempt_no }),
    retry: (stage_id) => log("retry", { stage_id }),
    rateFace: (stage_id, value) => log("rating_face", { stage_id, value }),
    skipFace: (stage_id) => log("rating_face", { stage_id, skipped: true }),
    rateLike: (value) => log("rating_like", { value }),
    skipLike: () => log("rating_like", { skipped: true }),
    addComment: (text) => (String(text ?? "").trim() ? log("parent_comment", { text: String(text).trim() }) : false),
    getEvents: () => events.map((e) => ({ ...e })),
    clear() { events = []; try { store.removeItem(STORAGE_KEY); } catch { /* 무시 */ } },
    exportJSON: () => JSON.stringify(events, null, 1),
    exportCSV: () => toCSV(events),
  };
}

export const CSV_COLUMNS = Object.freeze([
  "ts", "session_id", "type", "stage_id", "question_id", "correct", "attempt_no",
  "attempts", "duration_ms", "value", "skipped", "age_band", "reason", "text",
]);

const csvCell = (v) => {
  if (v === undefined || v === null) return "";
  let s = String(v);
  // 스프레드시트 수식 주입 방지: = + - @ 로 시작하는 글은 앞에 ' 를 붙인다
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

export function toCSV(events) {
  const lines = [CSV_COLUMNS.join(",")];
  for (const e of events) lines.push(CSV_COLUMNS.map((c) => csvCell(e[c])).join(","));
  return lines.join("\r\n") + "\r\n";
}

// ---------- 화면 조각(바닐라 DOM). 게임에서는 같은 로직을 React 컴포넌트로 감싸 써도 된다. ----------
// 표정 3개 + "다음에 할래요(건너뛰기)". 소리 안내는 speak 함수가 있을 때만.
export function renderFacePrompt(container, { question = "재미있었어요?", onSelect, onSkip, speak } = {}) {
  const doc = container.ownerDocument;
  container.innerHTML = "";
  const box = doc.createElement("div");
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", question);
  box.dataset.testid = "face-prompt";
  const q = doc.createElement("p"); q.textContent = question; q.className = "fb-question";
  box.appendChild(q);
  const row = doc.createElement("div"); row.className = "fb-faces";
  const faces = [[3, "😊"], [2, "😐"], [1, "🤔"]];  // 어려움은 슬픈 얼굴 대신 생각하는 얼굴
  for (const [value, emoji] of faces) {
    const b = doc.createElement("button");
    b.type = "button"; b.className = "fb-face"; b.dataset.value = String(value);
    b.setAttribute("aria-label", FACE_LABEL[value]);
    b.innerHTML = `<span class="fb-emoji">${emoji}</span><span class="fb-cap">${FACE_LABEL[value]}</span>`;
    b.addEventListener("click", () => onSelect && onSelect(value));
    row.appendChild(b);
  }
  box.appendChild(row);
  const skip = doc.createElement("button");
  skip.type = "button"; skip.className = "fb-skip"; skip.textContent = "다음에 할래요";
  skip.dataset.testid = "face-skip";
  skip.addEventListener("click", () => onSkip && onSkip());
  box.appendChild(skip);
  container.appendChild(box);
  if (speak) speak(question);
  return box;
}

// 보호자 화면용: 내려받기 링크 만들기 (브라우저 전용)
export function downloadText(doc, filename, text, mime = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿" + text], { type: mime });  // BOM: 엑셀에서 한글 깨짐 방지
  const a = doc.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  doc.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
