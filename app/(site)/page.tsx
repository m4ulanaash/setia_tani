import { client } from "@/sanity/lib/client";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Products from "@/components/sections/Products";
import Articles from "@/components/sections/Articles";
import Cta from "@/components/sections/Cta";
import type { ArticleItem, ProductItem } from "@/types/content";

export const revalidate = 60; // Revalidate every 60 seconds

const PRODUCT_QUERY = `*[_type == "product"] | order(_createdAt desc) {
  name, price, image, linkWA
}`;

const ARTICLE_QUERY = `*[_type == "article"] | order(_createdAt desc) {
  title, publisher, image, link
}`;

export default async function Home() {
  // Sanity is an external service, so a temporary network outage should not
  // prevent the rest of the landing page from rendering.
  const [productsResult, articlesResult] = await Promise.allSettled([
    client.fetch<ProductItem[]>(PRODUCT_QUERY),
    client.fetch<ArticleItem[]>(ARTICLE_QUERY),
  ]);
  const products = productsResult.status === "fulfilled" ? productsResult.value : [];
  const articles = articlesResult.status === "fulfilled" ? articlesResult.value : [];

  return (
    <main className="flex flex-col items-center w-full overflow-x-hidden">
      <Hero />
      <About />
      <Products products={products} />
      <Articles articles={articles} />
      <Cta />
    </main>
  );
}
