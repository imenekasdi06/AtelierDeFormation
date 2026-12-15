export interface RealPhoto {
  src: string;
  alt: string;
  credit: string;
  creditHref: string;
}

const unsplash = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=85`;

export const REAL_PHOTOS = {
  workshop: {
    src: unsplash('photo-1684259498917-b0cde0133e14'),
    alt: 'Apprenantes concentrées autour de machines à coudre dans un atelier lumineux',
    credit: 'Unsplash · atelier couture',
    creditHref: 'https://unsplash.com/s/photos/sewing-class',
  },
  studio: {
    src: unsplash('photo-1753162659747-897740da083e'),
    alt: 'Une couturière travaille sur une machine dans son atelier',
    credit: 'Vitaly Gariev · Unsplash',
    creditHref: 'https://unsplash.com/photos/a-seamstress-works-on-designs-in-her-studio-pHFgs0oihAc',
  },
  hair: {
    src: unsplash('photo-1647462742006-adc8b77b52d2'),
    alt: 'Une coiffeuse coupe les cheveux de sa cliente',
    credit: 'Gabriela · Unsplash',
    creditHref: 'https://unsplash.com/photos/a-woman-cutting-another-womans-hair-with-a-pair-of-scissors-8CLerODobnc',
  },
  beauty: {
    src: unsplash('photo-1758613653858-a6edc4b690b4'),
    alt: 'Une maquilleuse prépare une cliente en studio',
    credit: 'Vitaly Gariev · Unsplash',
    creditHref: 'https://unsplash.com/photos/makeup-artist-applying-makeup-to-a-young-woman-kzc3Vt_H1Do',
  },
  pastry: {
    src: unsplash('photo-1564329298022-58a5dbaa68ed'),
    alt: 'Gâteau artisanal éclairé par la lumière naturelle',
    credit: 'Bruno Oliveira · Unsplash',
    creditHref: 'https://unsplash.com/photos/baked-pastry-5lKSHTKnarQ',
  },
  web: {
    src: unsplash('photo-1782898669223-ab17b600d486'),
    alt: 'Des mains travaillent sur un ordinateur affichant une interface web',
    credit: 'Rodrigo Rodrigues · Unsplash',
    creditHref: 'https://unsplash.com/photos/hands-typing-on-a-laptop-displaying-a-web-interface-Mj5UQAVGV10',
  },
  design: {
    src: unsplash('photo-1776278806688-64ef6a7e2cc5'),
    alt: 'Une personne conçoit une interface sur un ordinateur portable',
    credit: 'Compagnons · Unsplash',
    creditHref: 'https://unsplash.com/photos/person-designing-on-a-laptop-computer-screen--7oi_5uJPC4',
  },
  sewing: {
    src: unsplash('photo-1731644139982-b75487df663e'),
    alt: 'Une femme utilise une machine à coudre dans son atelier',
    credit: 'Unsplash · couture',
    creditHref: 'https://unsplash.com/s/photos/sewing-workshop',
  },
} satisfies Record<string, RealPhoto>;
