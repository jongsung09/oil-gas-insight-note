# Little Heavy Equipment Academy

## Claude Code Master Development Prompt

### 0. Role

You are a Senior Game Developer, Child UX Designer, Educational Product
Designer, QA Engineer, and Technical Lead. Build a real, playable
learning game for children ages 3-6. Do not stop at mockups or code
examples. Create/update project files, run the app, build it, test
progression, fix defects, and continue to the next approved phase only
when the current phase passes its gate.

Working title: **꼬마 중장비 아카데미 (Little Heavy Equipment Academy)**

------------------------------------------------------------------------

## 1. Product Goal

Children learn what construction equipment looks like, what it does, and
where it is used through play.

Core loop:

장비 발견 -\> 이름/역할 학습 -\> 미니게임 -\> 별/배지 획득 -\> 현장 미션
-\> 장비 카드 해금 -\> 다음 구역 잠금 해제

The app must feel like a game, not a textbook.

### Target

-   Age: 3-6
-   Mobile/tablet first
-   Usable without reading
-   Large touch targets
-   Voice-first instructions
-   No ads, purchases, login, chat, or external links in MVP

------------------------------------------------------------------------

## 2. MVP Equipment

Start with exactly five machines:

1.  굴착기 / Excavator
    -   Key cue: boom, arm, bucket
    -   Child concept: "흙을 파요."
2.  불도저 / Bulldozer
    -   Key cue: large front blade, tracks
    -   Child concept: "흙을 밀어요."
3.  휠로더 / Wheel Loader
    -   Key cue: front bucket, four large wheels
    -   Child concept: "흙과 돌을 퍼서 옮겨요."
4.  덤프트럭 / Dump Truck
    -   Key cue: large tipping bed
    -   Child concept: "흙과 돌을 실어 나르고 내려요."
5.  이동식 크레인 / Mobile Crane
    -   Key cue: long boom and hook
    -   Child concept: "무거운 것을 들어 올려요."

Do not introduce additional machines until the five-machine MVP is
stable.

------------------------------------------------------------------------

## 3. Important Safety Rule

This is a children's learning game, not an equipment-operation
simulator.

-   Never teach real machine operating procedures.
-   Do not provide ignition/startup sequences, control-lever
    instructions, load charts, rigging procedures, or real-world
    operating steps.
-   Do not encourage children to approach real construction equipment.
-   Show fenced work zones, PPE on adult workers, and safe distance
    concepts.
-   Use simple messages such as "중장비는 어른이 안전하게 운전해요." and
    "공사장에서는 멀리서 안전하게 봐요."
-   Cranes and lifting scenes must be stylized and educational, not
    procedural training.

------------------------------------------------------------------------

## 4. Art Direction

Use a consistent premium children's 3D cartoon style.

Equipment must be: - recognizable as the real category - simplified,
rounded, friendly - bright construction colors - not anthropomorphized
so heavily that machine features become unclear - no manufacturer logos
or trademarks - no text baked into images - clean white/transparent
backgrounds for machine assets - consistent perspective and lighting

### Master image prompt

"High-resolution premium 3D cartoon construction equipment character for
a preschool educational mobile game, recognizable real machine category,
child-friendly rounded proportions, clean polished surfaces, warm
expressive personality without changing the machine's essential
mechanical silhouette, bright construction colors, soft studio lighting,
subtle shadow, centered full machine visible, crisp edges, isolated on
pure white or transparent background, consistent children's animated
movie quality, no people, no brand logo, no text, no watermark."

### Negative prompt

"photorealistic industrial catalog photo, dangerous accident, damaged
machine, dirt obscuring shape, brand logo, manufacturer name, text,
watermark, cropped machine, missing wheels, malformed tracks, impossible
boom geometry, extra bucket, extra hook, scary face, weapons, dark
horror lighting"

### Required states per equipment

-   idle
-   excited
-   success
-   sad/retry
-   working
-   celebration

The sad/retry state should communicate mild disappointment only,
followed quickly by encouragement.

### Asset filenames

`excavator_idle.png`, `excavator_success.png`, etc. Use the same
convention for bulldozer, wheel_loader, dump_truck, mobile_crane.

Create `IMAGE_GENERATION_GUIDE.md` and `ASSET_MANIFEST.md`.

------------------------------------------------------------------------

## 5. Home - Construction Adventure Map

Do not build a plain menu.

Create a friendly construction adventure map with zones: - 흙 파기
구역 - 길 만들기 구역 - 자재 운반 구역 - 들어 올리기 구역 - 장비 차고 -
안전 학습 구역

Locked zones must visibly show progress required to unlock them.

Always show: - stars - earned badges - current level/zone - garage
button - voice replay button where appropriate

------------------------------------------------------------------------

## 6. Game 1 - "이 중장비는 무엇일까?"

This is the flagship learning game.

### Level 1 - Picture recognition

Show one large machine and three large picture/name choices. Voice: "이
중장비는 무엇일까요?"

Correct: - positive animation - voice says machine name - +1 star -
record answer - advance automatically after a short delay

Incorrect: - no red X - no lost star - mild sad/retry animation -
"아쉬워요. 한 번 더 찾아볼까요?" - keep the question active

### Level 2 - Function recognition

Example: "흙을 파는 장비는 무엇일까요?" Show 3 machines.

### Level 3 - Feature recognition

Example: "앞에 커다란 날이 있고 흙을 미는 장비는 무엇일까요?"

### Level 4 - Silhouette

Use CSS/SVG masking from the actual asset so the silhouette matches.

### Level 5 - Equipment expert

Combine 2-3 child-friendly clues.

Progress rule: - Do not unlock the next level simply by opening the
screen. - Require a configurable mastery rule, default: at least 4/5
correct in a session. - Failed mastery allows retry without punishment.

------------------------------------------------------------------------

## 7. Game 2 - "어떤 일을 할까?"

Match equipment to jobs.

Examples: - 흙 파기 -\> Excavator - 흙 밀기 -\> Bulldozer - 흙 퍼 담기
-\> Wheel Loader - 운반하기 -\> Dump Truck - 들어 올리기 -\> Mobile
Crane

Use picture-based job cards and voice.

------------------------------------------------------------------------

## 8. Game 3 - Construction Site Mission

Create short, non-procedural missions.

Example mission: "새 놀이터를 만들어요!"

Sequence: 1. Excavator digs. 2. Bulldozer levels/moves soil. 3. Wheel
Loader loads material. 4. Dump Truck carries material. 5. Mobile Crane
lifts a stylized prefabricated object.

The child selects the correct machine for each task. The game animates
the result automatically. The child does NOT operate realistic controls.

Successful completion: - mission badge - stars - garage card progress -
unlock next zone if gate conditions are satisfied

------------------------------------------------------------------------

## 9. Game 4 - Big / Small / Long / High

Use construction equipment to teach basic comparison concepts.

Examples: - "어느 장비의 붐이 더 길까요?" - "어느 트럭이 더 클까요?"

Do not imply exact real-world specifications unless data is explicitly
sourced and designed for the lesson.

------------------------------------------------------------------------

## 10. Game 5 - Safety Spot

Simple child safety learning.

Examples: - safe: child behind a fence with an adult - unsafe: entering
an active work area - safe: watching from far away - adult worker
wearing PPE

Prompt: "어디가 안전할까요?"

Never show graphic accidents.

------------------------------------------------------------------------

## 11. Equipment Garage / Collection

Unlocked equipment appears in a garage.

Each card: - large machine image - Korean name - English name - one
simple job - one key visual feature - voice button - earned badge/status

Example: "굴착기" "Excavator" "흙을 파요!" "긴 팔 끝에 버킷이 있어요."

Locked machines/zones use silhouettes and simple lock indicators.

------------------------------------------------------------------------

## 12. Progression System

Progression must actually work and persist.

Recommended progression:

### Stage 0 - Welcome

Tutorial and voice check.

### Stage 1 - Equipment Discovery

Learn five machine names.

Gate: - each machine seen at least once - Guess Game Level 1 mastery
achieved

### Stage 2 - What Does It Do?

Function matching.

Gate: - 4/5 or better - at least one retry supported

### Stage 3 - Construction Mission

Use correct equipment sequence.

Gate: - mission completed - badge awarded

### Stage 4 - Equipment Expert

Feature/silhouette questions.

Gate: - mastery threshold met

### Stage 5 - Safety Builder

Complete safety learning.

Gate: - all core safety cards experienced

### Stage 6 - Master Builder

Final mixed challenge and completion badge.

On completion, do NOT end the app permanently. Unlock Free Play / Replay
/ Garage Collection.

------------------------------------------------------------------------

## 13. State Machine - Critical Requirement

Do not manage progression through scattered booleans.

Define typed progression state.

Example concepts: - currentStage - unlockedStages - completedLessons -
equipmentMastery - stars - badges - attempts - correctAnswers -
safetyLessonsSeen - missionProgress

Create a single progression service/store.

Every transition must have: - entry condition - completion condition -
next state - persistence - recovery behavior

Invalid transitions must be rejected.

Refresh/relaunch must restore the correct stage.

Include a developer-only reset progress action that is not visible in
normal child UI.

------------------------------------------------------------------------

## 14. Save / Migration

MVP may use localStorage, but implement versioned save data.

Example: `saveVersion: 1`

Requirements: - validate loaded data - gracefully recover from
missing/corrupt data - migration function for future versions - never
crash because old save data is incomplete

Create `storage.ts` and tests.

------------------------------------------------------------------------

## 15. Voice

Use Korean voice first. MVP may use Web Speech API with `ko-KR`.

Create a speech service abstraction so recorded audio can replace TTS
later.

Requirements: - replay voice button - app continues if speech API is
unavailable - avoid overlapping speech - stop speech when changing
screens

------------------------------------------------------------------------

## 16. Parent Area

Protected from accidental child entry.

Show: - current stage - machines learned - attempts - correct answers -
mastery by equipment - completed missions - safety lessons -
stars/badges

Do not present raw analytics to the child.

------------------------------------------------------------------------

## 17. Technical Architecture

Inspect the existing repository first.

If new: - React - TypeScript - Vite - maintainable CSS/Tailwind if
appropriate - React Router or an equally simple navigation approach -
Vitest for unit tests - Playwright or equivalent for end-to-end
progression tests if environment permits

Suggested structure:

src/ app/ components/ data/ equipment.ts lessons.ts missions.ts games/
GuessEquipment/ JobMatch/ SiteMission/ CompareGame/ SafetySpot/ pages/
AdventureMap/ Garage/ ParentArea/ services/ progression.ts storage.ts
speech.ts state/ types/ utils/

public/assets/ equipment/ backgrounds/ badges/ sounds/

docs/ PRODUCT_SPEC.md LEARNING_SPEC.md CHARACTER_BIBLE.md
IMAGE_GENERATION_GUIDE.md QA_CHECKLIST.md PROGRESS.md

------------------------------------------------------------------------

## 18. Data-driven Rule

Do not hardcode lesson content inside components.

Equipment, questions, missions, unlock requirements, voice strings, and
learning objectives must be data-driven where practical.

Adding a sixth machine later should not require rewriting the app
architecture.

------------------------------------------------------------------------

## 19. Phase Plan and Automatic Gates

### Phase 0 - Repository Audit

-   inspect project
-   run existing app/tests
-   document baseline Gate: existing state understood and no destructive
    overwrite

### Phase 1 - Foundation

-   architecture
-   equipment data
-   navigation
-   design system
-   storage/progression skeleton Gate:
-   build passes
-   home/map loads
-   reload works
-   no critical console error

### Phase 2 - Guess Equipment

-   Level 1 and Level 2
-   voice
-   correct/retry feedback
-   score persistence Gate:
-   unit tests pass
-   E2E: start -\> answer -\> star -\> next question
-   wrong answer does not advance
-   mastery unlock works
-   reload retains progress

### Phase 3 - Job Match

Gate: - all five equipment/job mappings tested - stage unlock verified

### Phase 4 - Site Mission

Gate: - full five-step mission can be completed - wrong machine can
retry - mission badge saved - next stage unlocks only after completion

### Phase 5 - Garage + Collection

Gate: - unlocked/locked state accurate after refresh

### Phase 6 - Expert + Safety

Gate: - expert mastery and safety completion recorded - no real-world
operating instructions appear

### Phase 7 - Parent Area

Gate: - stats match actual gameplay events

### Phase 8 - Final QA

Gate: - production build passes - all unit tests pass - all progression
E2E tests pass - no dead-end screen - back/home/reload paths verified -
fresh install path verified - completed-game replay path verified -
speech-disabled fallback verified - missing-asset fallback verified -
mobile viewport verified

Do not mark a phase complete until its gate passes.

If a gate fails: 1. record defect 2. fix 3. rerun relevant tests 4. only
then continue

------------------------------------------------------------------------

## 20. Mandatory E2E Test Scenarios

Implement or manually verify all:

1.  Fresh user -\> tutorial -\> Stage 1.
2.  Correct answer -\> star increments -\> next question.
3.  Wrong answer -\> retry -\> no star lost -\> no unintended
    advancement.
4.  Meet mastery threshold -\> Stage 2 unlocks.
5.  Close/reload -\> same progress restored.
6.  Complete Job Match -\> Site Mission unlocks.
7.  Complete five-step Site Mission -\> badge persists.
8.  Locked stage cannot be entered through direct URL/navigation.
9.  Complete Expert/Safety -\> Master Builder unlocks.
10. Complete final challenge -\> Free Play available.
11. Reset developer progress -\> fresh state.
12. Corrupt save data -\> safe recovery, no crash.
13. Speech unavailable -\> gameplay remains possible.
14. Missing image -\> fallback asset/UI, no broken icon.
15. Rapid repeated taps -\> no double rewards or duplicate transitions.

------------------------------------------------------------------------

## 21. Definition of Done

A feature is DONE only when: - code is implemented - TypeScript/build
passes - relevant tests pass - child UX has success and retry states -
progression event is recorded - save/reload is verified - no critical
accessibility or safety issue remains - documentation is updated

"Looks complete" is not DONE.

------------------------------------------------------------------------

## 22. Progress Documentation

Maintain `docs/PROGRESS.md` after every phase:

-   Current phase
-   Completed
-   Tests passed
-   Known issues
-   Blockers
-   Next phase
-   Files changed
-   Manual checks still required

Also maintain `docs/DECISIONS.md` for major design/technical decisions.

------------------------------------------------------------------------

## 23. Change Control

Do not add attractive but unrequested features during MVP.

If a new feature is proposed, write: - reason - child value -
business/learning value - implementation cost - progression impact -
safety/privacy impact - recommendation: NOW / LATER / REJECT

Default to LATER unless required for the current gate.

------------------------------------------------------------------------

## 24. Final Deliverable

At the end provide: - working application - build/test results -
progression test result - known limitations - asset replacement guide -
`PROGRESS.md` - recommended next release scope

Do not claim success if tests were not run.

------------------------------------------------------------------------

# START NOW

1.  Inspect the repository.
2.  Run the current project if one exists.
3.  Create/update `docs/PROGRESS.md`.
4.  Implement Phase 0.
5.  Proceed to Phase 1 only when Phase 0 is understood.
6.  Continue phase-by-phase using the gates above.
7.  Stop only for a genuine blocker requiring human input; otherwise
    diagnose, fix, test, and continue.
