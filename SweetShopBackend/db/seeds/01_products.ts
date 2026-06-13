import type { Knex } from 'knex';

const categories = ['Pasteles', 'Cheesecakes', 'Cupcakes', 'Galletas', 'Pays', 'Brownies'];

const products = [
  {
    name: 'Pastel de Chocolate',
    description: 'Pastel humedo de chocolate con betun cremoso y decoracion sencilla.',
    price: 420,
    image_url: 'assets/images/Pastel_Chocolate.jpg',
    stock: 12,
    category: 'Pasteles'
  },
  {
    name: 'Cheesecake de Fresa',
    description: 'Cheesecake frio con base de galleta y cobertura de fresas naturales.',
    price: 380,
    image_url: 'assets/images/Cheesecake_Fresa.jpg',
    stock: 9,
    category: 'Cheesecakes'
  },
  {
    name: 'Caja de Cupcakes',
    description: 'Caja con seis cupcakes surtidos de vainilla, chocolate y frutos rojos.',
    price: 210,
    image_url: 'assets/images/Caja_Cupcakes.jpg',
    stock: 18,
    category: 'Cupcakes'
  },
  {
    name: 'Galletas Decoradas',
    description: 'Docena de galletas de mantequilla decoradas para regalo o evento.',
    price: 160,
    image_url: 'assets/images/Galletas_decoradas.jpg',
    stock: 25,
    category: 'Galletas'
  },
  {
    name: 'Pay de Limon',
    description: 'Pay de limon con crema suave, base crujiente y merengue ligero.',
    price: 290,
    image_url: 'assets/images/Pay_Limon.jpg',
    stock: 10,
    category: 'Pays'
  },
  {
    name: 'Brownies',
    description: 'Charola de brownies de chocolate con nuez, suaves por dentro.',
    price: 190,
    image_url: 'assets/images/Brownies.jpg',
    stock: 20,
    category: 'Brownies'
  }
];

export async function seed(knex: Knex): Promise<void> {
  await knex('order_details').del();
  await knex('orders').del();
  await knex('customers').del();
  await knex('products').del();
  await knex('categories').del();

  const insertedCategories = await knex('categories')
    .insert(categories.map((name) => ({ name })))
    .returning(['id', 'name']);

  const categoryMap = new Map<string, number>();
  insertedCategories.forEach((category) => {
    categoryMap.set(category.name, category.id);
  });

  await knex('products').insert(
    products.map(({ category, ...product }) => ({
      ...product,
      category_id: categoryMap.get(category)
    }))
  );

  console.log(`${products.length} productos de pasteleria insertados correctamente.`);
}
