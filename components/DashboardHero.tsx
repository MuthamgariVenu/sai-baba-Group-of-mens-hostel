export default function DashboardHero() {
  return (
    <section>
      {/* HERO with real image background */}
      <div className="relative min-h-[88vw] sm:min-h-[420px] flex flex-col justify-end overflow-hidden">
        <img
          src="/images/p1.jpg"
          alt="Sai Baba PG"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20" />

        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20">
            <img src="/logo/sb-pgs-logo.png" alt="Logo" className="w-6 h-6 rounded-md object-contain bg-white p-0.5" />
            <span className="text-white text-xs font-semibold">Sai Baba Men's PG</span>
          </div>
          <span className="bg-yellow-400 text-gray-900 text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
            ⭐ 4.8 Rated
          </span>
        </div>

        {/* Hero content */}
        <div className="relative z-10 px-5 pb-6 pt-16">
          <p className="text-white/60 text-[11px] font-semibold tracking-widest uppercase mb-2">
            Hyderabad's Trusted PG
          </p>
          <h1 className="text-[2.2rem] sm:text-5xl font-black text-white leading-[1.1]">
            Sai Baba<br />Men's Living
          </h1>
          <p className="text-white/70 text-sm mt-2.5 leading-relaxed">
            Safe, elegant & premium PG living exclusively designed for men
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            {["Clean Rooms", "Home Food", "Prime Locations", "24/7 Security"].map((f) => (
              <span key={f}
                className="text-xs text-white bg-white/15 backdrop-blur-sm border border-white/25 px-3 py-1 rounded-full">
                ✓ {f}
              </span>
            ))}
          </div>

          <div className="flex gap-3 mt-5">
            <a href="tel:8978499854"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl
                         bg-white text-gray-900 font-bold text-sm shadow-xl active:scale-95 transition">
              📞 Call Now
            </a>
            <a href="https://wa.me/918978499854" target="_blank" rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl
                         bg-green-500 text-white font-bold text-sm shadow-xl active:scale-95 transition">
              💬 WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-gradient-to-r from-[#1e1d6a] to-[#2f2a8f] px-4 py-4">
        <div className="flex justify-around max-w-lg mx-auto">
          {[
            { num: "3+", label: "Locations" },
            { num: "500+", label: "Residents" },
            { num: "4.8★", label: "Rating" },
            { num: "5yr", label: "Experience" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-white font-black text-xl leading-none">{s.num}</div>
              <div className="text-white/55 text-[10px] mt-1 tracking-wide">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
