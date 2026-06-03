import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'sanmarco';

let cachedClient = null;
async function getDb() {
  if (cachedClient) return cachedClient.db(DB_NAME);
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  cachedClient = client;
  return client.db(DB_NAME);
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(request, { params }) {
  const path = (params?.path || []).join('/');
  try {
    if (path === '' || path === 'health') {
      return NextResponse.json({ ok: true, service: 'Ristorante San Marco API' }, { headers: corsHeaders() });
    }
    if (path === 'reservations') {
      const db = await getDb();
      const list = await db.collection('reservations').find({}).sort({ createdAt: -1 }).limit(50).toArray();
      return NextResponse.json({ reservations: list }, { headers: corsHeaders() });
    }
    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500, headers: corsHeaders() });
  }
}

export async function POST(request, { params }) {
  const path = (params?.path || []).join('/');
  try {
    const body = await request.json();
    if (path === 'reservations') {
      const { name, email, phone, date, time, guests, notes } = body || {};
      if (!name || !phone || !date || !time || !guests) {
        return NextResponse.json(
          { error: 'Champs requis manquants (nom, téléphone, date, heure, convives).' },
          { status: 400, headers: corsHeaders() }
        );
      }
      const db = await getDb();
      const doc = {
        id: uuidv4(),
        name: String(name).trim(),
        email: email ? String(email).trim() : '',
        phone: String(phone).trim(),
        date,
        time,
        guests: Number(guests),
        notes: notes ? String(notes).trim() : '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      await db.collection('reservations').insertOne(doc);
      return NextResponse.json({ ok: true, reservation: doc }, { headers: corsHeaders() });
    }
    if (path === 'contact') {
      const { name, email, message } = body || {};
      if (!name || !email || !message) {
        return NextResponse.json({ error: 'Champs requis manquants.' }, { status: 400, headers: corsHeaders() });
      }
      const db = await getDb();
      const doc = {
        id: uuidv4(),
        name: String(name).trim(),
        email: String(email).trim(),
        message: String(message).trim(),
        createdAt: new Date().toISOString(),
      };
      await db.collection('messages').insertOne(doc);
      return NextResponse.json({ ok: true, message: doc }, { headers: corsHeaders() });
    }
    return NextResponse.json({ error: 'Endpoint inconnu' }, { status: 404, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500, headers: corsHeaders() });
  }
}
