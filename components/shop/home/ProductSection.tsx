"use client";

import { useState } from "react";
import { Product } from "@/types/shop/shop.type";
import ProductCard from "../ProductCard";
import SectionHeader from "../SectionHeader";
import MoreButton from "./MoreButton";

interface Props {
    eyebrow?: string;
    title: string;
    desc?: string;
    products: Product[];
    // true: 목록 펼치기/접기, false: 아래 전체 상품 영역으로 이동
    expandable?: boolean;
}

const PAGE = 8;

export default function ProductSection({ eyebrow, title, desc, products, expandable }: Props) {
    const [expanded, setExpanded] = useState(false);
    const visible = expanded ? products : products.slice(0, PAGE);
    const canToggle = products.length > PAGE;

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
                            : document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })
                    }
                />
            )}
        </section>
    );
}
