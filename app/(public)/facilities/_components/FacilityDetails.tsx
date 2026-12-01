import { ExternalLink, MapPin, Phone } from "lucide-react";
import type { MapFacility } from "@/types/facilities/facilities.type";

export default function FacilityDetails({
  facility,
}: {
  facility: MapFacility | null;
}) {
  if (!facility) {
    return (
      <section
        className="flex min-h-44 items-center justify-center gap-3 rounded-3xl border border-[#DFE9E7] bg-white text-[#6E817B]"
        aria-live="polite"
      >
        <MapPin size={22} aria-hidden="true" />
        <p>지도에서 의료기관을 선택하면 상세 정보가 표시됩니다.</p>
      </section>
    );
  }

  // 백엔드 HospitalVO 필드명을 그대로 읽습니다.
  const hospital = facility.hospital;
  const phone = hospital.hospital_phone;
  const directions = `https://map.kakao.com/link/to/${encodeURIComponent(facility.name)},${facility.latitude},${facility.longitude}`;

  return (
    <section
      className="rounded-3xl border border-[#DFE9E7] bg-white p-5 sm:p-8"
      aria-live="polite"
      aria-label="선택한 의료기관 정보"
    >
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row">
        <div>
          <span className="mb-3 inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm font-semibold text-[#007D68]">
            {hospital.hospital_type}
          </span>
          <h2 className="text-2xl font-bold text-[#24362F]">
            {hospital.hospital_name}
          </h2>
          <p className="mt-2 text-[#687C76]">{hospital.hospital_address}</p>
          <div className="mt-3 flex items-center gap-2 text-sm text-[#526A62]">
            <Phone size={16} aria-hidden="true" />
            {phone ? (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="underline-offset-4 hover:underline"
              >
                {phone}
              </a>
            ) : (
              "전화번호 정보 없음"
            )}
          </div>
        </div>
        <a
          href={directions}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#DBE8E2] px-5 py-3 text-sm font-medium text-[#405E52] hover:bg-[#F5F9F7]"
        >
          카카오맵 길찾기 <ExternalLink size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="mt-6 border-t border-[#E5EDE9] pt-5">
        <dl className="flex flex-wrap gap-x-12 gap-y-5 text-sm">
          <div className="space-y-1.5">
            <dt className="text-[#7B8B85]">분만 진료</dt>
            <dd className="font-medium text-[#30493F]">
              {facility.isDeliveryHospital ? "분만 가능 기관" : "병원에 문의"}
            </dd>
          </div>
          {facility.hasNestepDoctor && (
            <div className="space-y-1.5">
              <dt className="text-[#7B8B85]">NESTEP</dt>
              <dd className="font-medium text-[#007D68]">이용 의료진 있음</dd>
            </div>
          )}
          {facility.isDeliveryHospital && (
            <div className="space-y-1.5">
              <dt className="text-[#7B8B85]">야간 운영</dt>
              <dd className="font-medium text-[#30493F]">
                {hospital.hospital_night_service === true ? "운영 정보 있음" : hospital.hospital_night_service === false ? "등록 정보 없음" : "병원에 문의"}
              </dd>
            </div>
          )}
        </dl>
        <p className="mt-5 text-xs leading-5 text-[#7B8B85]">
          진료 시간과 분만 가능 여부는 방문 전 병원에 확인해 주세요.
        </p>
      </div>
    </section>
  );
}
