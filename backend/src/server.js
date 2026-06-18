import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import generateRouter from './routes/generate.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Allow requests from the Vite dev server
app.use(cors({ origin: 'http://localhost:5173' }));

// Parse incoming JSON bodies (limit raised for future image support)
app.use(express.json({ limit: '10mb' }));

// Health check — visit http://localhost:3001/health to confirm the server is running
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', generateRouter);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
