"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Users } from "lucide-react";

type RoomPrice = {
  type: string;
  price: string;
};

type RoomsData = {
  subtitle: string;
  prices: RoomPrice[];
  note?: string;
};

const roomColors = [
  { bg: "bg-indigo-50", border: "border-indigo-100", badge: "bg-indigo-600", text: "text-indigo-700", price: "text-indigo-600" },
  { bg: "bg-violet-50", border: "border-violet-100", badge: "bg-violet-600", text: "text-violet-700", price: "text-violet-600" },
  { bg: "bg-blue-50",   border: "border-blue-100",   badge: "bg-blue-600",   text: "text-blue-700",   price: "text-blue-600" },
  { bg: "bg-sky-50",    border: "border-sky-100",    badge: "bg-sky-600",    text: "text-sky-700",    price: "text-sky-600" },
];

export default function RoomsCard({ data }: { data: RoomsData }) {
  const [open, setOpen] = useState(false);

  const lowestPrice = data.prices?.[0]?.price;

  return (
    <>
      {/* Main Card */}
      <motion.div
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen(true)}
        className="mt-4 cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
      >
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-xl">
                🛏️
              </div>
              <div>
                <h2 className="text-gray-900 font-bold text-sm">Rooms & Rent</h2>
                <p className="text-gray-400 text-xs mt-0.5">{data.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">
              <span className="text-indigo-600 text-xs font-semibold">View</span>
              <ChevronRight className="w-3 h-3 text-indigo-500" />
            </div>
          </div>

          {/* Room type chips */}
          {data.prices?.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {data.prices.map((room, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5">
                  <Users className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-700 font-medium">{room.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-indigo-50 border-t border-indigo-100 px-4 py-2 flex items-center justify-between">
          {lowestPrice
            ? <span className="text-xs text-indigo-700 font-medium">💰 Starting from {lowestPrice}</span>
            : <span className="text-xs text-indigo-700 font-medium">🛏️ Multiple sharing options</span>
          }
          <span className="text-xs text-indigo-400">Tap for details →</span>
        </div>
      </motion.div>

      {/* Bottom Sheet */}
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
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-gray-200 rounded-full" />
              </div>

              {/* Header */}
              <div className="mx-4 px-4 py-3 flex items-center justify-between mb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🛏️</span>
                  <h3 className="text-gray-900 font-bold text-base">Rooms & Rent</h3>
                </div>
                <button onClick={() => setOpen(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="px-4 pb-8 space-y-3">
                {data.prices?.length > 0 ? (
                  data.prices.map((room, i) => {
                    const c = roomColors[i % roomColors.length];
                    return (
                      <div key={i} className={`flex items-center justify-between ${c.bg} border ${c.border} rounded-2xl px-4 py-4`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl ${c.badge} flex items-center justify-center`}>
                            <Users className="w-4 h-4 text-white" />
                          </div>
                          <p className={`font-bold text-sm ${c.text}`}>{room.type}</p>
                        </div>
                        <p className={`font-black text-sm ${c.price}`}>{room.price}</p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">Room details not available</p>
                )}

                {/* Note */}
                {data.note && (
                  <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3">
                    <span className="text-lg">⚠️</span>
                    <p className="text-xs text-amber-700 font-medium leading-relaxed">{data.note}</p>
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
