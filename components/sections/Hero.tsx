import Image from "next/image";

export default function Hero() {
  return (
    <section
      id="beranda"
      className="relative w-full max-w-7xl mx-auto px-6 lg:px-12 pt-8 lg:pt-12 pb-16 lg:pb-24 flex flex-col lg:flex-row items-center justify-between min-h-[75vh] gap-12"
    >
      {/* Decorative Background Elements */}
      <div className="absolute right-0 top-0 w-2/3 h-full bg-gradient-to-l from-[#90CDFD]/20 to-transparent rounded-bl-[200px] -z-10 blur-2xl"></div>
      <div className="absolute -left-16 -top-16 w-96 h-96 bg-[#99F6E4]/20 blur-[64px] rounded-full -z-10"></div>

      {/* Left Content */}
      <div className="flex flex-col items-start w-full lg:w-1/2 relative z-10">
        <div className="flex items-center gap-3 px-4 py-2 bg-[#90CDFD]/30 rounded-full mb-6">
          <span className="w-2.5 h-2.5 rounded-full bg-accent-blue"></span>
          <span className="text-xs font-bold text-accent-blue tracking-wide">
            100% Produk Indonesia
          </span>
        </div>

        <h1 className="text-7xl md:text-[100px] lg:text-[130px] font-black text-primary-teal font-heading leading-none mb-6">
          SETIA
        </h1>

        <p className="text-lg md:text-xl lg:text-2xl text-slate-700 leading-relaxed mb-10 max-w-lg">
          Dari bahan alami menjadi produk bernilai tinggi untuk keluarga
          Indonesia. Nikmati kebaikan alam dalam setiap gigitan.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href="https://wa.me/6285776571945"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-8 py-4 border-2 border-primary-teal text-primary-teal bg-white rounded-xl font-bold hover:bg-primary-teal hover:text-white transition-all shadow-sm"
          >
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
              className="transition-transform group-hover:scale-110"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            WhatsApp
          </a>
          <a
            href="https://www.instagram.com/official__setia?igsh=aW9sczhibWFwczY4"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-8 py-4 border-2 border-primary-teal text-primary-teal bg-white rounded-xl font-bold hover:bg-primary-teal hover:text-white transition-all shadow-sm"
          >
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
              className="transition-transform group-hover:scale-110"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
            </svg>
            Instagram
          </a>
        </div>
      </div>

      {/* Right Content - Giant Logo */}
      <div className="w-full lg:w-1/2 flex justify-center lg:justify-end relative z-10">
        <div className="relative w-full max-w-[320px] md:max-w-[450px] lg:max-w-[600px] aspect-square">
          <Image
            src="/images/logo-setia-tani.png"
            alt="Logo Setia Tani"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain drop-shadow-[0_20px_50px_rgba(0,103,103,0.3)] hover:scale-105 transition-transform duration-700"
            priority
          />
        </div>
      </div>
    </section>
  );
}
