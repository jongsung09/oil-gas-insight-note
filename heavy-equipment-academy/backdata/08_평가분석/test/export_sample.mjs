// JS 모듈로 실제 이벤트를 만들어 CSV로 저장 (파이썬 분석 도구와의 연결 시험용)
import { createFeedbackStore } from "../src/feedback.js";
import fs from "node:fs";
let t = 1_700_000_000_000; const f = createFeedbackStore({ now: () => (t += 1000) });
f.newSession("5-6"); f.enterStage("s1"); f.answer("s1", "q1", false, 1); f.retry("s1"); f.answer("s1", "q1", true, 2);
f.completeStage("s1", 2, 12000); f.rateFace("s1", 3); f.enterStage("s2"); f.skipFace("s2");
f.rateLike(1); f.addComment('재미있게 잘 놀았어요, "또" 하고 싶대요'); f.addComment("=SUM(1)"); f.endSession("finish");
f.newSession("3-4"); f.enterStage("s1"); f.answer("s1", "q1", false, 1); f.rateFace("s1", 1); f.rateLike(0); f.addComment("너무 어려워서 그만하고 싶어했어요"); f.endSession("close");
fs.writeFileSync(process.argv[2], "﻿" + f.exportCSV());
