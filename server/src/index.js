import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import reportsRouter from './routes/reports.js';
import chatRouter from './routes/chat.js';
import speciesRouter from './routes/species.js';
import contextRouter from './routes/context.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/reports', reportsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/species-search', speciesRouter);
app.use('/api/context', contextRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`RootNet server running on port ${PORT}`);
});
