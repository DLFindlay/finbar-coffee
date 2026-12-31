/**
 * Per-locale overrides for the flavor-brew finder's own enumerable content: the flavor group
 * labels/notes and the taste-dial labels/hints from flavor-brew.ts. Same "missing falls back to
 * English" convention as BREW_METHOD_I18N in i18n-brew-methods.ts, and kept in its own file for the
 * same reason flavor-brew.ts gives: no Astro imports, so `node --test` can run it directly.
 */
import type { Locale } from './i18n';
import type { FlavorGroupId, Taste } from './flavor-brew';

type FlavorGroupText = { label: string; notes: string[] };

export const FLAVOR_GROUP_I18N: Record<Locale, Partial<Record<FlavorGroupId, FlavorGroupText>>> = {
  es: {
    citrus: { label: 'Cítrico y ácido', notes: ['Limón', 'Lima', 'Pomelo', 'Naranja'] },
    floral: { label: 'Floral', notes: ['Jazmín', 'Bergamota', 'Rosa', 'Lavanda'] },
    'red-fruit': { label: 'Fruta roja', notes: ['Cereza', 'Baya roja', 'Arándano rojo', 'Granada'] },
    tropical: { label: 'Tropical', notes: ['Mango', 'Piña', 'Maracuyá', 'Melón'] },
    caramel: { label: 'Dulce y caramelo', notes: ['Caramelo', 'Azúcar moreno', 'Miel', 'Vainilla'] },
    cocoa: { label: 'Cacao y frutos secos', notes: ['Chocolate', 'Cacao', 'Avellana', 'Almendra'] },
    earthy: { label: 'Terroso y especiado', notes: ['Tabaco', 'Cedro', 'Clavo', 'Melaza'] },
  },
  de: {
    citrus: { label: 'Zitrus & Säure', notes: ['Zitrone', 'Limette', 'Grapefruit', 'Orange'] },
    floral: { label: 'Blumig', notes: ['Jasmin', 'Bergamotte', 'Rose', 'Lavendel'] },
    'red-fruit': { label: 'Rote Frucht', notes: ['Kirsche', 'Rote Beere', 'Preiselbeere', 'Granatapfel'] },
    tropical: { label: 'Tropisch', notes: ['Mango', 'Ananas', 'Passionsfrucht', 'Melone'] },
    caramel: { label: 'Süß & Karamell', notes: ['Karamell', 'Brauner Zucker', 'Honig', 'Vanille'] },
    cocoa: { label: 'Kakao & nussig', notes: ['Schokolade', 'Kakao', 'Haselnuss', 'Mandel'] },
    earthy: { label: 'Erdig & würzig', notes: ['Tabak', 'Zeder', 'Nelke', 'Melasse'] },
  },
  fr: {
    citrus: { label: 'Agrumes et acidité', notes: ['Citron', 'Citron vert', 'Pamplemousse', 'Orange'] },
    floral: { label: 'Floral', notes: ['Jasmin', 'Bergamote', 'Rose', 'Lavande'] },
    'red-fruit': { label: 'Fruits rouges', notes: ['Cerise', 'Baie rouge', 'Canneberge', 'Grenade'] },
    tropical: { label: 'Tropical', notes: ['Mangue', 'Ananas', 'Fruit de la passion', 'Melon'] },
    caramel: { label: 'Doux et caramel', notes: ['Caramel', 'Sucre roux', 'Miel', 'Vanille'] },
    cocoa: { label: 'Cacao et noisette', notes: ['Chocolat', 'Cacao', 'Noisette', 'Amande'] },
    earthy: { label: 'Terreux et épicé', notes: ['Tabac', 'Cèdre', 'Clou de girofle', 'Mélasse'] },
  },
};

export const TASTE_I18N: Record<Locale, Partial<Record<Taste, { label: string; hint: string }>>> = {
  es: {
    bright: { label: 'Brillante y afrutado', hint: 'Más acidez, más claridad' },
    balanced: { label: 'Equilibrado', hint: 'Los valores típicos del propio método' },
    sweet: { label: 'Dulce y con cuerpo', hint: 'Más redondo, más peso en boca' },
  },
  de: {
    bright: { label: 'Spritzig & fruchtig', hint: 'Mehr Säure, mehr Klarheit' },
    balanced: { label: 'Ausgewogen', hint: 'Die eigenen typischen Werte der Methode' },
    sweet: { label: 'Süß & vollmundig', hint: 'Runder, schwereres Mundgefühl' },
  },
  fr: {
    bright: { label: 'Vif et fruité', hint: "Plus d'acidité, plus de clarté" },
    balanced: { label: 'Équilibré', hint: 'Les valeurs typiques propres à la méthode' },
    sweet: { label: 'Doux et corsé', hint: 'Plus rond, plus de corps en bouche' },
  },
};
