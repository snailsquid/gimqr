# GIM QR Generator

A frontend-backend website for generating QR codes with custom colored finder patterns and logo overlay.

## Tech Stack

- **Frontend**: Next.js 14 with App Router, Tailwind CSS, shadcn/ui components
- **Backend**: Express.js with TypeScript
- **QR Generation**: qrcode + canvas libraries for custom finder colors
- **Containerization**: Docker & Docker Compose

## Features

- Generate QR codes with custom colored corner finder patterns
- Logo overlay in center without breaking QR scannability (Error Correction Level H)
- Download generated QR codes as PNG
- Create new QR codes with previous text preserved

## QR Code Specifications

### Finder Pattern Colors

| Position | Color |
|----------|-------|
| Top-left | #42d4dd |
| Top-right | #36516b |
| Bottom-left | #f45858 |

### Logo

GIM logo (Logo_GIM_Warna.png) centered in QR code using high error correction level (H) to ensure scannability.

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Node.js 20+ (for local development only)

### Using Docker (Recommended)

```bash
git clone <repository>
cd gimqr
docker compose up --build
```

Access the application at http://localhost:3000

### Local Development

**Backend:**

```bash
cd backend
npm install
npm run dev
```

Backend runs on http://localhost:3001

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:3000

## API Reference

### POST /api/qr

Generate a QR code with custom finder pattern colors.

**Request:**

```bash
curl -X POST http://localhost:3001/api/qr \
  -H "Content-Type: application/json" \
  -d '{"content": "https://example.com"}'
```

**Response:**

```json
{
  "success": true,
  "image": "data:image/png;base64,..."
}
```

**Validation:**
- `content` is required and must be a string
- Maximum content length: 2048 characters

### GET /health

Health check endpoint for container orchestration.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express app entry point
│   │   ├── routes/
│   │   │   └── qr.ts         # POST /api/qr endpoint
│   │   └── services/
│   │       └── qr-generator.ts  # QR generation logic
│   ├── Dockerfile            # Multi-stage Node.js Alpine build
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── app/
│   │   ├── page.tsx          # Main QR generator page
│   │   ├── layout.tsx        # Root layout with Inter font
│   │   ├── globals.css       # Tailwind + shadcn CSS variables
│   │   └── api/
│   │       └── qr/
│   │           └── route.ts  # API proxy to backend
│   ├── components/
│   │   └── ui/
│   │       ├── button.tsx    # shadcn Button component
│   │       └── textarea.tsx  # shadcn Textarea component
│   ├── lib/
│   │   └── utils.ts          # cn() utility for class merging
│   ├── components.json       # shadcn/ui configuration
│   ├── Dockerfile            # Next.js multi-stage build
│   ├── package.json
│   └── tailwind.config.ts    # Tailwind with shadcn theme
├── docker-compose.yml        # Orchestrates both services
├── Logo_GIM_Warna.png        # Logo overlay asset
└── README.md
```

## Docker Architecture

### Services

1. **backend** (Port 3001)
   - Node.js Alpine container
   - Express server with QR generation
   - Health check enabled
   - Logo volume mount: `./Logo_GIM_Warna.png:/app/Logo_GIM_Warna.png:ro`

2. **frontend** (Port 3000)
   - Node.js Alpine base with multi-stage build
   - Next.js standalone output
   - Depends on backend being healthy
   - Environment: `NEXT_PUBLIC_API_URL=http://backend:3001`

### Rebuild

```bash
docker compose build --no-cache
docker compose up -d
```

## Environment Variables

### Backend

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3001 | Server port |
| `NODE_ENV` | development | Runtime mode |

### Frontend

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | http://localhost:3001 | Backend API URL |

## User Flow

1. User opens application at http://localhost:3000
2. User sees large textarea with "Generate" button
3. User enters content and clicks Generate
4. Loading screen appears for minimum 1.5 seconds
5. QR code preview displays with "Download" and "Create Again" buttons
6. User can download the QR or create a new one

## Troubleshooting

### QR code not generating
- Check backend logs: `docker compose logs backend`
- Verify health: `curl http://localhost:3001/health`
- Check Logo file exists: `ls -la Logo_GIM_Warna.png`

### Frontend can't reach backend
- Wait for backend to become healthy (shown in `docker compose ps`)
- Check `NEXT_PUBLIC_API_URL` environment variable
- Verify docker network connectivity

## License

MIT