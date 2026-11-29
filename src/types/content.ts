/**
 * Tipe data konten dari Sanity CMS.
 *
 * Bentuknya mengikuti query di `app/(site)/page.tsx`. Kalau query diubah,
 * tipe di sini juga harus ikut diubah.
 */
import type { SanityImageSource } from "@sanity/image-url";

export interface ProductItem {
  name: string;
  price: string;
  image?: SanityImageSource | null;
  linkWA?: string | null;
}

export interface ArticleItem {
  title: string;
  publisher: string;
  image?: SanityImageSource | null;
  link: string;
}
