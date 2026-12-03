"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight } from "lucide-react";

export type FoodData = {
  subtitle: string;
  daily: string;
  nonVeg?: string[];
  snacks?: string;
  note?: string;
  breakfastTime?: string;
  lunchTime?: string;
  dinnerTime?: string;
};

type Props = {
  data: FoodData;
};

export default function FoodMenuCard({ data }: Props) {
  const [open, setOpen] = useState(false);

  const meals = [
    { label: "Breakfast", icon: "☀️", time: data.breakfastTime || "7:30 – 10 AM" },
    { label: "Lunch",     icon: "🌤️", time: data.lunchTime     || "12:30 – 2 PM" },
    { label: "Dinner",    icon: "🌙", time: data.dinnerTime    || "7:10 – 10 PM" },
  ];

  return (
    <>
      {/* Food Card */}
      <motion.div
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen(true)}
        className="mt-4 cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      >
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 border border-orange-100 rounded-xl flex items-center justify-center text-xl">
                🍽️
              </div>
              <div>
                <h2 className="text-gray-900 font-bold text-sm">Food Menu</h2>
                <p className="text-gray-400 text-xs mt-0.5">{data.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full">
              <span className="text-orange-600 text-xs font-semibold">View</span>
              <ChevronRight className="w-3 h-3 text-orange-500" />
            </div>
          </div>

          {/* Meal time chips */}
          <div className="flex gap-2 mt-3">
            {meals.map((m) => (
              <div key={m.label} className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-2 py-2 text-center">
                <span className="text-base">{m.icon}</span>
                <p className="text-gray-700 text-[10px] font-semibold mt-0.5">{m.label}</p>
                <p className="text-gray-400 text-[9px]">{m.time}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-orange-50 border-t border-orange-100 px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-orange-700 font-medium">🏠 Fresh homely food daily</span>
          <span className="text-xs text-orange-400">Tap for details →</span>
        </div>
      </motion.div>

      {/* Bottom Sheet Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-lg rounded-t-3xl shadow-2xl overflow-hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              {/* Handle bar */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-gray-200 rounded-full" />
              </div>

              {/* Header */}
              <div className="mx-4 px-4 py-3 flex items-center justify-between mb-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🍽️</span>
                  <h3 className="text-gray-900 font-bold text-base">Food Details</h3>
                </div>
                <button onClick={() => setOpen(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="px-4 pb-8 space-y-3">

                {/* Meal times row */}
                <div className="flex gap-2">
                  {meals.map((m) => (
                    <div key={m.label} className="flex-1 bg-orange-50 border border-orange-100 rounded-2xl py-3 text-center">
                      <span className="text-xl">{m.icon}</span>
                      <p className="text-xs font-bold text-gray-800 mt-1">{m.label}</p>
                      <p className="text-[10px] text-gray-400">{m.time}</p>
                    </div>
                  ))}
                </div>

                {/* Daily food */}
                <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-2xl px-4 py-3">
                  <span className="text-2xl">🥗</span>
                  <div>
                    <p className="font-bold text-green-800 text-sm">Daily Meals</p>
                    <p className="text-xs text-gray-600 mt-0.5">{data.daily}</p>
                  </div>
                </div>

                {/* Non-veg */}
                {data.nonVeg && data.nonVeg.length > 0 && (
                  <div className="bg-rose-50 border border-rose-100 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xl">🍗</span>
                      <p className="font-bold text-rose-800 text-sm">Non-Vegetarian</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.nonVeg.map((item, i) => (
                        <span key={i} className="text-xs bg-rose-100 text-rose-700 font-medium px-3 py-1 rounded-full">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Snacks */}
                {data.snacks && (
                  <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-100 rounded-2xl px-4 py-3">
                    <span className="text-2xl">🍪</span>
                    <div>
                      <p className="font-bold text-yellow-800 text-sm">Snacks</p>
                      <p className="text-xs text-gray-600 mt-0.5">{data.snacks}</p>
                    </div>
                  </div>
                )}

                {/* Note */}
                {data.note && (
                  <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3">
                    <span className="text-lg">ℹ️</span>
                    <p className="text-xs text-blue-700 font-medium leading-relaxed">{data.note}</p>
                  </div>
                )}

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
