# ES FOOD · 상담 시스템

아이맥 가로형 상담 카탈로그 (V10).

- `index.html`: 화면 구조
- `css/style.css`: 디자인
- `js/main.js`: 화면 전환, 필터, 본인부담금 계산
- `data/courses.json`: 과정명, 개강·종강일, 요일, 수업시간, 교육비
- `data/curriculum.json`: 과정 소개 및 실습·시험 정보
- `data/photos.json`, `data/module-photos.json`: 외부 참고 사진, 출처 및 과정 연결

## 실행
웹 호스팅 또는 로컬 HTTP 서버에서 열어야 합니다. 로컬 실행: `python3 -m http.server 8000` 실행 후 `http://localhost:8000` 접속. 파일을 직접 더블클릭하면 JSON 로딩이 제한될 수 있습니다.

## 관리
날짜는 YYYY-MM-DD 형식으로 입력하고 `period` 표기와 함께 수정하세요. 교육비는 원 단위 숫자, 미확정은 null로 입력합니다. 진행 중인 과정의 금액은 문의로 표시합니다. 실제 일정, 부담금, 시험 공개과제는 변경될 수 있으므로 확인이 필요합니다. 참고 사진은 실제 학원 작품이 아니며 외부 연결 및 라이선스 확인이 필요합니다. 개인정보와 비공개 자료는 저장하지 마세요.
