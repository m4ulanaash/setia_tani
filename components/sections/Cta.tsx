export default function Cta() {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-16 mb-24">
      <div className="w-full bg-gradient-to-r from-primary-teal to-primary-dark rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl shadow-teal-900/20">
        <div className="absolute top-0 left-0 w-full h-full bg-white opacity-5"></div>

        <div className="relative z-10 flex flex-col items-center max-w-4xl mx-auto gap-8">
          <h2 className="text-4xl md:text-5xl font-bold text-white font-heading tracking-tight">
            Dukung Produk Lokal Mulai Hari Ini
          </h2>
          <p className="text-lg md:text-xl text-[#8FF3F2] max-w-2xl">
            Setiap pembelian produk SETIA berkontribusi langsung pada
            kesejahteraan keluarga petani lokal dan kesehatan keluarga Anda.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <a
              href="https://wa.me/6285776571945"
              target="_blank"
              rel="noopener noreferrer"
              className="group px-8 md:px-10 py-4 md:py-5 rounded-2xl border-2 border-white/40 text-white font-black text-lg hover:bg-white hover:text-primary-teal transition-all flex justify-center items-center gap-3 shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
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
              className="group px-8 md:px-10 py-4 md:py-5 rounded-2xl border-2 border-white/40 text-white font-black text-lg hover:bg-white hover:text-primary-teal transition-all flex justify-center items-center gap-3 shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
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
      </div>
    </section>
  );
}
