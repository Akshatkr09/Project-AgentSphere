import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import bcrypt from 'bcryptjs';
const {Pool}=pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool=new Pool({connectionString:process.env.DATABASE_URL, max:2, ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined, connectionTimeoutMillis: 10000});
const dir=path.dirname(fileURLToPath(import.meta.url));
await pool.query(fs.readFileSync(path.join(dir,'schema.sql'),'utf8'));
if (process.env.SEED_DEMO_DATA === 'true') {
  if (process.env.NODE_ENV === 'production' && (!process.env.DEMO_ADMIN_PASSWORD || process.env.DEMO_ADMIN_PASSWORD.length < 14)) throw new Error('Set DEMO_ADMIN_PASSWORD to a unique password of at least 14 characters, or disable demo seeding');
  const tenantName=process.env.DEMO_TENANT_NAME || 'AgentSphere Demo';
  let t=await pool.query('SELECT id FROM tenants WHERE name=$1 LIMIT 1',[tenantName]);
  let tenantId=t.rows[0]?.id;
  if(!tenantId){const r=await pool.query('INSERT INTO tenants(name) VALUES($1) RETURNING id',[tenantName]);tenantId=r.rows[0].id;}
  const email=(process.env.DEMO_ADMIN_EMAIL || 'owner@demo.com').toLowerCase();
  const password=process.env.DEMO_ADMIN_PASSWORD || 'Password123!';
  const exists=await pool.query('SELECT id FROM users WHERE email=$1',[email]);
  if(!exists.rowCount){const hash=await bcrypt.hash(password,12);await pool.query('INSERT INTO users(tenant_id,name,email,password_hash,role) VALUES($1,$2,$3,$4,$5)',[tenantId,process.env.DEMO_ADMIN_NAME||'Workspace Owner',email,hash,'owner']);}
  const a=await pool.query('SELECT id FROM agents WHERE tenant_id=$1',[tenantId]);
  if(!a.rowCount){const r=await pool.query("INSERT INTO agents(tenant_id,name,description,instructions,require_approval) VALUES($1,'Research Assistant','Summarizes research and answers questions','Be concise, factual, and cite knowledge snippets when available.',false) RETURNING id",[tenantId]);await pool.query('INSERT INTO prompts(tenant_id,agent_id,version,content) VALUES($1,$2,1,$3)',[tenantId,r.rows[0].id,'You are a helpful research assistant.']);}
  for(const [name,description] of [['calculator','Evaluate basic arithmetic expressions'],['current_date','Return the current date']]) await pool.query('INSERT INTO tools(tenant_id,name,description) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[tenantId,name,description]);
  console.log(`Demo workspace initialized for ${email}`);
} else {
  console.log('Database schema initialized. Demo seeding is disabled.');
}
await pool.end();
