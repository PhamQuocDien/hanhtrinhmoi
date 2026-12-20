'use strict';

const { spawn } = require('node:child_process');
const { configureDatabaseEnvironment } = require('./database-config');

try {
  configureDatabaseEnvironment(process.env);
} catch (error) {
  // Do not print the connection string or credentials.
  console.error('[n8n startup] Database configuration error: ' + error.message);
  process.exit(1);
}

const n8n = spawn('n8n', ['start'], {
  env: process.env,
  stdio: 'inherit'
});

for (const signal of ['SIGTERM', 'SIGINT', 'SIGQUIT']) {
  process.on(signal, () => {
    if (!n8n.killed) n8n.kill(signal);
  });
}

n8n.once('error', (error) => {
  console.error('[n8n startup] Could not start n8n: ' + error.message);
  process.exitCode = 1;
});

n8n.once('exit', (code, signal) => {
  if (signal) {
    process.exitCode = 1;
  } else {
    process.exitCode = Number.isInteger(code) ? code : 1;
  }
});
