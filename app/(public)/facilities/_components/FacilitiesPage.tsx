"use client";

import PregnancyFooter from "@/components/pregnancy/PregnancyFooter";
import { MapPin, Phone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getHospitals,
  getNestepHospitals,
  isHospitalApiConfigured,
} from "@/api/facilities/facilities.api";
import {
  GANGNAM_STATION,
  getDevicePosition,
  getVisibleFacilities,
  mergeMapFacilities,
} from "@/lib/facilities";
import type {
  MapBounds,
  MapPosition,
  FacilityFilter,
} from "@/types/facilities/facilities.type";
import KakaoHospitalMap from "./KakaoHospitalMap";
import FacilityDetails from "./FacilityDetails";

export default function FacilitiesPage() {
  const [center, setCenter] = useState<MapPosition>(GANGNAM_STATION);
  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [filter, setFilter] = useState<FacilityFilter>("all");
  const [locationState, setLocationState] = useState<
    "pending" | "device" | "fallback"
  >("pending");
  const hospitalApiConfigured = isHospitalApiConfigured();
  // 마이페이지 등에서 ?hospital=<병원 ID>로 들어오면 그 병원을 지도 중심에 두고 상세를 엽니다.
  const focusParam = useSearchParams().get("hospital");
  const focusId = focusParam && /^\d+$/.test(focusParam) ? Number(focusParam) : null;
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    let active = true;
    getDevicePosition()
      .then((position) => {
        if (!active) return;
        // 특정 병원으로 들어온 경우에는 현재 위치로 지도를 옮기지 않습니다.
        if (focusId === null) {
          setCenter({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        }
        setLocationState("device");
      })
      .catch(() => {
        if (active) setLocationState("fallback");
      });
    return () => {
      active = false;
    };
  }, [focusId]);

  const updateBounds = useCallback((next: MapBounds) => {
    const rounded: MapBounds = {
      south: Number(next.south.toFixed(5)),
      west: Number(next.west.toFixed(5)),
      north: Number(next.north.toFixed(5)),
      east: Number(next.east.toFixed(5)),
    };
    setBounds((previous) =>
      previous &&
      previous.south === rounded.south &&
      previous.west === rounded.west &&
      previous.north === rounded.north &&
      previous.east === rounded.east
        ? previous
        : rounded,
    );
  }, []);

  // 원본 종별을 가진 분만 가능 의료기관 전체를 조회합니다. 자동 주기 갱신은 하지 않습니다.
  const hospitals = useQuery({
    queryKey: ["facilities", "hospitals", "unified-v1"],
    queryFn: ({ signal }) => getHospitals(signal),
    enabled: hospitalApiConfigured,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const nestepHospitals = useQuery({
    queryKey: ["facilities", "nestep-hospitals", "unified-v1"],
    queryFn: ({ signal }) => getNestepHospitals(signal),
    enabled: hospitalApiConfigured,
    staleTime: 0, gcTime: 0, retry: false,
  });
  // 핀 표시는 지도 범위로 제한하되, 선택한 기관의 정보는 전체 조회 목록에서 유지합니다.
  const allFacilities = useMemo(
    () => mergeMapFacilities(hospitals.data?.items ?? [], nestepHospitals.isError ? [] : nestepHospitals.data ?? []),
    [hospitals.data, nestepHospitals.data, nestepHospitals.isError],
  );
  const filteredFacilities = useMemo(() => allFacilities.filter((facility) =>
    filter === "all" || (filter === "delivery" ? facility.isDeliveryHospital : facility.hasNestepDoctor)),
  [allFacilities, filter]);
  // 목록이 준비되면 한 번만 해당 병원을 선택하고 지도 중심을 옮깁니다.
  if (focusId !== null && !focused && hospitals.isSuccess && !nestepHospitals.isPending) {
    setFocused(true);
    const target = allFacilities.find((facility) => facility.hospital.id === focusId);
    if (target) {
      setFilter("all");
      setSelectedKey(target.key);
      setCenter({ latitude: target.latitude, longitude: target.longitude });
    }
  }
  const facilities = useMemo(() => bounds ? getVisibleFacilities(filteredFacilities, bounds) : [], [filteredFacilities, bounds]);
  const selected =
    filteredFacilities.find((facility) => facility.key === selectedKey) ?? null;

  async function locate() {
    setLocationState("pending");
    try {
      const position = await getDevicePosition();
      setCenter({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setLocationState("device");
    } catch {
      setCenter({ ...GANGNAM_STATION });
      setLocationState("fallback");
    }
  }

  return (
    <div className="font-pretendard text-[20px] text-[#2F443B]">
      <h1 className="pt-[26px] text-[48px] leading-[1.4] font-extrabold tracking-tight text-[#253B3A]">주변 의료기관</h1>
      <div className="mb-5 mt-9 flex items-center justify-between rounded-2xl bg-[#FFF3F0] px-6 py-4 text-[20px]">
        <p className="flex items-center gap-3 font-semibold text-[#BA4438]">
          <Phone size={17} aria-hidden="true" />
          응급 상황에는 119에 연락하세요.
        </p>
        <p className="text-[#7A7972]">
          방문 전 기관에 진료 시간과 분만 가능 여부를 확인해 주세요.
        </p>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 text-[20px]">
        <div className="flex items-center gap-2" role="group" aria-label="의료기관 표시 필터">
          {([{ key: "all", label: "전체" }, { key: "delivery", label: "분만 가능" }, { key: "nestep", label: "NESTEP 의료진 소속" }] as const).map(({ key, label }) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => { setFilter(key); setSelectedKey(null); }}
              className={`rounded-full border px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${filter === key ? "border-primary bg-primary text-white" : "border-[#DFE9E7] bg-white text-[#687C76] hover:bg-[#F5F9F7]"}`}>{label}</button>
          ))}
        </div>
        <p className="text-[20px] text-[#7C8B84]" role="status">
          {locationState === "pending"
            ? "현재 위치 확인 중 · 강남역 기준으로 표시합니다"
            : locationState === "fallback"
              ? "현재 위치를 확인하지 못해 강남역 기준으로 표시합니다"
              : "현재 위치를 확인했습니다"}
        </p>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[20px] text-[#687C76]" aria-label="지도 핀 범례">
        {[{ label: "분만 가능", color: "#00CBA8" }, { label: "NESTEP 의료진 소속", color: "#3C79C8" }, { label: "두 조건 모두", color: "#907EFF" }].map(({ label, color }) => (
          <span key={label} className="inline-flex items-center gap-1.5"><MapPin size={15} style={{ color }} aria-hidden="true" />{label}</span>
        ))}
      </div>
      <KakaoHospitalMap
        center={center}
        facilities={facilities}
        selectedKey={selectedKey}
        onSelect={setSelectedKey}
        onBoundsChange={updateBounds}
        onLocate={locate}
        isLocating={locationState === "pending"}
      >
        {selected && <FacilityDetails facility={selected} onClose={() => setSelectedKey(null)} />}
      </KakaoHospitalMap>
      <div className="mt-4 space-y-2 text-[20px] text-[#7C8B84]" aria-live="polite">
        {!hospitalApiConfigured ? (
          <p>의료기관 조회 연결을 준비하고 있습니다.</p>
        ) : (
          <>
            {hospitals.isPending && <p>의료기관 목록을 불러오고 있습니다.</p>}
            {hospitals.isError && (
              <p role="alert">
                {hospitals.data
                  ? "정보 갱신에 실패해 이전 정보를 표시합니다."
                  : "의료기관 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}
              </p>
            )}
            {nestepHospitals.isPending && <p>NESTEP 의료진 소속 병원을 불러오고 있습니다.</p>}
            {nestepHospitals.isError && <p role="alert">NESTEP 의료진 소속 병원을 불러오지 못했습니다. 다른 의료기관 정보는 계속 확인할 수 있습니다.</p>}
          </>
        )}
      </div>
      <p className="mt-3 text-[20px] leading-7 text-[#7C8B84]">NESTEP 표시는 자격 승인이 완료된 서비스 이용 의료진이 소속된 기관입니다. 산전진료·분만 가능 여부는 방문 전 확인해 주세요.</p>
      <PregnancyFooter />
    </div>
  );
}
