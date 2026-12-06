import os, subprocess, sys, tempfile, unittest
import numpy as np, pandas as pd
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "analysis"))
import feedback_analysis as fa


class T(unittest.TestCase):
    def test_wilson_known_values(self):
        lo, hi = fa.wilson(5, 10)
        self.assertAlmostEqual(lo, 0.2366, places=3); self.assertAlmostEqual(hi, 0.7634, places=3)
        self.assertTrue(np.isnan(fa.wilson(0, 0)[0]))
        lo, hi = fa.wilson(0, 5); self.assertEqual(lo, 0.0); self.assertGreater(hi, 0)

    def test_spearman(self):
        r, n = fa.spearman([1, 2, 3, 4], [10, 20, 30, 40]); self.assertAlmostEqual(r, 1.0)
        r, _ = fa.spearman([1, 2, 3, 4], [4, 3, 2, 1]); self.assertAlmostEqual(r, -1.0)
        self.assertTrue(np.isnan(fa.spearman([1, 1, 1], [1, 2, 3])[0]))
        self.assertTrue(np.isnan(fa.spearman([1, 2], [1, 2])[0]))

    def test_lexicon(self):
        c = fa.lexicon_classifier
        self.assertEqual(c("재미있게 잘 놀았어요"), "긍정")
        self.assertEqual(c("재미없다고 했어요"), "부정")        # '재미없'은 부정 (긍정 '재미'로 오인하지 않음)
        self.assertEqual(c("지루해서 그만하고 싶어했어요"), "부정")
        self.assertEqual(c("보통이었어요"), "중립")

    def test_synthetic_recovers_planted_relationship(self):
        df = fa.load_events(fa.make_synthetic(60, seed=3))
        sm = fa.session_metrics(df)
        r, _ = fa.spearman(sm["face_mean"], sm["retries"])
        self.assertLess(r, -0.3)       # 심어 둔 '다시 하기 많음 -> 표정 낮음' 관계를 찾아냄
        fs = fa.face_summary(df)
        self.assertEqual(fs["개수"].sum(), fs.attrs["n_given"])
        self.assertAlmostEqual(fs["비율"].sum(), 1.0)

    def test_skipped_not_counted_as_score(self):
        raw = pd.DataFrame([
            dict(ts=1, session_id="a", type="rating_face", stage_id="s", value=3),
            dict(ts=2, session_id="a", type="rating_face", stage_id="s", skipped=True),
        ])
        fs = fa.face_summary(fa.load_events(raw))
        self.assertEqual(fs.attrs["n_given"], 1); self.assertEqual(fs.attrs["skipped"], 1)

    def test_missing_columns_error(self):
        with self.assertRaises(ValueError):
            fa.load_events(pd.DataFrame({"a": [1]}))

    def test_empty_and_malformed_rows(self):
        raw = pd.DataFrame([dict(ts="x", session_id="a", type="retry"), dict(ts=5, session_id="", type="retry")])
        self.assertEqual(len(fa.load_events(raw)), 0)

    def test_js_export_roundtrip(self):
        """JS 모듈이 내보낸 CSV를 파이썬 도구가 그대로 읽어 같은 값을 얻는다 (두 언어 사이 약속 점검)."""
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "fb.csv")
            subprocess.run(["node", os.path.join(HERE, "export_sample.mjs"), path], check=True)
            df = fa.load_events(path)
            self.assertEqual(df["session_id"].nunique(), 2)
            fs = fa.face_summary(df)
            self.assertEqual(fs.attrs["n_given"], 2); self.assertEqual(fs.attrs["skipped"], 1)
            self.assertEqual(int(fs.set_index("값").loc[3, "개수"]), 1); self.assertEqual(int(fs.set_index("값").loc[1, "개수"]), 1)
            ls = fa.like_summary(df); self.assertEqual(ls["n_answered"], 2); self.assertAlmostEqual(ls["또 하고 싶어요 비율"], 0.5)
            sm = fa.session_metrics(df).set_index("age_band")
            self.assertEqual(int(sm.loc["5-6", "wrong_answers"]), 1); self.assertEqual(int(sm.loc["5-6", "retries"]), 1)
            self.assertTrue(bool(sm.loc["5-6", "finished"])); self.assertFalse(bool(sm.loc["3-4", "finished"]))
            texts = df[df["type"] == "parent_comment"]["text"].tolist()
            self.assertIn('재미있게 잘 놀았어요, "또" 하고 싶대요', texts)   # 쉼표·따옴표 보존
            self.assertIn("=SUM(1)", texts)                                     # 수식 방지용 ' 가 제거됨
            cs = fa.classify_comments(df)
            self.assertEqual(sorted(cs["sentiment"].tolist()), sorted(["긍정", "부정", "중립"]))


if __name__ == "__main__":
    unittest.main()
