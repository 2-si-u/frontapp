"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Script from "next/script";
import { getKakaoMapKey, getKakaoMapSrc, KAKAO_MAP_SCRIPT_ID } from "@/lib/kakaoMap";
import type { CommunityPlace } from "@/types/community/community.type";
import type { KakaoPlaceResult } from "@/types/facilities/kakao-map.type";
import useKakaoSdk from "@/hooks/community/useKakaoSdk";
import { MAX_PLACES } from "@/constants/community/write";

interface PlaceSearchProps {
    // 본문에 이미 넣은 장소 수입니다.
    count: number;
    onSelect: (place: CommunityPlace) => void;
    onClose: () => void;
}

const toPlace = (result: KakaoPlaceResult): CommunityPlace => ({
    name: result.place_name,
    address: result.road_address_name || result.address_name,
    latitude: Number(result.y),
    longitude: Number(result.x),
});

// 카카오 장소 키워드 검색으로 장소를 고릅니다. 고른 장소는 본문의 커서 자리에 들어갑니다.
export default function PlaceSearch({ count, onSelect, onClose }: PlaceSearchProps) {
    const isFull = count >= MAX_PLACES;
    const key = getKakaoMapKey();
    const { status, handleReady, handleError } = useKakaoSdk(!!key);
    const [keyword, setKeyword] = useState("");
    const [results, setResults] = useState<KakaoPlaceResult[]>([]);
    const [message, setMessage] = useState("");
    // 늦게 도착한 이전 검색 결과는 버립니다.
    const requestRef = useRef(0);

    const search = () => {
        const query = keyword.trim();
        if (!query || status !== "ready" || !window.kakao) return;
        const { services } = window.kakao.maps;
        const request = ++requestRef.current;
        setMessage("검색 중이에요.");
        setResults([]);
        new services.Places().keywordSearch(query, (found, searchStatus) => {
            if (request !== requestRef.current) return;
            if (searchStatus === services.Status.OK) {
                setResults(found);
                setMessage("");
            } else {
                setMessage(searchStatus === services.Status.ZERO_RESULT ? "검색 결과가 없어요." : "장소를 검색하지 못했어요. 다시 시도해 주세요.");
            }
        });
    };

    // 게시글 폼 안에 있으므로, Enter 는 글 등록 대신 장소 검색으로 처리합니다.
    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        if (!event.nativeEvent.isComposing) search();
    };

    const select = (result: KakaoPlaceResult) => {
        requestRef.current += 1;
        onSelect(toPlace(result));
        setKeyword("");
        setResults([]);
        setMessage("");
    };

    const unavailable = !key || status === "failed";

    return (
        <div>
            {key && <Script id={KAKAO_MAP_SCRIPT_ID} src={getKakaoMapSrc(key)} strategy="afterInteractive" onReady={handleReady} onError={handleError} />}
            <div className="flex items-center justify-between gap-4">
                <p className="text-[20px] font-bold">📍 장소 {count}/{MAX_PLACES}</p>
                <button type="button" aria-label="장소 검색 닫기" onClick={onClose} className="shrink-0 text-[20px] font-bold text-primary hover:underline">닫기</button>
            </div>
            <div className="mt-3 flex gap-2">
                <input
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="장소 이름이나 주소로 검색 (예: 강남 산부인과)"
                    aria-label="장소 검색어"
                    className="h-12 w-full rounded-xl border border-[#E1E9E4] px-4 text-[20px] outline-none placeholder:text-[#98A89F] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
                <button
                    type="button"
                    onClick={search}
                    disabled={isFull || status !== "ready" || !keyword.trim()}
                    className="shrink-0 rounded-xl bg-primary px-6 text-[20px] font-bold text-white hover:opacity-90 disabled:opacity-40"
                >
                    검색
                </button>
            </div>
            <p role="status" className="mt-2 text-[20px] text-[#8A9A90] empty:hidden">
                {isFull ? `장소는 최대 ${MAX_PLACES}개까지 넣을 수 있어요.` : unavailable ? "지도를 불러오지 못해 장소를 검색할 수 없어요." : message}
            </p>

            {!isFull && results.length > 0 && (
                <ul aria-label="장소 검색 결과" className="mt-2 max-h-64 divide-y divide-[#E1E9E4] overflow-y-auto rounded-xl border border-[#E1E9E4]">
                    {results.map((result) => (
                        <li key={result.id}>
                            <button type="button" onClick={() => select(result)} className="w-full px-4 py-3 text-left hover:bg-[#F4F7F5]">
                                <span className="block text-[20px] font-bold">{result.place_name}</span>
                                <span className="mt-0.5 block text-[20px] text-[#8A9A90]">{result.road_address_name || result.address_name}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
