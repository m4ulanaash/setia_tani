import CarouselWrapper from "@/components/CarouselWrapper";
import { urlFor } from "@/sanity/lib/image";
import type { ProductItem } from "@/types/content";

interface ProductsProps {
  products: ProductItem[];
}

export default function Products({ products }: ProductsProps) {
  return (
    <section
      id="produk"
      className="w-full bg-white py-24 border-t border-slate-50"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-primary-teal font-heading mb-4 tracking-tight">
              Produk Pilihan Kami
            </h2>
            <p className="text-lg text-slate-600">
              Hadirkan kelezatan lokal yang sehat untuk meja makan Anda.
            </p>
          </div>
          <a
            href="#produk"
            className="group text-accent-blue font-bold text-lg hover:text-primary-teal flex items-center gap-2 transition-colors"
          >
            Lihat Semua Produk
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform group-hover:translate-x-1"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>

        <CarouselWrapper>
          {products.map((product, idx) => (
            <div
              key={idx}
              className="snap-start flex-none w-[80vw] sm:w-[260px] lg:w-[270px] bg-white rounded-3xl p-4 border border-slate-100 shadow-sm hover:shadow-xl transition-shadow flex flex-col self-stretch"
            >
              <div className="w-full h-48 bg-slate-100 rounded-2xl mb-5 flex items-center justify-center text-slate-400 text-sm overflow-hidden relative">
                {product.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urlFor(product.image).url()}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  "[ Gambar Produk ]"
                )}
              </div>
              <div className="flex-1 flex flex-col">
                <h4 className="text-lg font-bold text-slate-900 mb-2 font-body leading-snug">
                  {product.name}
                </h4>
                <p className="text-xl font-black text-accent-blue mb-4">
                  {product.price}
                </p>
                <div className="mt-auto">
                  <a
                    href={
                      product.linkWA ||
                      `https://wa.me/6285776571945?text=Halo,%20saya%20tertarik%20dengan%20${encodeURIComponent(product.name)}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-full py-3.5 bg-[#25D366]/10 text-[#25D366] rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#25D366] hover:text-white transition-colors shadow-sm"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-transform group-hover:scale-110"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    Pesan via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ))}
        </CarouselWrapper>
      </div>
    </section>
  );
}
