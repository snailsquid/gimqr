'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

type AppState = 'input' | 'loading' | 'result';

export default function Home() {
  const [content, setContent] = useState('');
  const [state, setState] = useState<AppState>('input');
  const [qrImage, setQrImage] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!content.trim()) return;

    setState('loading');
    setError('');

    const minLoadingTime = new Promise((resolve) => setTimeout(resolve, 1500));
    const apiCall = fetch('/api/qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });

    const [, response] = await Promise.all([minLoadingTime, apiCall]);

    if (!response.ok) {
      setError('Failed to generate QR code');
      setState('input');
      return;
    }

    const data = await response.json();
    setQrImage(data.image);
    setState('result');
  };

  const handleCreateAgain = () => {
    setState('input');
    setQrImage('');
    setContent('');
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrImage;
    link.download = 'gim-qr.png';
    link.click();
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        {state === 'input' && (
          <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
            <h1 className="text-3xl font-bold text-center text-gray-900">
              GIM QR Generator
            </h1>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter your content here..."
              className="w-full h-48 text-lg resize-none"
            />
            {error && <p className="text-red-500 text-center">{error}</p>}
            <Button
              onClick={handleGenerate}
              disabled={!content.trim()}
              className="w-full py-4 text-xl"
              variant="default"
            >
              Generate
            </Button>
          </div>
        )}

        {state === 'loading' && (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="animate-pulse space-y-4">
              <div className="w-32 h-32 mx-auto bg-gray-200 rounded-lg" />
              <p className="text-xl text-gray-500">Generating QR Code...</p>
            </div>
          </div>
        )}

        {state === 'result' && (
          <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
            <h2 className="text-2xl font-bold text-center text-gray-900">
              QR Code Generated!
            </h2>
            <img
              src={qrImage}
              alt="Generated QR Code"
              className="mx-auto max-w-xs rounded-lg shadow"
            />
            <div className="flex gap-4">
              <Button
                onClick={handleDownload}
                className="flex-1 py-3 text-lg"
                variant="default"
              >
                Download
              </Button>
              <Button
                onClick={handleCreateAgain}
                className="flex-1 py-3 text-lg"
                variant="default"
              >
                Create Again
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}