# 의료기관 지도

지도와 의사 가입은 통합 hospitals PK를 공유합니다.
GET /maps/hospitals: 분만 목록 출처의 활성 기관.
GET /maps/nestep-hospitals: 승인·활성·미탈퇴 의사가 연결된 활성 기관.
두 API 모두 로그인 없이 기관 기본정보·출처 플래그만 공개합니다. 의사 개인정보는 없습니다.

from_delivery_list / from_obgyn_list: 원본 목록 포함 여부. 둘 다 true일 수 있습니다.
hospital_night_service: 분만 목록의 기존 야간 값. 그 외 기관은 null입니다.
야간 분만 제공을 보장하는 값으로 해석하지 않습니다.

프론트는 통합 ID가 같은 응답만 하나의 핀으로 합칩니다. 이름·주소 추정 병합은 하지 않습니다.
분만 가능=민트 / NESTEP 소속=파랑 / 두 조건=보라.
출처는 상세 정보에서 확인하며, 야간 항목은 분만 출처 기관에만 표시합니다.
전체·분만 가능·NESTEP 필터, 지도 밖 선택 유지와 빈 지도 클릭 취소를 제공합니다.

환경: NEXT_PUBLIC_BACKEND_URL, NEXT_PUBLIC_HOSPITALS_API_PATH(기본 /maps/hospitals), NEXT_PUBLIC_KAKAO_MAP_KEY.
카카오 설정에 실행 도메인을 등록하고 환경변수 변경 시 개발 서버를 재시작합니다.
분만 목록 캐시는 5분, NESTEP API는 no-store/staleTime 0. 자동 주기 조회는 하지 않습니다.
검사: node --test tests/facilities.test.mjs
