import mongoose from 'mongoose';
import dns from 'node:dns';
import { MONGO_URL } from '../config/config.service.js';
dns.setServers(['8.8.8.8', '1.1.1.1']);




export const connectionDB = async () => {
  try {
 await mongoose.connect(MONGO_URL);  
  
    console.log('mongoose Connected Successfully');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};
