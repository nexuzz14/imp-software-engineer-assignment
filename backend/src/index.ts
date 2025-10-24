import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import dotenv from 'dotenv';
import auth from './routes/auth';
import posts from './routes/posts';

dotenv.config();

const app = new Hono();

app.use('/*', cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}));

app.get('/', (c) => {
  return c.json({ message: 'Post Management API is running!' });
});

app.route('/api/auth', auth);
app.route('/api/posts', posts);

const PORT = process.env.PORT || 3001;

console.log(`Server is running on http://localhost:${PORT}`);

serve({
  fetch: app.fetch,
  port: Number(PORT),
});