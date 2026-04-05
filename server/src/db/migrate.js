import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '../../.env') });

import pool from './index.js';

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reports (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      lat FLOAT NOT NULL,
      lng FLOAT NOT NULL,
      photo_url TEXT,
      region_name TEXT,
      submitted_at TIMESTAMP DEFAULT NOW(),
      submitted_by TEXT,
      species_detected JSONB DEFAULT '[]'::jsonb,
      restoration_plan JSONB,
      health_score INT
    );

    CREATE TABLE IF NOT EXISTS local_knowledge (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      region_name TEXT,
      lat_center FLOAT,
      lng_center FLOAT,
      radius_km FLOAT,
      knowledge_type TEXT,
      description TEXT,
      contributed_by TEXT,
      contributed_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS restoration_actions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      report_id UUID REFERENCES reports(id),
      action_type TEXT,
      notes TEXT,
      completed_at TIMESTAMP DEFAULT NOW()
    );

    ALTER TABLE reports ADD COLUMN IF NOT EXISTS plan_sources JSONB DEFAULT '[]'::jsonb;
    ALTER TABLE reports ADD COLUMN IF NOT EXISTS health_score_confidence INT DEFAULT 50;
    ALTER TABLE reports ADD COLUMN IF NOT EXISTS verification_status JSONB DEFAULT '[]'::jsonb;
    ALTER TABLE reports ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMP;
  `);

  console.log('Migration complete.');
  await pool.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
