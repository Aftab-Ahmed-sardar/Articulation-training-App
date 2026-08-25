import { Sequelize } from 'sequelize';
import { env } from './env';

/**
 * Shared Sequelize instance.
 * Models register against this connection; sync/migrate runs at boot in development.
 */
export const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: 'mysql',
  logging: env.isDev ? console.log : false,
  define: {
    underscored: true,
    timestamps: true,
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30_000,
    idle: 10_000,
  },
});

export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
  console.log(`[db] Connected to MySQL database "${env.DB_NAME}"`);
}
