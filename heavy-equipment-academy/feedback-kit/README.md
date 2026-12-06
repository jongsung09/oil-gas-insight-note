# 아이 평가·행동 기록 키트 (꼬마 중장비 아카데미)

게임에 아이들이 평가(표정·좋아요)를 남기고 행동을 기록하게 하는 모듈과, 그 기록을 분석하는 도구입니다.

## 구성
| 파일 | 역할 | 상태 |
|---|---|---|
| `src/feedback.js` | 평가·행동 기록 모듈 (저장, 검증, CSV 내보내기, 표정 화면 조각) | 단위 시험 15개 통과 |
| `demo/feedback_demo.html` | 위 모듈을 브라우저에서 보여 주는 시연 페이지 | 브라우저 시험 통과 |
| `analysis/feedback_analysis.py` / `04_feedback_analysis.ipynb` | 분석 도구 (코랩용 노트북 포함) | 단위 시험 8개 통과, 가짜 데이터로 실행 확인 |
| `test/` | 시험 (JS 15 + Python 8 + 브라우저 시연) | |

## 현재 상태 (정직하게)
- **게임 본체에는 아직 연결하지 못했습니다.** 작업 환경이 새 컨테이너로 바뀌면서 게임 소스가 사라졌고(푸시 불가), 사용자 쪽 압축본으로 복원해야 합니다. 연결 지점은 아래에 정리했습니다.
- **실제 아이 데이터는 없습니다.** 분석 결과는 모두 가짜 데이터로 동작을 시험한 것입니다(도구가 큰 경고문을 출력합니다).
- 보호자 의견의 감성 분류는 기본이 단어 목록 방식의 단순 기준선입니다. 한국어 감성 모델은 코랩에서 연결·검증해야 합니다(이 환경에서는 Hugging Face에 접속할 수 없어 실행하지 못했습니다).

## 설계 원칙
1. 개인정보를 받지 않는다: 이름·계정·기기 식별자 없음. 세션 id는 매번 새로 만든 난수. 연령대(3-4 / 5-6 / 모름)만 선택적으로.
2. 저장은 기기 안에서만. 서버 전송 없음. 내보내기는 보호자 화면에서 사람이 직접 CSV로 내려받는다.
3. 평가는 건너뛸 수 있다("다음에 할래요"). 건너뜀은 점수로 세지 않고 따로 센다.
4. 감점·빨간 X 없음: 가장 낮은 값도 "조금 어려웠어요"(🤔)이며 슬픈 얼굴을 쓰지 않는다.
5. 저장값이 손상돼도 게임이 멈추지 않는다(불러올 때 검증, 쓰기 실패 시 메모리에서 계속).

## 기록하는 것
- 표정: 3(재미있었어요) / 2(보통이에요) / 1(조금 어려웠어요), 단계별
- 좋아요: "또 하고 싶어요?" 1 / 0
- 행동: 단계 입장·완료, 답 선택(정오·몇 번째 시도), 다시 하기, 걸린 시간, 세션 종료 사유(home/close/finish)
- 보호자 한 줄 의견(선택, 200자 제한)

## 게임에 연결하는 지점 (소스 복원 후)
| 게임 위치 | 호출 |
|---|---|
| 앱 시작 / 처음 화면 | `fb.newSession(ageBand)` |
| 단계 입장 | `fb.enterStage(stageId)` |
| 문제 답 선택 | `fb.answer(stageId, questionId, correct, attemptNo)` |
| 다시 시도 | `fb.retry(stageId)` |
| 단계 완료 직후 | `fb.completeStage(stageId, attempts, durationMs)` → `renderFacePrompt(...)` → `fb.rateFace` / `fb.skipFace` |
| 최종 도전 끝 | `fb.rateLike(1\|0)` / `fb.skipLike()` , `fb.endSession("finish")` |
| 부모 화면 | `fb.addComment(text)`, `downloadText(document, "feedback.csv", fb.exportCSV())`, `fb.clear()` |

게임이 React이므로 `renderFacePrompt` 대신 같은 표정 버튼을 컴포넌트로 만들고 위 함수만 호출해도 됩니다. 평가 화면은 단계 진행을 막지 않도록 건너뛰기를 항상 보여 줍니다.

## 실행
```
cd feedback-kit
node --test test/*.test.js                           # JS 단위 시험
python3 -m unittest discover -s test -p "test_*.py"  # 분석 도구 시험 (JS→CSV→Python 왕복 포함)
node build_demo.mjs                                  # 시연 페이지 다시 만들기
python3 analysis/feedback_analysis.py --synthetic    # 가짜 데이터로 분석 시험
python3 analysis/feedback_analysis.py feedback.csv   # 실제 CSV 분석
```

## 해석할 때 주의
- 3~6세 평가는 가장 좋은 표정에 몰리기 쉽다(천장 효과). 표정만 보지 말고 다시 하기·오답·완료 같은 행동 지표와 함께 본다.
- 보호자 의견 분석은 아이가 아니라 보호자의 인식을 측정한다.
- 표본이 작으면 기술 통계(분포, 예시) 수준으로만 쓰고 일반화하지 않는다. 개수와 95% 신뢰구간을 같이 보고한다.
- 만 14세 미만 아동의 정보는 법적 민감도가 높다. 이름·연락처·서버 전송 없이 익명 CSV만 쓰며, 시험 사용에는 보호자 동의를 받는다(법 조항은 인용 전에 확인).
