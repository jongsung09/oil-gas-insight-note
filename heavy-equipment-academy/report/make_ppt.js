const pptxgen=require("pptxgenjs");
const {applyTheme}=require("/root/.claude/skills/synced/6ab045f0-cd43-47a1-b509-d232bf93417b_77e7fab5-5e67-4ed0-b43d-33fb3041fc0e/pptx/scripts/apply_theme.js");
const THEME={name:"Construction Academy",headFontFace:"Malgun Gothic",bodyFontFace:"Malgun Gothic",
 colors:{dk1:"1F2A44",lt1:"FFFFFF",dk2:"36454F",lt2:"F2F4F8",accent1:"FF8C1A",accent2:"2F6FDE",accent3:"2AA44F",accent4:"FFC933",accent5:"8A93A6",accent6:"D64545",hlink:"2F6FDE",folHlink:"8A93A6"}};
const pres=new pptxgen(); pres.layout="LAYOUT_16x9"; pres.theme={headFontFace:THEME.headFontFace,bodyFontFace:THEME.bodyFontFace};
pres.title="꼬마 중장비 아카데미 - AI 에이전트 스텝 체인 최종 발표";
const C=pres.SchemeColor;
pres.defineSlideMaster({title:"DARK",background:{path:"bg_cover.jpg"},objects:[],
 slideNumber:{x:9.2,y:5.2,w:.5,h:.3,fontSize:10,color:C.accent5}});
pres.defineSlideMaster({title:"CONTENT",background:{path:"bg_content.jpg"},
 objects:[{placeholder:{options:{name:"title",type:"title",x:.5,y:.3,w:9,h:.75,fontSize:30,bold:true,color:C.text1,align:"left",valign:"middle",margin:0},text:""}}],
 slideNumber:{x:9.2,y:5.2,w:.5,h:.3,fontSize:10,color:C.accent5}});
pres.defineSlideMaster({title:"APPX",background:{path:"bg_appendix.jpg"},
 objects:[{placeholder:{options:{name:"title",type:"title",x:.5,y:.3,w:9,h:.75,fontSize:30,bold:true,color:C.text1,align:"left",valign:"middle",margin:0},text:""}}],
 slideNumber:{x:9.2,y:5.2,w:.5,h:.3,fontSize:10,color:C.accent5}});
const F=(o)=>Object.assign({isTextBox:true,margin:0,valign:"top"},o);
function card(s,x,y,w,h,head,sub,body,col){
  s.addShape(pres.ShapeType.roundRect,{x,y,w,h,fill:{color:C.background2},line:{color:C.background2},rectRadius:.12,objectName:"카드"});
  s.addShape(pres.ShapeType.ellipse,{x:x+.18,y:y+.18,w:.42,h:.42,fill:{color:col},line:{color:col},objectName:"번호"});
  s.addText(head,F({x:x+.18,y:y+.18,w:.42,h:.42,fontSize:14,bold:true,color:C.background1,align:"center",valign:"middle"}));
  s.addText(sub,F({x:x+.7,y:y+.16,w:w-.85,h:.46,fontSize:16,bold:true,color:C.text1,valign:"middle"}));
  s.addText(body,F({x:x+.2,y:y+.78,w:w-.4,h:h-.9,fontSize:14,color:C.text2}));
}
const hs=(t)=>({text:t,options:{bold:true,color:C.background1,fill:{color:C.text1},fontSize:11}});
const ts=(t)=>({text:t,options:{fontSize:10.5,color:C.text2}});
const hd=(t)=>({text:t,options:{bold:true,color:C.background1,fill:{color:C.text1},fontSize:13}});
const tc=(t)=>({text:t,options:{fontSize:13,color:C.text2}});
// 1 표지
let s=pres.addSlide({masterName:"DARK"});
s.addText("AI 에이전트 스텝 체인 프로젝트 최종 보고서",F({x:.6,y:.7,w:4.7,h:.4,fontSize:14,bold:true,color:C.accent1}));
s.addText("꼬마 중장비 아카데미",F({x:.6,y:1.2,w:4.7,h:1.2,fontSize:38,bold:true,color:C.background1,valign:"middle"}));
s.addText("여러 AI 도구를 단계적으로 연결해 만든 3~6세 중장비 학습 게임",F({x:.6,y:2.6,w:4.6,h:.9,fontSize:16,color:C.background2}));
s.addText("이름 / 학번 (기입)   ·   2026-12-__",F({x:.6,y:4.6,w:4.7,h:.3,fontSize:12,color:C.background1}));
s.addImage({path:"game_welcome.png",x:5.5,y:1.3,w:4.0,h:2.25,altText:"완성된 게임의 첫 화면",objectName:"게임 첫 화면"});
s.addNotes("이 문서가 최종 보고서입니다. 10스텝 체인을 따라 설명합니다. 한 일만 담았고, 하지 않은 일은 한계에서 밝힙니다.");
// 2 개요
s=pres.addSlide({masterName:"CONTENT"}); s.addText("현장 안전교육 구상에서 유아 게임으로",{placeholder:"title"});
card(s,.5,1.3,2.85,3.3,"1","출발점","건설 현장 안전교육 후, 교육받은 사람이 장비를 알아보는지 확인하는 앱을 구상했습니다.",C.accent2);
card(s,3.575,1.3,2.85,3.3,"2","전환","건설기계를 좋아하는 아이들이 많다는 점에서, 장비 이름을 맞히는 게임으로 먼저 만들었습니다.",C.accent1);
card(s,6.65,1.3,2.85,3.3,"3","결과와 확장","3~6세용 웹 게임을 완성했습니다. 같은 구조는 실무의 교육 후 확인 앱으로 넓힐 수 있습니다.",C.accent3);
s.addText("초점: 어떤 AI 도구를 어떤 순서로 연결해 만들었는가",F({x:.5,y:4.8,w:8.5,h:.35,fontSize:14,bold:true,color:C.accent1}));
s.addNotes("구상(Whimsical)은 부록 A. 이번 과제에서 구현한 범위는 유아용 게임입니다.");
// 3 체인
s=pres.addSlide({masterName:"CONTENT"}); s.addText("10스텝 체인: 앞 결과가 다음 입력",{placeholder:"title"});
s.addImage({path:"chain.png",x:.5,y:1.25,w:9,h:2.65,altText:"10스텝 연결도",objectName:"스텝 연결도"});
[["A 기획·자료 수집","스텝 1~4",C.accent2],["B 생성·가공","스텝 5~6",C.accent1],["C 구현·검증","스텝 7~10",C.accent3]].forEach((a,i)=>{
 const x=.5+i*3.07;
 s.addShape(pres.ShapeType.roundRect,{x,y:4.15,w:2.85,h:.85,fill:{color:a[2]},line:{color:a[2]},rectRadius:.1,objectName:"단계 칩"});
 s.addText([{text:a[0],options:{bold:true,breakLine:true}},{text:a[1]}],F({x:x+.15,y:4.15,w:2.55,h:.85,fontSize:14,color:C.background1,valign:"middle"}));});
s.addNotes("프로포절의 6스텝을 10스텝으로 확장했습니다. 비슷한 작업은 하나의 스텝으로 묶었습니다.");
// 3b 스텝 표
s=pres.addSlide({masterName:"CONTENT"}); s.addText("스텝별 도구, 입력→출력, 백데이터",{placeholder:"title"});
s.addTable([[hs("스텝"),hs("도구"),hs("입력 → 출력"),hs("백데이터 폴더")],
 [ts("1"),ts("Whimsical"),ts("구상 → 기능 구성도"),ts("01_whimsical")],
 [ts("2"),ts("Genspark"),ts("조건 프롬프트 → 후보표, 설계 문서 3종"),ts("02_genspark")],
 [ts("3"),ts("직접 확인 + Claude"),ts("후보표 → 확인한 후보표"),ts("03_직접확인")],
 [ts("4"),ts("Python(Colab) 점검 코드"),ts("후보표 → 점검 노트북 01·02 (모의 시험만)"),ts("04_점검코드")],
 [ts("5"),ts("Gemini"),ts("설계 문서 → 장비 5종 확인, 캐릭터 5장, 배경 6장"),ts("05_gemini")],
 [ts("6"),ts("Python 영상처리"),ts("원본 그림 → 투명 배경 자산(WebP 11개)"),ts("06_영상처리")],
 [ts("7"),ts("Claude Code (바이브 코딩)"),ts("설계 문서·자산 → 게임"),ts("07_게임")],
 [ts("8"),ts("자동 시험"),ts("게임 → 통과 결과"),ts("08_시험기록")],
 [ts("9"),ts("Claude Code"),ts("게임 → 평가·기록 기능, 분석 도구"),ts("09_평가분석")],
 [ts("10"),ts("빌드·게시"),ts("게임 → 클로드 아티팩트"),ts("10_배포")]],
 {x:.4,y:1.2,w:9.2,colW:[.6,2.3,4.6,1.7],border:{type:"solid",pt:.75,color:"D5DAE5"},rowH:.33,valign:"middle"});
s.addNotes("각 스텝의 근거 자료는 별도 제출하는 백데이터 폴더에 파이썬 코드와 함께 있습니다.");
// 4 A
s=pres.addSlide({masterName:"CONTENT"}); s.addText("A. 기획·자료 수집 (스텝 1~4)",{placeholder:"title"});
const cw=2.1,gp=.2;
[["1","Whimsical","기능·화면 아이디어를 구성도로 정리"],["2","Genspark","사진 후보 검색과 게임 설계 문서 3종 작성"],["3","직접 확인 + Claude","못 찾은 항목을 보완하고 함께 검토"],["4","Python 점검 코드","라이선스·중복 점검 노트북 작성"]].forEach((a,i)=>card(s,.5+i*(cw+gp),1.25,cw,2.0,a[0],a[1],a[2],[C.accent2,C.accent2,C.accent2,C.accent5][i]));
s.addShape(pres.ShapeType.roundRect,{x:.5,y:3.5,w:9,h:1.45,fill:{color:C.text1},line:{color:C.text1},rectRadius:.1,objectName:"발견 상자"});
s.addText("18건",F({x:.75,y:3.6,w:1.7,h:1.25,fontSize:40,bold:true,color:C.accent4,valign:"middle",align:"center"}));
s.addText([{text:"굴착기 사진 후보 (모두 Wikimedia Commons, NC·ND 0건)",options:{bold:true,breakLine:true}},{text:"요청은 40장, 실제 확보는 18장(부족 22장)이라고 파일이 밝혔습니다. 다만 같은 파일의 라이선스 집계는 합계 22건으로 실제 표(18행)와 달라, 표를 직접 집계해 코드로 재계산했습니다."}],F({x:2.6,y:3.65,w:6.7,h:1.15,fontSize:14,color:C.background1,valign:"middle"}));
s.addNotes("스텝 4는 코드를 작성하고 가짜 응답으로만 시험했습니다. 실제 후보표에 대한 실행 결과는 아직 없습니다.");
// 5 B
s=pres.addSlide({masterName:"CONTENT"}); s.addText("B. 생성·가공 (스텝 5~6)",{placeholder:"title"});
card(s,.5,1.25,4.4,1.75,"5","Gemini 이미지 생성","설계 문서 3종을 주고 장비를 확인시킨 뒤, premium 3D cartoon(어린이 애니메이션풍, 작품명 미지정) 캐릭터 5종(흰 배경) 생성",C.accent1);
card(s,.5,3.2,4.4,1.75,"6","Python 영상처리","임계값, flood fill, 연결 성분 라벨링, 그림자 처리로 흰 배경을 투명하게 만들어 WebP로 저장",C.accent1);
s.addText("22~36KB",F({x:5.3,y:1.3,w:4.2,h:1.0,fontSize:54,bold:true,color:C.accent1,valign:"middle"}));
s.addText("장비 그림 1장 (가공 후 WebP, 560px)",F({x:5.3,y:2.35,w:4.2,h:.7,fontSize:14,color:C.text2}));
s.addText("72~105KB",F({x:5.3,y:3.25,w:4.2,h:.8,fontSize:36,bold:true,color:C.accent2,valign:"middle"}));
s.addText("배경 1장 (가공 후 WebP, 1600px)",F({x:5.3,y:4.1,w:4.2,h:.5,fontSize:14,color:C.text2}));
s.addNotes("가공 중 발견해 보정한 문제 3가지: 굴착기 팔 사이의 닫힌 틈, 바닥 그림자, 크레인 갈고리가 함께 지워진 것. Gemini 요청과 응답은 보고서 부록 B에 있습니다.");
// 초안 -> 최종
s=pres.addSlide({masterName:"CONTENT"}); s.addText("초안에서 최종까지: Claude 바이브 코딩",{placeholder:"title"});
card(s,.5,1.3,2.85,3.5,"1","앞 단계 산출물","Genspark 설계 문서 3종과 Gemini 그림은 초안입니다(사용자 진술).",C.accent2);
card(s,3.575,1.3,2.85,3.5,"2","Claude 대화로 수정","요구를 말하고 결과를 확인해 고치는 방식으로 게임을 완성했습니다.",C.accent1);
card(s,6.65,1.3,2.85,3.5,"3","이 작업에서 확인되는 것","정답 시 장비 확대·웃는 표정 축하, 오답 격려, 아이 친화 음성과 말 순서·간격, 정답 팡파르, 평가·기록 기능",C.accent3);
s.addNotes("이미지 프롬프트를 Claude에서 고쳤는지는 기록이 없어 적지 않았습니다.");
// 6 C
s=pres.addSlide({masterName:"CONTENT"}); s.addText("C. 구현·검증 (스텝 7~8)",{placeholder:"title"});
s.addImage({path:"fig_game.png",x:.5,y:1.2,w:5.6,h:3.17,altText:"게임 화면 네 장",objectName:"게임 화면"});
s.addText("문제 · 정답 연출 · 단계 후 평가 · 보호자 화면",F({x:.5,y:4.45,w:5.6,h:.3,fontSize:12,color:C.accent5}));
s.addText([
 {text:"설계 문서 3종을 입력으로 Claude Code가 Vite·React·TypeScript 웹 게임 구현",options:{bullet:true,breakLine:true,paraSpaceAfter:8}},
 {text:"이름 → 역할 → 현장 미션 → 그림자 → 안전 → 최종 도전",options:{bullet:true,breakLine:true,paraSpaceAfter:8}},
 {text:"틀려도 감점 없이 다시 시도, 보호자 화면은 2초 길게 눌러 열림",options:{bullet:true,breakLine:true,paraSpaceAfter:8}},
 {text:"단위 시험 48개, 화면 시험 108개 통과 (이전 환경 실행)",options:{bullet:true}}],F({x:6.4,y:1.25,w:3.1,h:3.6,fontSize:14,color:C.text2}));
s.addNotes("화면 시험은 27개 시나리오를 4가지 화면 크기에서 실행한 것입니다. 헤드리스 브라우저 기준이며 실제 기기는 아닙니다.");
// 7 평가
s=pres.addSlide({masterName:"CONTENT"}); s.addText("스텝 9. 아이 평가·행동 기록과 분석 도구",{placeholder:"title"});
const w3=2.85;
card(s,.5,1.25,w3,2.3,"평","평가","표정 3개와 \"또 하고 싶어요?\", 건너뛰기 항상 가능",C.accent2);
card(s,3.575,1.25,w3,2.3,"기","기록","이름·계정 없이 익명, 기기 안에만 저장, 보호자가 CSV로 내려받기",C.accent1);
card(s,6.65,1.25,w3,2.3,"분","분석","표정 분포·95% 신뢰구간, 행동 지표, 상관. 가짜 데이터로만 시험",C.accent3);
s.addShape(pres.ShapeType.roundRect,{x:.5,y:3.8,w:9,h:1.15,fill:{color:C.text1},line:{color:C.text1},rectRadius:.1,objectName:"연출 상자"});
s.addText([{text:"정답: ",options:{bold:true,color:C.accent4}},{text:"장비가 커지고 웃는 얼굴 + 팡파르 + 축하 말",options:{color:C.background1,breakLine:true}},{text:"오답: ",options:{bold:true,color:C.accent4}},{text:"우는 얼굴 + \"우리 다시 한번 해볼까요?\" (말은 겹치지 않게 차례로)",options:{color:C.background1}}],F({x:.8,y:3.8,w:8.4,h:1.15,fontSize:14,valign:"middle"}));
s.addNotes("실제 아이 데이터는 수집하지 않았습니다. '평가·분석 기반과 도구를 마련했다'까지가 이번 결과입니다.");
// 8 결과
s=pres.addSlide({masterName:"CONTENT"}); s.addText("결과와 확인 방법",{placeholder:"title"});
s.addTable([[hd("항목"),hd("값"),hd("확인 방법")],
 [tc("단위 / 화면 시험"),tc("48개 / 108개 통과"),tc("이전 환경 시험 실행")],
 [tc("평가·분석 키트"),tc("JS 15, Python 8, 브라우저 7 통과"),tc("2026-12-06, 새 폴더에서 재확인")],
 [tc("오프라인 실사용"),tc("외부 요청 0건, 기록·CSV·분석 정상"),tc("인터넷 차단 상태 실행")],
 [tc("굴착기 사진 후보"),tc("18건 (NC·ND, URL 중복 0)"),tc("후보표 직접 집계")],
 [tc("가공 결과 용량"),tc("장비 22~36KB, 배경 72~105KB"),tc("제출 WebP 파일 크기 실측")],
 [tc("실제 아이 평가 데이터"),tc("없음"),tc("수집하지 않음")]],
 {x:.5,y:1.3,w:9,colW:[2.6,3.7,2.7],border:{type:"solid",pt:.75,color:"D5DAE5"},rowH:.5,valign:"middle",autoPage:false});
s.addNotes("수치마다 어떻게 확인했는지 함께 표시했습니다.");
// 9 한계 + 표기
// 제출물
s=pres.addSlide({masterName:"CONTENT"}); s.addText("제출물과 백데이터 구성",{placeholder:"title"});
s.addTable([[hd("구분"),hd("내용"),hd("위치")],
 [tc("최종 보고서"),tc("이 PPT"),tc("FINAL_REPORT.pptx")],
 [tc("게임"),tc("클로드 아티팩트로 갈음 (HTML은 보관용 사본)"),tc("백데이터 07_게임, 10_배포")],
 [tc("백데이터"),tc("단계별 폴더, 파이썬 코드와 실행기 run_all.py"),tc("BackData 폴더")],
 [tc("실행 확인"),tc("run_all.py 9개 항목 통과 (2026-12-06)"),tc("실행결과_요약.txt")]],
 {x:.5,y:1.3,w:9,colW:[1.9,4.4,2.7],border:{type:"solid",pt:.75,color:"D5DAE5"},rowH:.6,valign:"middle"});
s.addText("사용자 제공이 필요한 자료: 노트북 01·02, 장비 원본 5장, 아티팩트 열람 캡처, Genspark 프롬프트 원문",F({x:.5,y:4.5,w:9,h:.5,fontSize:13,color:C.accent5}));
s.addNotes("게임의 원래 소스는 보유하지 않아 제출하지 않습니다. 평가 기능의 소스는 백데이터에 있습니다.");
s=pres.addSlide({masterName:"CONTENT"}); s.addText("한계와 AI 활용 표기",{placeholder:"title"});
s.addText([
 {text:"사진은 굴착기 1종 18건뿐, 원본 대조·CLIP 확인은 실행 결과 없음",options:{bullet:true,breakLine:true,paraSpaceAfter:6}},
 {text:"에이전트의 라이선스 집계가 실제 표와 달라 표를 직접 집계",options:{bullet:true,breakLine:true,paraSpaceAfter:6}},
 {text:"시험은 헤드리스 브라우저, 실제 기기·아이 사용은 미확인",options:{bullet:true,breakLine:true,paraSpaceAfter:6}},
 {text:"평가 기능은 기반과 도구까지, 해석은 실제 데이터 이후",options:{bullet:true,breakLine:true,paraSpaceAfter:6}},
 {text:"게임 원 소스는 보유하지 않아 아티팩트로 제출",options:{bullet:true}}],F({x:.5,y:1.25,w:4.6,h:3.7,fontSize:14,color:C.text2}));
s.addTable([[hd("도구"),hd("쓴 곳"),hd("스텝")],
 [tc("Whimsical"),tc("기능 구성도"),tc("1")],
 [tc("Genspark"),tc("사진 후보 검색, 설계 문서 작성"),tc("2")],
 [tc("Gemini"),tc("장비·배경 생성"),tc("5")],
 [tc("Claude / Claude Code"),tc("검토, 코드, 게임, 시험, 평가 기능"),tc("3, 4, 6~10")]],
 {x:5.4,y:1.3,w:4.1,colW:[1.5,1.9,.7],border:{type:"solid",pt:.75,color:"D5DAE5"},rowH:.55,valign:"middle"});
s.addNotes("AI가 만든 결과는 직접 확인한 뒤 사용했고, 확인하지 못한 것은 한계로 적었습니다.");
// 10 부록
s=pres.addSlide({masterName:"APPX"}); s.addText("부록. Whimsical 구성도와 구현 범위",{placeholder:"title"});
s.addImage({path:"whimsical.png",x:.5,y:1.2,w:1.78,h:4.0,altText:"Whimsical 구성도",objectName:"Whimsical 구성도"});
s.addText([{text:"게임에 구현한 것",options:{bold:true,color:C.accent3,breakLine:true,paraSpaceAfter:6}},
 {text:"장비 이름 맞히기(보기 고르기)",options:{bullet:true,breakLine:true}},
 {text:"정답 해설, 오답 힌트와 다시 하기",options:{bullet:true,breakLine:true}},
 {text:"안전 행동 고르기, 진행 저장과 모험 지도",options:{bullet:true,breakLine:true}},
 {text:"별·배지, 보호자용 학습 현황과 기록",options:{bullet:true,breakLine:true,paraSpaceAfter:12}},
 {text:"이번 범위에서 구현하지 않은 것",options:{bold:true,color:C.accent5,breakLine:true,paraSpaceAfter:6}},
 {text:"사진 촬영·AI 인식, 관리자 기능, 로그인·알림 등",options:{bullet:true}}],F({x:2.7,y:1.25,w:6.8,h:3.8,fontSize:14,color:C.text2}));
s.addNotes("구성도 전체가 아니라 유아 게임에 필요한 부분만 골라 구현했습니다.");
// 11 부록 B
s=pres.addSlide({masterName:"APPX"}); s.addText("부록. Gemini 요청과 응답",{placeholder:"title"});
s.addText("설계 문서 3종을 올리고 \"장비를 확인하고 캐릭터 기반 사진을 작성\"하도록 요청 (사용자 제공 대화 기록)",F({x:.5,y:1.15,w:9,h:.5,fontSize:14,color:C.text2}));
s.addTable([[hd("장비"),hd("Gemini가 확인한 특징"),hd("아이 맞춤 역할")],
 [tc("굴착기"),tc("붐·암 끝 버킷, 궤도 바퀴"),tc("흙을 푹푹 파내요!")],
 [tc("불도저"),tc("넓은 블레이드, 캐터필러"),tc("흙과 모래를 힘차게 밀어요!")],
 [tc("휠로더"),tc("앞 버킷, 큰 고무 바퀴 4개"),tc("흙과 자갈을 퍼서 옮겨요!")],
 [tc("덤프트럭"),tc("들리는 적재함, 큰 바퀴"),tc("흙과 돌을 싣고 쏟아내요!")],
 [tc("이동식 크레인"),tc("긴 붐과 와이어 후크"),tc("무거운 짐을 번쩍 들어요!")]],
 {x:.5,y:1.75,w:9,colW:[1.9,3.5,3.6],border:{type:"solid",pt:.75,color:"D5DAE5"},rowH:.5,valign:"middle"});
s.addText("배경은 \"공사현장·플랜트 등 5개\"를 요청해 미션 5구역 테마 + 종합 현장 1장, 배경 6장 사용",F({x:.5,y:4.95,w:9,h:.3,fontSize:12,color:C.accent5}));
s.addNotes("Gemini 응답은 설계 문서의 장비 5종과 특징을 확인해 준 내용입니다. 이미지 프롬프트와 배경 요청은 보고서 부록 B에 있습니다.");

// ===== 첨부: 스텝별 도구와 백데이터 캡처 =====
const DIMS=require("./dims.json");
function fit(k,bw,bh){const [w,h]=DIMS[k];const r=Math.min(bw/w,bh/h);return {w:w*r,h:h*r};}
function appx(title,tool,step,bullets,img,cap,box){
 const sl=pres.addSlide({masterName:"APPX"}); sl.addText(title,{placeholder:"title"});
 sl.addText(tool,F({x:.4,y:1.15,w:4.0,h:.38,fontSize:13,bold:true,color:C.background1,fill:{color:C.accent3},align:"center",valign:"middle"}));
 sl.addText(step,F({x:.4,y:1.58,w:4.0,h:.28,fontSize:11,color:C.accent5,bold:true}));
 sl.addText(bullets.map((t,j)=>({text:t,options:{bullet:true,breakLine:j<bullets.length-1,paraSpaceAfter:5}})),F({x:.4,y:1.9,w:4.0,h:3.1,fontSize:11.5,color:C.text2,valign:"top"}));
 const b=box||{w:5.0,h:3.65};const d=fit(img,b.w,b.h);
 const ix=4.6+(5.0-d.w)/2, iy=1.15+(3.65-d.h)/2;
 sl.addImage({path:"cap/"+img+".png",x:ix,y:iy,w:d.w,h:d.h,altText:cap,objectName:cap});
 sl.addText(cap,F({x:4.6,y:4.9,w:5.0,h:.45,fontSize:9.5,color:C.accent5,valign:"top"}));
 return sl;}
s=pres.addSlide({masterName:"DARK"}); s.addText("첨부",{placeholder:"title"});
s.addText("스텝별 도구 구성과 백데이터 캡처\n좌: 도구와 기능 구성 / 우: 백데이터 파일·실행 결과를 그대로 옮긴 화면",F({x:.8,y:3.2,w:8.4,h:1,fontSize:16,color:C.background1}));
s.addNotes("각 캡처는 BackData 폴더의 실제 파일 내용 또는 실제 실행 출력을 화면으로 옮긴 것입니다.");
// 1
s=pres.addSlide({masterName:"APPX"}); s.addText("첨부 1. Whimsical",{placeholder:"title"});
s.addText("Whimsical",F({x:.4,y:1.15,w:4.0,h:.38,fontSize:13,bold:true,color:C.background1,fill:{color:C.accent3},align:"center",valign:"middle"}));
s.addText("스텝 1 · 기능 구성도",F({x:.4,y:1.58,w:4.0,h:.28,fontSize:11,color:C.accent5,bold:true}));
s.addText(["게임에 필요한 화면과 기능을 한 장의 흐름도로 정리","장비 이름 맞히기, 안전 행동, 진행 저장, 보호자 화면 등 범위 구분","여기서 정한 범위가 이후 Genspark 설계 문서의 기준","이번 구현 범위 밖(사진 인식, 관리자, 로그인)도 같이 표시"].map((t,j,a)=>({text:t,options:{bullet:true,breakLine:j<a.length-1,paraSpaceAfter:5}})),F({x:.4,y:1.9,w:4.0,h:3.1,fontSize:11.5,color:C.text2,valign:"top"}));
{const d=fit("whimsical",2.0,3.7);s.addImage({path:"whimsical.png",x:4.6+(5-d.w)/2,y:1.15,w:d.w,h:d.h,altText:"Whimsical 구성도",objectName:"Whimsical 구성도"});}
s.addText("백데이터 01_whimsical/whimsical_구성도.png",F({x:4.6,y:4.9,w:5,h:.4,fontSize:9.5,color:C.accent5,valign:"top"}));
// 2
appx("첨부 2-1. Genspark 프롬프트","Genspark","스텝 2 · 사진 후보 검색",
 ["장비, 정의, 수집 쿼터, 12열 출력 형식을 정해 요청","라이선스는 NC·ND 제외, 상업 이용 가능한 것만 요구","마지막에 '엑셀로 정리' 요청해 xlsx를 받음","P0 공통 규칙 원문은 사용자 제공 대기 (프롬프트에 자리표시자)"],
 "c2_prompt","백데이터 02_genspark/프롬프트_원문.md");
appx("첨부 2-2. 후보표와 직접 집계","Genspark + Python","스텝 2 · 결과 xlsx와 집계",
 ["요청 40건 중 실제 18건 확보 (22건 부족)","xlsx는 후보목록, 수집규칙·쿼터점검, 미확보_메모 3시트","aggregate_candidates.py로 라이선스·시점·URL 중복을 직접 집계","집계 결과: 라이선스 합계가 에이전트 표기(22)와 달라 직접 집계값(18) 사용"],
 "c2_table","백데이터 02_genspark/ 후보표와 aggregate_candidates.py 실행 결과");
appx("첨부 2-3. 집계 코드","Python (aggregate_candidates.py)","스텝 2 · 후보표 직접 집계 코드",["CSV/XLSX에서 머리글 행을 찾아 라이선스·시점·주소 열을 키워드로 인식","라이선스별·시점별 개수, NC/ND 조건 행, 주소 중복을 집계","--selftest는 코드 확인용 가짜 표(실제 후보표 아님)"],"c2_code","백데이터 02_genspark/aggregate_candidates.py (집계 부분 발췌)");
appx("첨부 2-3. 설계 문서 3종","Genspark","스텝 2 · 설계 문서",
 ["문서 3종: 역할·인수인계 절차(Agent Roles), Claude 개발 마스터 프롬프트, 진행·QA 기준(Progression & QA)","이후 Gemini 요청과 Claude Code 구현의 입력 자료","마크다운 파일로 보관"],
 "c2_docs","백데이터 02_genspark/설계문서_3종/");
// 3
appx("첨부 3-1. 직접 확인 사진","직접 확인 + Claude","스텝 3 · 사진 확인",
 ["사용자가 보낸 직접 확인 사진 10장: 장비 5종 x 2장","굴착기 2장은 처음 7장 중 글씨로 후보표와 확인된 것만 남김","나머지 8장은 후보표 밖 사진, 출처·라이선스 미확인","Claude로 글씨·형태를 대조해 대조표 작성"],
 "c3_photos","백데이터 03_직접확인/직접확인_사진/");
appx("첨부 3-2. 대조표와 불일치","Python (compare_quota_sheet.py)","스텝 3 · 쿼터 시트 대조",
 ["쿼터 시트 값은 프롬프트의 목표치임을 확인","실제 불일치는 라이선스 집계(22 대 18)뿐","reconcile_summary.py로 요약 재계산"],
 "c3_compare","백데이터 03_직접확인/ 대조표와 스크립트");
appx("첨부 3-3. 대조 코드","Python (compare_quota_sheet.py)","스텝 3 · 점검 시트 대조 코드",["엑셀의 쿼터·라이선스 수치와 실제 후보목록 행을 다시 집계해 비교","불일치가 있으면 종료 코드 1로 알림","쿼터 값은 프롬프트의 목표치로 보고 결과로 취급하지 않음"],"c3_code","백데이터 03_직접확인/compare_quota_sheet.py (앞부분)");
// 4 자리표시
s=pres.addSlide({masterName:"APPX"}); s.addText("첨부 4. Python 점검 노트북 01·02",{placeholder:"title"});
s.addText("Python (Jupyter)",F({x:.4,y:1.15,w:4.0,h:.38,fontSize:13,bold:true,color:C.background1,fill:{color:C.accent3},align:"center",valign:"middle"}));
s.addText("스텝 4 · 후보 점검",F({x:.4,y:1.58,w:4.0,h:.28,fontSize:11,color:C.accent5,bold:true}));
s.addText(["노트북 01·02로 후보표를 점검 (모의 시험 기준)","실행 화면은 사용자 제공 자료로 대체 예정"].map((t,j,a)=>({text:t,options:{bullet:true,breakLine:j<a.length-1,paraSpaceAfter:5}})),F({x:.4,y:1.9,w:4.0,h:3.1,fontSize:11.5,color:C.text2,valign:"top"}));
s.addShape(pres.ShapeType.rect,{x:4.6,y:1.15,w:5.0,h:3.65,fill:{color:"FFFFFF",transparency:35},line:{color:C.accent5,width:1.25,dashType:"dash"}});
s.addText("[ 노트북 01·02 실행 화면 캡처 삽입 위치 ]",F({x:4.6,y:2.7,w:5.0,h:.6,fontSize:13,color:C.accent5,align:"center"}));
s.addText("백데이터 04_점검코드/ (README만 포함)",F({x:4.6,y:4.9,w:5,h:.4,fontSize:9.5,color:C.accent5,valign:"top"}));
// 5
appx("첨부 5-1. Gemini 요청과 응답","Gemini","스텝 5 · 장비 확인과 이미지 요청",
 ["설계 문서 3종을 올리고 장비 확인과 캐릭터 기반 사진 작성 요청","장비 5종(굴착기, 불도저, 휠로더, 덤프트럭, 이동식 크레인) 특징 확인","배경은 미션 5구역 테마로 요청해 6장 생성","대화 기록은 사용자 제공"],
 "c5_text","백데이터 05_gemini/Gemini_요청과_응답.md");
appx("첨부 5-2. 생성 배경 6장","Gemini","스텝 5 · 배경 이미지",
 ["미션 5구역(터파기, 길 만들기, 운반, 플랜트 인양, 정비 차고) 테마 5장","종합 현장 1장 추가해 총 6장","대화창에서 저장한 WebP 사본을 원본으로 보관"],
 "c5_bg","백데이터 05_gemini/원본_배경6/",{w:5.0,h:3.65});
appx("첨부 5-3. 장비 캐릭터 5종","Gemini + Python","스텝 5·6 · 장비 이미지",
 ["Gemini가 만든 캐릭터 5종을 가공해 560x560 투명 배경 WebP로 변환","원본 이미지 파일은 저장되지 않아 가공 결과만 보관","원본 파일은 사용자 제공 대기"],
 "c5_eq","백데이터 06_영상처리/장비5_가공결과_모음.png");
// 6
appx("첨부 6-1. 영상 처리 코드","Python (Pillow, numpy, scipy)","스텝 6 · asset_processing.py",
 ["흰 배경 판정: 최솟값 222 이상이고 채도 38 이하","가장자리에서 flood fill, 연결 성분 라벨링으로 닫힌 흰 영역(14000px 이상)은 배경으로 유지","하단 26% 구간에 그림자 보존","장비 560x560 RGBA WebP, 배경 1600px 폭 WebP"],
 "c6_code","백데이터 06_영상처리/asset_processing.py");
appx("첨부 6-2. 가공 결과 검증","Python (verify_outputs.py)","스텝 6 · 결과 확인",
 ["출력 11개 파일의 크기, 모드, 용량을 표와 대조","장비 22~36KB, 배경 72~105KB 실측","표와 다른 행 0건"],
 "c6_table","백데이터 06_영상처리/가공결과_표.csv, verify_outputs.py 실행");
appx("첨부 6-3. 검증 코드","Python (verify_outputs.py)","스텝 6 · 결과 검증 코드",["가공 결과 파일의 크기·모드·용량을 읽어 가공결과_표.csv와 대조","장비 5종·배경 6장 개수와 용량 범위를 함께 확인"],"c6_verify","백데이터 06_영상처리/verify_outputs.py");
// 7
appx("첨부 7. 게임 화면","Claude Code (바이브 코딩)","스텝 7 · 게임 구현",
 ["Gemini 초안 이미지와 설계 문서를 입력으로 대화하며 게임을 반복 수정","장비 맞히기, 힌트와 다시 하기, 안전 행동, 진행 저장, 모험 지도, 보호자 화면","게임은 클로드 아티팩트 링크로 제출, HTML은 보관용 사본"],
 "c7_game","백데이터 07_게임/ 화면 6장 (시작, 지도, 퀴즈, 정답, 배지, 보호자)",{w:5.0,h:3.65});
// 8
appx("첨부 8. 자동 시험","Node.js 시험, Python unittest, Playwright","스텝 8 · 시험 기록",
 ["JS 단위 시험 15개, Python 8개 통과","패치 재생성이 배포 파일과 동일한지 확인","헤드리스 브라우저 시험 3건 PASS (errors [])","실제 기기와 아이 사용은 미확인"],
 "c8_log","백데이터 08_시험기록/run_checks_로그.txt");
// 9
appx("첨부 9-1. 평가·분석 도구","Python, Node.js","스텝 9 · 기록 분석",
 ["게임 안에서 시험 플레이 기록(feedback)을 CSV로 내보내는 기능","feedback_analysis.py(및 노트북)로 기록 집계","실제 아이 데이터는 없어 시험 플레이 기록으로만 동작 확인"],
 "c9_analysis","백데이터 09_평가분석/analysis/");
appx("첨부 9-3. 분석 코드","Python (feedback_analysis.py)","스텝 9 · 분석 스크립트",["기록 CSV(ts, session_id, type, stage_id 등)를 읽어 단계별 집계","--synthetic 옵션은 가짜 데이터로 코드만 확인","실제 아이 데이터는 없음"],"c9_code","백데이터 09_평가분석/analysis/feedback_analysis.py (앞부분)");
appx("첨부 9-2. 기록 CSV","Node.js (feedback.js)","스텝 9 · 내보낸 CSV",
 ["시험 플레이 CSV 형식과 열 구성","feedback_analysis.py의 입력으로 사용"],
 "c9_csv","백데이터 09_평가분석/시험플레이_feedback.csv");
// 10
appx("첨부 10. 전체 실행과 배포","Python (run_all.py), 클로드 아티팩트","스텝 10 · 빌드와 배포",
 ["run_all.py로 백데이터 전체 점검 10개 항목 실행","SHA256SUMS.txt로 파일 변조 여부 확인","게임 링크: claude.ai/artifact/J2AV9NBadt1GepkeeNTR26 (열람 권한 확인 필요)","아티팩트 열람 화면 캡처는 사용자 제공 대기"],
 "c10_runall","백데이터 run_all.py 실행 결과와 실행결과_요약.txt");
appx("첨부 10-2. 전체 실행 코드","Python (run_all.py)","스텝 10 · 실행기",["항목별 명령을 차례로 실행하고 통과·실패를 표시","점검 시트 대조는 불일치 확인이 목적이라 종료 코드 1을 정상으로 처리","결과를 실행결과_요약.txt로 저장"],"c10_code","백데이터 run_all.py");

pres.writeFile({fileName:"FINAL_REPORT.pptx"}).then(()=>applyTheme("FINAL_REPORT.pptx",THEME)).then(()=>console.log("ok"));
