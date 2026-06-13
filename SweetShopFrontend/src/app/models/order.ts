export interface Customer {
  name: string;
  phone: string;
  address: string;
}

export interface OrderItemPayload {
  product_id: number;
  quantity: number;
}

export interface CreateOrderPayload {
  customer: Customer;
  delivery_type: string;
  payment_method: string;
  items: OrderItemPayload[];
}

export interface OrderSummary {
  id: number;
  order_date: string;
  delivery_type: string;
  payment_method: string;
  total: number;
  status: string;
  customer_name: string;
  customer_phone: string;
}

export interface OrderDetail {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product_name: string;
  product_image: string;
}

export interface Order extends OrderSummary {
  customer_id: number;
  customer_address: string;
  details: OrderDetail[];
}
