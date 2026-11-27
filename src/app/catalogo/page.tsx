import type { Metadata } from 'next';
import { CatalogView } from '../../components/CatalogView';

export const metadata: Metadata = {
  title: 'Catálogo | Fútbol en la Piel',
  description:
    'Explorá la colección 2026 de Fútbol en la Piel: camisetas oficiales, indumentaria de entrenamiento y accesorios técnicos con envíos a todo Uruguay.',
};

export default function CatalogoPage() {
  return <CatalogView />;
}
