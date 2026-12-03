"use client";

import {
  ShieldCheck,
  BedDouble,
  Utensils,
  Wifi,
  Sparkles,
  UserCheck,
  WashingMachine,
  Refrigerator,
  Flame,
  Droplets,
  Dumbbell,
  Archive,
  BatteryCharging,
  Tv,
  Fingerprint,
} from "lucide-react";

type FacilityItem = {
  title: string;
  subtitle?: string;
  sub?: string; // backward support
  icon: string;
  bg: string;
  iconBg: string;
  badge?: string;
};

type ElectricityInfo = {
  included: boolean;
  text?: string;
};

type CommonFacilitiesProps = {
  data: FacilityItem[];
  electricity?: ElectricityInfo;
};

const iconMap: Record<string, any> = {
  security: ShieldCheck,
  bed: BedDouble,
  food: Utensils,
  wifi: Wifi,
  housekeeping: Sparkles,
  cleaning: Sparkles,
  management: UserCheck,
  washing: WashingMachine,
  fridge: Refrigerator,
  geyser: Flame,
  water: Droplets,
  shoe: Archive,
  gym: Dumbbell,
  power: BatteryCharging,
  tv: Tv,
  fingerprint: Fingerprint,
};

export default function CommonFacilities({
  data,
  electricity,
}: CommonFacilitiesProps) {
  return (
    <section className="mt-8 px-4">
      {/* Title */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 rounded-full bg-indigo-600" />
        <h2 className="text-base font-bold text-gray-900">Facilities</h2>
      </div>

      {/* 2-column horizontal cards */}
      <div className="grid grid-cols-2 gap-3">
        {data.map((item, index) => {
          const Icon = iconMap[item.icon];
          const subtitleText = item.subtitle || item.sub;

          return (
            <div
              key={index}
              className={`relative flex items-center gap-3 bg-gradient-to-br ${item.bg} rounded-2xl px-3 py-3 shadow-sm border border-white`}
            >
              {/* Badge */}
              {item.badge && (
                <span className="absolute -top-1.5 -right-1.5 text-[9px] px-2 py-0.5 rounded-full bg-indigo-600 text-white font-semibold shadow">
                  {item.badge}
                </span>
              )}

              {/* Icon circle */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg} shadow-sm`}>
                {Icon && <Icon className="w-5 h-5 text-gray-700" />}
              </div>

              {/* Text */}
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 leading-tight line-clamp-1">
                  {item.title}
                </p>
                {subtitleText && (
                  <p className="text-[10px] text-gray-500 mt-0.5 line-clamp-1">
                    {subtitleText}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ⚡ Electricity highlight */}
      {electricity?.included && (
        <div className="mt-4 flex items-center justify-center gap-2 bg-green-50 border border-green-200 rounded-2xl py-3 px-4">
          <span className="text-lg">⚡</span>
          <p className="text-sm font-bold text-green-700">
            {electricity.text ?? "Electricity Bill Included"}
          </p>
        </div>
      )}
    </section>
  );
}
