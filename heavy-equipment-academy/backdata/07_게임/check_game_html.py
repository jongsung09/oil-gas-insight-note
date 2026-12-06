"""스텝 7·10 백데이터: 게임 단일 HTML 의 정적 점검.
- 파일 크기(약 1.1MB), 외부 주소(http/https) 목록, 평가 기능 연결 여부(패치 표지 문자열)
※ 정적 검사일 뿐이다. '외부 요청 0건' 은 브라우저에서 인터넷을 막고 실제로 실행해 확인한 기록(08_시험기록)이 근거다.
사용: python3 check_game_html.py [html ...]
"""
import re, sys, os
URL = re.compile(r"https?://[^\s\"'<>)\\`,;]+")
IGNORE = ("www.w3.org", "localhost", "reactjs.org", "react.dev")  # XML 이름공간·로컬 주소·React 오류 안내 문구


def main(paths):
    for p in paths:
        s = open(p, encoding="utf-8", errors="ignore").read()
        urls = sorted({u for u in URL.findall(s) if not any(i in u for i in IGNORE)})
        print(f"{os.path.basename(p)}: {os.path.getsize(p)/1024/1024:.2f}MB, 평가 패치 {'있음' if '__fbSay' in s else '없음'}, 이름공간 등을 뺀 http 주소 {len(urls)}종")
        for u in urls[:15]: print("   ", u[:100])


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    main(sys.argv[1:] or [os.path.join(here, f) for f in ("kkoma_game_original.html", "kkoma_game_with_feedback.html")])
