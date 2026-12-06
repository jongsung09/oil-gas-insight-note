# Gemini 요청과 응답 (사용자가 제공한 대화 기록을 옮김)

## 요청
설계 문서 3종(마스터 개발 프롬프트, 역할·인수인계, 진행·QA)을 첨부하고 다음과 같이 요청:
"어떤 장비들이 있는지에 대해 확인하고 해당 장비에 대해 캐릭터 기반 사진을 작성 부탁해"

## 응답 (원문)
첨부 문서(꼬마 중장비 아카데미 / Little Heavy Equipment Academy 개발 명세서)에 명시된 핵심 MVP 중장비 5종과 각 장비의 시각적 특징 및 유아용 학습 개념은 다음과 같습니다:

1. 굴착기 (Excavator): 붐·암·버킷 구조, "흙을 파요."
2. 불도저 (Bulldozer): 앞면의 대형 블레이드와 무한궤도(캐터필러 트랙), "흙을 밀어요."
3. 휠로더 (Wheel Loader): 전면 버킷과 4개의 커다란 고무 바퀴, "흙과 돌을 퍼서 옮겨요."
4. 덤프트럭 (Dump Truck): 기울어지는 대형 적재함(적재함 틸팅), "흙과 돌을 실어 나르고 내려요."
5. 이동식 크레인 (Mobile Crane): 긴 붐과 인양용 후크, "무거운 것을 들어 올려요."

문서의 아트 디렉션 가이드(3~6세 유아 타깃의 프리미엄 3D 카툰 스타일, 고유 기계 실루엣 유지, 친근한 표정, 밝은 건설 색상, 흰색 배경)에 맞추어 생성한 5종 캐릭터 이미지입니다.

1. 굴착기 (Excavator) - 주요 특징: 길게 뻗은 팔(붐과 암) 끝에 달린 버킷, 튼튼한 궤도 바퀴 / 아이 맞춤 역할: "흙을 푹푹 파내요!"
2. 불도저 (Bulldozer) - 주요 특징: 앞쪽에 장착된 넓고 튼튼한 밀개(블레이드), 강력한 캐터필러 바퀴 / 아이 맞춤 역할: "흙과 모래를 앞으로 힘차게 밀어요!"
3. 휠로더 (Wheel Loader) - 주요 특징: 앞쪽의 큼직한 퍼올리기 버킷과 4개의 커다란 고무 타이어 바퀴 / 아이 맞춤 역할: "흙과 자갈을 듬뿍 퍼서 옮겨 담아요!"
4. 덤프트럭 (Dump Truck) - 주요 특징: 위로 번쩍 들리는 널찍한 오픈형 적재함, 단단한 대형 바퀴 / 아이 맞춤 역할: "무거운 흙과 돌을 가득 싣고 쏟아내요!"
5. 이동식 크레인 (Mobile Crane) - 주요 특징: 하늘 높이 뻗는 긴 크레인 붐(팔)과 단단한 와이어 후크, 다축 트럭 차체 / 아이 맞춤 역할: "아주 무거운 짐을 번쩍 들어 올려요!"

## 사용자가 Gemini에 입력한 이미지 프롬프트 (영문 원문)
High-resolution premium 3D cartoon construction equipment character for a preschool educational mobile game, recognizable real machine category, child-friendly rounded proportions, clean polished surfaces, warm expressive personality without changing the machine's essential mechanical silhouette, bright construction colors, soft studio lighting, subtle shadow, centered full machine visible, crisp edges, isolated on pure white background, consistent children's animated movie quality, no people, no brand logo, no text, no watermark.

## 배경 요청 (사용자 제공)
요청: "5개 정도 만들어 줘. 공사현장 배경으로 캐릭터들과 어울릴 수 있게 건설현장, 플랜트현장 등"

Gemini 응답: 기획서의 어드벤처 맵 존(구역) 및 게임 미션(터파기, 길 만들기, 운반, 플랜트 인양, 정비 차고)과 맞물리도록 구성한 5가지 테마 배경입니다. 캐릭터들이 위에 배치될 수 있도록 중앙 시야를 넓게 확보하고 안전 펜스·콘 요소를 반영했습니다.

※ 장비 그림을 장비별로 따로 요청했는지는 기록 없음. 생성 결과 그림은 원본 파일로 함께 제출(사용자 제공).

## 지정한 화풍 (프롬프트 문구 기준)
"premium 3D cartoon", "child-friendly rounded proportions", "soft studio lighting", "consistent children's animated movie quality". 특정 작품·작가명은 지정하지 않음. 결과 그림은 둥근 형태와 매끈한 점토 같은 질감의 3D 렌더 애니메이션풍(그림을 보고 기술).

※ 제출한 배경 그림은 6장: 위 5가지 테마(구덩이·도로·야적장·플랜트·정비소) + 트럭·크레인이 함께 있는 종합 현장 1장(`site.webp`, 사용자가 6장 모두 사용하기로 함).
