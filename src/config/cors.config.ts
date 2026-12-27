export const corsOptions = {
  origin: "*",
  methods: ["GET","OPTIONS"], 
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: [
    "X-Cache", "Retry-After", "RateLimit-Limit", "RateLimit-Policy",
    "RateLimit-Remaining", "RateLimit-Reset", "X-RateLimit-Scope",
    "X-RateLimit-Miss-Limit", "X-RateLimit-Miss-Remaining", "X-RateLimit-Miss-Reset",
  ],
};
