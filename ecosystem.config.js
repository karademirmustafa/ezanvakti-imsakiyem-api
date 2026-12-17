module.exports = {
  apps: [
    {
      name: "ezanvakti-imsakiyem-api",
      script: "dist/server.js",
      exec_mode: "cluster",
      instances: "max",
      env: {
        NODE_ENV: "development",
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      watch: true, 
      max_memory_restart: "20000M", 
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
      merge_logs: true,
      autorestart: true,
    },
  ],
};
