import { createClient } from "redis";

const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || "6379"}`,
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
