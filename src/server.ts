import express from 'express';
import payload from 'payload';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/apiRoutes.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PAYLOAD_PORT || 5000);

const start = async () => {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'devsecret',
    mongoURL: process.env.MONGODB_URI || 'mongodb://localhost:27017/weframetech',
    express: app,
    onInit: () => {
      payload.logger.info('Payload CMS initialized');
    }
  });

  app.use('/api', apiRoutes);

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
};

start();
