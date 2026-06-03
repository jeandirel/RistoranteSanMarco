import { Playfair_Display, Inter, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

export const metadata = {
  title: 'Ristorante San Marco — Restaurant Italien à Rouen | Pizzas & Pâtes Authentiques',
  description:
    'Ristorante San Marco — Restaurant italien à Rouen. Pizzas au feu de bois, pâtes fraîches, plats traditionnels italiens. 3 et 5 Rue des Augustins, 76000 Rouen. Réservations : 02 35 15 42 52.',
  keywords: [
    'restaurant italien Rouen',
    'pizza Rouen',
    'restaurant italien Saint-Marc Rouen',
    'pâtes italiennes Rouen',
    'Ristorante San Marco',
    'pizzeria Rouen',
    'cuisine italienne Rouen',
    'restaurant Augustins Rouen',
  ],
  authors: [{ name: 'Ristorante San Marco' }],
  openGraph: {
    title: 'Ristorante San Marco — Restaurant Italien à Rouen',
    description:
      'Pizzas au feu de bois, pâtes fraîches et plats traditionnels italiens au cœur de Rouen.',
    type: 'website',
    locale: 'fr_FR',
    siteName: 'Ristorante San Marco',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ristorante San Marco — Rouen',
    description: 'Cuisine italienne authentique au cœur de Rouen.',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#7B0F16',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable} ${cormorant.variable}`}>
      <head>
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%237B0F16'/%3E%3Ctext x='50' y='68' font-family='Georgia' font-size='60' fill='%23D4A373' text-anchor='middle' font-style='italic'%3ES%3C/text%3E%3C/svg%3E" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Restaurant',
              name: 'Ristorante San Marco',
              image: 'https://images.pexels.com/photos/14295998/pexels-photo-14295998.jpeg',
              servesCuisine: ['Italian', 'Pizza', 'Pasta'],
              priceRange: '10€ – 20€',
              address: {
                '@type': 'PostalAddress',
                streetAddress: '3 et 5 Rue des Augustins',
                addressLocality: 'Rouen',
                postalCode: '76000',
                addressCountry: 'FR',
              },
              telephone: '+33235154252',
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.1',
                reviewCount: '358',
              },
              openingHoursSpecification: [
                { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday'], opens: '11:30', closes: '22:00' },
                { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Friday', opens: '11:30', closes: '23:00' },
                { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '12:00', closes: '23:00' },
              ],
            }),
          }}
        />
      </head>
      <body className="antialiased">
        {children}
        <Toaster position="top-center" theme="dark" />
      </body>
    </html>
  );
}
