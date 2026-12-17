import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || "6379"}`,
  ...(process.env.REDIS_PASSWORD ? { password: process.env.REDIS_PASSWORD } : {}),
  disableOfflineQueue: true,
  commandsQueueMaxLength: 512,
});

redisClient.on("error", err => console.error("Redis:", err.message));

(async () => {
  try {
    await redisClient.connect();
    console.log("Redis connected");
  } catch (err) {
    console.error("Redis connection error:", err);
  }
})();

export { redisClient };
