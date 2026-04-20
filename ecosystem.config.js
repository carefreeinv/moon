'use strict';

// PM2 ecosystem config
// Usage:
//   pm2 start ecosystem.config.js --env production
//   pm2 save && pm2 startup   (to auto-start on reboot)
//
// Credentials come from site/.env — never set them here.
// Copy site/.env.example → site/.env and fill in real values before first start.

module.exports = {
  apps: [
    {
      name: 'luna-base-alpha',
      script: './site/server.js',
      cwd: __dirname,

      // Keep one instance; static-file serving is I/O-bound, not CPU-bound.
      instances: 1,
      exec_mode: 'fork',

      // Restart automatically if the process exceeds this memory ceiling.
      max_memory_restart: '256M',

      // Do not watch source files in production (build output is pre-compiled).
      watch: false,

      // Log files land in <project-root>/logs/
      error_file: './logs/err.log',
      out_file:   './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,

      env_production: {
        NODE_ENV: 'production',
        // PORT and AUTH_* come from site/.env — loaded by server.js via dotenv.
        // Set them here ONLY if you want to override .env for a specific PM2 env.
      },
    },
  ],
};
