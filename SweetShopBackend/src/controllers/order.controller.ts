import type { Request, Response } from 'express';
import type { Knex } from 'knex';
import knex from '../database';

interface OrderItemInput {
  product_id: number;
  quantity: number;
}

async function getOrderWithDetails(orderId: number, db: Knex = knex) {
  const order = await db('orders as o')
    .select(
      'o.id',
      'o.customer_id',
      'o.order_date',
      'o.delivery_type',
      'o.payment_method',
      'o.total',
      'o.status',
      'c.name as customer_name',
      'c.phone as customer_phone',
      'c.address as customer_address'
    )
    .join('customers as c', 'o.customer_id', 'c.id')
    .where('o.id', orderId)
    .first();

  if (!order) {
    return null;
  }

  const details = await db('order_details as d')
    .select(
      'd.id',
      'd.order_id',
      'd.product_id',
      'd.quantity',
      'd.unit_price',
      'd.subtotal',
      'p.name as product_name',
      'p.image_url as product_image'
    )
    .join('products as p', 'd.product_id', 'p.id')
    .where('d.order_id', orderId)
    .orderBy('d.id', 'asc');

  return { ...order, details };
}

export async function getOrders(_req: Request, res: Response) {
  try {
    const orders = await knex('orders as o')
      .select(
        'o.id',
        'o.order_date',
        'o.delivery_type',
        'o.payment_method',
        'o.total',
        'o.status',
        'c.name as customer_name',
        'c.phone as customer_phone'
      )
      .join('customers as c', 'o.customer_id', 'c.id')
      .orderBy('o.order_date', 'desc');

    res.json(orders);
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).json({ error: 'Error interno al obtener pedidos.' });
  }
}

export async function getOrderById(req: Request, res: Response) {
  const orderId = Number(req.params.id);

  if (!orderId) {
    return res.status(400).json({ error: 'ID de pedido invalido.' });
  }

  try {
    const order = await getOrderWithDetails(orderId);

    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error al obtener pedido:', error);
    res.status(500).json({ error: 'Error interno al obtener pedido.' });
  }
}

export async function createOrder(req: Request, res: Response) {
  const { customer, delivery_type, payment_method, items } = req.body as {
    customer?: { name?: string; phone?: string; address?: string };
    delivery_type?: string;
    payment_method?: string;
    items?: OrderItemInput[];
  };

  if (!customer?.name || !customer.phone || !delivery_type || !payment_method) {
    return res.status(400).json({ error: 'Faltan datos del cliente o del pedido.' });
  }

  if (delivery_type === 'Entrega a domicilio' && !customer.address) {
    return res.status(400).json({ error: 'La direccion es obligatoria para entrega a domicilio.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'El pedido debe incluir productos.' });
  }

  if (!['Tarjeta', 'Transferencia'].includes(payment_method)) {
    return res.status(400).json({ error: 'Metodo de pago invalido. Usa Tarjeta o Transferencia.' });
  }

  try {
    const createdOrder = await knex.transaction(async (trx) => {
      const productIds = items.map((item) => Number(item.product_id));
      const products = await trx('products').whereIn('id', productIds);
      const productMap = new Map(products.map((product) => [Number(product.id), product]));

      const detailRows = items.map((item) => {
        const productId = Number(item.product_id);
        const quantity = Number(item.quantity);
        const product = productMap.get(productId);

        if (!product || quantity <= 0) {
          throw new Error('InvalidProduct');
        }

        if (Number(product.stock) < quantity) {
          throw new Error(`NoStock:${product.name}`);
        }

        const unitPrice = Number(product.price);
        return {
          product_id: productId,
          quantity,
          unit_price: unitPrice,
          subtotal: unitPrice * quantity
        };
      });

      const total = detailRows.reduce((sum, item) => sum + item.subtotal, 0);
      const [newCustomer] = await trx('customers')
        .insert({
          name: customer.name,
          phone: customer.phone,
          address: customer.address || 'Recoger en tienda'
        })
        .returning('*');

      const [newOrder] = await trx('orders')
        .insert({
          customer_id: newCustomer.id,
          delivery_type,
          payment_method,
          total,
          status: 'Pagado'
        })
        .returning('*');

      await trx('order_details').insert(
        detailRows.map((item) => ({
          ...item,
          order_id: newOrder.id
        }))
      );

      for (const item of detailRows) {
        await trx('products')
          .where({ id: item.product_id })
          .decrement('stock', item.quantity);
      }

      return getOrderWithDetails(newOrder.id, trx);
    });

    res.status(201).json(createdOrder);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('NoStock:')) {
      return res.status(400).json({ error: `Stock insuficiente para ${error.message.replace('NoStock:', '')}.` });
    }

    if (error instanceof Error && error.message === 'InvalidProduct') {
      return res.status(400).json({ error: 'Uno o mas productos del pedido no son validos.' });
    }

    console.error('Error al crear pedido:', error);
    res.status(500).json({ error: 'Error interno al crear pedido.' });
  }
}

export async function updateOrderStatus(req: Request, res: Response) {
  const orderId = Number(req.params.id);
  const { status } = req.body;

  if (!orderId || !status) {
    return res.status(400).json({ error: 'ID de pedido y estado son obligatorios.' });
  }

  try {
    const [updatedOrder] = await knex('orders')
      .where({ id: orderId })
      .update({ status })
      .returning('*');

    if (!updatedOrder) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error('Error al actualizar pedido:', error);
    res.status(500).json({ error: 'Error interno al actualizar estado del pedido.' });
  }
}
