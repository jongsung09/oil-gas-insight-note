from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
d=Document()
sec=d.sections[0]; sec.page_width=Cm(21); sec.page_height=Cm(29.7)
sec.left_margin=sec.right_margin=Cm(2.2); sec.top_margin=Cm(2.0); sec.bottom_margin=Cm(1.8)
st=d.styles["Normal"]; st.font.name="맑은 고딕"; st.font.size=Pt(10.5)
st.element.rPr.rFonts.set(qn("w:eastAsia"),"맑은 고딕")
st.paragraph_format.line_spacing=1.35; st.paragraph_format.space_after=Pt(4)
for n,sz in(("Heading 1",15),("Heading 2",12)):
    h=d.styles[n]; h.font.name="맑은 고딕"; h.font.size=Pt(sz); h.font.bold=True; h.font.color.rgb=RGBColor(0x1f,0x2a,0x44)
    h.element.rPr.rFonts.set(qn("w:eastAsia"),"맑은 고딕"); h.paragraph_format.space_before=Pt(10); h.paragraph_format.space_after=Pt(3)
GRAY=(0x5b,0x64,0x77)
def P(t,bold=False,al=None,sz=None,color=None):
    p=d.add_paragraph(); r=p.add_run(t); r.bold=bold
    if sz: r.font.size=Pt(sz)
    if color: r.font.color.rgb=RGBColor(*color)
    if al is not None: p.alignment=al
    return p
def B(t):
    p=d.add_paragraph(style="List Bullet"); p.add_run(t); return p
def shade(c,hexc):
    tcPr=c._tc.get_or_add_tcPr(); s=OxmlElement("w:shd"); s.set(qn("w:val"),"clear"); s.set(qn("w:fill"),hexc); tcPr.append(s)
def T(rows,widths,head=True,sz=9.5,keep=False):
    t=d.add_table(rows=len(rows),cols=len(rows[0])); t.style="Table Grid"; t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
    tblPr=t._tbl.tblPr; lay=OxmlElement('w:tblLayout'); lay.set(qn('w:type'),'fixed'); tblPr.append(lay)
    for j,w in enumerate(widths): t.columns[j].width=Cm(w)
    for i,r in enumerate(rows):
        for j,v in enumerate(r):
            c=t.cell(i,j); c.width=Cm(widths[j]); c.text=""
            if j==0: pass
            run=c.paragraphs[0].add_run(v); run.font.size=Pt(sz)
            c.paragraphs[0].paragraph_format.line_spacing=1.15
            if head and i==0: run.bold=True; run.font.color.rgb=RGBColor(255,255,255); shade(c,"1F2A44")
    if keep:
        for row in t.rows:
            for c in row.cells:
                for pp in c.paragraphs: pp.paragraph_format.keep_with_next=True
    for row in t.rows:
        trPr=row._tr.get_or_add_trPr(); cs=OxmlElement('w:cantSplit'); trPr.append(cs)
    d.add_paragraph().paragraph_format.space_after=Pt(0); return t
def IMG(path,w,cap):
    p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(path,width=Cm(w))
    P(cap,al=WD_ALIGN_PARAGRAPH.CENTER,sz=9,color=GRAY)

# ---------- 표지
P("");P("")
P("AI 에이전트 스텝 체인 프로젝트 최종 보고서",bold=True,al=WD_ALIGN_PARAGRAPH.CENTER,sz=14,color=(0xff,0x8c,0x1a))
P("꼬마 중장비 아카데미",bold=True,al=WD_ALIGN_PARAGRAPH.CENTER,sz=30)
P("여러 AI 도구를 단계적으로 연결해 만든 3~6세 중장비 학습 게임",al=WD_ALIGN_PARAGRAPH.CENTER,sz=14)
P("")
T([["과목","(기입)"],["이름 / 학번","(기입)"],["제출일","2026-12-__ (마감 2026-12-16 23:59)"],["제출물","본 보고서(Word), 발표 자료(PPT), 코드(ipynb·파이썬·평가 기능 소스), 게임(클로드 아티팩트 링크로 갈음), 백데이터(폴더)"]],[4,11],head=False)
IMG("game_welcome.png",12.5,"그림 1. 완성된 게임의 첫 화면")
d.add_page_break()

# ---------- 1
d.add_heading("1. 프로젝트 개요",1)
P("건설 현장에서 안전교육을 한 뒤 교육받은 사람이 현장의 장비를 알아보는지 확인하는 앱을 구상한 것이 출발점이었다(Whimsical 구성도, 부록 A). 구상을 정리하던 중, 건설기계를 좋아하는 아이들이 많다는 점에서 \"어떤 장비인지 맞혀 보는 게임\"으로 먼저 만들어 보기로 하였다. 그 결과 3~6세 유아가 장비 이름, 하는 일, 안전한 행동을 놀이로 익히는 웹 게임 「꼬마 중장비 아카데미」를 만들었다. 같은 구조(그림 보고 고르기, 정답 해설, 진행 기록)는 실무의 교육 후 확인 앱으로 넓혀 쓸 수 있으나, 이번 과제에서 구현한 범위는 유아용 게임이다.")
P("이 보고서는 완성된 게임이 아니라 \"어떤 AI 도구를 어떤 순서로 연결해 이 게임을 만들었는가\"에 초점을 둔다. 각 스텝의 결과가 다음 스텝의 입력이 되도록 구성하였고, 수행하지 않은 작업은 포함하지 않았다.")

# ---------- 2
d.add_heading("2. AI 활용 스텝 체인",1)
P("작업을 10스텝, 3단계(A 기획·자료 수집, B 생성·가공, C 구현·검증)로 나누었다. 비슷한 작업은 하나의 스텝으로 묶었다(프로포절의 6스텝 체인을 이 10스텝으로 확장).")
IMG("chain.png",16,"그림 2. 10스텝 연결도 (앞 스텝의 결과물이 다음 스텝의 입력)")
T([["스텝","사용한 도구","한 일","입력 → 출력","근거"],
["1","Whimsical","기능·화면 아이디어 구조화","구상 → 기능 구성도(부록 A)","캡처 첨부"],
["2","Genspark (수업의 데이터 수집 기법)","장비 사진 후보·출처 검색, 게임 설계 문서 3종 작성","정의·조건 프롬프트 → 후보표, 설계 문서 3종","18건 집계, 문서 첨부"],
["3","직접 확인 + Claude","에이전트가 못 찾은 항목 보완, Claude로 함께 검토","후보표 → 확인한 후보표","사진 10장 대조(백데이터 03), 사용자 진술"],
["4","Python (Colab용 노트북)","라이선스 등급 분류, 원본 대조, 중복·해상도 점검 코드","후보표 → 점검 노트북 01·02","코드 작성, 모의 응답으로만 시험"],
["5","Gemini","설계 문서로 장비 확인, 캐릭터 이미지 생성","설계 문서 3종 → 장비 5종 확인·원본 그림","대화 기록(부록 B)"],
["6","Python 영상처리","흰 배경 제거, 경량 WebP 변환","원본 그림 → 투명 배경 자산","용량 수치 집계"],
["7","Claude Code","웹 게임 구현","설계 문서 3종·자산 → 게임","실행 화면·시험"],
["8","자동 시험","단위·화면 시험 작성·실행","게임 → 통과 결과","시험 개수"],
["9","Claude Code","아이 평가·행동 기록 기능, 분석 도구, 음성·효과음","게임 → 기록 CSV·분석 노트북 04","시험 개수"],
["10","빌드·게시","단일 HTML 생성, 아티팩트 게시","게임 → 제출·시연 파일","파일 확인"]],[1.1,3.3,4.2,4.4,3.0],sz=9)

# ---------- 3
d.add_heading("3. 스텝별로 무엇을 어떻게 만들었나",1)
d.add_heading("A. 기획·자료 수집 (스텝 1~4)",2)
P("스텝 1 Whimsical. 사진 기반 퀴즈, 정답 해설, 학습 기록, 관리 기능 등을 마인드맵으로 펼쳐 구성도를 만들었다(부록 A). 구성도 전체를 구현하지는 않았고, 유아 게임에 필요한 부분만 골랐다. 구현에 반영한 것은 장비 이름 맞히기(보기 고르기), 정답 뒤 용도·특징 해설, 오답 시 힌트와 다시 하기, 안전 행동 고르기, 진행 상태 저장과 모험 지도, 별·배지, 보호자용 학습 현황과 기록이다. 사진 촬영·AI 인식, 관리자 기능, 로그인·알림 등은 이번 범위에서 구현하지 않았다.")
P("스텝 2 Genspark. 수업에서 배운 데이터 수집 기법인 Genspark에 장비의 정의, 원하는 시점과 거리, 라이선스 조건을 담은 프롬프트를 입력해 사진 후보표를 받았다. 현재 확보한 것은 굴착기 1종의 후보 18건(모두 Wikimedia Commons)이다. 후보표 엑셀을 백데이터에 넣고 집계 코드로 위 수치를 다시 계산해 일치함을 확인하였다. 라이선스는 퍼블릭 도메인 6, CC0 4, CC BY-SA 3.0 3, CC BY-SA 4.0 3, 그 외 CC 2건이고 NC·ND 조건은 0건이다. 시점은 옆 10, 정면 6, 뒤 2이다. 프롬프트는 40장을 요청하되 채우지 못하면 부족 수와 이유를 적으라고 했고(원문은 백데이터 02), 결과 파일은 실제 18장, 부족 22장으로 밝혔다. 이 표를 집계하다가 같은 파일의 점검 시트가 적은 라이선스별 채택 수량의 합계(22건)가 실제 후보목록(18행)과 다르다는 것을 발견하였다. 점검 시트의 시점·거리 쿼터 수치(40장, 시점별 5장 등)는 프롬프트의 최소 요구와 같아 결과가 아니라 목표로 보아 오류로 세지 않았다. 한 파일에서 확인한 사례이지만, 에이전트가 정리한 집계를 그대로 보고하면 틀린 숫자가 될 수 있다는 점이 스텝 3을 둔 이유이다.")
P("스텝 2에서는 같은 Genspark로 게임 설계 문서 3종(마스터 개발 프롬프트, 역할·인수인계 규칙, 진행·QA 기준)도 작성하였다(사용자 진술, 부록 C). 이 문서의 장비 목록과 미술 방향이 스텝 5의 입력이, 문서 전체가 스텝 7의 입력이 되었다. 문서는 장비당 상태 6가지, 크기 비교 게임 등 실제 구현보다 넓은 범위를 요구하였으며, 이 보고서는 실제로 구현한 범위만 기록한다.")
P("스텝 3 직접 확인 + Claude. 에이전트가 찾지 못한 항목은 직접 확인했고, 그 과정에서 Claude를 활용해 후보표의 내용을 함께 검토하였다. 직접 확인용 사진은 장비 5종 x 2장, 총 10장이다. 굴착기 2장은 후보표 번호 5, 6과 글씨(HML 42, JCB)로 일치함을 확인했고, 나머지 8장은 후보표 밖의 사용자 제공 사진으로 글씨·형태로 장비 종류를 대조했다(출처·라이선스는 확인하지 못함, 백데이터 03 대조표). 직접 확인한 사실은 사용자 진술로 표시한다.")
P("스텝 4 Python 점검 코드. 후보표를 읽어 라이선스를 등급(A 재사용 가능, B 학습·평가 전용, X 항상 제외)으로 나누고 파일 sha256을 기록하는 노트북 01과, Wikimedia API 대조·dHash 중복 검사·해상도 기준 점검·CLIP 제로샷 확인을 하는 노트북 02를 작성하였다. 이 코드는 가짜 응답으로 동작만 시험했고, 실제 후보표에 대한 실행 결과는 아직 없다.")
d.add_heading("B. 생성·가공 (스텝 5~6)",2)
P("스텝 5 Gemini. 설계 문서 3종을 Gemini에 올리고 \"어떤 장비들이 있는지 확인하고 해당 장비에 대해 캐릭터 기반 사진을 작성해 달라\"고 요청하였다(사용자 진술, 요청과 응답은 부록 B). Gemini는 문서에 명시된 핵심 장비 5종(굴착기, 불도저, 휠로더, 덤프트럭, 이동식 크레인)과 각 장비의 시각적 특징·유아용 개념을 확인해 답하였고, 문서의 미술 방향(3~6세 대상 3D 카툰풍, 고유 실루엣 유지, 친근한 표정, 밝은 건설 색상, 흰 배경)에 맞춘 캐릭터 이미지 5종을 생성하였다. 화풍은 프롬프트에 \"premium 3D cartoon\"(고급 3D 카툰), \"children's animated movie quality\"(어린이 애니메이션 영화 수준), \"soft studio lighting\"(부드러운 스튜디오 조명)으로 지정하였고, 특정 작품·작가 이름은 지정하지 않았다. 결과물은 둥근 형태와 매끈한 점토 같은 질감의 3D 렌더 애니메이션풍이다(결과 그림을 보고 기술한 것이다). 배경은 \"공사현장·플랜트현장 등 5개\"를 요청해 게임 미션(터파기, 길 만들기, 운반, 플랜트 인양, 정비 차고)에 맞춘 5가지 테마(구덩이, 도로, 야적장, 플랜트, 정비소)를 받았고, 트럭·크레인이 함께 있는 종합 현장 1장을 더해 배경 6장을 사용하였다(요청·응답은 부록 B, 6번째 장면 분류는 그림을 보고 기술).")
P("스텝 6 Python 영상처리. 생성 이미지의 흰 배경을 투명하게 만들기 위해 임계값 처리, 영역 채우기(flood fill), 연결 성분 라벨링, 그림자 처리를 적용하고 WebP로 저장하였다(재현용 노트북 03). 가공 결과 장비 그림은 장당 22~36KB(560px), 배경은 장당 72~105KB(1600px)이다(제출한 파일 크기 실측). 처리 중 굴착기 팔 사이의 닫힌 틈이 지워지지 않는 문제, 바닥 그림자가 남는 문제, 크레인 갈고리가 함께 지워지는 문제를 발견해 보정하였다.")
d.add_heading("C. 구현·검증 (스텝 7~10)",2)
P("스텝 7 Claude Code. 스텝 2에서 만든 설계 문서 3종과 스텝 6의 자산을 입력으로 Vite·React·TypeScript 웹 게임을 구현하였다. 앞 단계의 산출물(Genspark 설계 문서, Gemini 그림)은 초안 성격이며, Claude에서 대화로 요구를 말하고 결과를 확인해 고치는 바이브 코딩 방식으로 다듬어 최종 게임을 완성하였다(사용자 진술). 이 보고서 작성 시점에 확인되는 다듬기 내용은 정답 시 장비 확대·웃는 표정 축하와 오답 시 격려 연출, 아이 친화 음성과 말 순서·간격 조정, 정답 팡파르, 평가·기록 기능이다. 게임은 이름 맞히기, 역할, 현장 미션, 그림자 맞히기, 안전, 최종 도전의 단계로 이루어진다. 설계 원칙은 다음과 같다.")
B("진행 상태를 순수 함수 상태 머신으로 관리해 단계 잠금·해제를 일관되게 하고, 별은 문제당 한 번만 준다.")
B("저장 데이터는 버전을 두고 불러올 때 검증한다. 틀려도 감점이나 빨간 X 없이 다시 시도하게 한다.")
B("부모 화면은 2초 길게 눌러야 열린다. 스마트폰·태블릿·PC에서 모두 동작하는 반응형이다.")
P("스텝 8 자동 시험. 단위 시험 48개와, 27개 시나리오를 4가지 화면 크기(스마트폰, 가로 스마트폰, 태블릿, 데스크톱)에서 실행하는 화면 시험 108개를 작성해 모두 통과하였다(이전 작업 환경에서 실행한 기록).")
P("스텝 9 평가·행동 기록과 분석 도구. 게임에서 아이가 단계를 마칠 때 표정 3개(재미있었어요 / 보통이에요 / 조금 어려웠어요)와 \"또 하고 싶어요?\"로 평가를 남기고(건너뛰기 가능), 단계 입장·답 선택·다시 하기 같은 행동을 익명으로 기록하게 하였다. 기록은 기기 안에만 저장되며 보호자 화면에서 CSV로 내려받는다. 이 CSV를 분석하는 도구(표정 분포와 95% 신뢰구간, 단계별 평가, 세션별 행동 지표, 표정과 행동의 상관, 보호자 의견 분류)를 별도 노트북 04로 만들었다. 또한 정답이면 장비가 커지며 웃는 얼굴과 효과음으로 축하하고, 오답이면 우는 얼굴과 \"우리 다시 한번 해볼까요?\"로 격려하며, 말은 겹치지 않게 차례대로 읽도록 하였다. 다만 실제 아이 데이터는 아직 수집하지 않았고, 분석 도구는 정답이 정해진 가짜 데이터로만 시험하였다.")
P("스텝 10 빌드·게시. 게임을 파일 하나로 된 HTML(약 1.1MB)로 빌드하고 클로드 아티팩트로 게시하였다. 인터넷 연결 없이 열어서 한 단계를 끝까지 플레이하고 CSV를 내려받아 분석 도구로 읽는 과정을 확인하였다.")
IMG("fig_game.png",14.5,"그림 3. 게임 화면: 문제(왼쪽 위), 정답 연출(오른쪽 위), 단계 통과 후 평가(왼쪽 아래), 보호자 화면의 평가 기록(오른쪽 아래, 시험 플레이 기록이며 아이 데이터가 아님)")

# ---------- 4
d.add_heading("4. 결과와 확인 방법",1)
T([["항목","값","어떻게 확인했나"],
["단위 시험 / 화면 시험","48개 / 108개(27×4) 통과","시험 실행(이전 환경), 실제 기기는 아님"],
["평가·분석 키트 시험","JS 15, Python 8, 브라우저 7 통과","2026-12-06 실행, 새 폴더에 압축을 풀어 재확인"],
["오프라인 실사용 점검","외부 요청 0건, 1단계 통과·기록·CSV·분석 정상","인터넷 차단 상태에서 실행"],
["굴착기 사진 후보","18건 (모두 Wikimedia Commons)","후보표 직접 집계"],
["후보표의 NC/ND 라이선스·URL 중복","각 0건","후보표 집계(원본 대조 전)"],
["가공 결과 이미지 용량","장비 22~36KB, 배경 72~105KB","제출한 WebP 파일 크기 실측"],
["실제 아이 평가 데이터","없음","수집하지 않음"]],[4.6,5.4,6.0],keep=True)

# ---------- 5
d.add_heading("5. 한계",1)
B("자료: 사진 후보는 굴착기 1종 18건뿐이며, Wikimedia 원본 대조와 CLIP 확인은 코드만 있고 실제 실행 결과가 없다.")
B("AI 결과의 신뢰: 에이전트가 정리한 라이선스 집계(22건)가 실제 표(18행)와 달랐다. 그래서 정리된 숫자를 믿지 않고 표를 직접 집계하였고, 이 보고서의 수치는 집계한 값만 쓴다.")
B("검증: 시험은 헤드리스 브라우저에서 돌렸다. 실제 스마트폰·사파리와 아이들의 사용은 확인하지 못했다. 목소리와 효과음도 실제로 들어 본 평가는 없다.")
B("평가 기능: 아이 평가는 기반과 분석 도구까지만 마련했고, 결과 해석은 실제 데이터를 모은 뒤의 일이다. 어린이 정보이므로 이름·계정 없이 익명으로만 기록하고 서버로 보내지 않는다.")
B("라이선스: 라이선스가 불분명한 사진은 학습·평가 전용(B)으로 분류하거나 제외(X)하며 게임에는 넣지 않는다.")

# ---------- 6
d.add_heading("6. AI 활용 표기",1)
T([["도구","쓴 곳","스텝"],["Whimsical","기능 구성도(아이디어 구조화)","1"],["Genspark (AI 에이전트)","사진·출처 후보 검색, 설계 문서 3종 작성","2"],["Gemini (이미지 생성 AI)","장비·배경 그림 생성","5"],["Claude / Claude Code","직접 확인 단계의 검토, 점검·영상처리·분석 코드, 게임, 시험, 평가 기능, 음성(Claude 음성)·문서 초안. 결과는 직접 확인","3, 4, 6~10"]],[4.5,9.5,2.0])
P("부록  A. Whimsical 구성도(다음 쪽)   B. Gemini 요청과 응답(장비·배경)   C. 설계 문서 3종(Genspark 활용 작성, 제출 묶음 02 폴더에 포함)   D. 코드 – notebooks 01~04, 게임(아티팩트 링크, 보관용 HTML 사본)·평가 키트",sz=9.5)
d.add_page_break()
d.add_heading("부록 A. Whimsical 구성도",1)
P("건설 안전교육 후 장비를 인지하는지 확인하는 앱을 구상한 구성도이다. 이 중 3장 스텝 1에 적은 부분만 게임에 구현하였다.",sz=9.5,color=GRAY)
p=d.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture("whimsical.png",height=Cm(21.5))
d.add_page_break()
d.add_heading("부록 B. Gemini 요청과 응답 (사용자가 제공한 대화 기록)",1)
P("요청: 설계 문서 3종(마스터 개발 프롬프트, 역할·인수인계, 진행·QA)을 첨부하고 \"어떤 장비들이 있는지 확인하고, 해당 장비에 대해 캐릭터 기반 사진을 작성 부탁해\"라고 요청.",sz=10)
P("응답(요약): 문서에 명시된 핵심 장비 5종과 특징·개념을 확인하고, 문서의 미술 방향(3~6세 대상 프리미엄 3D 카툰풍, 고유 기계 실루엣 유지, 친근한 표정, 밝은 건설 색상, 흰 배경)에 맞춰 캐릭터 이미지 5종을 생성.",sz=10)
T([["장비","Gemini가 확인한 주요 특징","아이 맞춤 역할"],
["굴착기","붐·암 끝의 버킷, 궤도 바퀴","흙을 푹푹 파내요!"],
["불도저","앞쪽의 넓은 블레이드, 캐터필러","흙과 모래를 앞으로 힘차게 밀어요!"],
["휠로더","앞쪽 퍼올리기 버킷, 큰 고무 바퀴 4개","흙과 자갈을 듬뿍 퍼서 옮겨 담아요!"],
["덤프트럭","위로 들리는 널찍한 적재함, 큰 바퀴","무거운 흙과 돌을 싣고 쏟아내요!"],
["이동식 크레인","긴 붐과 와이어 후크, 다축 트럭 차체","아주 무거운 짐을 번쩍 들어 올려요!"]],[3,7,6],sz=9.5)
P("지정한 화풍: 프롬프트의 \"premium 3D cartoon\", \"child-friendly rounded proportions\", \"soft studio lighting\", \"consistent children's animated movie quality\"로 3D 카툰·유아용 애니메이션풍을 지정했고 특정 작품·작가명은 쓰지 않았다. 결과 그림은 점토처럼 매끈한 질감의 3D 렌더 스타일이다(그림을 보고 기술).",sz=9.5)
P("사용자가 Gemini에 입력한 이미지 프롬프트(영문 원문): \"High-resolution premium 3D cartoon construction equipment character for a preschool educational mobile game, recognizable real machine category, child-friendly rounded proportions, clean polished surfaces, warm expressive personality without changing the machine's essential mechanical silhouette, bright construction colors, soft studio lighting, subtle shadow, centered full machine visible, crisp edges, isolated on pure white background, consistent children's animated movie quality, no people, no brand logo, no text, no watermark.\"",sz=9)
P("배경 요청: \"5개 정도 만들어 줘. 공사현장 배경으로 캐릭터들과 어울릴 수 있게 건설현장, 플랜트현장 등\"(사용자 제공). Gemini 응답: 기획서의 어드벤처 맵 구역과 게임 미션(터파기, 길 만들기, 운반, 플랜트 인양, 정비 차고)에 맞물리는 5가지 테마 배경이며, 캐릭터가 위에 놓일 수 있도록 중앙 시야를 넓게 확보하고 안전 펜스·콘 요소를 반영했다고 설명하였다. 제출한 배경은 이 5가지 테마와 종합 현장 1장을 합한 6장이다.",sz=9.5)
P("※ 위 요청·응답과 프롬프트는 사용자가 제공한 대화 기록을 옮긴 것이다. 장비 그림을 장비별로 따로 요청했는지는 기록이 없어 적지 않는다.",sz=9,color=GRAY)
fp=sec.footer.paragraphs[0]; fp.alignment=WD_ALIGN_PARAGRAPH.CENTER
r=fp.add_run()
for typ,txt in(("begin",None),(None,"PAGE"),("end",None)):
    if typ:
        e=OxmlElement("w:fldChar"); e.set(qn("w:fldCharType"),typ)
    else:
        e=OxmlElement("w:instrText"); e.set(qn("xml:space"),"preserve"); e.text=txt
    r._r.append(e)
d.save("FINAL_REPORT.docx"); print("saved")
