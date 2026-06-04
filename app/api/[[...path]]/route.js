import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import { MongoClient } from 'mongodb';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { DEFAULT_BLOG_IMAGE, RESTAURANT_MEDIA } from '@/lib/restaurant-media';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'sanmarco';
const BLOG_POSTS_FILE = path.join(process.cwd(), 'memory', 'blog-posts.json');

let cachedClient = null;
let mongoUnavailableUntil = 0;
async function getDb() {
  if (cachedClient) return cachedClient.db(DB_NAME);
  if (Date.now() < mongoUnavailableUntil) throw new Error('MongoDB is temporarily unavailable');
  if (!MONGO_URL) throw new Error('MONGO_URL is not configured');
  const client = new MongoClient(MONGO_URL, { serverSelectionTimeoutMS: 1500 });
  try {
    await client.connect();
    cachedClient = client;
    return client.db(DB_NAME);
  } catch (err) {
    mongoUnavailableUntil = Date.now() + 30_000;
    throw err;
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  };
}

function cleanText(value, maxLength) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function blogProjection(doc) {
  return {
    id: doc.id,
    author: doc.author,
    title: doc.title,
    content: doc.content,
    image: doc.image,
    createdAt: doc.createdAt,
  };
}

async function readLocalBlogPosts() {
  try {
    const raw = await fs.readFile(BLOG_POSTS_FILE, 'utf8');
    const posts = JSON.parse(raw);
    return Array.isArray(posts) ? posts : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeLocalBlogPosts(posts) {
  await fs.mkdir(path.dirname(BLOG_POSTS_FILE), { recursive: true });
  await fs.writeFile(BLOG_POSTS_FILE, JSON.stringify(posts, null, 2), 'utf8');
}

async function listBlogPosts() {
  try {
    const db = await getDb();
    const posts = await db
      .collection('blogPosts')
      .find({ status: 'published' })
      .sort({ createdAt: -1 })
      .limit(30)
      .toArray();
    return posts.map(blogProjection);
  } catch {
    const posts = await readLocalBlogPosts();
    return posts
      .filter((post) => post.status === 'published')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 30)
      .map(blogProjection);
  }
}

async function createBlogPost(doc) {
  try {
    const db = await getDb();
    await db.collection('blogPosts').insertOne(doc);
  } catch {
    const posts = await readLocalBlogPosts();
    posts.unshift(doc);
    await writeLocalBlogPosts(posts.slice(0, 200));
  }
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
    if (path === 'blog-posts') {
      const posts = await listBlogPosts();
      return NextResponse.json({ posts }, { headers: corsHeaders() });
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
    if (path === 'blog-posts') {
      const allowedImages = new Set(RESTAURANT_MEDIA.map((media) => media.src));
      const author = cleanText(body?.author, 80);
      const email = cleanText(body?.email, 120);
      const title = cleanText(body?.title, 120);
      const content = String(body?.content || '').trim().slice(0, 1200);
      const image = allowedImages.has(body?.image) ? body.image : DEFAULT_BLOG_IMAGE;

      if (!author || !title || !content) {
        return NextResponse.json(
          { error: 'Champs requis manquants (nom, titre, texte).' },
          { status: 400, headers: corsHeaders() }
        );
      }

      const doc = {
        id: uuidv4(),
        author,
        email,
        title,
        content,
        image,
        status: 'published',
        createdAt: new Date().toISOString(),
      };
      await createBlogPost(doc);
      return NextResponse.json({ ok: true, post: blogProjection(doc) }, { headers: corsHeaders() });
    }
    return NextResponse.json({ error: 'Endpoint inconnu' }, { status: 404, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500, headers: corsHeaders() });
  }
}
