import serverless from 'serverless-http';
import express from 'express';
import path from 'path';

let cachedHandler: any = null;

async function bootstrap() {
  const { createApp } = await import('../../server.js');
  const app = await createApp();

  // Serve static files in production (Netlify)
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  cachedHandler = serverless(app);
}

export const handler = async (event: any, context: any) => {
  if (!cachedHandler) {
    await bootstrap();
  }
  return await cachedHandler(event, context);
};

