export type ImageMode = 'full' | 'left' | 'right';

export interface CatalogCategory { id: string; name: string; sort_order: number; }

// Datos del producto en Supabase.
export interface CatalogProduct {
  id: string;
  price: number;
  image_path: string;
  name: string | null;
  category_id: string | null;
}

// La posición visual solo se usa para las imágenes de demostración.
export interface Toy extends CatalogProduct {
  image_mode: ImageMode;
}

export type Slide = { kind: 'cover' } | { kind: 'product'; toy: Toy };
export type Draft = CatalogProduct;
