import { MapPin } from "lucide-react";
import type { CommunityPostPlace } from "@/types/community/community.type";
import PostPlaceMap from "./PostPlaceMap";

// 장소 하나를 지도와 이름·주소로 보여 줍니다. 글쓰기 미리보기와 상세 화면이 같이 씁니다.
export default function PostPlaceCard({ place }: { place: CommunityPostPlace }) {
    return (
        <div className="space-y-3">
            {place.latitude != null && place.longitude != null && (
                <PostPlaceMap name={place.name} latitude={place.latitude} longitude={place.longitude} />
            )}
            <div className="flex items-center gap-3 rounded-feed-lg bg-placeholder p-4 text-[20px]">
                <MapPin aria-hidden="true" className="size-5 shrink-0 text-primary" />
                <div>
                    <p className="font-bold">{place.name}</p>
                    {place.address && <p className="mt-0.5 text-mute">{place.address}</p>}
                </div>
            </div>
        </div>
    );
}
