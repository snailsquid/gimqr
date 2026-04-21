import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import qrRouter from './routes/qr.js';

const app = express();
const PORT = process.env.PORT || 3001;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});

app.use(cors());
app.use(limiter);
app.use(express.json({ limit: '10kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/qr', qrRouter);

const server = app.listen(PORT);
server.requestTimeout = 10000;
server.setTimeout((socket) => socket.destroy());