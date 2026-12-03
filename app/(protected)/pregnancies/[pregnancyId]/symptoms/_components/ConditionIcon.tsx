import Image from "next/image";
import { getConditionOption } from "@/lib/symptom";
import type { SymptomCondition } from "@/types/symptom/symptom.type";

// 컨디션 아이콘: 디자인 이미지의 이모지를 그대로 쓰는 이미지입니다. size는 px 단위 한 변의 길이입니다.
export default function ConditionIcon({ condition, size }: { condition: SymptomCondition; size: number }) {
    const option = getConditionOption(condition);
    return <Image src={option.image} alt="" width={size} height={size} unoptimized aria-hidden="true" className="shrink-0" />;
}
