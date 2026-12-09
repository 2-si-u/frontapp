import Image from "next/image";

// 40주 여정의 아기. 원본 이미지는 왼쪽을 향하므로 좌우 반전해 오른쪽(진행 방향)으로 걸어가게 합니다.
// 호흡 움직임을 묶음에 적용합니다. (JourneyScene 에서만 사용)
export default function JourneyBaby() {
    return (
        <div className="relative mx-auto mt-[129px] w-[153px] -scale-x-100 journey-baby-breath">
            <Image src="/assets/images/main/journey-baby-walk.png" alt="" width={153} height={185} unoptimized />
        </div>
    );
}
