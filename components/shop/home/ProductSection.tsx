"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/types/shop/shop.type";
import ProductCard from "../ProductCard";
import SectionHeader from "../SectionHeader";
import MoreButton from "./MoreButton";

interface Props {
    eyebrow?: string;
    title: string;
    desc?: string;
    products: Product[];
    // true: 목록 펼치기/접기, false: 전체 카테고리 화면으로 이동
    expandable?: boolean;
    // 처음에 보여줄 상품 수 (기본 8개)
    pageSize?: number;
}

export default function ProductSection({ eyebrow, title, desc, products, expandable, pageSize = 8 }: Props) {
    const router = useRouter();
    const [expanded, setExpanded] = useState(false);
    const visible = expanded ? products : products.slice(0, pageSize);
    const canToggle = products.length > pageSize;

    return (
        <section>
            <SectionHeader large eyebrow={eyebrow} title={title} desc={desc} />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-x-8 md:gap-y-12">
                {visible.map((p, i) => (
                    <ProductCard key={p.id} product={p} badge={`TOP ${i + 1}`} />
                ))}
            </div>
            {(!expandable || canToggle) && (
                <MoreButton
                    label={expanded ? "접기" : "더보기"}
                    onClick={() =>
                        expandable
                            ? setExpanded((v) => !v)
                            : router.push("/shop/category")
                    }
                />
            )}
        </section>
    );
}
