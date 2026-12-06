# Little Heavy Equipment Academy

## Progression & QA Gate Specification

### Golden Path

Welcome -\> Stage 1 Equipment Discovery -\> Stage 2 What Does It Do? -\>
Stage 3 Construction Site Mission -\> Stage 4 Equipment Expert -\> Stage
5 Safety Builder -\> Stage 6 Master Builder -\> Free Play / Garage /
Replay

------------------------------------------------------------------------

## Stage 1 - Equipment Discovery

Goal: recognize 5 machine names.

Completion: - all 5 shown - at least 5 scored questions - mastery \>=
80%

On fail: - remain in Stage 1 - show encouraging retry - focus next round
on missed equipment

Reward: - Beginner Builder badge - unlock Stage 2

------------------------------------------------------------------------

## Stage 2 - What Does It Do?

Goal: match machines to general jobs.

Required mappings: Excavator -\> dig Bulldozer -\> push/move soil Wheel
Loader -\> scoop/load Dump Truck -\> carry/dump Mobile Crane -\> lift

Completion: - 5 core mappings attempted - mastery \>= 80%

Reward: - Equipment Helper badge - unlock Stage 3

------------------------------------------------------------------------

## Stage 3 - Construction Site Mission

Goal: select appropriate machine for each stylized task.

Mission: 1. dig 2. push/level 3. load 4. carry 5. lift

Completion: - all 5 steps completed - no step skipped

Wrong selection: - no punishment - no progression - voice hint - retry

Reward: - Site Mission badge - unlock Stage 4

------------------------------------------------------------------------

## Stage 4 - Equipment Expert

Goal: identify machines from feature clues and silhouettes.

Completion: - \>= 80% mixed mastery - at least one question per machine

Reward: - Equipment Expert badge - unlock Stage 5

------------------------------------------------------------------------

## Stage 5 - Safety Builder

Goal: learn safe behavior around construction sites.

Completion: - all core safety cards experienced - all unsafe choices
corrected through retry

Reward: - Safety Builder badge - unlock Stage 6

------------------------------------------------------------------------

## Stage 6 - Master Builder

Goal: mixed final challenge.

Includes: - identify equipment - match job - choose machine in a
mission - one safety question

Completion: - complete all categories - configurable mastery threshold,
default 80%

Reward: - Master Builder badge - unlock Free Play

------------------------------------------------------------------------

# Persistence Contract

Persist: - saveVersion - currentStage - unlockedStages -
completedStages - stars - badges - equipmentMastery - attempts -
correctAnswers - missionProgress - safetyLessonsSeen

Never persist transient animation state.

------------------------------------------------------------------------

# Transition Invariants

1.  A locked stage cannot be entered.
2.  A stage cannot unlock itself by page visit.
3.  Rewards are idempotent; repeated taps cannot duplicate them.
4.  Wrong answers never mark completion.
5.  Reload restores the last valid persisted state.
6.  Invalid/corrupt state falls back safely.
7.  Completion of final stage unlocks Free Play but preserves replay
    access.
8.  Reset is developer/parent controlled, never an accidental child
    action.

------------------------------------------------------------------------

# Release Blocking Tests

-   fresh start complete
-   wrong-answer retry
-   mastery pass
-   mastery fail
-   reload at each stage
-   direct locked URL
-   double tap reward
-   corrupt save
-   speech disabled
-   missing asset
-   final completion
-   free play after completion

Any failure in the above blocks release.
