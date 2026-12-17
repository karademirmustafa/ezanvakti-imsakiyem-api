jest.mock("../dist/config/redis.config", () => ({
  redisClient: { isReady: true, get: jest.fn(), setEx: jest.fn() },
}));
const { redisClient } = require("../dist/config/redis.config");
const { getFromCache, setToCache } = require("../dist/utils/redis.util");

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("a stalled Redis request times out, pauses reads and writes, then recovers", async () => {
  jest.useFakeTimers();
  jest.spyOn(console, "error").mockImplementation(() => {});
  redisClient.get.mockReturnValueOnce(new Promise(() => {})).mockResolvedValue("ok");
  const pending = getFromCache("key");
  await jest.advanceTimersByTimeAsync(100);
  await expect(pending).resolves.toBeNull();
  await expect(getFromCache("key")).resolves.toBeNull();
  await setToCache("key", "test", 30);
  expect(redisClient.get).toHaveBeenCalledTimes(1);
  expect(redisClient.setEx).not.toHaveBeenCalled();
  await jest.advanceTimersByTimeAsync(1000);
  await expect(getFromCache("key")).resolves.toBe("ok");
  expect(jest.getTimerCount()).toBe(0);
});
