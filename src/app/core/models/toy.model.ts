export type ImageMode = 'full' | 'left' | 'right';

// Los tres datos que guarda Supabase.
export interface CatalogProduct {
  id: string;
  price: number;
  image_path: string;
}

// La posición visual solo se usa para las imágenes de demostración.
export interface Toy extends CatalogProduct {
  image_mode: ImageMode;
}

export type Slide = { kind: 'cover' } | { kind: 'product'; toy: Toy };
export type Draft = CatalogProduct;
