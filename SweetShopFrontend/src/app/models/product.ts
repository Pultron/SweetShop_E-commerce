export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  category_id: number;
  category_name?: string;
  created_at?: string;
}

export interface ProductForm {
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  category_id: number;
}

export interface CategoryOption {
  id: number;
  name: string;
}
