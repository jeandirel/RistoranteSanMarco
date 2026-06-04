export const metadata = {
  title: 'Blog San Marco — Photos, coulisses et posts clients',
  description:
    'Le blog du Ristorante San Marco à Rouen avec les vraies photos du restaurant, les coulisses de la cuisine italienne et les posts des clients.',
  openGraph: {
    title: 'Blog San Marco — Ristorante San Marco Rouen',
    description: 'Photos réelles du restaurant, journal de table et posts clients.',
    type: 'website',
    locale: 'fr_FR',
    siteName: 'Ristorante San Marco',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog San Marco — Rouen',
    description: 'Photos, coulisses et posts clients du Ristorante San Marco.',
  },
};

export default function BlogLayout({ children }) {
  return children;
}
