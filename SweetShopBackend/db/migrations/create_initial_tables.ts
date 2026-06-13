import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('order_details');
  await knex.schema.dropTableIfExists('orders');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('customers');
  await knex.schema.dropTableIfExists('categories');
  await knex.schema.dropTableIfExists('users');

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('nombre', 120).notNullable();
    table.string('email', 180).notNullable().unique();
    table.string('password', 255).notNullable();
  });

  await knex.schema.createTable('categories', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable().unique();
  });

  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary();
    table.string('name', 160).notNullable();
    table.text('description').notNullable();
    table.decimal('price', 10, 2).notNullable();
    table.string('image_url', 500).notNullable();
    table.integer('stock').notNullable().defaultTo(0);
    table
      .integer('category_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('categories')
      .onUpdate('CASCADE')
      .onDelete('RESTRICT');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('customers', (table) => {
    table.increments('id').primary();
    table.string('name', 140).notNullable();
    table.string('phone', 40).notNullable();
    table.text('address');
  });

  await knex.schema.createTable('orders', (table) => {
    table.increments('id').primary();
    table
      .integer('customer_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('customers')
      .onUpdate('CASCADE')
      .onDelete('CASCADE');
    table.timestamp('order_date').notNullable().defaultTo(knex.fn.now());
    table.string('delivery_type', 80).notNullable();
    table.string('payment_method', 80).notNullable();
    table.decimal('total', 10, 2).notNullable();
    table.string('status', 60).notNullable().defaultTo('Pagado');
  });

  await knex.schema.createTable('order_details', (table) => {
    table.increments('id').primary();
    table
      .integer('order_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('orders')
      .onUpdate('CASCADE')
      .onDelete('CASCADE');
    table
      .integer('product_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('products')
      .onUpdate('CASCADE')
      .onDelete('RESTRICT');
    table.integer('quantity').notNullable();
    table.decimal('unit_price', 10, 2).notNullable();
    table.decimal('subtotal', 10, 2).notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('order_details');
  await knex.schema.dropTableIfExists('orders');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('customers');
  await knex.schema.dropTableIfExists('categories');
  await knex.schema.dropTableIfExists('users');
}
