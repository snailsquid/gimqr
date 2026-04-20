import express from 'express';
import cors from 'cors';
import qrRouter from './routes/qr.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/qr', qrRouter);

app.listen(PORT, () => {
  console.log(`GIM QR Backend running on port ${PORT}`);
});