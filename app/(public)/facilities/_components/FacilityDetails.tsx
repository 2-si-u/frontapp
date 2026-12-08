import { ExternalLink, Phone, X } from "lucide-react";
import type { MapFacility } from "@/types/facilities/facilities.type";

export default function FacilityDetails({
  facility,
  onClose,
}: {
  facility: MapFacility;
  onClose: () => void;
}) {
  // 백엔드 HospitalVO 필드명을 그대로 읽습니다.
  const hospital = facility.hospital;
  const phone = hospital.hospital_phone;
  const directions = `https://map.kakao.com/link/to/${encodeURIComponent(facility.name)},${facility.latitude},${facility.longitude}`;

  return (
    <section
      className="absolute top-4 right-16 left-4 z-20 max-h-[calc(100%-2rem)] max-w-88 overflow-y-auto overscroll-contain rounded-2xl border border-[#DFE9E7] bg-white p-5 shadow-lg"
      aria-live="polite"
      aria-label="선택한 의료기관 정보"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-[20px] font-semibold text-[#007D68]">
          {hospital.hospital_type}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="의료기관 정보 닫기"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-[#526A62] hover:bg-[#F5F9F7] focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <h2 className="mt-1 text-xl font-bold wrap-anywhere text-[#24362F]">
        {hospital.hospital_name}
      </h2>
      <p className="mt-1.5 text-[20px] wrap-anywhere text-[#687C76]">{hospital.hospital_address}</p>
      <div className="mt-3 flex items-center gap-2 text-[20px] text-[#526A62]">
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
      <dl className="mt-4 grid gap-2.5 border-t border-[#E5EDE9] pt-4 text-[20px] [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&_dt]:text-[#687C76] [&_dd]:text-right [&_dd]:font-medium">
        <div>
          <dt>분만 안내</dt>
          <dd>{facility.isDeliveryHospital ? "분만 가능" : "병원에 문의"}</dd>
        </div>
        {facility.hasNestepDoctor && (
          <div>
            <dt>NESTEP</dt>
            <dd className="text-[#007D68]">의료진 소속</dd>
          </div>
        )}
        {facility.isDeliveryHospital && (
          <div>
            <dt>분만기관 야간 정보</dt>
            <dd>
              {hospital.hospital_night_service === true ? "야간 운영" : hospital.hospital_night_service === false ? "정보 미등록" : "병원에 문의"}
            </dd>
          </div>
        )}
      </dl>
      <a
        href={directions}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#DBE8E2] px-4 py-2.5 text-[20px] font-semibold text-[#405E52] hover:bg-[#F5F9F7] focus-visible:outline-2 focus-visible:outline-primary"
      >
        카카오맵 길찾기 <ExternalLink size={15} aria-hidden="true" />
      </a>
    </section>
  );
}
