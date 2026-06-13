import type { Request, Response } from 'express';
import knex from '../database';

function normalizeProduct(body: Record<string, unknown>) {
  return {
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    price: Number(body.price),
    image_url: String(body.image_url || '').trim(),
    stock: Number(body.stock),
    category_id: Number(body.category_id)
  };
}

export async function getCatalog(_req: Request, res: Response) {
  try {
    const products = await knex('products as p')
      .select(
        'p.id',
        'p.name',
        'p.description',
        'p.price',
        'p.image_url',
        'p.stock',
        'p.category_id',
        'p.created_at',
        'c.name as category_name'
      )
      .join('categories as c', 'p.category_id', 'c.id')
      .orderBy('p.id', 'asc');

    res.json(products);
  } catch (error) {
    console.error('Error al obtener catalogo:', error);
    res.status(500).json({ error: 'Error interno al obtener el catalogo.' });
  }
}

export async function getProductById(req: Request, res: Response) {
  const productId = Number(req.params.id);

  if (!productId) {
    return res.status(400).json({ error: 'ID de producto invalido.' });
  }

  try {
    const product = await knex('products as p')
      .select(
        'p.id',
        'p.name',
        'p.description',
        'p.price',
        'p.image_url',
        'p.stock',
        'p.category_id',
        'p.created_at',
        'c.name as category_name'
      )
      .join('categories as c', 'p.category_id', 'c.id')
      .where('p.id', productId)
      .first();

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json(product);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ error: 'Error interno al obtener el producto.' });
  }
}

export async function createProduct(req: Request, res: Response) {
  const product = normalizeProduct(req.body);

  if (!product.name || !product.description || !product.image_url || !product.price || !product.category_id) {
    return res.status(400).json({ error: 'Faltan datos obligatorios del producto.' });
  }

  if (product.price <= 0 || product.stock < 0) {
    return res.status(400).json({ error: 'Precio y stock deben ser valores validos.' });
  }

  try {
    const category = await knex('categories').where({ id: product.category_id }).first();

    if (!category) {
      return res.status(404).json({ error: 'Categoria no encontrada.' });
    }

    const [newProduct] = await knex('products').insert(product).returning('*');
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error interno al crear producto.' });
  }
}

export async function updateProduct(req: Request, res: Response) {
  const productId = Number(req.params.id);
  const product = normalizeProduct(req.body);

  if (!productId) {
    return res.status(400).json({ error: 'ID de producto invalido.' });
  }

  if (!product.name || !product.description || !product.image_url || !product.price || !product.category_id) {
    return res.status(400).json({ error: 'Faltan datos obligatorios del producto.' });
  }

  try {
    const [updatedProduct] = await knex('products')
      .where({ id: productId })
      .update(product)
      .returning('*');

    if (!updatedProduct) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ error: 'Error interno al actualizar producto.' });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  const productId = Number(req.params.id);

  if (!productId) {
    return res.status(400).json({ error: 'ID de producto invalido.' });
  }

  try {
    const rowsDeleted = await knex('products').where({ id: productId }).del();

    if (rowsDeleted === 0) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.json({ message: `Producto con ID ${productId} eliminado correctamente.` });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({
      error: 'No se pudo eliminar el producto. Puede estar relacionado con un pedido.'
    });
  }
}
