'use strict';

function parsePostgresConnectionString(connectionString) {
  const raw = String(connectionString || '').trim();
  if (!raw) throw new Error('DATABASE_URL is required.');
  let url;
  try {
    url = new URL(raw);
  } catch (_error) {
    throw new Error('DATABASE_URL is not a valid PostgreSQL connection URL.');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL must use the postgres or postgresql protocol.');
  }
  const database = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
  const username = decodeURIComponent(url.username || '');
  const password = decodeURIComponent(url.password || '');
  if (!url.hostname || !database || !username || !password) {
    throw new Error('DATABASE_URL is missing a host, database, username, or password.');
  }
  return {
    DB_TYPE: 'postgresdb',
    DB_POSTGRESDB_HOST: url.hostname,
    DB_POSTGRESDB_PORT: url.port || '5432',
    DB_POSTGRESDB_DATABASE: database,
    DB_POSTGRESDB_USER: username,
    DB_POSTGRESDB_PASSWORD: password
  };
}

function configureDatabaseEnvironment(environment = process.env) {
  const config = parsePostgresConnectionString(environment.DATABASE_URL);
  Object.assign(environment, config);
  return config;
}

module.exports = { parsePostgresConnectionString, configureDatabaseEnvironment };
