import { Router, Request, Response } from 'express';
import path from 'path';
import { generateQRBase64 } from '../services/qr-generator.js';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== 'string') {
      res.status(400).json({ error: 'Content is required and must be a string' });
      return;
    }

    if (content.length > 2048) {
      res.status(400).json({ error: 'Content must be 2048 characters or less' });
      return;
    }

    const logoPath = path.join(process.cwd(), 'Logo_GIM_Warna.png');
    const base64Image = await generateQRBase64(content, undefined, logoPath);

    res.json({
      success: true,
      image: `data:image/png;base64,${base64Image}`,
    });
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

export default router;