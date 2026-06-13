import knex from 'knex';
import type { Knex } from 'knex';
import knexConfig from '../knexfile';

const environment = process.env.NODE_ENV || 'development';
const config = knexConfig[environment] as Knex.Config | undefined;

if (!config) {
  throw new Error(`No existe configuracion de Knex para el entorno '${environment}'.`);
}

export default knex(config);
