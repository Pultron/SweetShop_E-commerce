import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasRole = await knex.schema.hasColumn('users', 'role');

  if (hasRole) {
    await knex.schema.alterTable('users', (table) => {
      table.dropColumn('role');
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  const hasRole = await knex.schema.hasColumn('users', 'role');

  if (!hasRole) {
    await knex.schema.alterTable('users', (table) => {
      table.string('role', 40).notNullable().defaultTo('customer');
    });
  }
}
