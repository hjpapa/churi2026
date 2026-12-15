// 사건 해설에 쓰인 역사 자료. 인물의 대사와 소품의 문장은 게임을 위해 창작했다.
// summary에는 백과사전의 설명을 쉬운 말로 옮겼고 records는 당시 문서의 디지털 사본을 가리킨다.
export const sources = {
  treaty: {
    title: '을사늑약',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0042958',
    summary: '1905년 11월 17일 일본은 대한제국에 조약을 강요했다. 대신 다섯 명이 찬성했지만 고종은 승인하지 않았다. 일본은 다른 나라와 직접 의논하고 약속을 맺을 권리인 외교권을 빼앗았다. 억지로 맺게 한 조약을 늑약이라고 한다.'
  },
  annex: {
    title: '국권 피탈과 한일병합조약',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0061926',
    summary: '1910년 8월 22일 이완용과 일본 통감 데라우치가 병합 조약에 서명했다. 일본은 조약을 숨겼다가 8월 29일 공포해 대한제국의 국권을 빼앗았다. 국권은 나라를 스스로 다스리는 권리다.'
  },
  march: {
    title: '3·1운동',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0026772',
    summary: '1919년 3월 1일 독립을 선언하고 만세를 외치는 운동이 일어났다. 학생을 비롯한 여러 사람이 참여하면서 시위가 전국으로 퍼졌다.',
    records: [
      {
        title: '기미독립선언서 · 문서 사진',
        institution: '독립기념관 소장 · 한국학중앙연구원 제공',
        url: 'https://devin.aks.ac.kr/image/f11b03a5-f395-422b-bc2b-9af2cfe4e46a?preset=orig',
        description: '1919년 3월 1일 민족대표 33인의 이름으로 발표한 독립선언서의 사진이다. 글이 어떤 모습으로 인쇄되었는지 살펴볼 수 있다.',
      },
    ],
  },
  gwangju: {
    title: '광주학생운동',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0005301',
    summary: '1929년 10월 30일 나주역에서 일본인 학생들이 조선인 여학생들을 괴롭힌 일이 일어났다. 11월 3일 광주에서 학생들이 거리로 나섰고, 이후 여러 지역의 학생들이 항일 시위에 참여했다.',
  },
  language: {
    title: '조선어학회 사건',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0052129',
    summary: '조선어학회는 우리말 사전을 만드는 일을 했다. 1942년 10월부터 일제는 학회 회원과 그 일을 도운 사람들을 붙잡아 조사하고 재판에 넘겼다.',
  },
  // 8월 15일 정오 방송과 9월 2일 항복 문서 서명은 서로 다른 사건이다.
  // 방송 일시: https://www.ndl.go.jp/constitution/e/shiryo/01/017shoshi.html
  // 서명 문서: https://www.archives.gov/milestone-documents/surrender-of-japan
  liberation: {
    title: '8·15광복',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0059769',
    summary: '1945년 8월 15일, 우리나라는 일제의 식민 지배에서 벗어났다. 광복은 빼앗겼던 나라를 되찾았다는 뜻이다.',
    records: [
      {
        title: '일본의 종전 조서 · 문서 사진',
        institution: '일본 국립공문서관 소장 · 일본 국립국회도서관 제공',
        url: 'https://www.ndl.go.jp/constitution/e/shiryo/01/017/017_001l.html',
        description: '1945년 8월 14일에 작성한 일본의 공식 문서다. 다음 날인 8월 15일 정오, 이 글을 읽은 녹음이 라디오로 방송됐다. 화살표로 문서의 다음 장을 볼 수 있다.',
      },
    ],
  },
};

// 사건의 결말과 연표에서 당시 한반도 밖의 독립운동을 함께 보여 준다.
export const outsideHistory = {
  treaty: {
    date: '1905년 11월 20일', title: '시일야방성대곡',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0032443',
    summary: '장지연은 『황성신문』에 을사늑약을 비판하는 글을 실었다. 글 제목 「시일야방성대곡」은 이날 목 놓아 크게 운다는 뜻이다.'
  },
  annex: {
    date: '1910년 12월 말', title: '압록강을 건넌 여섯 형제',
    institution: '이회영기념관 · 우당 이회영 연보',
    url: 'https://leehoeyeong.com/우당-이회영/',
    summary: '이회영 여섯 형제는 독립운동을 이어 갈 터전을 찾아 가족들과 함께 얼어붙은 압록강을 건넜다. 이들이 향한 곳은 지금의 중국 동북부에 있는 서간도였다.'
  },
  march: {
    date: '1919년 4월',
    title: '대한민국 임시정부',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0015017',
    summary: '독립운동가들은 중국 상하이에 대한민국 임시정부를 세웠다. 나라의 기본 약속을 담은 임시헌장에는 국민이 주인인 나라를 만들겠다는 뜻이 담겼다.',
  },
  gwangju: {
    date: '1940년 9월 17일',
    title: '한국광복군',
    institution: '한국학중앙연구원 · 한국민족문화대백과사전',
    url: 'https://encykorea.aks.ac.kr/Article/E0005134',
    summary: '대한민국 임시정부는 중국 충칭에서 한국광복군이라는 군대를 만들었다. 광복군은 중국 여러 곳에서 독립을 위해 함께할 대원들을 모았다.',
  },
};
