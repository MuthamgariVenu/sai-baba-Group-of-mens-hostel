"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, RotateCcw, ChevronRight } from "lucide-react";
import OnlineMemoryGame from "./OnlineMemoryGame";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const LEVELS = [
  { id: 1, name: "Fruits",    emoji: "🍎", cols: 4, pairs: 10, symbols: ["🍎","🍊","🍋","🍇","🍓","🫐","🍑","🍒","🥭","🍍"] },
  { id: 2, name: "Animals",   emoji: "🐶", cols: 4, pairs: 12, symbols: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐸"] },
  { id: 3, name: "Emotions",  emoji: "😀", cols: 4, pairs: 14, symbols: ["😀","😂","🥰","😎","🤩","🥳","😇","🤠","😴","🤯","😱","🥹","🫡","🤪"] },
  { id: 4, name: "Tech",      emoji: "💻", cols: 4, pairs: 16, symbols: ["⚛️","🚀","🔥","💡","⚡","🎯","💻","🛡️","🎨","🌟","🎮","🏆","💎","🌈","🦋","⭐"] },
  { id: 5, name: "Master",    emoji: "🏆", cols: 5, pairs: 20, symbols: ["🍎","🐶","😀","⚛️","🎮","🌈","🦋","🏆","💎","⭐","🌸","🎸","🏄","🚂","🦄","🎭","🧩","🎪","🌊","🔮"] },
];
const DIFFICULTY = ["Easy","Medium","Hard","Expert","Legend"];
const LEVEL_COLORS = [
  { bg: "bg-green-50",  border: "border-green-200",  text: "text-green-700",  badge: "bg-green-500" },
  { bg: "bg-blue-50",   border: "border-blue-200",   text: "text-blue-700",   badge: "bg-blue-500" },
  { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", badge: "bg-orange-500" },
  { bg: "bg-red-50",    border: "border-red-200",    text: "text-red-700",    badge: "bg-red-500" },
  { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", badge: "bg-purple-500" },
];
const BUG_EMOJIS = ["🐛","🦟","🐜","🦗","🐝"];
const GAME_DURATION = 15;

function shuffle<T>(arr: T[]): T[] { return [...arr].sort(() => Math.random() - 0.5); }

// ─── BUG CATCHER ─────────────────────────────────────────────────────────────
type Bug = { id: number; x: number; y: number; emoji: string };

function BugCatcherGame({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<"idle"|"playing"|"done">("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [bugs, setBugs] = useState<Bug[]>([]);
  const bugId = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval>|null>(null);
  const spawnRef = useRef<ReturnType<typeof setInterval>|null>(null);

  const stopGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);
    setBugs([]); setPhase("done");
  }, []);

  const startGame = () => {
    setScore(0); setTimeLeft(GAME_DURATION); setBugs([]); setPhase("playing");
    timerRef.current = setInterval(() => setTimeLeft(t => { if (t <= 1) { stopGame(); return 0; } return t - 1; }), 1000);
    spawnRef.current = setInterval(() => {
      const bug: Bug = { id: bugId.current++, x: Math.random()*75+5, y: Math.random()*65+10, emoji: BUG_EMOJIS[Math.floor(Math.random()*BUG_EMOJIS.length)] };
      setBugs(p => [...p, bug]);
      setTimeout(() => setBugs(p => p.filter(b => b.id !== bug.id)), 1400);
    }, 700);
  };

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); if (spawnRef.current) clearInterval(spawnRef.current); }, []);

  return (
    <div className="px-4 pb-6">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500" /></button>
        <h3 className="text-gray-900 font-bold text-base">🐛 Bug Catcher</h3>
      </div>
      {phase === "idle" && (
        <div className="text-center py-6">
          <div className="text-5xl mb-3">🐛</div>
          <p className="text-gray-900 font-bold mb-1">Tap bugs before they escape!</p>
          <p className="text-gray-400 text-xs mb-6">{GAME_DURATION} seconds · Each tap = 10 pts</p>
          <motion.button whileTap={{ scale: 0.95 }} onClick={startGame} className="px-8 py-3.5 bg-indigo-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-indigo-200">🚀 Start</motion.button>
        </div>
      )}
      {phase === "playing" && (
        <>
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-indigo-500" /><span className="text-indigo-600 font-black text-lg">{score}</span></div>
            <div className="flex items-center gap-2">
              <div className="w-28 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${(timeLeft/GAME_DURATION)*100}%` }} /></div>
              <span className={`font-black text-sm ${timeLeft<=5?"text-red-500":"text-gray-600"}`}>{timeLeft}s</span>
            </div>
          </div>
          <div className="relative bg-indigo-50 border-2 border-indigo-100 rounded-2xl overflow-hidden select-none" style={{ height: 260 }}>
            <p className="absolute inset-0 flex items-center justify-center text-indigo-100 font-black text-5xl pointer-events-none">🎯</p>
            <AnimatePresence>
              {bugs.map(bug => (
                <motion.button key={bug.id} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  onClick={() => { setBugs(p => p.filter(b => b.id !== bug.id)); setScore(s => s+10); }}
                  className="absolute text-3xl leading-none" style={{ left:`${bug.x}%`, top:`${bug.y}%`, transform:"translate(-50%,-50%)" }}>
                  {bug.emoji}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
      {phase === "done" && (
        <div className="text-center py-4">
          <div className="text-6xl mb-3">{score>=100?"🏆":score>=60?"🥈":"🎮"}</div>
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">Score</p>
          <p className="text-indigo-600 font-black text-5xl mb-1">{score}</p>
          <p className="text-gray-400 text-xs mb-6">{score>=100?"Incredible! 🔥":score>=60?"Great reflexes! 👍":"Try again? 😄"}</p>
          <div className="flex gap-3 max-w-xs mx-auto">
            <button onClick={startGame} className="flex-1 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm">🔄 Again</button>
            <a href={`https://wa.me/9963643062?text=${encodeURIComponent(`I scored ${score} pts in Venu's Bug Catcher! 🐛`)}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-3 rounded-2xl bg-green-500 text-white font-bold text-sm text-center">💬 Share</a>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MEMORY MATCH (5 levels, 2 players) ──────────────────────────────────────
type Card = { id: number; symbol: string; flipped: boolean; matched: boolean };
type MemPhase = "names"|"levels"|"playing"|"levelDone"|"allDone";

function MemoryGame({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<MemPhase>("names");
  const [names, setNames] = useState(["Player 1","Player 2"]);
  const [totalScores, setTotalScores] = useState([0,0]);
  const [levelWinners, setLevelWinners] = useState<(0|1|"draw")[]>([]);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);

  // per-level game state
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<0|1>(0);
  const [levelScores, setLevelScores] = useState([0,0]);
  const [feedback, setFeedback] = useState<"match"|"miss"|null>(null);
  const levelScoresRef = useRef(levelScores);
  useEffect(() => { levelScoresRef.current = levelScores; }, [levelScores]);

  const makeCards = (idx: number): Card[] =>
    shuffle([...LEVELS[idx].symbols, ...LEVELS[idx].symbols]).map((s,i) => ({ id:i, symbol:s, flipped:false, matched:false }));

  const startLevel = (idx: number) => {
    setCurrentLevelIdx(idx);
    setCards(makeCards(idx));
    setSelected([]); setLocked(false); setCurrentPlayer(0);
    setLevelScores([0,0]); setFeedback(null);
    setPhase("playing");
  };

  // detect level complete
  useEffect(() => {
    if (phase !== "playing" || cards.length === 0) return;
    if (!cards.every(c => c.matched)) return;
    const ls = levelScoresRef.current;
    const w: 0|1|"draw" = ls[0]>ls[1] ? 0 : ls[1]>ls[0] ? 1 : "draw";
    setLevelWinners(prev => [...prev, w]);
    setTotalScores(prev => [prev[0]+ls[0], prev[1]+ls[1]]);
    setTimeout(() => setPhase("levelDone"), 500);
  }, [cards, phase]);

  const flip = (id: number) => {
    if (locked || selected.length >= 2) return;
    const card = cards.find(c => c.id === id);
    if (!card || card.flipped || card.matched) return;

    const newSel = [...selected, id];
    setCards(p => p.map(c => c.id === id ? { ...c, flipped: true } : c));
    setSelected(newSel);

    if (newSel.length === 2) {
      setLocked(true);
      const [a, b] = newSel.map(sid => cards.find(c => c.id === sid)!);
      const isMatch = a.symbol === b.symbol;
      setFeedback(isMatch ? "match" : "miss");

      if (isMatch) {
        setTimeout(() => {
          setCards(p => p.map(c => newSel.includes(c.id) ? { ...c, matched: true } : c));
          setLevelScores(s => { const ns=[...s]; ns[currentPlayer]++; return ns; });
          setSelected([]); setLocked(false); setFeedback(null);
        }, 500);
      } else {
        setTimeout(() => {
          setCards(p => p.map(c => newSel.includes(c.id) ? { ...c, flipped: false } : c));
          setSelected([]); setLocked(false); setFeedback(null);
          setCurrentPlayer(p => p === 0 ? 1 : 0);
        }, 1000);
      }
    }
  };

  const resetAll = () => {
    setPhase("names"); setNames(["Player 1","Player 2"]);
    setTotalScores([0,0]); setLevelWinners([]); setCurrentLevelIdx(0);
    setCards([]); setSelected([]); setLocked(false); setCurrentPlayer(0);
    setLevelScores([0,0]); setFeedback(null);
  };

  const level = LEVELS[currentLevelIdx];
  const lc = LEVEL_COLORS[currentLevelIdx];
  const overallWinner = totalScores[0]>totalScores[1] ? 0 : totalScores[1]>totalScores[0] ? 1 : "draw";

  // ── NAMES SCREEN ──
  if (phase === "names") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500" /></button>
        <h3 className="text-gray-900 font-bold text-base">🃏 Memory Match</h3>
      </div>
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">👥</div>
        <p className="text-gray-900 font-black text-lg">Enter Player Names</p>
        <p className="text-gray-400 text-xs mt-1">5 Levels · 2 Players · Take Turns</p>
      </div>
      <div className="space-y-3 mb-6">
        {[0,1].map(i => (
          <div key={i} className={`flex items-center gap-3 border-2 rounded-2xl px-4 py-3 ${i===0?"border-indigo-200 bg-indigo-50":"border-violet-200 bg-violet-50"}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0 ${i===0?"bg-indigo-500":"bg-violet-500"}`}>P{i+1}</div>
            <input
              className="flex-1 bg-transparent text-gray-900 font-bold text-sm outline-none placeholder:text-gray-400"
              placeholder={`Player ${i+1} name...`}
              value={names[i]}
              onChange={e => setNames(n => { const nn=[...n]; nn[i]=e.target.value; return nn; })}
              maxLength={16}
            />
          </div>
        ))}
      </div>
      <motion.button whileTap={{ scale: 0.96 }}
        onClick={() => setPhase("levels")}
        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
        Let's Play <ChevronRight className="w-4 h-4" />
      </motion.button>
    </div>
  );

  // ── LEVEL SELECT SCREEN ──
  if (phase === "levels") return (
    <div className="px-4 pb-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500" /></button>
          <h3 className="text-gray-900 font-bold text-base">Choose Level</h3>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-indigo-600 font-bold">{names[0]}: {totalScores[0]}</span>
          <span className="text-gray-300">|</span>
          <span className="text-violet-600 font-bold">{names[1]}: {totalScores[1]}</span>
        </div>
      </div>
      <div className="space-y-2.5">
        {LEVELS.map((lv, i) => {
          const done = i < levelWinners.length;
          const w = done ? levelWinners[i] : null;
          const c = LEVEL_COLORS[i];
          const isNext = i === levelWinners.length;
          const isLocked = !done && !isNext;
          return (
            <motion.button key={lv.id} whileTap={isNext ? { scale: 0.97 } : {}}
              onClick={() => { if (isNext) startLevel(i); }}
              disabled={isLocked || done}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 text-left transition-all
                ${done ? "bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed"
                  : isNext ? `${c.bg} ${c.border} shadow-sm cursor-pointer`
                  : "bg-gray-50 border-gray-100 opacity-40 cursor-not-allowed"}`}>
              <span className="text-3xl">{lv.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className={`font-bold text-sm ${isNext||done ? "text-gray-900" : "text-gray-500"}`}>Level {lv.id}: {lv.name}</p>
                  <span className={`text-[9px] text-white px-2 py-0.5 rounded-full font-bold ${c.badge}`}>{DIFFICULTY[i]}</span>
                </div>
                <p className="text-gray-400 text-xs mt-0.5">{lv.pairs} pairs · {lv.pairs*2} cards</p>
              </div>
              <div className="shrink-0">
                {done ? (
                  <div className="text-center">
                    <div className="text-lg">{w==="draw"?"🤝":w===0?"👑":"🥈"}</div>
                    <p className="text-[9px] text-gray-500 font-medium">{w==="draw"?"Draw":w===0?names[0]:names[1]}</p>
                  </div>
                ) : isNext ? (
                  <ChevronRight className={`w-5 h-5 ${c.text}`} />
                ) : (
                  <span className="text-gray-300 text-lg">🔒</span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
      {levelWinners.length === 5 && (
        <motion.button whileTap={{ scale: 0.96 }} onClick={() => setPhase("allDone")}
          className="w-full mt-4 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2">
          🏆 See Final Results
        </motion.button>
      )}
    </div>
  );

  // ── PLAYING SCREEN ──
  if (phase === "playing") return (
    <div className="px-3 pb-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <button onClick={() => setPhase("levels")} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center shrink-0"><RotateCcw className="w-3.5 h-3.5 text-gray-500" /></button>
        <div className={`flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl ${lc.bg} border ${lc.border}`}>
          <span>{level.emoji}</span>
          <span className={`text-xs font-bold ${lc.text}`}>Level {level.id}: {level.name}</span>
          <span className={`ml-auto text-[9px] text-white px-2 py-0.5 rounded-full font-bold ${lc.badge}`}>{level.pairs*2} cards</span>
        </div>
      </div>

      {/* Player scores */}
      <div className="flex gap-2 mb-2">
        {[0,1].map(p => (
          <div key={p} className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl border transition-all ${currentPlayer===p ? (p===0?"border-indigo-300 bg-indigo-50":"border-violet-300 bg-violet-50") : "border-gray-100 bg-gray-50"}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${p===0?"bg-indigo-500":"bg-violet-500"}`} />
              <span className={`text-xs font-bold truncate ${currentPlayer===p?(p===0?"text-indigo-700":"text-violet-700"):"text-gray-500"}`}>{names[p]}</span>
              {currentPlayer===p && <span className="text-[8px] bg-indigo-500 text-white px-1.5 py-0.5 rounded-full font-bold shrink-0">TURN</span>}
            </div>
            <span className={`font-black text-lg ${currentPlayer===p?(p===0?"text-indigo-600":"text-violet-600"):"text-gray-400"}`}>{levelScores[p]}</span>
          </div>
        ))}
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.p initial={{ opacity:0, y:-4 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            className={`text-center text-xs font-bold mb-2 ${feedback==="match"?"text-green-600":"text-red-400"}`}>
            {feedback==="match" ? `✅ Match! ${names[currentPlayer]} plays again!` : `❌ No match — ${names[currentPlayer===0?1:0]}'s turn`}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Card grid */}
      <div className={`grid gap-1.5`} style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }}>
        {cards.map(card => (
          <motion.button key={card.id} whileTap={!card.flipped&&!card.matched?{scale:0.88}:{}}
            onClick={() => flip(card.id)}
            className={`aspect-square rounded-xl flex items-center justify-center transition-all duration-200 border-2 text-2xl
              ${card.matched ? "bg-green-50 border-green-200"
                : card.flipped ? (currentPlayer===0?"bg-indigo-50 border-indigo-300":"bg-violet-50 border-violet-300")
                : "bg-gradient-to-br from-indigo-500 to-violet-600 border-indigo-400 cursor-pointer"}`}>
            {card.flipped||card.matched ? card.symbol : <span className="text-white/80 font-black text-base">?</span>}
          </motion.button>
        ))}
      </div>
    </div>
  );

  // ── LEVEL DONE SCREEN ──
  if (phase === "levelDone") {
    const w = levelWinners[levelWinners.length-1];
    const isLastLevel = currentLevelIdx === 4;
    return (
      <div className="px-4 pb-8 text-center">
        <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:"spring", stiffness:300 }} className="text-6xl mb-3 mt-4">
          {w==="draw"?"🤝":w===0?"🥇":"🥇"}
        </motion.div>
        <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">Level {level.id} Complete!</p>
        <p className="text-gray-900 font-black text-xl mb-4">
          {w==="draw" ? "It's a Draw! 🤝" : `${names[w as 0|1]} Wins! 🎉`}
        </p>
        <div className="flex gap-4 justify-center mb-6">
          {[0,1].map(p => (
            <div key={p} className="text-center">
              <p className={`font-black text-3xl ${p===0?"text-indigo-600":"text-violet-600"}`}>{levelScores[p]}</p>
              <p className="text-gray-400 text-xs">{names[p]}</p>
            </div>
          ))}
        </div>
        {/* Total so far */}
        <div className="bg-gray-50 rounded-2xl px-4 py-3 mb-5 flex items-center justify-between">
          <p className="text-xs text-gray-500 font-medium">Total Score</p>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="text-indigo-600">{names[0]}: {totalScores[0]}</span>
            <span className="text-gray-300">|</span>
            <span className="text-violet-600">{names[1]}: {totalScores[1]}</span>
          </div>
        </div>
        {isLastLevel ? (
          <motion.button whileTap={{ scale:0.96 }} onClick={() => setPhase("allDone")}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm shadow-lg">
            🏆 See Final Results
          </motion.button>
        ) : (
          <motion.button whileTap={{ scale:0.96 }} onClick={() => setPhase("levels")}
            className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
            Next Level <ChevronRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    );
  }

  // ── ALL DONE / LEADERBOARD ──
  if (phase === "allDone") return (
    <div className="px-4 pb-8">
      <div className="text-center pt-2 mb-5">
        <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:"spring", stiffness:200 }} className="text-6xl mb-3">
          {overallWinner==="draw"?"🤝":"🏆"}
        </motion.div>
        <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">Game Over!</p>
        <p className="text-gray-900 font-black text-2xl">
          {overallWinner==="draw" ? "Perfect Draw!" : `${names[overallWinner as 0|1]} Wins!`}
        </p>
        <div className="flex gap-6 justify-center mt-3">
          {[0,1].map(p => (
            <div key={p} className="text-center">
              <p className={`font-black text-4xl ${p===0?"text-indigo-600":"text-violet-600"}`}>{totalScores[p]}</p>
              <p className="text-gray-500 text-xs font-medium">{names[p]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Level-by-level breakdown */}
      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Level Breakdown</p>
      <div className="space-y-2 mb-6">
        {LEVELS.map((lv, i) => {
          const w = levelWinners[i];
          const c = LEVEL_COLORS[i];
          return (
            <div key={lv.id} className={`flex items-center gap-3 ${c.bg} border ${c.border} rounded-xl px-3 py-2.5`}>
              <span className="text-xl">{lv.emoji}</span>
              <div className="flex-1">
                <p className="text-xs font-bold text-gray-800">Level {lv.id}: {lv.name}</p>
              </div>
              <div className="text-right">
                {w === "draw" ? (
                  <span className="text-xs font-bold text-gray-500">🤝 Draw</span>
                ) : (
                  <span className={`text-xs font-bold ${w===0?"text-indigo-600":"text-violet-600"}`}>
                    👑 {names[w as 0|1]}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <motion.button whileTap={{ scale:0.96 }} onClick={resetAll}
        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-lg shadow-indigo-200">
        🔄 Play Again
      </motion.button>
    </div>
  );

  return null;
}

// ─── GAME MENU ────────────────────────────────────────────────────────────────
function GameMenu({ onPick }: { onPick: (g:"bugs"|"memory"|"memoryOnline") => void }) {
  return (
    <div className="px-4 pb-8">
      <p className="text-center text-xs text-gray-400 uppercase tracking-widest mb-5">Choose a Game</p>
      <div className="space-y-3">
        <motion.button whileTap={{ scale:0.97 }} onClick={() => onPick("bugs")}
          className="w-full flex items-center gap-4 bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-left">
          <span className="text-4xl">🐛</span>
          <div><p className="text-gray-900 font-bold text-sm">Bug Catcher</p><p className="text-gray-400 text-xs mt-0.5">Tap bugs fast · 15 sec · 1 player</p></div>
          <span className="ml-auto text-indigo-400 text-xl">›</span>
        </motion.button>
        <motion.button whileTap={{ scale:0.97 }} onClick={() => onPick("memory")}
          className="w-full flex items-center gap-4 bg-violet-50 border border-violet-100 rounded-2xl p-4 text-left">
          <span className="text-4xl">🃏</span>
          <div><p className="text-gray-900 font-bold text-sm">Memory Match · Local</p><p className="text-gray-400 text-xs mt-0.5">5 levels · same device · 2 players</p></div>
          <span className="ml-auto text-violet-400 text-xl">›</span>
        </motion.button>
        <motion.button whileTap={{ scale:0.97 }} onClick={() => onPick("memoryOnline")}
          className="w-full flex items-center gap-4 bg-green-50 border border-green-100 rounded-2xl p-4 text-left">
          <span className="text-4xl">🌐</span>
          <div><p className="text-gray-900 font-bold text-sm">Memory Match · Online</p><p className="text-gray-400 text-xs mt-0.5">Different phones · real-time · 2 players</p></div>
          <span className="ml-auto text-green-400 text-xl">›</span>
        </motion.button>
      </div>
    </div>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
type View = "profile"|"gameMenu"|"bugs"|"memory"|"memoryOnline";

export default function Footer() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("profile");

  const openWith = (v: View) => { setView(v); setOpen(true); };

  return (
    <>
      <footer className="mt-8 bg-white border-t border-gray-100">
        {/* PG Brand */}
        <div className="px-5 py-8 text-center border-b border-gray-100">
          <div className="flex items-center justify-center gap-2 mb-2">
            <img src="/logo/sb-pgs-logo.png" alt="Logo" className="w-8 h-8 rounded-lg object-contain border border-gray-100 p-0.5" />
            <span className="text-gray-900 font-black text-lg">Sai Baba Men&apos;s PG</span>
          </div>
          <p className="text-gray-400 text-xs mb-5">Comfortable • Secure • Premium Living • Hyderabad</p>
          <div className="flex gap-3 max-w-xs mx-auto">
            <a href="tel:8978499854" className="flex-1 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm text-center active:scale-95 transition">📞 Call Us</a>
            <a href="https://wa.me/918978499854" target="_blank" rel="noopener noreferrer" className="flex-1 py-3 rounded-xl bg-green-500 text-white font-bold text-sm text-center active:scale-95 transition">💬 WhatsApp</a>
          </div>
          <p className="text-gray-300 text-[11px] mt-6">© 2026 Sai Baba Men&apos;s Living. All rights reserved.</p>
        </div>

        {/* Developer Card */}
        <div className="px-4 py-6 bg-gray-50 border-t border-gray-100">
          <p className="text-center text-[11px] text-gray-400 mb-4 tracking-widest uppercase">Built by</p>
          <div className="max-w-sm mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <motion.div whileTap={{ scale:0.98 }} onClick={() => openWith("profile")} className="flex items-center gap-4 p-4 cursor-pointer">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-2xl shrink-0">V</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-gray-900 font-bold text-sm">Muthamgari Venu</p>
                  <span className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold border border-green-200">● Live</span>
                </div>
                <p className="text-gray-500 text-xs mt-0.5">Full-Stack & Flutter Developer</p>
                <div className="flex gap-1.5 mt-1.5">
                  {["Next.js","Flutter","Firebase"].map(s => <span key={s} className="text-[9px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100 font-semibold">{s}</span>)}
                </div>
              </div>
              <div className="text-gray-300 text-lg shrink-0">›</div>
            </motion.div>
            <div className="border-t border-gray-100 grid grid-cols-2 divide-x divide-gray-100">
              <motion.button whileTap={{ scale:0.96 }} onClick={() => openWith("profile")} className="py-2.5 text-xs text-indigo-600 font-semibold">👤 Profile</motion.button>
              <motion.button whileTap={{ scale:0.96 }} onClick={() => openWith("gameMenu")} className="py-2.5 text-xs text-violet-600 font-semibold">🎮 Play Games</motion.button>
            </div>
          </div>
        </div>
      </footer>

      {/* Bottom Sheet */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
            onClick={() => setOpen(false)} initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
            <motion.div onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-lg rounded-t-3xl shadow-2xl h-[90vh] flex flex-col overflow-hidden"
              initial={{ y:"100%" }} animate={{ y:0 }} exit={{ y:"100%" }}
              transition={{ type:"spring", damping:25, stiffness:300 }}>
              <div className="flex justify-center items-center pt-3 pb-2 shrink-0 bg-white z-10 border-b border-gray-50 relative">
                <div className="w-10 h-1 bg-gray-200 rounded-full" />
                <button onClick={() => setOpen(false)} className="absolute right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {view === "profile" && (
                  <motion.div key="profile" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }} className="px-4 pb-8">
                    <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2"><span className="text-xl">👤</span><h3 className="text-gray-900 font-bold text-base">Developer Profile</h3></div>
                      <button onClick={() => setView("gameMenu")} className="text-xs bg-violet-100 text-violet-700 px-3 py-1.5 rounded-full font-bold border border-violet-200">🎮 Games</button>
                    </div>
                    <div className="flex items-center gap-4 mb-5">
                      <motion.div animate={{ boxShadow:["0 0 0px #818cf8","0 0 16px #818cf8","0 0 0px #818cf8"] }} transition={{ duration:2.5, repeat:Infinity }}
                        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-2xl shrink-0">V</motion.div>
                      <div>
                        <p className="text-gray-900 font-black text-lg">Muthamgari Venu</p>
                        <p className="text-gray-500 text-xs">Full-Stack & Flutter Developer</p>
                        <p className="text-indigo-500 text-xs mt-0.5 font-medium">📍 Hyderabad, India</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {["Next.js","React","Flutter","Firebase","Node.js","MongoDB","TypeScript","Tailwind CSS"].map(s => (
                        <span key={s} className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1 rounded-full font-semibold">{s}</span>
                      ))}
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4 mb-4 space-y-1.5">
                      {["🌐 Business websites & landing pages","📱 Android / iOS apps with Flutter","🔥 Firebase + MongoDB backends","🛒 Booking & e-commerce platforms"].map(item => (
                        <p key={item} className="text-xs text-gray-600">{item}</p>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <a href="https://wa.me/9963643062?text=Hi%20Venu%2C%20I%20saw%20your%20work%20on%20Sai%20Baba%20PG%20website.%20I%20need%20a%20website!" target="_blank" rel="noopener noreferrer"
                        className="flex-1 py-3.5 rounded-2xl bg-green-500 text-white font-bold text-sm text-center active:scale-95 transition">💬 WhatsApp</a>
                      <a href="mailto:muthamgarivenu234@gmail.com?subject=Project%20Enquiry"
                        className="flex-1 py-3.5 rounded-2xl bg-indigo-600 text-white font-bold text-sm text-center active:scale-95 transition">✉️ Email</a>
                    </div>
                  </motion.div>
                )}

                {view === "gameMenu" && (
                  <motion.div key="gameMenu" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}>
                    <div className="flex items-center gap-3 px-4 mb-2">
                      <button onClick={() => setView("profile")} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500" /></button>
                      <h3 className="text-gray-900 font-bold text-base">🎮 Mini Games</h3>
                    </div>
                    <GameMenu onPick={g => setView(g)} />
                  </motion.div>
                )}

                {view === "bugs" && (
                  <motion.div key="bugs" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}>
                    <BugCatcherGame onBack={() => setView("gameMenu")} />
                  </motion.div>
                )}

                {view === "memory" && (
                  <motion.div key="memory" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}>
                    <MemoryGame onBack={() => setView("gameMenu")} />
                  </motion.div>
                )}

                {view === "memoryOnline" && (
                  <motion.div key="memoryOnline" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}>
                    <OnlineMemoryGame onBack={() => setView("gameMenu")} />
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
