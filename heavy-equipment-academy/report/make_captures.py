"""백데이터 내용을 PPT 첨부용 화면(PNG)으로 옮긴다. 실제 파일 내용·실제 실행 출력만 사용한다."""
import html, subprocess, sys, os, csv, glob, json
import openpyxl
BD = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
P = lambda *a: os.path.join(BD, *a)
esc = html.escape
CSS = """
body{margin:0;background:#fff;font-family:'WenQuanYi Zen Hei','Noto Sans CJK KR',sans-serif;color:#1F2A44}
.w{border:1px solid #d5dae5;border-radius:10px;overflow:hidden;background:#fff}
.bar{background:#1F2A44;color:#fff;padding:9px 14px;font-size:15px;display:flex;align-items:center;gap:10px}
.dot{width:11px;height:11px;border-radius:50%;display:inline-block}
pre{margin:0;padding:14px 16px;font-family:'WenQuanYi Zen Hei Mono','WenQuanYi Zen Hei',monospace;font-size:@FS@px;line-height:1.45;white-space:pre-wrap;word-break:break-all;background:#F7F8FB}
table{border-collapse:collapse;width:100%;font-size:@TFS@px}th{background:#EEF1F7;text-align:left}
td,th{border-bottom:1px solid #e1e5ee;padding:5px 8px}
img{display:block}
"""
def card(title, body, fs=14, tfs=13, width=900):
    return f"<html><head><meta charset=utf-8><style>{CSS.replace("@FS@", str(fs)).replace("@TFS@", str(tfs))}</style></head><body style='width:{width}px'><div class=w id=c><div class=bar><span class=dot style='background:#ff5f56'></span><span class=dot style='background:#ffbd2e'></span><span class=dot style='background:#27c93f'></span><span>{esc(title)}</span></div>{body}</div></body></html>"
def term(title, text, fs=14, width=900): return card(title, f"<pre>{esc(text)}</pre>", fs, 13, width)
def run(cmd, cwd):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True); return (r.stdout + r.stderr).rstrip()
pages = {}
# 2a 프롬프트
md = open(P("02_genspark", "프롬프트_원문.md"), encoding="utf-8").read()
prompt = md.split("```")[1].strip("\n")
pages["c2_prompt"] = term("02_genspark/프롬프트_원문.md (Genspark 프롬프트 틀)", prompt, 13, 900)
# 2b 후보표 + 집계
ws = openpyxl.load_workbook(P("02_genspark", "유압굴착기_사진후보_18장.xlsx"), data_only=True).worksheets[0]
rows = [[("" if c is None else str(c)) for c in r] for r in ws.iter_rows(values_only=True)]
hi = next(i for i, r in enumerate(rows) if r[0] == "번호")
tb = "<table><tr><th>번호</th><th>사진 제목</th><th>작가</th><th>라이선스</th><th>시점</th><th>거리</th><th>배경</th></tr>"
for r in rows[hi + 1:hi + 19]:
    t = r[3][:34] + ("…" if len(r[3]) > 34 else ""); a = r[4][:16]
    tb += f"<tr><td>{esc(r[0])}</td><td>{esc(t)}</td><td>{esc(a)}</td><td>{esc(r[5])}</td><td>{esc(r[7])}</td><td>{esc(r[8])}</td><td>{esc(r[9])}</td></tr>"
tb += "</table>"
agg = run([sys.executable, "aggregate_candidates.py", "유압굴착기_사진후보_18장.xlsx"], P("02_genspark"))
pages["c2_table"] = card("02_genspark/유압굴착기_사진후보_18장.xlsx  ·  후보목록 시트(18행)", tb, 13, 12, 1100) .replace("</div></body>", f"<pre style='font-size:13px;border-top:1px solid #d5dae5'>$ python3 aggregate_candidates.py 유압굴착기_사진후보_18장.xlsx\n{esc(agg)}</pre></div></body>")
# 2c 설계문서
cards = ""
for f, lab in [("Heavy_Equipment_App_Claude_Master_Prompt.md", "① 마스터 개발 프롬프트"), ("Heavy_Equipment_App_Agent_Roles.md", "② 역할·인수인계 규칙"), ("Heavy_Equipment_App_Progression_QA.md", "③ 진행·QA 기준")]:
    txt = open(P("02_genspark", "설계문서_3종", f), encoding="utf-8").read().splitlines()
    heads = [l for l in txt if l.startswith("#")][:9]
    cards += f"<div style='margin:0 0 12px'><b style='font-size:16px'>{lab}</b><pre style='font-size:12.5px;padding:8px 12px'>{esc(chr(10).join(heads))}</pre></div>"
pages["c2_docs"] = card("02_genspark/설계문서_3종/*.md  (제목 줄 발췌)", f"<div style='padding:12px'>{cards}</div>")
# 3 사진 + 대조표
cr = list(csv.DictReader(open(P("03_직접확인", "직접확인_대조표.csv"), encoding="utf-8-sig")))
imgs = ""
for r in cr:
    p = os.path.abspath(P("03_직접확인", "직접확인_사진", r["사진 파일"]))
    lv = r['확인 근거 수준'].split('(')[0]
    imgs += f"<div style='width:20%;box-sizing:border-box;padding:4px'><img src='file://{p}' style='width:100%;height:120px;object-fit:cover'><div style='font-size:12px;padding:3px 0'><b>{esc(r['사진 파일'][:-4])}</b><br>{esc(lv)}</div></div>"
pages["c3_photos"] = card("03_직접확인/직접확인_사진 (10장, 장비 5종 x 2) — 대조표 기준", f"<div style='display:flex;flex-wrap:wrap;padding:8px'>{imgs}</div>", 14, 12, 1000)
cmp_out = run([sys.executable, "03_직접확인/compare_quota_sheet.py", "02_genspark/유압굴착기_사진후보_18장.xlsx"], BD)
pages["c3_compare"] = term("$ python3 compare_quota_sheet.py 유압굴착기_사진후보_18장.xlsx", cmp_out, 14, 900)
# 5 Gemini
g = open(P("05_gemini", "Gemini_요청과_응답.md"), encoding="utf-8").read()
pages["c5_text"] = term("05_gemini/Gemini_요청과_응답.md", "\n".join(g.splitlines()[:34]), 12.5, 900)
bg = ""
for n, lab in [("garage", "정비 차고"), ("plant", "플랜트"), ("yard", "야적장"), ("road", "도로"), ("pit", "구덩이"), ("site", "종합 현장")]:
    p = os.path.abspath(P("05_gemini", "원본_배경6", n + ".webp"))
    bg += f"<div style='width:50%;box-sizing:border-box;padding:4px'><img src='file://{p}' style='width:100%'><div style='font-size:13px'>{lab} ({n})</div></div>"
pages["c5_bg"] = card("05_gemini/원본_배경6 — Gemini 배경 6장", f"<div style='display:flex;flex-wrap:wrap;padding:8px'>{bg}</div>", 14, 12, 1000)
# 6 영상처리
code = open(P("06_영상처리", "asset_processing.py"), encoding="utf-8").read().splitlines()
start = next(i for i, l in enumerate(code) if l.startswith("def remove_background"))
snip = "\n".join(code[start:start + 22])
pages["c6_code"] = term("06_영상처리/asset_processing.py  (remove_background 발췌)", snip, 13, 900)
rows6 = list(csv.reader(open(P("06_영상처리", "가공결과_표.csv"), encoding="utf-8-sig")))
t6 = "<table>" + "".join("<tr>" + "".join((f"<th>{esc(c)}</th>" if i == 0 else f"<td>{esc(c)}</td>") for c in r) + "</tr>" for i, r in enumerate(rows6)) + "</table>"
ver = run([sys.executable, "verify_outputs.py"], P("06_영상처리"))
pages["c6_table"] = card("06_영상처리/가공결과_표.csv  ·  verify_outputs.py", t6, 13, 13, 900).replace("</div></body>", f"<pre style='font-size:12.5px;border-top:1px solid #d5dae5'>$ python3 verify_outputs.py\n{esc(chr(10).join(ver.splitlines()[-3:]))}</pre></div></body>")
# 8 시험 로그
log = open(P("08_시험기록", "run_checks_로그.txt"), encoding="utf-8").read().splitlines()
keep = [l for l in log if l.startswith("==") or l.startswith("# tests") or l.startswith("# pass") or l.startswith("# fail") or l.startswith("Ran ") or l.strip() == "OK" or l.startswith("PASS") or "동일" in l]
pages["c8_log"] = term("08_시험기록/run_checks_로그.txt  (요약 줄만 발췌)", "\n".join(keep[:40]), 14, 900)
# 9 분석
an = run([sys.executable, "analysis/feedback_analysis.py", "--synthetic"], P("09_평가분석"))
pages["c9_analysis"] = term("$ python3 analysis/feedback_analysis.py --synthetic  (가짜 데이터 시험)", "\n".join(an.splitlines()[:26]), 13, 900)
head = "\n".join(open(P("09_평가분석", "시험플레이_feedback.csv"), encoding="utf-8-sig").read().splitlines()[:7])
pages["c9_csv"] = term("09_평가분석/시험플레이_feedback.csv  (시험 플레이 기록 앞부분, 실제 아이 데이터 아님)", head, 11.5, 1100)
# 10 run_all
pages["c10_runall"] = term("backdata/실행결과_요약.txt  (python3 run_all.py)", open(P("실행결과_요약.txt"), encoding="utf-8").read(), 12.5, 1000)

def src(rel, a, b): return "".join(open(P(*rel.split("/")), encoding="utf-8").read().splitlines(True)[a:b])
pages["c2_code"] = term("02_genspark/aggregate_candidates.py  (집계 부분 발췌)", src("02_genspark/aggregate_candidates.py", 29, 66), 11.5, 1000)
pages["c3_code"] = term("03_직접확인/compare_quota_sheet.py", src("03_직접확인/compare_quota_sheet.py", 0, 42), 11.5, 1000)
pages["c6_verify"] = term("06_영상처리/verify_outputs.py", src("06_영상처리/verify_outputs.py", 0, 33), 12.5, 1000)
pages["c9_code"] = term("09_평가분석/analysis/feedback_analysis.py  (앞부분 발췌)", src("09_평가분석/analysis/feedback_analysis.py", 0, 40), 11.5, 1000)
pages["c10_code"] = term("run_all.py", src("run_all.py", 0, 31), 12, 1000)
json.dump(list(pages), open(os.path.join(OUT, "pages.json"), "w"))
for k, v in pages.items():
    open(os.path.join(OUT, k + ".html"), "w", encoding="utf-8").write(v)
print(len(pages), "html")
