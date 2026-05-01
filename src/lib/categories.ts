import { Utensils, Plane, ShoppingBag, Receipt, Film, Heart, BookOpen, MoreHorizontal, type LucideIcon } from "lucide-react";

export type CategoryKey = "Food" | "Travel" | "Shopping" | "Bills" | "Entertainment" | "Health" | "Education" | "Other";

export interface CategoryMeta {
  key: CategoryKey;
  icon: LucideIcon;
  color: string; // hsl values
}

export const CATEGORIES: CategoryMeta[] = [
  { key: "Food", icon: Utensils, color: "158 84% 42%" },
  { key: "Travel", icon: Plane, color: "199 89% 55%" },
  { key: "Shopping", icon: ShoppingBag, color: "252 87% 67%" },
  { key: "Bills", icon: Receipt, color: "38 95% 55%" },
  { key: "Entertainment", icon: Film, color: "330 80% 60%" },
  { key: "Health", icon: Heart, color: "0 80% 60%" },
  { key: "Education", icon: BookOpen, color: "270 70% 60%" },
  { key: "Other", icon: MoreHorizontal, color: "240 10% 50%" },
];

export const getCategory = (key: string): CategoryMeta =>
  CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];
