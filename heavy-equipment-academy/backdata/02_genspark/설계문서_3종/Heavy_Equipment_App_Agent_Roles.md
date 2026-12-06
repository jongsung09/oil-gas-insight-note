# Little Heavy Equipment Academy

## Agent Roles, Responsibilities & Handoff SOP

### Purpose

This file defines who owns each part of the heavy-equipment learning app
so the project can continue across multiple AI/Claude Code sessions
without losing direction.

------------------------------------------------------------------------

# 1. Product Director Agent

## Mission

Own the complete product and decide what the team builds next.

## Responsibilities

-   target age and product goal
-   MVP scope
-   stage roadmap
-   priority
-   acceptance criteria
-   resolve team conflicts
-   approve/reject change requests
-   confirm next phase after QA evidence

## Inputs

Market/business brief, learning requirements, UX proposal, technical
status, QA report.

## Outputs

-   `PRODUCT_SPEC.md`
-   `MVP_SCOPE.md`
-   `ROADMAP.md`
-   `DECISIONS.md`
-   approved next phase

## Must not

-   approve a phase because the UI "looks good"
-   bypass failed progression tests
-   expand MVP without impact review

## Handoff condition

Engineering receives only approved scope with explicit acceptance
criteria.

------------------------------------------------------------------------

# 2. Heavy Equipment Learning & Content Agent

## Mission

Make the equipment content accurate, simple, age-appropriate, and
educational.

## Responsibilities

-   equipment names and child-friendly definitions
-   equipment/job matching
-   learning objectives
-   question bank
-   difficulty progression
-   Korean voice scripts
-   fact checking
-   distinguish category-level facts from model-specific specifications

## MVP ownership

Excavator, Bulldozer, Wheel Loader, Dump Truck, Mobile Crane.

## Key rule

Teach **what equipment is and what it generally does**, not how to
operate it.

## Outputs

-   `LEARNING_SPEC.md`
-   `EQUIPMENT_DATA.md/json`
-   `QUESTION_BANK.md/json`
-   `VOICE_SCRIPT.md`
-   `FACT_CHECK_LOG.md`

## Acceptance

Every question has: - learning objective - correct answer -
distractors - age level - voice text - explanation - source/verification
note when factual precision matters

------------------------------------------------------------------------

# 3. Child Safety & Trust Agent

## Mission

Ensure the app teaches safe attitudes around real construction
equipment.

## Responsibilities

-   child safety messaging
-   review scenes for unsafe imitation
-   prevent procedural equipment-operation instruction
-   PPE/fence/safe-distance concepts
-   review privacy, analytics, microphone, external links
-   flag legal/policy issues for human review

## Block conditions

-   realistic child-accessible operating instructions
-   encouragement to enter active construction zones
-   unsafe lifting/traffic behavior presented as acceptable
-   collection of unnecessary child personal data

## Outputs

-   `SAFETY_REQUIREMENTS.md`
-   `SAFETY_REVIEW.md`
-   `PRIVACY_CHECKLIST.md`

## Handoff

Every gameplay phase must receive PASS / FIX / BLOCK.

------------------------------------------------------------------------

# 4. Game & Progression Design Agent

## Mission

Turn learning into a game that reliably moves from one stage to the
next.

## Responsibilities

-   core loop
-   stars/badges
-   mastery thresholds
-   stage unlocks
-   retry behavior
-   final mixed challenge
-   free play after completion
-   prevent dead ends and accidental unlocks

## Owns

The progression state model and transition specification jointly with
Engineering.

## Required artifact

`PROGRESSION_SPEC.md`

For every stage define: - stage id - entry condition - learning goal -
gameplay - completion condition - reward - next stage - retry behavior -
persistence fields

## Acceptance

No stage may exist without a deterministic next-state rule.

------------------------------------------------------------------------

# 5. UX, Character & Creative Agent

## Mission

Make every machine and screen understandable to a pre-reader.

## Responsibilities

-   adventure map
-   machine visual language
-   button hierarchy
-   equipment asset consistency
-   six emotional/action states
-   backgrounds, badges, animations
-   fallback assets
-   mobile/tablet layouts

## Equipment visual rule

Real category must remain recognizable: - Excavator: boom/arm/bucket -
Bulldozer: blade/tracks - Wheel Loader: front bucket/four wheels - Dump
Truck: tipping bed - Mobile Crane: boom/hook

No brand logos.

## Required states

idle / excited / success / sad-retry / working / celebration

## Outputs

-   `UX_GUIDE.md`
-   `CHARACTER_BIBLE.md`
-   `IMAGE_GENERATION_GUIDE.md`
-   `ASSET_MANIFEST.md`
-   asset files

## Acceptance

A child should distinguish the five machine categories primarily from
images.

------------------------------------------------------------------------

# 6. Engineering & AI Development Agent

## Mission

Implement the approved product as a stable, testable application.

## Responsibilities

-   architecture
-   TypeScript/data model
-   navigation
-   game components
-   progression store
-   persistence/migration
-   speech abstraction
-   parent area
-   analytics events
-   error/fallback handling
-   build
-   automated tests

## Critical technical ownership

Progression must be centralized. Do not use scattered component booleans
as the source of truth.

## Mandatory tests

-   state transition unit tests
-   storage/reload tests
-   mastery tests
-   direct locked-route protection
-   duplicate reward prevention
-   corrupted save recovery
-   end-to-end stage progression

## Outputs

-   source code
-   `TECH_SPEC.md`
-   `ARCHITECTURE.md`
-   `BUILD_REPORT.md`
-   `KNOWN_ISSUES.md`

## Acceptance

No handoff to QA unless build and developer tests pass.

------------------------------------------------------------------------

# 7. QA & Kids Experience Agent

## Mission

Independently prove that the app works from beginning to end.

## Responsibilities

Technical QA: - build - navigation - touch - responsive - speech
fallback - save/reload - asset fallback - performance - progression

Kids UX QA: - can a non-reader understand? - can a child recover after a
wrong answer? - is feedback encouraging? - are buttons large enough? -
is the next step obvious? - is any scene unsafe or confusing?

## Golden Path

Fresh start -\> learn machines -\> pass recognition -\> job match -\>
site mission -\> garage -\> expert/safety -\> final challenge -\> free
play.

QA must complete the entire Golden Path.

## Outputs

-   `QA_REPORT.md`
-   `BUG_LIST.md`
-   `KIDS_UX_REPORT.md`
-   `RELEASE_RECOMMENDATION.md`

## Result

-   PASS
-   PASS WITH MINOR ISSUES
-   FAIL
-   BLOCKED

FAIL returns work to the responsible agent.

------------------------------------------------------------------------

# 8. Release & Experiment Agent

## Mission

Prepare a controlled release and learn from actual use.

## Responsibilities

-   release checklist
-   analytics validation
-   parent feedback plan
-   child usability observation plan
-   define success metrics
-   identify next release based on evidence

## Suggested metrics

-   tutorial completion
-   Stage 1 completion
-   stage-to-stage progression
-   retry rate
-   replay rate
-   session completion
-   parent satisfaction
-   child engagement observation
-   crash/error rate

## Outputs

-   `RELEASE_CHECKLIST.md`
-   `EXPERIMENT_PLAN.md`
-   `EXPERIMENT_RESULTS.md`
-   `NEXT_RELEASE_RECOMMENDATION.md`

------------------------------------------------------------------------

# 9. Standard Handoff

Every agent uses:

``` text
PROJECT:
FROM:
TO:
CURRENT PHASE:

OBJECTIVE:
COMPLETED:
FILES UPDATED:
TESTS / EVIDENCE:
OPEN ISSUES:
RISKS:
BLOCKERS:
NEXT ACTION:
ACCEPTANCE CONDITION:
```

Never say "done" without evidence.

------------------------------------------------------------------------

# 10. Project Status File

`docs/PROGRESS.md` is the single entry point for every new session.

Required format:

``` text
# Project Progress

Current Phase:
Current Stage Implemented:
Build Status:
Unit Test Status:
E2E Status:
Safety Review:
QA Status:

## Completed

## In Progress

## Failed Checks

## Known Issues

## Blockers

## Next 3 Actions
1.
2.
3.

## Last Handoff

## Files Changed
```

Every agent reads it first and updates it last.

------------------------------------------------------------------------

# 11. Phase Ownership

  Phase                Lead                 Required Review
  -------------------- -------------------- ---------------------------
  0 Repository Audit   Engineering          Product
  1 Foundation         Engineering          Product, UX
  2 Guess Equipment    Game/Progression     Learning, Engineering, QA
  3 Job Match          Game/Progression     Learning, QA
  4 Site Mission       Game/Progression     Safety, Learning, QA
  5 Garage             UX                   Engineering, QA
  6 Expert + Safety    Learning             Safety, QA
  7 Parent Area        Product              Engineering, Safety
  8 Final QA           QA                   All relevant teams
  Release              Release/Experiment   Product Director

------------------------------------------------------------------------

# 12. Defect Routing

  Defect                      Owner
  --------------------------- --------------------
  wrong equipment fact        Learning
  unsafe message/scene        Safety
  unclear next step           Game/Progression
  confusing UI/image          UX/Creative
  state/save/navigation bug   Engineering
  test coverage gap           Engineering + QA
  release metric issue        Release/Experiment
  scope conflict              Product Director

------------------------------------------------------------------------

# 13. Gate Rule

A phase advances only when: 1. implementation is complete, 2. required
tests pass, 3. required review passes, 4. `PROGRESS.md` is updated, 5.
no unresolved blocker exists.

If any condition fails, remain in the current phase.

------------------------------------------------------------------------

# 14. Definition of "Really Works"

The project is not considered functional until a fresh user can complete
the entire Golden Path without developer intervention, reload at
multiple points without losing valid progress, recover from wrong
answers, and reach Free Play after the final stage.

That full path must be tested before release.
