import CarouselWrapper from "@/components/CarouselWrapper";
import { urlFor } from "@/sanity/lib/image";
import type { ArticleItem } from "@/types/content";

interface ArticlesProps {
  articles: ArticleItem[];
}

export default function Articles({ articles }: ArticlesProps) {
  return (
    <section
      id="kegiatan"
      className="w-full py-24 bg-white border-t border-slate-50"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col items-center">
        <div className="text-center mb-16 max-w-2xl">
          <h2 className="text-4xl md:text-5xl font-bold text-[#004D4D] font-heading mb-4 tracking-tight">
            Kegiatan &amp; Liputan
          </h2>
          <p className="text-slate-600 text-lg">
            Langkah kami dalam memberdayakan komunitas dan inovasi pangan.
          </p>
        </div>

        <CarouselWrapper>
          {articles.map((article, idx) => (
            <a
              key={idx}
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="snap-start flex-none w-[85vw] sm:w-[350px] lg:w-[350px] bg-white rounded-3xl border border-teal-50 shadow-sm overflow-hidden group cursor-pointer hover:shadow-lg transition-all flex flex-col hover:-translate-y-1 self-stretch"
            >
              <div className="h-48 bg-slate-100 w-full overflow-hidden flex items-center justify-center text-slate-400 text-sm">
                {article.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={urlFor(article.image).url()}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  "[ Gambar Liputan ]"
                )}
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="inline-flex self-start px-3 py-1 rounded-md bg-teal-50 text-[#0D9488] border border-teal-100 text-[10px] font-bold mb-4 uppercase tracking-wider">
                  Liputan Media
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading mb-3 group-hover:text-primary-teal transition-colors line-clamp-3">
                  {article.title}
                </h3>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                  <p className="text-slate-500 text-sm font-medium">
                    {article.publisher}
                  </p>
                  <span className="text-primary-teal font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                    Baca{" "}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </a>
          ))}
        </CarouselWrapper>
      </div>
    </section>
  );
}
