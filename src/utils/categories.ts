export interface FoodCategory {
  id: string;
  label: string;
  searchTerm: string;
  image: string;
}

export const FOOD_CATEGORIES: FoodCategory[] = [
  {
    id: "locho",
    label: "Surti Locho",
    searchTerm: "Locho",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&q=80",
  },
  {
    id: "vadapav",
    label: "Vada Pav",
    searchTerm: "Vada Pav",
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=300&q=80",
  },
  {
    id: "pavbhaji",
    label: "Pav Bhaji",
    searchTerm: "Pav Bhaji",
    image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=300&q=80",
  },
  {
    id: "sevusal",
    label: "Sev Usal",
    searchTerm: "Sev Usal",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&q=80",
  },
  {
    id: "dosa",
    label: "Night Dosa",
    searchTerm: "Dosa",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&q=80",
  },
  {
    id: "chaat",
    label: "Pani Puri & Chaat",
    searchTerm: "Chaat",
    image: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=300&q=80",
  },
  {
    id: "dabeli",
    label: "Kutchi Dabeli",
    searchTerm: "Dabeli",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=300&q=80",
  },
  {
    id: "sweets",
    label: "Sweet Mart",
    searchTerm: "Sweet",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=300&q=80",
  },
  {
    id: "kulfi",
    label: "Kulfi & Falooda",
    searchTerm: "Kulfi",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300&q=80",
  },
  {
    id: "khaman",
    label: "Khaman & Dhokla",
    searchTerm: "Khaman",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&q=80",
  },
];

export const HERO_FOOD_COLLAGE = [
  {
    title: "Surti Butter Locho",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80",
  },
  {
    title: "Masala Dosa & Chutney",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80",
  },
  {
    title: "Live Street Chaat",
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&q=80",
  },
  {
    title: "Fafda Jalebi & Sweets",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80",
  },
];

// eslint-disable-next-line @typescript-eslint/no-require-imports
export const PROMO_IMAGE = require("../../assets/images/foodies-promo.jpg");
