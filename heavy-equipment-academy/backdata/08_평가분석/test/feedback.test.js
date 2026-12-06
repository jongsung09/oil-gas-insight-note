import test from "node:test";
import assert from "node:assert/strict";
import { createFeedbackStore, sanitizeEvent, toCSV, loadEvents, STORAGE_KEY, MAX_EVENTS, CSV_COLUMNS } from "../src/feedback.js";

const memStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), _m: m }; };
let t = 1000; const clock = () => (t += 10);
const mk = (s = memStorage()) => ({ s, f: createFeedbackStore({ storage: s, now: clock, uuid: (() => { let i = 0; return () => "sess-" + ++i; })() }) });

test("표정 평가는 1~3만 받고 그 밖의 값은 버린다", () => {
  const { f } = mk();
  assert.equal(f.rateFace("stage1", 3), true);
  assert.equal(f.rateFace("stage1", 4), false);
  assert.equal(f.rateFace("stage1", 0), false);
  assert.equal(f.rateFace("stage1", "3"), false);
  assert.equal(f.getEvents().length, 1);
});

test("건너뛰기는 기록하되 점수는 없다", () => {
  const { f } = mk();
  f.skipFace("stage2"); f.skipLike();
  const ev = f.getEvents();
  assert.equal(ev.length, 2);
  assert.ok(ev.every((e) => e.skipped === true && e.value === undefined));
});

test("좋아요는 0 또는 1만", () => {
  const { f } = mk();
  assert.equal(f.rateLike(1), true); assert.equal(f.rateLike(0), true);
  assert.equal(f.rateLike(2), false); assert.equal(f.rateLike(-1), false);
});

test("허용하지 않은 필드(이름 등)는 저장되지 않는다", () => {
  const e = sanitizeEvent({ ts: 1, session_id: "a", type: "stage_enter", stage_id: "s1", name: "철수", email: "x@y.z", device: "abc" });
  assert.deepEqual(e, { ts: 1, session_id: "a", type: "stage_enter", stage_id: "s1" });
});

test("알 수 없는 이벤트 종류는 버린다", () => {
  assert.equal(sanitizeEvent({ ts: 1, session_id: "a", type: "hack" }), null);
});

test("저장하고 다시 불러온다", () => {
  const { s, f } = mk();
  f.newSession("5-6"); f.enterStage("s1"); f.rateFace("s1", 2);
  const f2 = createFeedbackStore({ storage: s });
  assert.equal(f2.getEvents().length, 3);
});

test("손상된 저장값은 무시하고 빈 상태로 시작한다", () => {
  for (const bad of ["{", "null", '{"v":2,"events":[]}', '{"v":1,"events":"x"}', "[]"]) {
    const s = memStorage(); s.setItem(STORAGE_KEY, bad);
    assert.deepEqual(loadEvents(s), []);
  }
});

test("저장값 안의 잘못된 이벤트만 걸러낸다", () => {
  const s = memStorage();
  s.setItem(STORAGE_KEY, JSON.stringify({ v: 1, events: [
    { ts: 1, session_id: "a", type: "rating_face", stage_id: "s1", value: 3 },
    { ts: 2, session_id: "a", type: "rating_face", stage_id: "s1", value: 99 },
    "zzz", null,
  ] }));
  assert.equal(loadEvents(s).length, 1);
});

test("저장소가 없거나 쓰기 실패해도 예외 없이 메모리에서 동작", () => {
  const broken = { getItem() { throw new Error("x"); }, setItem() { throw new Error("full"); }, removeItem() { throw new Error("x"); } };
  const f = createFeedbackStore({ storage: broken });
  assert.equal(f.rateFace("s1", 3), true);
  assert.equal(f.getEvents().length, 1);
  f.clear();
  assert.equal(f.getEvents().length, 0);
});

test("이벤트 수는 상한을 넘지 않는다", () => {
  const { f } = mk();
  for (let i = 0; i < MAX_EVENTS + 20; i++) f.retry("s1");
  assert.equal(f.getEvents().length, MAX_EVENTS);
});

test("보호자 의견은 200자로 자르고 빈 글은 저장하지 않는다", () => {
  const { f } = mk();
  assert.equal(f.addComment("   "), false);
  f.addComment("가".repeat(500));
  assert.equal(f.getEvents()[0].text.length, 200);
});

test("CSV: 머리글, 쉼표·따옴표·줄바꿈 처리, 수식 주입 방지", () => {
  const { f } = mk();
  f.addComment('재미있어요, "또" 해요\n두번째 줄');
  f.addComment("=HYPERLINK(\"http://x\")");
  const csv = f.exportCSV();
  const lines = csv.split("\r\n");
  assert.equal(lines[0], CSV_COLUMNS.join(","));
  assert.ok(csv.includes('"재미있어요, ""또"" 해요\n두번째 줄"'));
  assert.ok(csv.includes("'=HYPERLINK"));
});

test("clear 후에는 저장소도 비워진다", () => {
  const { s, f } = mk();
  f.rateLike(1); f.clear();
  assert.equal(s.getItem(STORAGE_KEY), null);
  assert.equal(f.getEvents().length, 0);
});

test("세션이 바뀌면 session_id가 달라지고, 서로 다른 세션으로 기록된다", () => {
  const { f } = mk();
  f.newSession(); const a = f.sessionId(); f.newSession(); const b = f.sessionId();
  assert.notEqual(a, b);
  assert.deepEqual([...new Set(f.getEvents().map((e) => e.session_id))].sort(), [a, b].sort());
});

test("stage_complete의 숫자 필드는 음수·소수를 거부", () => {
  const { f } = mk();
  assert.equal(f.completeStage("s1", -1, 100), false);
  assert.equal(f.completeStage("s1", 1.5, 100), false);
  assert.equal(f.completeStage("s1", 2, 1500), true);
});
