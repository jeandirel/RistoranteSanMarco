'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Check,
  Clock3,
  Image as ImageIcon,
  MessageSquareText,
  Send,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  BLOG_FEATURED_POSTS,
  DEFAULT_BLOG_IMAGE,
  RESTAURANT_MEDIA,
} from '@/lib/restaurant-media';

const initialForm = {
  author: '',
  email: '',
  title: '',
  content: '',
  image: DEFAULT_BLOG_IMAGE,
};

const formatDate = (value) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));

const buildExcerpt = (text) => {
  if (!text) return '';
  return text.length > 145 ? `${text.slice(0, 145).trim()}...` : text;
};

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    let mounted = true;

    const loadPosts = async () => {
      try {
        const res = await fetch('/api/blog-posts', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Impossible de charger les posts.');
        if (mounted) setPosts(data.posts || []);
      } catch (err) {
        toast.error(err.message || 'Impossible de charger les posts clients.');
      } finally {
        if (mounted) setLoadingPosts(false);
      }
    };

    loadPosts();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedMedia = useMemo(
    () => RESTAURANT_MEDIA.find((media) => media.src === form.image) || RESTAURANT_MEDIA[0],
    [form.image]
  );

  const onChange = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submitPost = async (event) => {
    event.preventDefault();

    if (!form.author.trim() || !form.title.trim() || !form.content.trim()) {
      toast.error('Merci de remplir votre nom, le titre et le texte.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/blog-posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Publication impossible.');

      setPosts((current) => [data.post, ...current]);
      setForm(initialForm);
      toast.success('Votre post est publié sur le blog.');
    } catch (err) {
      toast.error(err.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream text-matte overflow-x-hidden">
      <header className="sticky top-0 z-40 bg-matte/95 text-cream backdrop-blur-xl border-b border-gold/20">
        <div className="container-luxury h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="w-10 h-10 rounded-full border border-gold/60 flex items-center justify-center font-serif italic text-gold text-lg group-hover:rotate-12 transition-transform">
              S
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-lg tracking-wider">San Marco</span>
              <span className="block text-[10px] uppercase tracking-[0.3em] text-gold/80">
                Journal · Rouen
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-2 text-sm text-cream/75 hover:text-gold transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Accueil
            </Link>
            <a
              href="#poster"
              className="inline-flex items-center gap-2 px-4 py-2 border border-gold text-gold text-[11px] uppercase tracking-[0.22em] hover:bg-gold hover:text-matte transition"
            >
              Poster
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      <section className="relative bg-matte text-cream overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/restaurant/photo_027.jpg"
            alt="Façade du Ristorante San Marco le soir"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-matte/70 via-matte/75 to-matte" />
        </div>

        <div className="container-luxury relative z-10 min-h-[72svh] pt-24 pb-16 flex flex-col justify-end">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-5">
              <span className="h-px w-10 bg-gold/60" />
              <span className="uppercase tracking-[0.42em] text-[11px] text-gold">Blog San Marco</span>
            </div>
            <h1 className="font-serif text-balance text-[clamp(3rem,8vw,7.4rem)] leading-[0.95] text-shadow-luxury">
              Les histoires de notre table italienne
            </h1>
            <p className="mt-7 max-w-2xl text-cream/75 text-lg md:text-xl font-light leading-relaxed">
              Coulisses du restaurant, plats servis en salle, moments partagés et posts de clients autour des vrais médias du San Marco.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-cream">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-3 gap-8">
            {BLOG_FEATURED_POSTS.map((post, index) => (
              <article
                key={post.id}
                className={`group bg-cream-50 border border-matte/10 overflow-hidden luxury-shadow ${
                  index === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className={`relative overflow-hidden ${index === 0 ? 'h-[420px]' : 'h-[260px]'}`}>
                  <img src={post.image} alt={post.title} className="w-full h-full object-cover hover-zoom-img" />
                  <div className="absolute inset-0 bg-gradient-to-t from-matte/70 via-transparent to-transparent" />
                  <div className="absolute left-5 bottom-5 text-cream">
                    <span className="inline-flex bg-bordeaux text-cream px-3 py-1 text-[10px] uppercase tracking-[0.25em]">
                      {post.category}
                    </span>
                  </div>
                </div>
                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.22em] text-matte/45 mb-4">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {formatDate(post.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl md:text-4xl leading-tight text-matte mb-4">{post.title}</h2>
                  <p className="text-matte/65 font-light leading-relaxed">{post.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-matte text-cream">
        <div className="container-luxury">
          <div className="max-w-3xl mb-14">
            <div className="flex items-center gap-3 mb-5">
              <Camera className="w-4 h-4 text-gold" />
              <span className="uppercase tracking-[0.4em] text-[11px] text-gold">Médias sélectionnés</span>
            </div>
            <h2 className="font-serif text-[clamp(2.4rem,5vw,4.6rem)] leading-tight">
              Les photos réelles du restaurant
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RESTAURANT_MEDIA.map((media, index) => (
              <figure
                key={media.src}
                className={`group relative overflow-hidden bg-matte-800 border border-gold/15 ${
                  index === 0 || index === 5 ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="relative h-72">
                  <img src={media.src} alt={media.title} className="w-full h-full object-cover hover-zoom-img" />
                  <div className="absolute inset-0 bg-gradient-to-t from-matte/85 via-matte/10 to-transparent" />
                </div>
                <figcaption className="absolute inset-x-0 bottom-0 p-5">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">{media.category}</div>
                  <div className="font-serif text-2xl text-cream">{media.title}</div>
                  <p className="mt-2 text-sm text-cream/65 font-light leading-relaxed">{media.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="poster" className="py-20 md:py-28 bg-cream">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-5 gap-10 lg:gap-14">
            <div className="lg:col-span-2">
              <div className="sticky top-28">
                <div className="flex items-center gap-3 mb-5">
                  <MessageSquareText className="w-4 h-4 text-bordeaux" />
                  <span className="uppercase tracking-[0.4em] text-[11px] text-bordeaux">Posts clients</span>
                </div>
                <h2 className="font-serif text-[clamp(2.3rem,5vw,4.2rem)] leading-tight mb-6">
                  Partagez votre moment au San Marco
                </h2>
                <p className="text-matte/65 font-light leading-relaxed">
                  Les clients peuvent publier un souvenir, une recommandation ou un mot sur leur repas. Choisissez une photo réelle du restaurant pour illustrer votre post.
                </p>

                <div className="mt-8 bg-matte text-cream overflow-hidden">
                  <div className="h-64">
                    <img src={selectedMedia.src} alt={selectedMedia.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5">
                    <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Image choisie</div>
                    <div className="font-serif text-2xl">{selectedMedia.title}</div>
                    <p className="mt-2 text-sm text-cream/65">{selectedMedia.caption}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <form onSubmit={submitPost} className="bg-cream-50 border border-matte/10 p-6 md:p-9 luxury-shadow">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <Label className="text-[11px] uppercase tracking-[0.28em] text-matte/65 mb-2 block">
                      Votre nom *
                    </Label>
                    <Input
                      value={form.author}
                      onChange={onChange('author')}
                      placeholder="Votre prénom"
                      maxLength={80}
                      className="rounded-none border-matte/20 bg-transparent h-12"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] uppercase tracking-[0.28em] text-matte/65 mb-2 block">
                      Email privé
                    </Label>
                    <Input
                      value={form.email}
                      onChange={onChange('email')}
                      placeholder="vous@email.fr"
                      type="email"
                      maxLength={120}
                      className="rounded-none border-matte/20 bg-transparent h-12"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <Label className="text-[11px] uppercase tracking-[0.28em] text-matte/65 mb-2 block">
                    Titre du post *
                  </Label>
                  <Input
                    value={form.title}
                    onChange={onChange('title')}
                    placeholder="Ex. Notre dîner en famille"
                    maxLength={120}
                    className="rounded-none border-matte/20 bg-transparent h-12"
                    required
                  />
                </div>

                <div className="mt-5">
                  <Label className="text-[11px] uppercase tracking-[0.28em] text-matte/65 mb-2 block">
                    Votre texte *
                  </Label>
                  <Textarea
                    value={form.content}
                    onChange={onChange('content')}
                    placeholder="Racontez votre moment, votre plat préféré ou votre recommandation..."
                    maxLength={1200}
                    className="rounded-none border-matte/20 bg-transparent min-h-[170px]"
                    required
                  />
                  <div className="mt-2 text-right text-xs text-matte/40">{form.content.length}/1200</div>
                </div>

                <div className="mt-7">
                  <Label className="text-[11px] uppercase tracking-[0.28em] text-matte/65 mb-3 block">
                    Choisir une image
                  </Label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {RESTAURANT_MEDIA.map((media) => {
                      const active = form.image === media.src;
                      return (
                        <button
                          key={media.src}
                          type="button"
                          onClick={() => setForm((current) => ({ ...current, image: media.src }))}
                          className={`relative aspect-square overflow-hidden border transition ${
                            active ? 'border-bordeaux ring-2 ring-bordeaux/25' : 'border-matte/10 hover:border-gold'
                          }`}
                          aria-label={`Choisir ${media.title}`}
                        >
                          <img src={media.src} alt="" className="w-full h-full object-cover" />
                          {active && (
                            <span className="absolute right-1.5 top-1.5 w-6 h-6 bg-bordeaux text-cream flex items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary-luxury mt-8 disabled:opacity-60">
                  {submitting ? 'Publication...' : 'Publier mon post'}
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-12">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <h3 className="font-serif text-3xl text-matte">Derniers posts clients</h3>
                  <span className="text-xs uppercase tracking-[0.25em] text-matte/40">
                    {loadingPosts ? 'Chargement' : `${posts.length} post${posts.length > 1 ? 's' : ''}`}
                  </span>
                </div>

                {loadingPosts ? (
                  <div className="border border-matte/10 bg-cream-50 p-8 text-matte/55">Chargement des posts...</div>
                ) : posts.length === 0 ? (
                  <div className="border border-matte/10 bg-cream-50 p-8 text-matte/55">
                    Aucun post client pour le moment. Soyez le premier à publier.
                  </div>
                ) : (
                  <div className="space-y-5">
                    {posts.map((post) => (
                      <article key={post.id} className="grid sm:grid-cols-[180px_1fr] bg-cream-50 border border-matte/10 overflow-hidden">
                        <div className="h-56 sm:h-full min-h-[180px] bg-matte/10">
                          <img src={post.image || DEFAULT_BLOG_IMAGE} alt={post.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-6">
                          <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-matte/40 mb-3">
                            <span className="inline-flex items-center gap-1.5">
                              <UserRound className="w-3.5 h-3.5" />
                              {post.author}
                            </span>
                            <span>{formatDate(post.createdAt)}</span>
                          </div>
                          <h4 className="font-serif text-2xl text-matte mb-2">{post.title}</h4>
                          <p className="text-matte/65 font-light leading-relaxed">{buildExcerpt(post.content)}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-matte text-cream py-10">
        <div className="container-luxury flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="font-serif text-2xl">San Marco</div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-gold/70">Blog · Ristorante · Rouen</div>
          </div>
          <Link href="/" className="inline-flex items-center gap-2 text-gold hover:text-cream transition">
            Retour au site
            <ImageIcon className="w-4 h-4" />
          </Link>
        </div>
      </footer>
    </main>
  );
}
