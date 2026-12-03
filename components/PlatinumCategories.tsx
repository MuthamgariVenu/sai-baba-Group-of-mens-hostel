"use client";

import { useRouter } from "next/navigation";
import { MapPin, ChevronRight, Sparkles, Crown, Building2, Star, Home, Hotel } from "lucide-react";

type Branch = {
  id: string;
  title: string;
  location: string;
  badge: string;
  icon: string;
  bg: string;
  href: string;
  startingPrice?: string;
  coverImage?: string;
};

const iconMap: Record<string, React.ElementType> = {
  Sparkles, Crown, Building2, Star, Home, Hotel,
};

const gradients = [
  "from-violet-500 to-indigo-600",
  "from-blue-500 to-cyan-600",
  "from-emerald-500 to-teal-600",
  "from-orange-500 to-rose-600",
  "from-pink-500 to-purple-600",
];

const images = ["/images/p2.jpg", "/images/p5.jpg", "/images/p6.jpg", "/images/p7.jpg", "/images/s21.jpg", "/images/s22.jpg"];

export default function PlatinumCategories({ branches }: { branches: Branch[] }) {
  const router = useRouter();

  return (
    <section className="px-4 py-8 bg-gray-50">
      <div className="mb-6">
        <p className="text-xs font-semibold text-indigo-600 tracking-widest uppercase mb-1">Our Properties</p>
        <h2 className="text-2xl font-black text-gray-900">PG Locations</h2>
        <p className="text-sm text-gray-500 mt-1">Choose the lifestyle that fits you best</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
        {branches.map((item, index) => {
          const Icon = iconMap[item.icon] ?? Building2;
          const gradient = gradients[index % gradients.length];
          const image = item.coverImage || images[index % images.length];

          return (
            <div
              key={item.id}
              onClick={() => router.push(item.href)}
              className="cursor-pointer rounded-2xl overflow-hidden shadow-md border border-gray-100 active:scale-[0.98] transition-all duration-150 bg-white"
            >
              {/* Full image with overlay title */}
              <div className="relative h-44">
                <img
                  src={image}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                {/* Dark gradient at bottom for text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Badge top-left */}
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-white font-bold text-gray-800 shadow-lg">
                    {item.badge}
                  </span>
                </div>

                {/* Icon top-right */}
                <div className={`absolute top-3 right-3 w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>

                {/* Title on image */}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-black text-base leading-tight drop-shadow-lg">{item.title}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-white/70" />
                    <span className="text-white/80 text-xs">{item.location}</span>
                  </div>
                </div>
              </div>

              {/* Info row below image */}
              <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-yellow-500 text-xs">⭐⭐⭐⭐⭐</span>
                  <span className="text-xs text-gray-400 font-medium">4.8</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.startingPrice && (
                    <span className="text-green-600 font-bold text-sm">From {item.startingPrice}</span>
                  )}
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center shadow`}>
                    <ChevronRight className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
