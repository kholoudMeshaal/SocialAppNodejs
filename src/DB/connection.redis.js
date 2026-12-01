import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import { createClient } from "redis";
import { REDIS_URL } from '../config/config.service.js';

export const redisClient = createClient({
  url: REDIS_URL
});

export const connectionRedis = async () => {
  try {
    await redisClient.connect();
    console.log('Redis client Connected Successfully');
  } catch (error) {
    console.error('Redis client connection error:', error);
    process.exit(1);
  }
};