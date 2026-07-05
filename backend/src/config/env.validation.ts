type Environment = Record<string, string | undefined>;

export function validateEnv(config: Environment) {
  if (config.NODE_ENV === 'test') {
    return config;
  }

  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((key) => !config[key]);

  if (config.NODE_ENV === 'production') {
    if (!config.CORS_ORIGINS) {
      missing.push('CORS_ORIGINS');
    }

    if (config.JWT_SECRET === 'change-me') {
      throw new Error('JWT_SECRET must not use the development fallback');
    }
  }

  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }

  return config;
}
