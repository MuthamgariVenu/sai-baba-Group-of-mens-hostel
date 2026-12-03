import DashboardHero from "@/components/DashboardHero";
import PlatinumCategories from "@/components/PlatinumCategories";
import Footer from "@/components/Footer";
import { getBranches } from "@/lib/getData";

const amenities = [
  { icon: "🍽️", label: "Home Food" },
  { icon: "📶", label: "Hi-Speed WiFi" },
  { icon: "🔒", label: "24/7 Security" },
  { icon: "🧺", label: "Laundry" },
  { icon: "🚿", label: "Hot Water" },
  { icon: "🧹", label: "Daily Cleaning" },
  { icon: "💡", label: "Power Backup" },
  { icon: "🅿️", label: "Parking" },
];

const reviews = [
  { name: "Rahul M.", role: "Software Engineer", rating: 5, text: "Best PG in Gachibowli! Home food is amazing and rooms are very clean. Highly recommended.", avatar: "R", color: "bg-indigo-600" },
  { name: "Karthik S.", role: "IT Professional", rating: 5, text: "Very safe and secure. Management is very helpful. WiFi works great for WFH. No complaints!", avatar: "K", color: "bg-emerald-600" },
  { name: "Pranav T.", role: "MBA Student", rating: 5, text: "Great location near offices. Good food and friendly atmosphere. Worth every rupee!", avatar: "P", color: "bg-orange-500" },
];

const photos = ["/images/p2.jpg", "/images/p3.jpg", "/images/p4.jpg", "/images/p5.jpg", "/images/p6.jpg", "/images/s1.jpg", "/images/s2.jpg", "/images/s21.jpg"];

export default async function HomePage() {
  const branches = await getBranches();
  return (
    <main className="bg-white overscroll-none">
      <DashboardHero />

      {/* Photo Gallery Strip */}
      <section className="py-4 bg-white border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest px-4 mb-3">Inside Our PGs</p>
        <div className="flex gap-3 overflow-x-auto px-4 pb-2" style={{ scrollbarWidth: "none" }}>
          {photos.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Hostel photo ${i + 1}`}
              className="h-24 w-36 object-cover rounded-xl shrink-0 shadow-sm border border-gray-100"
            />
          ))}
        </div>
      </section>

      {/* Amenities Strip */}
      <section className="px-4 py-5 bg-white border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">What You Get</p>
        <div className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {amenities.map((a) => (
            <div key={a.label} className="shrink-0 flex flex-col items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 min-w-[72px]">
              <span className="text-2xl">{a.icon}</span>
              <span className="text-[10px] text-gray-600 font-medium text-center leading-tight">{a.label}</span>
            </div>
          ))}
        </div>
      </section>

      <PlatinumCategories branches={branches} />

      {/* Reviews */}
      <section className="px-4 py-8 bg-gray-50 border-t border-gray-100">
        <div className="mb-5">
          <p className="text-xs font-semibold text-indigo-600 tracking-widest uppercase mb-1">★ Reviews</p>
          <h2 className="text-2xl font-black text-gray-900">What Residents Say</h2>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
          {reviews.map((r) => (
            <div key={r.name} className="shrink-0 w-72 bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full ${r.color} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                  {r.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm">{r.name}</p>
                  <p className="text-xs text-gray-400">{r.role}</p>
                </div>
                <span className="text-yellow-400 text-xs font-bold shrink-0">{"⭐".repeat(r.rating)}</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">"{r.text}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* Book Now CTA */}
      <section className="mx-4 my-8 rounded-2xl bg-gradient-to-r from-[#1e1d6a] to-[#2f2a8f] p-6 text-center shadow-xl">
        <span className="inline-block text-xs font-bold bg-red-500 text-white px-3 py-1 rounded-full mb-3">🔥 Limited Rooms Available!</span>
        <h3 className="text-white font-black text-xl mb-1">Book Your Room Today</h3>
        <p className="text-white/55 text-xs mb-5">Rooms fill up fast — secure yours now!</p>
        <div className="flex gap-3 justify-center">
          <a href="tel:8978499854"
            className="flex-1 max-w-[160px] py-3.5 rounded-xl bg-white text-gray-900 font-bold text-sm text-center active:scale-95 transition shadow-lg">
            📞 Call Now
          </a>
          <a href="https://wa.me/918978499854" target="_blank" rel="noopener noreferrer"
            className="flex-1 max-w-[160px] py-3.5 rounded-xl bg-green-500 text-white font-bold text-sm text-center active:scale-95 transition shadow-lg">
            💬 WhatsApp
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
