import Image from "next/image";

// 시안의 베이비샵 소개 문구 3가지. offset 은 일러스트마다 다른 세로 위치입니다.
const FEATURES = [
    { image: "shop-basket", width: 296, height: 250, offset: "mt-0", lines: ["시기별로 구매해야하는", "아이템 추천"] },
    { image: "shop-truck", width: 286, height: 210, offset: "mt-[54px]", lines: ["하나만 사도", "무조건 무료배송"] },
    { image: "shop-coupon", width: 230, height: 234, offset: "mt-8", lines: ["최저가에 구매할 수 있는", "깜짝 특가딜"] },
];

// "하나하나 비교하고 고민하지 않아도 돼요" 소개 영역
export default function ShopSection() {
    return (
        <section className="h-[1040px]" aria-labelledby="shop-heading">
            <div className="mx-auto w-330 pt-[102px] text-center">
                <p className="text-[24px] leading-9 font-extrabold text-mute">NESTEP이 미리 다 고민하고 준비했어요</p>
                <h2 id="shop-heading" className="mt-4 text-[46px] leading-[66px] font-extrabold text-ink">
                    하나하나 비교하고<br />고민하지 않아도 돼요
                </h2>
                <ul className="mx-auto mt-[102px] grid w-[1170px] grid-cols-3">
                    {FEATURES.map(({ image, width, height, offset, lines }) => (
                        <li key={image} className="flex flex-col items-center">
                            <div className="h-[290px]">
                                <Image src={`/assets/images/main/${image}.png`} alt="" width={width} height={height} className={offset} />
                            </div>
                            <p className="text-[32px] leading-[55px] font-extrabold tracking-[-0.02em] text-ink">{lines[0]}<br />{lines[1]}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
