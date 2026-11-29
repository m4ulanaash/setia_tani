const FEATURES = [
  {
    title: "Bahan Lokal",
    desc: "Menggunakan singkong pilihan langsung dari petani lokal Indonesia.",
    iconBg: "bg-gradient-to-br from-primary-teal to-primary-dark",
    iconColor: "text-white",
    iconPath:
      "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
  },
  {
    title: "Lebih Sehat",
    desc: "Alternatif tepung gluten-free yang kaya nutrisi dan rendah glikemik.",
    iconBg: "bg-[#90CDFD]",
    iconColor: "text-[#004D4D]",
    iconPath:
      "M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z",
  },
  {
    title: "Produk Lokal",
    desc: "Dukungan nyata untuk ekosistem UMKM Indonesia yang berkelanjutan.",
    iconBg: "bg-gradient-to-br from-primary-teal to-primary-dark",
    iconColor: "text-white",
    iconPath:
      "M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Zm0 0 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9M12 3v6",
  },
  {
    title: "Higienis",
    desc: "Proses produksi terstandarisasi untuk menjamin kualitas terbaik.",
    iconBg: "bg-[#90CDFD]",
    iconColor: "text-[#004D4D]",
    iconPath: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-4",
  },
];

export default function About() {
  return (
    <section
      id="tentang"
      className="relative w-full py-24 bg-cover bg-center"
      style={{ backgroundImage: "url('/images/bg-tentang-kami.webp')" }}
    >
      {/* Overlay agar teks bisa terbaca jelas di atas gambar */}
      <div className="absolute inset-0 bg-white/85 backdrop-blur-[3px] z-0"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* Tentang Kami Text */}
        <div className="mb-24 max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-bold text-primary-teal font-heading mb-8 tracking-tight leading-tight">
            Tentang Kami
          </h2>
          <p className="text-lg md:text-xl text-slate-600 leading-relaxed text-justify">
            Berawal dari dedikasi Pak Ujang dan semangat petani di Desa
            Cikarawang pada tahun 2008, Kelompok Tani Setia telah bertransformasi
            dari sekadar pembudidaya singkong menjadi pelopor pengolahan tepung
            mocaf (modified cassava flour) yang inovatif. Sejak mendapatkan
            pelatihan strategis pada tahun 2015, kami berkomitmen untuk
            meningkatkan nilai jual potensi lokal melalui produk turunan yang
            sehat, seperti mie mocaf dan berbagai bahan ramah lingkungan
            lainnya. Lebih dari sekadar bisnis, misi utama kami adalah
            memperkuat ekonomi desa dengan menciptakan lapangan kerja, mengasah
            keterampilan masyarakat, serta menghadirkan solusi pangan alternatif
            yang berkualitas bagi konsumen luas.
          </p>
        </div>

        <h2 className="text-3xl md:text-4xl font-bold text-primary-teal font-heading mb-12 tracking-tight">
          Keunggulan Kami
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="bg-bg-card p-8 rounded-3xl shadow-sm hover:shadow-md transition-all border border-transparent hover:border-teal-100 group"
            >
              <div
                className={`w-14 h-14 rounded-xl ${feature.iconBg} ${feature.iconColor} flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={feature.iconPath} />
                </svg>
              </div>
              <h3 className="text-2xl font-semibold text-primary-teal font-heading mb-4">
                {feature.title}
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
