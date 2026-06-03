'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
  useInView,
} from 'framer-motion';
import {
  Menu as MenuIcon,
  X,
  Phone,
  MapPin,
  Clock,
  Instagram,
  Star,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Utensils,
  Wine,
  Pizza,
  Coffee,
  Salad,
  Soup,
  Calendar,
  Users,
  Mail,
  Send,
  Quote,
  Sparkles,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

/* ============================================================
   DATA
============================================================ */
const NAV_LINKS = [
  { label: 'Accueil', id: 'hero' },
  { label: 'Notre Histoire', id: 'histoire' },
  { label: 'Spécialités', id: 'specialites' },
  { label: 'Menu', id: 'menu' },
  { label: 'Galerie', id: 'galerie' },
  { label: 'Avis', id: 'avis' },
  { label: 'Réserver', id: 'reservation' },
];

const HERO_IMG =
  'https://images.pexels.com/photos/14295998/pexels-photo-14295998.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1400&w=2000';

const STORY_BLOCKS = [
  {
    eyebrow: 'Notre Cuisine',
    title: 'Une cuisine italienne authentique',
    text:
      "Chaque plat raconte l'histoire d'une recette transmise de génération en génération. Nos pizzas sont cuites au feu de bois, nos pâtes sont préparées chaque matin, et nos sauces mijotent lentement comme en Italie.",
    image:
      'https://images.pexels.com/photos/27897621/pexels-photo-27897621.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200',
    align: 'left',
  },
  {
    eyebrow: 'Notre Atmosphère',
    title: 'Un voyage au cœur de l’Italie, à Rouen',
    text:
      "Lumière chaude, nappes blanches, murmures d'amis et de famille. Notre salle au 3 et 5 Rue des Augustins est pensée comme une trattoria romaine, où chaque détail invite à ralentir et à savourer.",
    image:
      'https://images.pexels.com/photos/29264142/pexels-photo-29264142.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200',
    align: 'right',
  },
  {
    eyebrow: 'Nos Ingrédients',
    title: 'Produits frais, traditions respectées',
    text:
      "Farine de blé italien, huile d'olive extra vierge des Pouilles, tomates San Marzano, mozzarella di bufala. Nous sélectionnons rigoureusement nos producteurs pour offrir à chaque assiette l'âme du terroir italien.",
    image:
      'https://images.pexels.com/photos/6287379/pexels-photo-6287379.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200',
    align: 'left',
  },
];

const SIGNATURES = [
  {
    cat: 'Pizza Signature',
    title: 'Tartufo Nero',
    desc: 'Crème de truffe noire, mozzarella di bufala, parmigiano 24 mois, huile parfumée à la truffe.',
    price: '18€',
    image:
      'https://images.pexels.com/photos/5903539/pexels-photo-5903539.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200',
  },
  {
    cat: 'Pâtes Maison',
    title: 'Tagliatelle al Tartufo',
    desc: 'Tagliatelles fraîches, crème de parmesan, copeaux de truffe noire et persil plat.',
    price: '19€',
    image:
      'https://images.unsplash.com/photo-1556761223-4c4282c73f77?auto=format&fit=crop&w=1200&q=80',
  },
  {
    cat: 'Dessert',
    title: 'Tiramisù Classico',
    desc: 'Recette familiale au mascarpone, café espresso, biscuits savoiardi et cacao amer.',
    price: '8€',
    image:
      'https://images.pexels.com/photos/29707921/pexels-photo-29707921.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200',
  },
  {
    cat: 'Antipasto',
    title: 'Burrata Pugliese',
    desc: 'Burrata fraîche des Pouilles, tomates anciennes, basilic, huile d’olive extra vierge.',
    price: '14€',
    image:
      'https://images.pexels.com/photos/20545314/pexels-photo-20545314.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=1200',
  },
];

const MENU = {
  Entrées: {
    icon: Soup,
    items: [
      { name: 'Bruschetta al Pomodoro', desc: 'Pain grillé, tomates fraîches, basilic, ail, huile d’olive.', price: '8€' },
      { name: 'Burrata Pugliese', desc: 'Burrata des Pouilles, tomates anciennes, pesto de basilic.', price: '14€' },
      { name: 'Carpaccio di Manzo', desc: 'Fines tranches de bœuf, roquette, parmesan, citron.', price: '13€' },
      { name: 'Antipasti Misti', desc: 'Charcuterie italienne, mozzarella, légumes grillés, olives.', price: '16€' },
      { name: 'Vitello Tonnato', desc: 'Veau rosé, sauce au thon, câpres, citron.', price: '14€' },
    ],
  },
  Pizzas: {
    icon: Pizza,
    items: [
      { name: 'Margherita D.O.P.', desc: 'San Marzano, mozzarella fior di latte, basilic frais.', price: '12€' },
      { name: 'Quattro Formaggi', desc: 'Mozzarella, gorgonzola, parmesan, taleggio.', price: '15€' },
      { name: 'Tartufo Nero', desc: 'Crème de truffe, bufala, parmigiano, huile parfumée.', price: '18€' },
      { name: 'San Marco', desc: 'Tomate, mozzarella, jambon de Parme, roquette, copeaux de parmesan.', price: '16€' },
      { name: 'Diavola', desc: 'Tomate, mozzarella, salami piquant, piment frais.', price: '14€' },
      { name: 'Calzone Classico', desc: 'Pizza pliée, jambon, ricotta, champignons, mozzarella.', price: '15€' },
    ],
  },
  Pâtes: {
    icon: Utensils,
    items: [
      { name: 'Spaghetti Carbonara', desc: 'Œuf, guanciale, pecorino romano, poivre noir.', price: '14€' },
      { name: 'Tagliatelle al Tartufo', desc: 'Tagliatelles fraîches, crème de parmesan, truffe noire.', price: '19€' },
      { name: 'Linguine alle Vongole', desc: 'Linguines, palourdes, ail, vin blanc, persil.', price: '17€' },
      { name: 'Ravioli Ricotta-Épinards', desc: 'Ravioli maison, beurre noisette, sauge.', price: '15€' },
      { name: 'Lasagne alla Bolognese', desc: 'Pâtes fraîches, ragù familial, béchamel.', price: '14€' },
      { name: 'Penne all’Arrabiata', desc: 'Tomates, ail, piment, basilic, pecorino.', price: '12€' },
    ],
  },
  Plats: {
    icon: Salad,
    items: [
      { name: 'Saltimbocca Romana', desc: 'Veau, prosciutto, sauge, vin blanc, pommes de terre rôties.', price: '20€' },
      { name: 'Osso Buco Milanese', desc: 'Jarret de veau braisé, gremolata, risotto safrané.', price: '20€' },
      { name: 'Escalope Milanese', desc: 'Escalope panée, spaghetti à la tomate, basilic.', price: '17€' },
      { name: 'Risotto ai Funghi', desc: 'Riz Carnaroli, cèpes, parmesan, truffe.', price: '18€' },
      { name: 'Branzino al Forno', desc: 'Loup de mer entier, herbes, citron, légumes du marché.', price: '20€' },
    ],
  },
  Desserts: {
    icon: Coffee,
    items: [
      { name: 'Tiramisù Classico', desc: 'Mascarpone, café, savoiardi, cacao.', price: '8€' },
      { name: 'Panna Cotta', desc: 'Crème cuite, coulis de fruits rouges.', price: '7€' },
      { name: 'Affogato al Caffè', desc: 'Glace vanille noyée d’espresso chaud.', price: '7€' },
      { name: 'Profiteroles al Cioccolato', desc: 'Choux glace vanille, sauce chocolat chaud.', price: '8€' },
      { name: 'Cannoli Siciliani', desc: 'Pâte croustillante, ricotta sucrée, pistaches.', price: '8€' },
    ],
  },
  Vins: {
    icon: Wine,
    items: [
      { name: 'Chianti Classico DOCG', desc: 'Toscane — verre 7€ / bouteille 32€', price: '7€ / 32€' },
      { name: 'Barolo DOCG', desc: 'Piémont — bouteille 58€', price: '58€' },
      { name: 'Prosecco Superiore', desc: 'Vénétie — coupe 8€ / bouteille 30€', price: '8€ / 30€' },
      { name: 'Pinot Grigio', desc: 'Frioul — verre 6€ / bouteille 26€', price: '6€ / 26€' },
      { name: 'Limoncello di Sorrento', desc: 'Digestif maison, servi glacé.', price: '6€' },
    ],
  },
};

const GALLERY = [
  { src: 'https://images.pexels.com/photos/14295998/pexels-photo-14295998.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=700', alt: 'Façade du restaurant le soir', span: 'row-span-2' },
  { src: 'https://images.pexels.com/photos/1850600/pexels-photo-1850600.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=700&w=900', alt: 'Table dressée aux chandelles' },
  { src: 'https://images.pexels.com/photos/4253127/pexels-photo-4253127.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=700&w=900', alt: 'Plat dressé par le chef' },
  { src: 'https://images.pexels.com/photos/29707921/pexels-photo-29707921.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=700', alt: 'Tiramisu signature', span: 'row-span-2' },
  { src: 'https://images.pexels.com/photos/29264142/pexels-photo-29264142.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=700&w=900', alt: 'Salle chaleureuse' },
  { src: 'https://images.pexels.com/photos/5531093/pexels-photo-5531093.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=700&w=900', alt: 'Spaghetti gourmet' },
  { src: 'https://images.pexels.com/photos/5903539/pexels-photo-5903539.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=700&w=900', alt: 'Préparation pizza' },
  { src: 'https://images.pexels.com/photos/20545314/pexels-photo-20545314.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=700', alt: 'Ravioli signature', span: 'row-span-2' },
  { src: 'https://images.pexels.com/photos/6287327/pexels-photo-6287327.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=700&w=900', alt: 'Pâte fraîche & tomates' },
];

const REVIEWS = [
  {
    name: 'Camille L.',
    rating: 5,
    date: 'Il y a 2 semaines',
    text:
      "Une vraie pépite italienne à Rouen ! Les pâtes sont divines, le tiramisu est le meilleur que j'ai goûté depuis longtemps. Service chaleureux et atmosphère typique d'une trattoria.",
  },
  {
    name: 'Marc D.',
    rating: 5,
    date: 'Il y a 1 mois',
    text:
      "Portions généreuses, qualité au rendez-vous et un rapport qualité/prix imbattable. La pizza Tartufo est un délice absolu. On reviendra c'est certain.",
  },
  {
    name: 'Sophie & Julien',
    rating: 4,
    date: 'Il y a 3 semaines',
    text:
      "Cadre intime, lumière douce, parfait pour un dîner en amoureux. Les saveurs sont authentiques et l'équipe est aux petits soins. Coup de cœur pour les ravioli ricotta.",
  },
  {
    name: 'Antoine R.',
    rating: 5,
    date: 'Il y a 2 mois',
    text:
      "Le meilleur italien de Rouen sans hésiter. Carbonara crémeuse, vin choisi avec soin, et un accueil qui fait toute la différence. Bravo à toute l'équipe !",
  },
];

const HOURS = [
  { day: 'Lundi', slots: '11:30–14:00 / 19:00–22:00' },
  { day: 'Mardi', slots: '11:30–14:00 / 19:00–22:00' },
  { day: 'Mercredi', slots: '11:30–14:00 / 19:00–22:00' },
  { day: 'Jeudi', slots: '11:30–14:00 / 19:00–22:00' },
  { day: 'Vendredi', slots: '11:30–14:00 / 19:00–23:00' },
  { day: 'Samedi', slots: '12:00–14:00 / 19:00–23:00' },
  { day: 'Dimanche', slots: 'Fermé', closed: true },
];

/* ============================================================
   ANIMATION HELPERS
============================================================ */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const Reveal = ({ children, delay = 0, y = 40, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

/* ============================================================
   NAV
============================================================ */
const Nav = ({ onReserveClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled ? 'glass-dark py-3' : 'bg-transparent py-6'
        }`}
      >
        <div className="container-luxury flex items-center justify-between">
          <button onClick={() => go('hero')} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full border border-gold/60 flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
              <span className="font-serif italic text-gold text-lg leading-none">S</span>
            </div>
            <div className="leading-tight text-left">
              <div className="font-serif text-cream text-lg tracking-wider">San Marco</div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-gold/80">Ristorante · Rouen</div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-9">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => go(l.id)}
                className="relative text-cream/85 hover:text-gold text-[13px] uppercase tracking-[0.22em] transition-colors duration-300 group"
              >
                {l.label}
                <span className="absolute -bottom-1.5 left-0 w-0 h-px bg-gold group-hover:w-full transition-all duration-500" />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="tel:+33235154252"
              className="hidden md:flex items-center gap-2 text-cream/80 hover:text-gold text-sm transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span className="font-medium tracking-wider">02 35 15 42 52</span>
            </a>
            <button
              onClick={onReserveClick}
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-[11px] uppercase tracking-[0.25em] border border-gold text-gold hover:bg-gold hover:text-matte transition-all duration-500"
            >
              Réserver
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden text-cream p-2"
              aria-label="Menu"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[60] bg-matte/95 backdrop-blur-2xl"
          >
            <div className="container-luxury flex items-center justify-between pt-6">
              <div className="font-serif text-cream text-xl tracking-wider">San Marco</div>
              <button onClick={() => setOpen(false)} className="text-cream p-2" aria-label="Fermer">
                <X className="w-7 h-7" />
              </button>
            </div>
            <motion.nav
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="flex flex-col items-center justify-center h-[80vh] gap-8"
            >
              {NAV_LINKS.map((l) => (
                <motion.button
                  key={l.id}
                  variants={fadeUp}
                  transition={{ duration: 0.6 }}
                  onClick={() => go(l.id)}
                  className="font-serif text-cream text-4xl tracking-wide hover:text-gold transition-colors"
                >
                  {l.label}
                </motion.button>
              ))}
              <motion.a
                variants={fadeUp}
                transition={{ duration: 0.6 }}
                href="tel:+33235154252"
                className="mt-6 text-gold flex items-center gap-2"
              >
                <Phone className="w-4 h-4" /> 02 35 15 42 52
              </motion.a>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ============================================================
   HERO
============================================================ */
const Particles = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        duration: 12 + Math.random() * 18,
        delay: Math.random() * 15,
        opacity: 0.2 + Math.random() * 0.45,
      })),
    []
  );
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-gold animate-particle-rise"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            bottom: -20,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
            filter: 'blur(1px)',
            boxShadow: '0 0 8px rgba(212,163,115,0.6)',
          }}
        />
      ))}
    </div>
  );
};

const Hero = ({ onReserveClick, onMenuClick }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <section id="hero" ref={ref} className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-matte">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <img
          src={HERO_IMG}
          alt="Façade du Ristorante San Marco à Rouen"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-matte/70 via-matte/50 to-matte/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.7)_100%)]" />
      </motion.div>

      <Particles />

      <motion.div
        style={{ opacity }}
        className="relative z-10 h-full container-luxury flex flex-col justify-center items-center text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center gap-3 text-gold mb-6"
        >
          <span className="h-px w-10 bg-gold/60" />
          <Sparkles className="w-4 h-4" />
          <span className="uppercase tracking-[0.4em] text-[11px]">Trattoria · Rouen · 2010</span>
          <Sparkles className="w-4 h-4" />
          <span className="h-px w-10 bg-gold/60" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-cream text-shadow-luxury text-balance text-[clamp(2.5rem,7vw,6.5rem)] leading-[1.05] tracking-tight max-w-5xl"
        >
          Cuisine italienne <em className="text-gold not-italic font-display italic font-light">authentique</em>
          <br className="hidden sm:block" /> au cœur de Rouen
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.9 }}
          className="mt-8 text-cream/80 max-w-2xl text-base md:text-lg leading-relaxed font-light"
        >
          Pizzas au feu de bois, pâtes fraîches du jour, atmosphère raffinée et saveurs italiennes
          d&apos;exception — depuis plus de dix ans, San Marco vous invite à sa table.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.2 }}
          className="mt-12 flex flex-col sm:flex-row gap-4"
        >
          <button onClick={onReserveClick} className="btn-primary-luxury group">
            <Calendar className="w-4 h-4" />
            Réserver une table
            <span className="absolute inset-0 bg-gold/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          </button>
          <button onClick={onMenuClick} className="btn-outline-luxury">
            <Utensils className="w-4 h-4" />
            Voir le menu
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-cream/60"
        >
          <span className="text-[10px] uppercase tracking-[0.4em]">Découvrir</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="w-5 h-5 text-gold" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Ratings strip */}
      <div className="absolute bottom-0 inset-x-0 z-10 border-t border-gold/15 bg-matte/80 backdrop-blur-md">
        <div className="container-luxury py-4 flex flex-wrap items-center justify-between gap-4 text-cream/80 text-xs md:text-sm">
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5 text-gold">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="tracking-wider">4.1 / 5 · 358 avis Google</span>
          </div>
          <div className="hidden md:flex items-center gap-2 tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-gold" />
            3 et 5 Rue des Augustins, 76000 Rouen
          </div>
          <div className="flex items-center gap-2 tracking-wider">
            <Clock className="w-3.5 h-3.5 text-gold" />
            Ouvert ce soir · 19:00 – 22:00
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   MARQUEE
============================================================ */
const Marquee = () => {
  const items = [
    'Pizze al Forno',
    'Pasta Fresca',
    'Antipasti',
    'Vini Italiani',
    'Dolci Fatti in Casa',
    'Cucina d’Autore',
    'Trattoria · Rouen',
  ];
  const all = [...items, ...items, ...items];
  return (
    <div className="bg-matte border-y border-gold/10 overflow-hidden py-8">
      <div className="marquee flex whitespace-nowrap gap-12">
        {all.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-12 font-display italic text-cream/30 text-3xl md:text-5xl tracking-wide"
          >
            {t}
            <span className="text-gold">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

/* ============================================================
   STORY
============================================================ */
const Story = () => {
  return (
    <section id="histoire" className="relative py-28 md:py-40 bg-cream overflow-hidden">
      <div className="container-luxury">
        <Reveal>
          <div className="text-center mb-20 md:mb-28">
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="h-px w-10 bg-bordeaux/40" />
              <span className="uppercase tracking-[0.4em] text-[11px] text-bordeaux">Notre Histoire</span>
              <span className="h-px w-10 bg-bordeaux/40" />
            </div>
            <h2 className="font-serif text-matte text-balance text-[clamp(2rem,5vw,4.25rem)] leading-[1.08] max-w-4xl mx-auto">
              L’âme de l’Italie, <em className="font-display italic font-light text-bordeaux">servie à Rouen</em>
            </h2>
            <p className="mt-6 text-matte/70 max-w-2xl mx-auto text-base md:text-lg leading-relaxed font-light">
              Trois générations, une passion, et un seul mot d’ordre : la générosité.
              Chez San Marco, chaque plat est une invitation à voyager en Italie.
            </p>
          </div>
        </Reveal>

        <div className="space-y-28 md:space-y-40">
          {STORY_BLOCKS.map((b, i) => (
            <div
              key={i}
              className={`grid lg:grid-cols-2 gap-10 lg:gap-20 items-center ${
                b.align === 'right' ? 'lg:[&>*:first-child]:order-2' : ''
              }`}
            >
              <Reveal delay={0.1}>
                <div className="relative group overflow-hidden">
                  <div className="aspect-[4/5] overflow-hidden bg-matte">
                    <img
                      src={b.image}
                      alt={b.title}
                      className="w-full h-full object-cover hover-zoom-img"
                    />
                  </div>
                  <div className="absolute -bottom-4 -right-4 hidden md:block">
                    <div className="w-28 h-28 rounded-full bg-bordeaux text-cream flex items-center justify-center font-serif italic text-sm">
                      0{i + 1}
                    </div>
                  </div>
                  <div className="absolute inset-0 ring-1 ring-inset ring-gold/10 pointer-events-none" />
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <div className="max-w-xl">
                  <div className="text-bordeaux uppercase tracking-[0.35em] text-[11px] mb-4">{b.eyebrow}</div>
                  <h3 className="font-serif text-matte text-3xl md:text-5xl leading-[1.1] mb-6 text-balance">
                    {b.title}
                  </h3>
                  <div className="gold-divider mb-6" />
                  <p className="text-matte/70 text-base md:text-lg leading-relaxed font-light">{b.text}</p>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      {/* decorative italic word */}
      <div className="pointer-events-none absolute top-1/2 -right-10 -translate-y-1/2 font-display italic text-bordeaux/5 text-[20rem] leading-none select-none hidden lg:block">
        Cucina
      </div>
    </section>
  );
};

/* ============================================================
   SIGNATURES
============================================================ */
const Signatures = () => {
  return (
    <section id="specialites" className="relative py-28 md:py-40 bg-matte text-cream overflow-hidden">
      <div className="absolute inset-0 grain-overlay" />
      <div className="container-luxury relative z-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16 md:mb-24">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-10 bg-gold/60" />
                <span className="uppercase tracking-[0.4em] text-[11px] text-gold">Spécialités</span>
              </div>
              <h2 className="font-serif text-cream text-balance text-[clamp(2rem,5vw,4.25rem)] leading-[1.05] max-w-3xl">
                Les plats <em className="font-display italic font-light gold-text">signatures</em> de la maison
              </h2>
            </div>
            <p className="text-cream/65 max-w-md text-base leading-relaxed font-light">
              Une sélection des créations les plus aimées par nos hôtes — préparées avec soin,
              à partager comme en famille.
            </p>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {SIGNATURES.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <article className="group relative">
                <div className="relative overflow-hidden aspect-[3/4] bg-matte-700">
                  <img
                    src={s.image}
                    alt={s.title}
                    className="w-full h-full object-cover hover-zoom-img"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-matte via-matte/40 to-transparent opacity-90" />
                  <div className="absolute top-5 left-5 right-5 flex items-start justify-between">
                    <span className="text-[10px] uppercase tracking-[0.35em] text-gold bg-matte/60 backdrop-blur px-3 py-1.5 border border-gold/30">
                      {s.cat}
                    </span>
                    <span className="font-serif text-gold text-lg">{s.price}</span>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="font-serif text-cream text-2xl md:text-[26px] leading-tight mb-2 text-balance">
                      {s.title}
                    </h3>
                    <p className="text-cream/65 text-[13px] leading-relaxed line-clamp-3">
                      {s.desc}
                    </p>
                  </div>
                  <div className="absolute inset-0 ring-1 ring-inset ring-gold/0 group-hover:ring-gold/40 transition-all duration-500" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="text-center mt-16">
            <button
              onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-outline-luxury group"
            >
              Découvrir tout le menu
              <ArrowUpRight className="w-4 h-4 group-hover:rotate-45 transition-transform" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ============================================================
   MENU
============================================================ */
const MenuSection = () => {
  const cats = Object.keys(MENU);
  const [active, setActive] = useState(cats[0]);

  return (
    <section id="menu" className="relative py-28 md:py-40 bg-cream overflow-hidden">
      <div className="container-luxury">
        <Reveal>
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="h-px w-10 bg-bordeaux/40" />
              <span className="uppercase tracking-[0.4em] text-[11px] text-bordeaux">La Carta</span>
              <span className="h-px w-10 bg-bordeaux/40" />
            </div>
            <h2 className="font-serif text-matte text-balance text-[clamp(2rem,5vw,4.25rem)] leading-[1.08]">
              Le menu <em className="font-display italic font-light text-bordeaux">San Marco</em>
            </h2>
            <p className="mt-6 text-matte/65 max-w-xl mx-auto font-light">
              Une carte courte, choisie avec exigence, qui change au fil des saisons.
            </p>
          </div>
        </Reveal>

        {/* Tabs */}
        <Reveal>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-1 mb-14 border-b border-matte/10">
            {cats.map((c) => {
              const Ic = MENU[c].icon;
              const isActive = active === c;
              return (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={`relative px-5 md:px-7 py-4 text-[12px] md:text-[13px] uppercase tracking-[0.25em] transition-colors duration-300 flex items-center gap-2 ${
                    isActive ? 'text-bordeaux' : 'text-matte/55 hover:text-matte'
                  }`}
                >
                  <Ic className="w-3.5 h-3.5" />
                  {c}
                  {isActive && (
                    <motion.span
                      layoutId="menu-underline"
                      className="absolute -bottom-px left-3 right-3 h-[2px] bg-bordeaux"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="grid md:grid-cols-2 gap-x-16 gap-y-8 max-w-5xl mx-auto"
          >
            {MENU[active].items.map((item, i) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="group"
              >
                <div className="flex items-baseline gap-4 mb-1.5">
                  <h4 className="font-serif text-matte text-lg md:text-xl tracking-wide">
                    {item.name}
                  </h4>
                  <div className="flex-1 border-b border-dotted border-matte/25 translate-y-[-4px]" />
                  <span className="font-serif text-bordeaux text-lg md:text-xl number-tick">
                    {item.price}
                  </span>
                </div>
                <p className="text-matte/60 text-sm leading-relaxed font-light pr-12">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        <Reveal>
          <div className="text-center mt-20 text-matte/50 text-xs uppercase tracking-[0.3em]">
            Tous nos plats sont préparés sur place · Allergies ? Demandez à notre équipe
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ============================================================
   GALLERY
============================================================ */
const Gallery = () => {
  const [active, setActive] = useState(null);

  const next = () => setActive((i) => (i === null ? null : (i + 1) % GALLERY.length));
  const prev = () => setActive((i) => (i === null ? null : (i - 1 + GALLERY.length) % GALLERY.length));

  useEffect(() => {
    const onKey = (e) => {
      if (active === null) return;
      if (e.key === 'Escape') setActive(null);
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  return (
    <section id="galerie" className="relative py-28 md:py-40 bg-matte text-cream">
      <div className="container-luxury">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="h-px w-10 bg-gold/60" />
                <span className="uppercase tracking-[0.4em] text-[11px] text-gold">Galerie</span>
              </div>
              <h2 className="font-serif text-cream text-balance text-[clamp(2rem,5vw,4.25rem)] leading-[1.05] max-w-3xl">
                Des <em className="font-display italic font-light gold-text">instants</em> à vivre chez nous
              </h2>
            </div>
            <p className="text-cream/65 max-w-md font-light">
              Atmosphère, plats signatures, dressage : un aperçu de l’expérience San Marco.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 grid-flow-dense auto-rows-[200px] md:auto-rows-[240px] gap-3 md:gap-5">
          {GALLERY.map((g, i) => (
            <motion.button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className={`relative overflow-hidden bg-matte-700 group hover-zoom-wrapper ${g.span || ''}`}
            >
              <img
                src={g.src}
                alt={g.alt}
                className="absolute inset-0 w-full h-full object-cover hover-zoom-img"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-matte/0 group-hover:bg-matte/40 transition-colors duration-500" />
              <div className="absolute inset-0 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <span className="text-cream text-xs uppercase tracking-[0.3em]">{g.alt}</span>
              </div>
              <div className="absolute inset-0 ring-1 ring-inset ring-gold/0 group-hover:ring-gold/30 transition" />
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[80] bg-matte/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-10"
            onClick={() => setActive(null)}
          >
            <button
              onClick={(e) => { e.stopPropagation(); setActive(null); }}
              className="absolute top-6 right-6 text-cream p-2"
              aria-label="Fermer"
            >
              <X className="w-7 h-7" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 md:left-8 text-cream p-3 hover:text-gold transition"
              aria-label="Précédent"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <motion.img
              key={active}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              src={GALLERY[active].src}
              alt={GALLERY[active].alt}
              className="max-h-[85vh] max-w-[90vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 md:right-8 text-cream p-3 hover:text-gold transition"
              aria-label="Suivant"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-cream/70 text-xs uppercase tracking-[0.3em]">
              {String(active + 1).padStart(2, '0')} / {String(GALLERY.length).padStart(2, '0')} — {GALLERY[active].alt}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* ============================================================
   REVIEWS
============================================================ */
const Reviews = () => {
  return (
    <section id="avis" className="relative py-28 md:py-40 bg-bordeaux text-cream overflow-hidden">
      <div className="absolute inset-0 grain-overlay" />
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-matte/30 blur-3xl" />

      <div className="container-luxury relative z-10">
        <Reveal>
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="h-px w-10 bg-gold/60" />
              <span className="uppercase tracking-[0.4em] text-[11px] text-gold">Témoignages</span>
              <span className="h-px w-10 bg-gold/60" />
            </div>
            <h2 className="font-serif text-cream text-balance text-[clamp(2rem,5vw,4.25rem)] leading-[1.08]">
              Ce que nos hôtes <em className="font-display italic font-light gold-text">racontent</em>
            </h2>

            <div className="mt-10 inline-flex items-center gap-5 glass px-7 py-4 rounded-sm">
              <div className="text-left">
                <div className="font-serif text-4xl gold-text leading-none">4.1</div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-cream/70 mt-1">Sur 5</div>
              </div>
              <div className="h-12 w-px bg-gold/30" />
              <div className="text-left">
                <div className="flex gap-1 text-gold mb-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <div className="text-xs text-cream/75">358 avis vérifiés Google</div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-6 md:gap-8 max-w-6xl mx-auto">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} delay={i * 0.1}>
              <article className="relative glass p-8 md:p-10 h-full">
                <Quote className="absolute top-6 right-6 w-10 h-10 text-gold/30" />
                <div className="flex gap-1 text-gold mb-5">
                  {Array.from({ length: r.rating }).map((_, k) => (
                    <Star key={k} className="w-4 h-4 fill-current" />
                  ))}
                  {Array.from({ length: 5 - r.rating }).map((_, k) => (
                    <Star key={`e${k}`} className="w-4 h-4 text-gold/30" />
                  ))}
                </div>
                <p className="text-cream/90 font-display text-xl md:text-[22px] leading-[1.55] mb-8 italic font-light">
                  “{r.text}”
                </p>
                <div className="flex items-center justify-between border-t border-gold/15 pt-5">
                  <div>
                    <div className="font-serif text-cream text-lg">{r.name}</div>
                    <div className="text-[11px] uppercase tracking-[0.25em] text-cream/60 mt-1">
                      {r.date}
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center font-serif text-gold">
                    {r.name.charAt(0)}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   RESERVATION
============================================================ */
const Reservation = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    guests: 2,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const onChange = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.date || !form.time) {
      toast.error('Merci de remplir les champs obligatoires.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur');
      setDone(true);
      toast.success('Demande envoyée ! Nous vous recontactons sous peu.');
    } catch (err) {
      toast.error(err.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const timeSlots = ['12:00', '12:30', '13:00', '13:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];

  return (
    <section id="reservation" className="relative py-28 md:py-40 bg-cream overflow-hidden">
      <div className="container-luxury">
        <Reveal>
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-5">
              <span className="h-px w-10 bg-bordeaux/40" />
              <span className="uppercase tracking-[0.4em] text-[11px] text-bordeaux">Réservation</span>
              <span className="h-px w-10 bg-bordeaux/40" />
            </div>
            <h2 className="font-serif text-matte text-balance text-[clamp(2rem,5vw,4.25rem)] leading-[1.08]">
              Réservez votre <em className="font-display italic font-light text-bordeaux">table</em>
            </h2>
            <p className="mt-6 text-matte/65 max-w-xl mx-auto font-light">
              Pour un déjeuner d&apos;affaires, un dîner romantique ou en famille — nous serons ravis de vous accueillir.
            </p>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-5 gap-10 lg:gap-16 max-w-7xl mx-auto">
          {/* Info column */}
          <Reveal className="lg:col-span-2">
            <div className="bg-matte text-cream p-8 md:p-10 relative overflow-hidden h-full">
              <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-bordeaux/30 blur-3xl" />
              <div className="relative z-10 space-y-10">
                <div>
                  <div className="text-gold uppercase tracking-[0.35em] text-[11px] mb-3">Nous trouver</div>
                  <h3 className="font-serif text-2xl md:text-3xl text-cream leading-tight mb-4">
                    Ristorante San Marco
                  </h3>
                  <div className="gold-divider mb-5" />
                </div>

                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <MapPin className="w-5 h-5 text-gold mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.3em] text-cream/55 mb-1">Adresse</div>
                      <div className="text-cream/90 font-light">3 et 5 Rue des Augustins<br />76000 Rouen, France</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Phone className="w-5 h-5 text-gold mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.3em] text-cream/55 mb-1">Téléphone</div>
                      <a href="tel:+33235154252" className="block text-cream/90 hover:text-gold transition font-light">02 35 15 42 52</a>
                      <a href="tel:+33650717889" className="block text-cream/90 hover:text-gold transition font-light">06 50 71 78 89</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Instagram className="w-5 h-5 text-gold mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.3em] text-cream/55 mb-1">Instagram</div>
                      <a
                        href="https://instagram.com/sanmarcorouen"
                        target="_blank"
                        rel="noreferrer"
                        className="text-cream/90 hover:text-gold transition font-light"
                      >
                        @sanmarcorouen
                      </a>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <Clock className="w-4 h-4 text-gold" />
                    <span className="text-[10px] uppercase tracking-[0.3em] text-cream/55">Horaires</span>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {HOURS.map((h) => (
                      <li key={h.day} className="flex items-center justify-between border-b border-gold/10 pb-2 last:border-0">
                        <span className={`${h.closed ? 'text-cream/40' : 'text-cream/85'} font-light`}>{h.day}</span>
                        <span className={`${h.closed ? 'text-bordeaux-300 italic' : 'text-gold/90'} text-[13px] font-light tracking-wider`}>
                          {h.slots}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Form column */}
          <Reveal delay={0.1} className="lg:col-span-3">
            <div className="bg-cream-50 border border-matte/10 p-8 md:p-12 luxury-shadow">
              <AnimatePresence mode="wait">
                {!done ? (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={submit}
                    className="space-y-6"
                  >
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                          Nom complet *
                        </Label>
                        <Input
                          value={form.name}
                          onChange={onChange('name')}
                          placeholder="Votre nom"
                          className="border-matte/20 rounded-none bg-transparent h-12 focus-visible:ring-bordeaux focus-visible:ring-offset-0"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                          Téléphone *
                        </Label>
                        <Input
                          value={form.phone}
                          onChange={onChange('phone')}
                          placeholder="06 00 00 00 00"
                          type="tel"
                          className="border-matte/20 rounded-none bg-transparent h-12 focus-visible:ring-bordeaux focus-visible:ring-offset-0"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                        Email
                      </Label>
                      <Input
                        value={form.email}
                        onChange={onChange('email')}
                        placeholder="votre@email.fr"
                        type="email"
                        className="border-matte/20 rounded-none bg-transparent h-12 focus-visible:ring-bordeaux focus-visible:ring-offset-0"
                      />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-5">
                      <div>
                        <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                          Date *
                        </Label>
                        <Input
                          value={form.date}
                          onChange={onChange('date')}
                          type="date"
                          min={today}
                          className="border-matte/20 rounded-none bg-transparent h-12 focus-visible:ring-bordeaux focus-visible:ring-offset-0"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                          Heure *
                        </Label>
                        <select
                          value={form.time}
                          onChange={onChange('time')}
                          required
                          className="w-full h-12 px-3 bg-transparent border border-matte/20 text-matte text-sm focus:outline-none focus:ring-1 focus:ring-bordeaux"
                        >
                          <option value="">Choisir...</option>
                          {timeSlots.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                          Convives *
                        </Label>
                        <select
                          value={form.guests}
                          onChange={onChange('guests')}
                          className="w-full h-12 px-3 bg-transparent border border-matte/20 text-matte text-sm focus:outline-none focus:ring-1 focus:ring-bordeaux"
                        >
                          {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                            <option key={n} value={n}>{n} {n>1?'personnes':'personne'}</option>
                          ))}
                          <option value={12}>10+ personnes</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-[11px] uppercase tracking-[0.3em] text-matte/70 mb-2 block">
                        Demandes particulières
                      </Label>
                      <Textarea
                        value={form.notes}
                        onChange={onChange('notes')}
                        placeholder="Allergies, occasion spéciale, demande particulière..."
                        className="border-matte/20 rounded-none bg-transparent min-h-[110px] focus-visible:ring-bordeaux focus-visible:ring-offset-0"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary-luxury w-full sm:w-auto group disabled:opacity-60"
                    >
                      {submitting ? 'Envoi en cours...' : 'Confirmer ma réservation'}
                      <Send className="w-4 h-4" />
                    </button>

                    <p className="text-[11px] text-matte/50 leading-relaxed">
                      Votre demande sera confirmée par téléphone sous 24h. Pour les groupes de 10
                      personnes et plus, merci d&apos;appeler directement le restaurant.
                    </p>
                  </motion.form>
                ) : (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-10 text-center"
                  >
                    <div className="w-16 h-16 mx-auto rounded-full bg-bordeaux/10 flex items-center justify-center mb-5">
                      <Check className="w-8 h-8 text-bordeaux" />
                    </div>
                    <h3 className="font-serif text-3xl text-matte mb-3">Grazie mille, {form.name.split(' ')[0]} !</h3>
                    <p className="text-matte/65 max-w-md mx-auto font-light leading-relaxed">
                      Votre demande de réservation pour <strong>{form.guests} {form.guests>1?'personnes':'personne'}</strong>
                      {' '}le <strong>{form.date}</strong> à <strong>{form.time}</strong> nous est bien parvenue.
                      <br />Nous vous recontactons très prochainement pour confirmer.
                    </p>
                    <button
                      onClick={() => { setDone(false); setForm({ name: '', email: '', phone: '', date: '', time: '', guests: 2, notes: '' }); }}
                      className="mt-8 text-bordeaux text-sm uppercase tracking-[0.3em] hover:underline"
                    >
                      Nouvelle réservation
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        {/* Map */}
        <Reveal delay={0.2}>
          <div className="mt-20 relative overflow-hidden border border-matte/10 luxury-shadow">
            <iframe
              title="Ristorante San Marco — Rouen"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2604.7!2d1.0974065!3d49.4379281!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e0de7ef7bb7e0d%3A0xe8156aaf23120a52!2sRistorante%20San%20Marco!5e0!3m2!1sfr!2sfr!4v1700000000000!5m2!1sfr!2sfr"
              width="100%"
              height="450"
              style={{ border: 0, filter: 'grayscale(40%) contrast(0.95)' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ============================================================
   FOOTER
============================================================ */
const Footer = () => {
  return (
    <footer className="relative bg-matte text-cream pt-24 pb-10 overflow-hidden">
      <div className="absolute inset-0 grain-overlay" />
      <div className="container-luxury relative z-10">
        <div className="grid md:grid-cols-4 gap-10 md:gap-16 mb-16">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full border border-gold/60 flex items-center justify-center">
                <span className="font-serif italic text-gold text-xl">S</span>
              </div>
              <div>
                <div className="font-serif text-2xl tracking-wider">San Marco</div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-gold/70">Ristorante · Rouen</div>
              </div>
            </div>
            <p className="text-cream/60 max-w-md font-light leading-relaxed">
              Une trattoria italienne authentique au cœur de Rouen. Pizzas au feu de bois,
              pâtes fraîches et accueil chaleureux depuis plus de dix ans.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://instagram.com/sanmarcorouen"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-matte transition-all duration-500"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="tel:+33235154252"
                className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-matte transition-all duration-500"
                aria-label="Téléphone"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Nav */}
          <div>
            <div className="text-gold uppercase tracking-[0.3em] text-[11px] mb-5">Navigation</div>
            <ul className="space-y-3 text-sm text-cream/70 font-light">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => document.getElementById(l.id)?.scrollIntoView({ behavior: 'smooth' })}
                    className="hover:text-gold transition"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <div className="text-gold uppercase tracking-[0.3em] text-[11px] mb-5">Contact</div>
            <ul className="space-y-3 text-sm text-cream/70 font-light">
              <li>3 et 5 Rue des Augustins<br />76000 Rouen</li>
              <li><a href="tel:+33235154252" className="hover:text-gold transition">02 35 15 42 52</a></li>
              <li><a href="tel:+33650717889" className="hover:text-gold transition">06 50 71 78 89</a></li>
              <li><a href="https://instagram.com/sanmarcorouen" target="_blank" rel="noreferrer" className="hover:text-gold transition">@sanmarcorouen</a></li>
            </ul>
          </div>
        </div>

        {/* Big italic mark */}
        <div className="border-t border-gold/15 pt-12">
          <div className="font-display italic gold-text text-center text-[clamp(3rem,12vw,11rem)] leading-none tracking-tight select-none">
            San Marco
          </div>
        </div>

        <div className="mt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs text-cream/40 uppercase tracking-[0.25em]">
          <div>© {new Date().getFullYear()} Ristorante San Marco — Tous droits réservés</div>
          <div className="flex items-center gap-4">
            <span>Rouen · France</span>
            <span className="text-gold">✦</span>
            <span>Cucina Italiana</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

/* ============================================================
   APP
============================================================ */
function App() {
  const goTo = (id) => () => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="bg-cream text-matte overflow-x-hidden">
      <Nav onReserveClick={goTo('reservation')} />
      <Hero onReserveClick={goTo('reservation')} onMenuClick={goTo('menu')} />
      <Marquee />
      <Story />
      <Signatures />
      <MenuSection />
      <Gallery />
      <Reviews />
      <Reservation />
      <Footer />
    </main>
  );
}

export default App;
