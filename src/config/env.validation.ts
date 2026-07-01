type EnvConfig = Record<string, string | undefined>;

const requiredVariables = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'REDIS_HOST',
  'REDIS_PORT',
  'VEHICLES_CACHE_TTL_SECONDS',
];

export function validateEnv(config: EnvConfig): EnvConfig {
  const missingVariables = requiredVariables.filter((key) => !config[key]);

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(', ')}`,
    );
  }

  validateNumber(config, 'DB_PORT');
  validateNumber(config, 'REDIS_PORT');
  validateNumber(config, 'VEHICLES_CACHE_TTL_SECONDS');

  return config;
}

function validateNumber(config: EnvConfig, key: string): void {
  const value = Number(config[key]);

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${key} must be a positive integer`);
  }
}
