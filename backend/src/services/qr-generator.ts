import qr from 'qrcode-generator';
import { PNG } from 'pngjs';
import { readFileSync } from 'fs';

const DEFAULT_FINDER_COLORS = {
  topLeft: '#42d4dd',
  topRight: '#36516b',
  bottomLeft: '#f45858',
};

export async function generateQRBase64(
  content: string,
  finderPatternColors = DEFAULT_FINDER_COLORS,
  logoPath?: string
): Promise<string> {
  const qrObj = qr(0, 'H');
  qrObj.addData(content);
  qrObj.make();

  const size = 800; // Higher res for sharper logo
  const moduleCount = qrObj.getModuleCount();
  const cellSize = size / moduleCount;

  const png = new PNG({ width: size, height: size });

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) << 2;
      png.data[idx] = 255;
      png.data[idx + 1] = 255;
      png.data[idx + 2] = 255;
      png.data[idx + 3] = 255;
    }
  }

  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qrObj.isDark(row, col)) {
        fillRect(png, col * cellSize, row * cellSize, cellSize, cellSize, [0, 0, 0]);
      }
    }
  }

  drawFinderPattern(png, 0, 0, finderPatternColors.topLeft, cellSize);
  drawFinderPattern(png, 0, (moduleCount - 7) * cellSize, finderPatternColors.bottomLeft, cellSize);
  drawFinderPattern(png, (moduleCount - 7) * cellSize, 0, finderPatternColors.topRight, cellSize);

  if (logoPath) {
    const logoPng = PNG.sync.read(readFileSync(logoPath));
    const maxLogoSize = 160; // 2x for higher res

    const scale = Math.min(maxLogoSize / logoPng.width, maxLogoSize / logoPng.height);
    const logoWidth = Math.round(logoPng.width * scale);
    const logoHeight = Math.round(logoPng.height * scale);

    const startX = Math.round((size - logoWidth) / 2);
    const startY = Math.round((size - logoHeight) / 2);

    for (let y = 0; y < logoHeight; y++) {
      for (let x = 0; x < logoWidth; x++) {
        const srcX = x / logoWidth * (logoPng.width - 1);
        const srcY = y / logoHeight * (logoPng.height - 1);
        const x0 = Math.floor(srcX);
        const y0 = Math.floor(srcY);
        const x1 = Math.min(x0 + 1, logoPng.width - 1);
        const y1 = Math.min(y0 + 1, logoPng.height - 1);
        const fx = srcX - x0;
        const fy = srcY - y0;

        const sidx00 = (logoPng.width * y0 + x0) << 2;
        const sidx10 = (logoPng.width * y0 + x1) << 2;
        const sidx01 = (logoPng.width * y1 + x0) << 2;
        const sidx11 = (logoPng.width * y1 + x1) << 2;

        const didx = (size * (startY + y) + (startX + x)) << 2;

        const alpha00 = logoPng.data[sidx00 + 3] / 255;
        const alpha10 = logoPng.data[sidx10 + 3] / 255;
        const alpha01 = logoPng.data[sidx01 + 3] / 255;
        const alpha11 = logoPng.data[sidx11 + 3] / 255;

        const alpha = alpha00 * (1 - fx) * (1 - fy) + alpha10 * fx * (1 - fy) + alpha01 * (1 - fx) * fy + alpha11 * fx * fy;

        if (alpha > 0) {
          png.data[didx] = Math.round(
            (logoPng.data[sidx00] * alpha00 * (1 - fx) * (1 - fy) +
             logoPng.data[sidx10] * alpha10 * fx * (1 - fy) +
             logoPng.data[sidx01] * alpha01 * (1 - fx) * fy +
             logoPng.data[sidx11] * alpha11 * fx * fy) / alpha
          );
          png.data[didx + 1] = Math.round(
            (logoPng.data[sidx00 + 1] * alpha00 * (1 - fx) * (1 - fy) +
             logoPng.data[sidx10 + 1] * alpha10 * fx * (1 - fy) +
             logoPng.data[sidx01 + 1] * alpha01 * (1 - fx) * fy +
             logoPng.data[sidx11 + 1] * alpha11 * fx * fy) / alpha
          );
          png.data[didx + 2] = Math.round(
            (logoPng.data[sidx00 + 2] * alpha00 * (1 - fx) * (1 - fy) +
             logoPng.data[sidx10 + 2] * alpha10 * fx * (1 - fy) +
             logoPng.data[sidx01 + 2] * alpha01 * (1 - fx) * fy +
             logoPng.data[sidx11 + 2] * alpha11 * fx * fy) / alpha
          );
          png.data[didx + 3] = 255;
        }
      }
    }
  }

  return PNG.sync.write(png).toString('base64');
}

function fillRect(png: PNG, x: number, y: number, w: number, h: number, color: [number, number, number]) {
  const x1 = Math.round(x);
  const y1 = Math.round(y);
  const x2 = Math.round(x + w);
  const y2 = Math.round(y + h);
  for (let py = y1; py < y2; py++) {
    for (let px = x1; px < x2; px++) {
      const idx = (png.width * py + px) << 2;
      png.data[idx] = color[0];
      png.data[idx + 1] = color[1];
      png.data[idx + 2] = color[2];
      png.data[idx + 3] = 255;
    }
  }
}

function drawFinderPattern(png: PNG, x: number, y: number, color: string, cellSize: number) {
  const s = cellSize;
  const rgb = parseColor(color);

  fillRect(png, x, y, 7 * s, 7 * s, rgb);
  fillRect(png, x + s, y + s, 5 * s, 5 * s, [255, 255, 255]);
  fillRect(png, x + 2 * s, y + 2 * s, 3 * s, 3 * s, rgb);
}

function parseColor(color: string): [number, number, number] {
  const hex = color.slice(1);
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}