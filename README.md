# 여백의 사람들 RPG · 붉은 실의 약속

초등학교 5학년을 위한 한국 근현대사 추리 모험. [게임 열기](https://yeobaek-rpg.jjpapa2024.chatgpt.site/) · [교실 안내 화면](https://yeobaek-rpg.jjpapa2024.chatgpt.site/classroom)

1905년 모란인쇄소에 신문 배달 아이가 뛰어온다. 옥분과 딸 은서, 손녀 다정이 남긴 기록을 따라 1945년까지 16개 사건을 푼다. 2026년 도서관에서 윤슬이 친구의 이야기를 다루며 마지막 약속을 지킨다. 실제 사건과 허구의 가족사를 구분했다. 역사 설명과 출처는 사건을 푼 뒤 수첩에서 찾을 수 있다.

## 교실에서 사용하기

- [학생 참여 QR 이미지](classroom/yeobaek-rpg-qr.png)와 [인쇄용 A4 안내장](classroom/yeobaek-rpg-a4.pdf)을 사용하면 학생들이 게임을 바로 열 수 있다.
- [시범 화면](https://yeobaek-rpg.jjpapa2024.chatgpt.site/classroom)에서는 QR을 보여 주면서 첫 사건을 함께 진행할 수 있다. 시범 플레이의 진행 상황은 남지 않는다.

## 시작하기

- 느낌표가 있는 인물을 누르면 걸어가서 이야기를 듣는다. 첫 장면에서 두 행동 중 하나를 선택한다.
- 두 장소에서 각각 물건을 조사하고, 근거가 될 문장에 표시한다. 길을 잃으면 왼쪽 위 임무 또는 오른쪽 아래 큰 행동 버튼을 누른다.
- 두 단서가 모이면 추리한다. 8개 사건은 순서나 짝을 맞추는 방식이다. 한 번에 맞히지 않아도 다시 도전할 수 있다.
- 갈림길마다 다음 사건에서 쓸 선물을 하나 고른다. 고양이의 활자를 복원하면 그 사건에서 고양이와 함께 단서를 찾을 수 있다. 레벨 3부터는 추리 힌트가 중요한 구절을 짚어 준다.
- 설정 메뉴에서 글자 크기, 움직임, 효과음과 음악, 전체 화면, 새로 플레이를 조절한다. 기기와 브라우저가 같으면 진행을 이어간다. 시크릿 창을 닫거나 브라우저 데이터를 지우면 사라질 수 있다. 학급 전체 기록이나 학생 이름은 수집하지 않는다.
- 시범 플레이는 일반 저장을 읽거나 바꾸지 않는다. QR은 학생용 게임으로 연결된다.
- 방향키 또는 WASD로 이동한다. E와 스페이스는 가까운 대상과 상호작용한다. M 지도, J 수첩, B 가방, H 조작 방법, Esc 메뉴와 닫기. 이야기 화면은 좌우 방향키나 다음 버튼으로 넘긴다.

## RPG 버전 관리

[원작은 main 브랜치](https://github.com/hjpapa/churi2026/tree/main)에서, 이 RPG는 별도 `rpg` 브랜치에서 관리한다. 두 게임의 진행 기록과 배포 주소는 서로 독립적이다. 이 브랜치에 커밋해도 공개 중인 GPT Sites 게임은 자동으로 바뀌지 않는다.

| 경로 | 내용 |
| --- | --- |
| [dist](dist) | 바로 서비스할 수 있는 게임 전체 |
| [dist/scripts](dist/scripts) | 이동, 대화, 저장, 화면 표시, 소리, 추리 퍼즐 |
| [dist/story](dist/story) | 16개 사건, 증언, 선택지, 편지와 역사 출처 |
| [dist/art](dist/art) · [dist/world](dist/world) · [dist/media](dist/media) | 게임에서 불러오는 삽화, 글꼴, 캐릭터, 배경, 음악과 효과음 |
| [art-source](art-source) | RPG를 위해 새로 제작한 배경 12장과 캐릭터·아이템 스프라이트 시트 9장 |
| [audio-source](audio-source) | 배경음악 3곡과 발소리 원본 WAV |
| [classroom](classroom) | 학생용 QR, A4 인쇄본과 안내장 편집용 HTML |
| [tests](tests) | 사건 진행, 저장 복원, 조작과 결말 검사 |

## 복원과 검사

이 브랜치만 내려받으면 원작의 파일 없이도 RPG를 실행할 수 있다. 저장소를 처음 내려받을 때는 다음 명령을 쓴다.

```sh
git clone --single-branch --branch rpg https://github.com/hjpapa/churi2026.git churi2026-rpg
cd churi2026-rpg
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

브라우저에서 [게임](http://127.0.0.1:8000/)이나 [교실 화면](http://127.0.0.1:8000/classroom.html)을 연다. 개발용 서버를 종료하려면 터미널에서 Ctrl+C를 누른다. 게임에 별도 빌드나 외부 API는 필요하지 않다. 다시 배포할 때는 `dist`만 정적 웹 서버의 루트로 사용한다.

Node.js 24에서 다음 명령으로 두 자동 검사를 실행할 수 있다. 첫 번째 검사는 게임 진행을, 두 번째 검사는 jsdom으로 화면 조작을 확인한다.

```sh
npm ci --ignore-scripts
npm test
```

글꼴은 Noto Sans와 Noto Serif CJK 한국어 글꼴의 일부를 사용했다. [SIL Open Font License](dist/art/noto-license.txt)를 함께 보관한다. 새 문장을 더할 때는 글꼴에 필요한 글자를 포함한다. 게임 주소를 옮기면 `dist/art/game-qr.svg`와 교실 화면에 표시된 주소, `classroom`의 자료도 함께 갱신한다.
