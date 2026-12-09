import type { FeedCategory, FeedCategoryId } from "@/types/community/communityFeed.type";
import CategoryItem from "./CategoryItem";

interface CategoryListProps {
    items: FeedCategory[];
    activeId: FeedCategoryId;
    onSelect: (id: FeedCategoryId) => void;
}

export default function CategoryList({ items, activeId, onSelect }: CategoryListProps) {
    return (
        <div>
            <ul aria-label="카테고리">
                {items.map((item, index) => (
                    <li key={item.id}>
                        <CategoryItem label={item.label} color={item.color} active={item.id === activeId} onClick={() => onSelect(item.id)} />
                        {index < items.length - 1 && <div aria-hidden="true" className="mx-3.5 my-0.5 h-px bg-line" />}
                    </li>
                ))}
            </ul>
        </div>
    );
}
