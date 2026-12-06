# 아이 평가·행동 기록 분석 도구 (코랩/로컬 공통)
# 입력: 게임의 보호자 화면에서 내려받은 CSV (열 구성은 src/feedback.js 의 CSV_COLUMNS 와 같음)
# 출력: 표(텍스트)와 선택적 그림. 실제 데이터가 아니라 시험용 가짜 데이터로 돌리면 큰 경고문을 먼저 출력한다.
#
# 이 도구가 하는 일
#   1) 표정·좋아요 분포 (전체 / 단계별), 건너뛴 비율
#   2) 세션별 행동 지표: 단계 완료 수, 다시 하기, 오답 시도, 이어서 한 시간
#   3) 표정과 행동의 일치 정도 (스피어만 상관)
#   4) 보호자 의견의 긍정/부정/중립 분류 (분류기는 바꿔 끼울 수 있음)
# 하지 않는 일
#   - 표본이 작으면 통계적 일반화를 하지 않는다. 신뢰구간과 n을 항상 같이 보여 준다.
import io, re, sys
import numpy as np
import pandas as pd

FACE_NAME = {3: "재미있었어요", 2: "보통이에요", 1: "조금 어려웠어요"}
SYNTH_BANNER = "=" * 60 + "\n  [경고] 시험용 가짜 데이터입니다. 아이들의 실제 평가가 아닙니다.\n" + "=" * 60


# ---------- 읽기·정리 ----------
def load_events(src):
    """CSV 경로, 파일 객체, 또는 DataFrame을 받아 정리된 DataFrame을 돌려준다."""
    df = src.copy() if isinstance(src, pd.DataFrame) else pd.read_csv(src, encoding="utf-8-sig", dtype=str, keep_default_na=False)
    need = ["ts", "session_id", "type"]
    miss = [c for c in need if c not in df.columns]
    if miss:
        raise ValueError(f"필수 열이 없습니다: {miss}")
    for c in ["stage_id", "question_id", "correct", "attempt_no", "attempts", "duration_ms",
              "value", "skipped", "age_band", "reason", "text"]:
        if c not in df.columns:
            df[c] = ""
    df = df.replace({np.nan: ""}).astype(str)
    df["ts"] = pd.to_numeric(df["ts"], errors="coerce")
    df = df[df["ts"].notna() & (df["session_id"] != "") & (df["type"] != "")].copy()
    df["ts"] = df["ts"].astype("int64")
    for c in ["value", "attempt_no", "attempts", "duration_ms"]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    for c in ["correct", "skipped"]:
        df[c] = df[c].str.lower().map({"true": True, "false": False})
    # 수식 주입 방지로 붙은 ' 제거
    df["text"] = df["text"].str.replace(r"^'(?=[=+\-@])", "", regex=True)
    return df.sort_values(["session_id", "ts"]).reset_index(drop=True)


def wilson(k, n, z=1.96):
    """비율의 윌슨 95% 신뢰구간 (n이 작을 때도 쓸 수 있음)."""
    if n == 0:
        return (np.nan, np.nan)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (max(0.0, c - h), min(1.0, c + h))


# ---------- 1. 평가 분포 ----------
def face_summary(df):
    f = df[df["type"] == "rating_face"]
    given = f[f["value"].notna()]
    n_all, n_given = len(f), len(given)
    rows = []
    for v in (3, 2, 1):
        k = int((given["value"] == v).sum())
        lo, hi = wilson(k, n_given)
        rows.append({"표정": FACE_NAME[v], "값": v, "개수": k,
                     "비율": k / n_given if n_given else np.nan, "신뢰구간95_하": lo, "신뢰구간95_상": hi})
    out = pd.DataFrame(rows)
    out.attrs.update(n_total=n_all, n_given=n_given, skipped=n_all - n_given)
    return out


def face_by_stage(df):
    g = df[(df["type"] == "rating_face") & df["value"].notna()]
    if g.empty:
        return pd.DataFrame(columns=["stage_id", "n", "평균", "좋아요(3)비율", "어려웠어요(1)비율"])
    t = g.groupby("stage_id")["value"].agg(n="count", 평균="mean").reset_index()
    t["좋아요(3)비율"] = g.groupby("stage_id")["value"].apply(lambda s: (s == 3).mean()).values
    t["어려웠어요(1)비율"] = g.groupby("stage_id")["value"].apply(lambda s: (s == 1).mean()).values
    return t.round(3)


def like_summary(df):
    l = df[df["type"] == "rating_like"]
    given = l[l["value"].notna()]
    k = int((given["value"] == 1).sum())
    lo, hi = wilson(k, len(given))
    return {"n_total": len(l), "n_answered": len(given), "skipped": len(l) - len(given),
            "또 하고 싶어요 비율": (k / len(given)) if len(given) else np.nan, "신뢰구간95": (lo, hi)}


# ---------- 2. 세션별 행동 지표 ----------
def session_metrics(df):
    rows = []
    for sid, g in df.groupby("session_id"):
        stages_done = g[g["type"] == "stage_complete"]["stage_id"].nunique()
        ans = g[g["type"] == "question_answer"]
        wrong = int((ans["correct"] == False).sum())  # noqa: E712
        retries = int((g["type"] == "retry").sum())
        span_min = (g["ts"].max() - g["ts"].min()) / 60000.0
        faces = g[(g["type"] == "rating_face") & g["value"].notna()]["value"]
        age = g[g["type"] == "session_start"]["age_band"]
        ended = g[g["type"] == "session_end"]["reason"]
        rows.append({"session_id": sid, "age_band": age.iloc[0] if len(age) else "unknown",
                     "stages_done": stages_done, "questions": len(ans), "wrong_answers": wrong,
                     "retries": retries, "minutes": round(span_min, 2),
                     "face_mean": faces.mean() if len(faces) else np.nan, "n_faces": len(faces),
                     "finished": bool((ended == "finish").any())})
    return pd.DataFrame(rows)


# ---------- 3. 표정과 행동의 일치 ----------
def spearman(x, y):
    """스피어만 순위상관 (scipy 없이). 표본이 3 미만이거나 한쪽이 상수면 nan."""
    d = pd.DataFrame({"x": x, "y": y}).dropna()
    if len(d) < 3 or d["x"].nunique() < 2 or d["y"].nunique() < 2:
        return np.nan, len(d)
    return float(d["x"].rank().corr(d["y"].rank())), len(d)


def agreement(sm):
    out = {}
    for col in ["retries", "wrong_answers", "stages_done", "minutes"]:
        r, n = spearman(sm["face_mean"], sm[col])
        out[col] = (r, n)
    return out


# ---------- 4. 보호자 의견 분류 ----------
# 기본 분류기는 단어 목록을 쓰는 단순 규칙이다. '시험 기준선'일 뿐 정확한 감성 분석이 아니다.
# 실제 분석에서는 classify_comments(...) 의 classifier 인자에 한국어 감성 모델이나 LLM 호출 함수를 넣는다.
POS = ["재미", "좋아", "좋았", "즐거", "신나", "또 하", "더 하", "웃", "잘 놀", "만족", "최고", "귀엽"]
NEG = ["싫", "지루", "어려워", "어렵", "무서", "울", "짜증", "재미없", "안 하", "그만", "불편", "답답", "헷갈"]


def lexicon_classifier(text):
    t = str(text)
    neg_hits = [w for w in NEG if w in t]
    # '재미없'은 '재미'를 포함하므로, 부정으로 잡힌 단어 안의 긍정 단어는 세지 않는다
    masked = t
    for w in neg_hits:
        masked = masked.replace(w, " ")
    pos = sum(w in masked for w in POS)
    neg = len(neg_hits)
    if pos > neg:
        return "긍정"
    if neg > pos:
        return "부정"
    return "중립"


def classify_comments(df, classifier=lexicon_classifier):
    c = df[df["type"] == "parent_comment"][["session_id", "text"]].copy()
    c["sentiment"] = c["text"].map(classifier)
    return c


def comment_summary(c):
    n = len(c)
    return {"n": n, **{k: int((c["sentiment"] == k).sum()) for k in ("긍정", "중립", "부정")}}


# ---------- 보고 ----------
def report(df, synthetic=False, classifier=lexicon_classifier, out=sys.stdout):
    p = lambda *a: print(*a, file=out)
    if synthetic:
        p(SYNTH_BANNER)
    sm = session_metrics(df)
    p(f"세션 {len(sm)}개, 이벤트 {len(df)}건")
    fs = face_summary(df)
    p(f"\n[표정 평가] 응답 {fs.attrs['n_given']}건, 건너뜀 {fs.attrs['skipped']}건")
    p(fs.round(3).to_string(index=False))
    p("\n[단계별 표정]")
    p(face_by_stage(df).to_string(index=False))
    ls = like_summary(df)
    p(f"\n[또 하고 싶어요] 응답 {ls['n_answered']}건 (건너뜀 {ls['skipped']}), 비율 {ls['또 하고 싶어요 비율']:.2f}, 95% 구간 {ls['신뢰구간95'][0]:.2f}~{ls['신뢰구간95'][1]:.2f}")
    p("\n[세션별 행동 지표] 요약")
    p(sm[["stages_done", "wrong_answers", "retries", "minutes", "face_mean"]].describe().round(2).to_string())
    p("\n[표정 평균과 행동의 스피어만 상관] (표본이 작으면 방향만 참고)")
    for k, (r, n) in agreement(sm).items():
        p(f"  {k}: r={r:.2f} (n={n})" if not np.isnan(r) else f"  {k}: 계산 불가 (n={n}, 값이 부족하거나 모두 같음)")
    cs = classify_comments(df, classifier)
    p(f"\n[보호자 의견] {comment_summary(cs)}")
    if classifier is lexicon_classifier:
        p("  ※ 단어 목록 기반의 단순 분류입니다. 실제 분석에는 한국어 감성 모델을 연결하세요.")
    p("\n※ 아이 평가는 최고 점수에 몰리는 경향이 있어, 표정만이 아니라 행동 지표와 함께 해석합니다.")
    return sm


# ---------- 시험용 가짜 데이터 ----------
def make_synthetic(n_sessions=40, seed=7):
    """알려진 관계를 심은 가짜 데이터: 다시 하기가 많은 세션일수록 표정이 낮다."""
    rng = np.random.default_rng(seed)
    stages = ["s0", "s1", "s2", "s3", "s4", "s5", "s6"]
    rows, t = [], 1_700_000_000_000
    comments_pos = ["재미있게 잘 놀았어요", "또 하고 싶대요", "장비 이름을 신나게 외웠어요"]
    comments_neg = ["조금 어려워해서 그만하고 싶어했어요", "지루해했어요", "헷갈려서 짜증을 냈어요"]
    for i in range(n_sessions):
        sid = f"synth-{i:03d}"
        trouble = rng.random()          # 0 쉬움 ~ 1 어려움
        t += int(rng.integers(60_000, 600_000))
        rows.append(dict(ts=t, session_id=sid, type="session_start", age_band=rng.choice(["3-4", "5-6"])))
        for s in stages[: int(rng.integers(3, 8))]:
            t += 20_000
            rows.append(dict(ts=t, session_id=sid, type="stage_enter", stage_id=s))
            n_wrong = int(rng.poisson(0.2 + 3 * trouble))
            for a in range(n_wrong):
                t += 5_000
                rows.append(dict(ts=t, session_id=sid, type="question_answer", stage_id=s, question_id=f"{s}-q", correct=False, attempt_no=a + 1))
                if rng.random() < 0.6:
                    rows.append(dict(ts=t + 1, session_id=sid, type="retry", stage_id=s))
            t += 10_000
            rows.append(dict(ts=t, session_id=sid, type="question_answer", stage_id=s, question_id=f"{s}-q", correct=True, attempt_no=n_wrong + 1))
            rows.append(dict(ts=t + 1, session_id=sid, type="stage_complete", stage_id=s, attempts=n_wrong + 1, duration_ms=30_000))
            if rng.random() < 0.15:
                rows.append(dict(ts=t + 2, session_id=sid, type="rating_face", stage_id=s, skipped=True))
            else:
                p_good = max(0.05, 0.85 - 0.8 * trouble)
                v = 3 if rng.random() < p_good else int(rng.choice([2, 1], p=[0.5, 0.5]))
                rows.append(dict(ts=t + 2, session_id=sid, type="rating_face", stage_id=s, value=v))
        like = int(rng.random() < (0.9 - 0.7 * trouble))
        rows.append(dict(ts=t + 3, session_id=sid, type="rating_like", value=like))
        if rng.random() < 0.4:
            pool = comments_pos if trouble < 0.5 else comments_neg
            rows.append(dict(ts=t + 4, session_id=sid, type="parent_comment", text=str(rng.choice(pool))))
        rows.append(dict(ts=t + 5, session_id=sid, type="session_end", reason="finish" if trouble < 0.7 else "close"))
    df = pd.DataFrame(rows)
    cols = ["ts", "session_id", "type", "stage_id", "question_id", "correct", "attempt_no", "attempts", "duration_ms", "value", "skipped", "age_band", "reason", "text"]
    for c in cols:
        if c not in df.columns:
            df[c] = np.nan
    return df[cols]


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] != "--synthetic":
        report(load_events(sys.argv[1]))
    else:
        raw = make_synthetic()
        raw.to_csv("synthetic_feedback.csv", index=False, encoding="utf-8-sig")
        report(load_events("synthetic_feedback.csv"), synthetic=True)
