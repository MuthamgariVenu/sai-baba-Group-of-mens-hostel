"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, RotateCcw, Copy, Check, Wifi } from "lucide-react";
import { initializeApp, getApps } from "firebase/app";
import { getDatabase, ref, set, update, onValue, get } from "firebase/database";

// ─── Firebase ─────────────────────────────────────────────────────────────────
const FB_CONFIG = {
  apiKey: "AIzaSyA7Km5wL2bVxf19PSwPNwZLbdghnZjeIcg",
  authDomain: "saibaba-hostel-game.firebaseapp.com",
  databaseURL: "https://saibaba-hostel-game-default-rtdb.firebaseio.com",
  projectId: "saibaba-hostel-game",
};

function getDb() {
  const app = getApps().length ? getApps()[0] : initializeApp(FB_CONFIG);
  return getDatabase(app);
}

// ─── Constants ────────────────────────────────────────────────────────────────
const LEVELS = [
  { id: 1, name: "Fruits",   emoji: "🍎", cols: 4, pairs: 10, symbols: ["🍎","🍊","🍋","🍇","🍓","🫐","🍑","🍒","🥭","🍍"] },
  { id: 2, name: "Animals",  emoji: "🐶", cols: 4, pairs: 12, symbols: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐸"] },
  { id: 3, name: "Emotions", emoji: "😀", cols: 4, pairs: 14, symbols: ["😀","😂","🥰","😎","🤩","🥳","😇","🤠","😴","🤯","😱","🥹","🫡","🤪"] },
  { id: 4, name: "Tech",     emoji: "💻", cols: 4, pairs: 16, symbols: ["⚛️","🚀","🔥","💡","⚡","🎯","💻","🛡️","🎨","🌟","🎮","🏆","💎","🌈","🦋","⭐"] },
  { id: 5, name: "Master",   emoji: "🏆", cols: 5, pairs: 20, symbols: ["🍎","🐶","😀","⚛️","🎮","🌈","🦋","🏆","💎","⭐","🌸","🎸","🏄","🚂","🦄","🎭","🧩","🎪","🌊","🔮"] },
];
const DIFFICULTY = ["Easy","Medium","Hard","Expert","Legend"];
const LEVEL_COLORS = [
  { bg:"bg-green-50",  border:"border-green-200",  text:"text-green-700",  badge:"bg-green-500" },
  { bg:"bg-blue-50",   border:"border-blue-200",   text:"text-blue-700",   badge:"bg-blue-500" },
  { bg:"bg-orange-50", border:"border-orange-200", text:"text-orange-700", badge:"bg-orange-500" },
  { bg:"bg-red-50",    border:"border-red-200",    text:"text-red-700",    badge:"bg-red-500" },
  { bg:"bg-purple-50", border:"border-purple-200", text:"text-purple-700", badge:"bg-purple-500" },
];

function shuffle<T>(arr: T[]): T[] { return [...arr].sort(() => Math.random() - 0.5); }
function genCode(): string { return Math.floor(1000 + Math.random() * 9000).toString(); }

type OPhase = "menu"|"setup_host"|"waiting_host"|"setup_guest"|"waiting_guest"|"levels"|"playing"|"levelDone"|"allDone";

// ─── Component ────────────────────────────────────────────────────────────────
export default function OnlineMemoryGame({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<OPhase>("menu");
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [myPlayer, setMyPlayer] = useState<0|1>(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  // Live game state from Firebase
  const [hostName, setHostName] = useState("");
  const [guestName, setGuestName] = useState("");
  const [currentLevel, setCurrentLevel] = useState(0);
  const [cardSymbols, setCardSymbols] = useState<string[]>([]);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<0|1>(0);
  const [levelScores, setLevelScores] = useState([0, 0]);
  const [totalScores, setTotalScores] = useState([0, 0]);
  const [levelWinners, setLevelWinners] = useState<(0|1|"draw")[]>([]);
  const [levelWinner, setLevelWinner] = useState<0|1|"draw"|null>(null);
  const [feedback, setFeedback] = useState<"match"|"miss"|null>(null);

  const myPlayerRef = useRef<0|1>(0);
  const listenerRef = useRef<(() => void)|null>(null);
  const roomCodeRef = useRef("");

  useEffect(() => { myPlayerRef.current = myPlayer; }, [myPlayer]);
  useEffect(() => { roomCodeRef.current = roomCode; }, [roomCode]);
  useEffect(() => () => { listenerRef.current?.(); }, []);

  const subscribeToRoom = useCallback((code: string) => {
    const db = getDb();
    const gameRef = ref(db, `games/${code}`);
    const unsub = onValue(gameRef, (snap) => {
      const data = snap.val();
      if (!data) return;

      setHostName(data.hostName || "");
      setGuestName(data.guestName || "");
      setCurrentLevel(data.currentLevel ?? 0);
      setLocked(data.locked || false);
      setCurrentPlayer(data.currentPlayer ?? 0);
      setLevelWinner(data.levelWinner ?? null);
      setFeedback(data.feedback || null);

      try {
        setCardSymbols(data.cardSymbols ? JSON.parse(data.cardSymbols) : []);
        setMatchedIds(data.matchedIds ? JSON.parse(data.matchedIds) : []);
        setFlippedIds(data.flippedIds ? JSON.parse(data.flippedIds) : []);
        setLevelScores(data.levelScores ? JSON.parse(data.levelScores) : [0, 0]);
        setTotalScores(data.totalScores ? JSON.parse(data.totalScores) : [0, 0]);
        setLevelWinners(data.levelWinners ? JSON.parse(data.levelWinners) : []);
      } catch {}

      const mp = myPlayerRef.current;
      const fPhase = data.phase;

      if (fPhase === "waiting") {
        if (data.guestName) {
          if (mp === 0) setPhase("levels");
          else setPhase("waiting_guest");
        }
      } else if (fPhase === "playing") {
        setPhase("playing");
      } else if (fPhase === "levelDone") {
        setPhase("levelDone");
      } else if (fPhase === "allDone") {
        setPhase("allDone");
      }
    });
    listenerRef.current = unsub;
  }, []);

  const createRoom = async () => {
    if (!nameInput.trim()) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const code = genCode();
      const db = getDb();
      await set(ref(db, `games/${code}`), {
        hostName: nameInput.trim(),
        guestName: null,
        phase: "waiting",
        currentLevel: 0,
        cardSymbols: null,
        matchedIds: "[]",
        flippedIds: "[]",
        locked: false,
        currentPlayer: 0,
        levelScores: "[0,0]",
        totalScores: "[0,0]",
        levelWinners: "[]",
        levelWinner: null,
        feedback: null,
        createdAt: Date.now(),
      });
      myPlayerRef.current = 0;
      setMyPlayer(0);
      setRoomCode(code);
      roomCodeRef.current = code;
      setPhase("waiting_host");
      subscribeToRoom(code);
    } catch {
      setErrorMsg("Failed to create room. Check your connection.");
    }
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!nameInput.trim() || codeInput.length !== 4) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const code = codeInput.trim();
      const db = getDb();
      const snap = await get(ref(db, `games/${code}`));
      if (!snap.exists()) { setErrorMsg("Room not found! Check the code."); setLoading(false); return; }
      const data = snap.val();
      if (data.guestName) { setErrorMsg("Room is full! Try another code."); setLoading(false); return; }

      await update(ref(db, `games/${code}`), { guestName: nameInput.trim() });
      myPlayerRef.current = 1;
      setMyPlayer(1);
      setRoomCode(code);
      roomCodeRef.current = code;
      setPhase("waiting_guest");
      subscribeToRoom(code);
    } catch {
      setErrorMsg("Failed to join. Check your connection.");
    }
    setLoading(false);
  };

  const startLevel = async (idx: number) => {
    const code = roomCodeRef.current;
    if (!code) return;
    const symbols = shuffle([...LEVELS[idx].symbols, ...LEVELS[idx].symbols]);
    await update(ref(getDb(), `games/${code}`), {
      phase: "playing",
      currentLevel: idx,
      cardSymbols: JSON.stringify(symbols),
      matchedIds: "[]",
      flippedIds: "[]",
      locked: false,
      currentPlayer: 0,
      levelScores: "[0,0]",
      levelWinner: null,
      feedback: null,
    });
  };

  const flipCard = async (idx: number) => {
    const code = roomCodeRef.current;
    if (!code) return;
    const db = getDb();

    // Read fresh state to avoid stale closures
    const snap = await get(ref(db, `games/${code}`));
    const data = snap.val();
    if (!data || data.locked || data.phase !== "playing") return;

    const curFlipped: number[] = JSON.parse(data.flippedIds || "[]");
    if (curFlipped.includes(idx) || curFlipped.length >= 2) return;

    const newFlipped = [...curFlipped, idx];

    if (newFlipped.length === 1) {
      await update(ref(db, `games/${code}`), {
        flippedIds: JSON.stringify(newFlipped),
      });
      return;
    }

    // 2 cards flipped — check match
    const symbols: string[] = JSON.parse(data.cardSymbols || "[]");
    const [a, b] = newFlipped;
    const isMatch = symbols[a] === symbols[b];

    await update(ref(db, `games/${code}`), {
      flippedIds: JSON.stringify(newFlipped),
      locked: true,
      feedback: isMatch ? "match" : "miss",
    });

    setTimeout(async () => {
      const snap2 = await get(ref(db, `games/${code}`));
      const d = snap2.val();
      if (!d) return;

      const curMatchedIds: number[] = JSON.parse(d.matchedIds || "[]");
      const curLevelScores: number[] = JSON.parse(d.levelScores || "[0,0]");
      const curTotalScores: number[] = JSON.parse(d.totalScores || "[0,0]");
      const curLevelWinners: (0|1|"draw")[] = JSON.parse(d.levelWinners || "[]");
      const mp = myPlayerRef.current;
      const totalCards: number = JSON.parse(d.cardSymbols || "[]").length;
      const curLevel: number = d.currentLevel ?? 0;

      if (isMatch) {
        const newMatchedIds = [...curMatchedIds, a, b];
        const newLevelScores = [...curLevelScores];
        newLevelScores[mp]++;
        const allMatched = newMatchedIds.length === totalCards;

        if (allMatched) {
          const newTotalScores = [
            curTotalScores[0] + newLevelScores[0],
            curTotalScores[1] + newLevelScores[1],
          ];
          const winner: 0|1|"draw" = newLevelScores[0] > newLevelScores[1] ? 0 : newLevelScores[1] > newLevelScores[0] ? 1 : "draw";
          const newLevelWinners = [...curLevelWinners, winner];
          const isLastLevel = curLevel === 4;

          await update(ref(db, `games/${code}`), {
            matchedIds: JSON.stringify(newMatchedIds),
            flippedIds: "[]",
            locked: false,
            feedback: null,
            levelScores: JSON.stringify(newLevelScores),
            totalScores: JSON.stringify(newTotalScores),
            levelWinners: JSON.stringify(newLevelWinners),
            levelWinner: winner,
            phase: isLastLevel ? "allDone" : "levelDone",
          });
        } else {
          await update(ref(db, `games/${code}`), {
            matchedIds: JSON.stringify(newMatchedIds),
            flippedIds: "[]",
            locked: false,
            feedback: null,
            levelScores: JSON.stringify(newLevelScores),
          });
        }
      } else {
        await update(ref(db, `games/${code}`), {
          flippedIds: "[]",
          locked: false,
          feedback: null,
          currentPlayer: mp === 0 ? 1 : 0,
        });
      }
    }, isMatch ? 600 : 1100);
  };

  // Derived state
  const level = LEVELS[currentLevel] || LEVELS[0];
  const lc = LEVEL_COLORS[currentLevel] || LEVEL_COLORS[0];
  const names: [string, string] = [hostName || "Host", guestName || "Guest"];
  const myTurn = currentPlayer === myPlayer;
  const cards = cardSymbols.map((symbol, idx) => ({
    idx,
    symbol,
    flipped: flippedIds.includes(idx),
    matched: matchedIds.includes(idx),
  }));
  const overallWinner = totalScores[0] > totalScores[1] ? 0 : totalScores[1] > totalScores[0] ? 1 : "draw";

  // ── MENU ──────────────────────────────────────────────────────────────────
  if (phase === "menu") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <h3 className="text-gray-900 font-bold text-base">🌐 Memory Match Online</h3>
      </div>
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">📱</div>
        <p className="text-gray-900 font-black text-lg">Play with a Friend</p>
        <p className="text-gray-400 text-xs mt-1">Different phones · Real-time sync</p>
      </div>
      <div className="space-y-3">
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setPhase("setup_host")}
          className="w-full flex items-center gap-4 bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-left">
          <span className="text-4xl">🏠</span>
          <div>
            <p className="text-gray-900 font-bold text-sm">Create Room</p>
            <p className="text-gray-400 text-xs mt-0.5">Start a game, share the code</p>
          </div>
          <ChevronRight className="ml-auto w-5 h-5 text-indigo-400" />
        </motion.button>
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setPhase("setup_guest")}
          className="w-full flex items-center gap-4 bg-violet-50 border border-violet-100 rounded-2xl p-4 text-left">
          <span className="text-4xl">🔗</span>
          <div>
            <p className="text-gray-900 font-bold text-sm">Join Room</p>
            <p className="text-gray-400 text-xs mt-0.5">Enter the code from your friend</p>
          </div>
          <ChevronRight className="ml-auto w-5 h-5 text-violet-400" />
        </motion.button>
      </div>
    </div>
  );

  // ── SETUP HOST ────────────────────────────────────────────────────────────
  if (phase === "setup_host") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setPhase("menu")} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <h3 className="text-gray-900 font-bold text-base">🏠 Create Room</h3>
      </div>
      <div className="mb-6">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Your Name</label>
        <input
          className="w-full border-2 border-indigo-100 bg-indigo-50 rounded-2xl px-4 py-3 text-gray-900 font-bold text-sm outline-none focus:border-indigo-300 placeholder:text-gray-400"
          placeholder="Enter your name..."
          value={nameInput}
          onChange={e => setNameInput(e.target.value)}
          maxLength={16}
        />
      </div>
      {errorMsg && <p className="text-red-500 text-xs font-medium mb-3 text-center">{errorMsg}</p>}
      <motion.button whileTap={{ scale: 0.96 }} onClick={createRoom}
        disabled={loading || !nameInput.trim()}
        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-lg shadow-indigo-200 disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? "Creating..." : <><span>Create Room</span><ChevronRight className="w-4 h-4" /></>}
      </motion.button>
    </div>
  );

  // ── WAITING HOST ──────────────────────────────────────────────────────────
  if (phase === "waiting_host") return (
    <div className="px-4 pb-8 text-center">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <h3 className="text-gray-900 font-bold text-base">Waiting for Friend</h3>
      </div>
      <div className="text-5xl mb-3">⏳</div>
      <p className="text-gray-900 font-bold text-sm mb-1">Share this code with your friend</p>
      <p className="text-gray-400 text-xs mb-5">They enter this in &quot;Join Room&quot;</p>

      <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl py-5 px-6 mb-4">
        <p className="text-indigo-600 font-black text-5xl tracking-widest">{roomCode}</p>
      </div>

      <motion.button whileTap={{ scale: 0.95 }}
        onClick={() => { navigator.clipboard?.writeText(roomCode); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        className="flex items-center gap-2 mx-auto bg-gray-100 px-5 py-2.5 rounded-full text-sm font-bold text-gray-700 mb-6">
        {copied ? <><Check className="w-4 h-4 text-green-500" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Code</>}
      </motion.button>

      <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
        <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
        Waiting for opponent to join...
      </div>
    </div>
  );

  // ── SETUP GUEST ───────────────────────────────────────────────────────────
  if (phase === "setup_guest") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setPhase("menu")} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
          <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
        </button>
        <h3 className="text-gray-900 font-bold text-base">🔗 Join Room</h3>
      </div>
      <div className="space-y-4 mb-6">
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Your Name</label>
          <input
            className="w-full border-2 border-violet-100 bg-violet-50 rounded-2xl px-4 py-3 text-gray-900 font-bold text-sm outline-none focus:border-violet-300 placeholder:text-gray-400"
            placeholder="Enter your name..."
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            maxLength={16}
          />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Room Code</label>
          <input
            className="w-full border-2 border-violet-100 bg-violet-50 rounded-2xl px-4 py-3 text-gray-900 font-black text-2xl tracking-widest text-center outline-none focus:border-violet-300 placeholder:text-gray-300"
            placeholder="0000"
            value={codeInput}
            onChange={e => setCodeInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
            maxLength={4}
            inputMode="numeric"
          />
        </div>
      </div>
      {errorMsg && <p className="text-red-500 text-xs font-medium mb-3 text-center">{errorMsg}</p>}
      <motion.button whileTap={{ scale: 0.96 }} onClick={joinRoom}
        disabled={loading || !nameInput.trim() || codeInput.length !== 4}
        className="w-full py-4 rounded-2xl bg-violet-600 text-white font-black text-sm shadow-lg shadow-violet-200 disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? "Joining..." : <><span>Join Game</span><ChevronRight className="w-4 h-4" /></>}
      </motion.button>
    </div>
  );

  // ── WAITING GUEST ─────────────────────────────────────────────────────────
  if (phase === "waiting_guest") return (
    <div className="px-4 pb-8 text-center">
      <div className="text-5xl mb-3 mt-4">🎮</div>
      <p className="text-gray-900 font-bold text-sm mb-1">Joined! Waiting for host to start...</p>
      <p className="text-gray-400 text-xs mb-5">Room: <span className="font-bold text-indigo-600">{roomCode}</span></p>
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl px-4 py-3 inline-block mb-5">
        <p className="text-xs text-indigo-600 font-medium">🏠 Host: <span className="font-black">{hostName}</span></p>
      </div>
      <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
        <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
        Host is selecting the level...
      </div>
    </div>
  );

  // ── LEVEL SELECT ──────────────────────────────────────────────────────────
  if (phase === "levels") return (
    <div className="px-4 pb-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
          </button>
          <h3 className="text-gray-900 font-bold text-base">{myPlayer === 0 ? "Choose Level" : "Waiting..."}</h3>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-indigo-600 font-bold">{names[0]}: {totalScores[0]}</span>
          <span className="text-gray-300">|</span>
          <span className="text-violet-600 font-bold">{names[1]}: {totalScores[1]}</span>
        </div>
      </div>

      {myPlayer === 1 && (
        <div className="bg-violet-50 border border-violet-100 rounded-2xl px-4 py-3 mb-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            <p className="text-xs text-violet-600 font-medium">Waiting for <span className="font-black">{hostName}</span> to pick a level...</p>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {LEVELS.map((lv, i) => {
          const done = i < levelWinners.length;
          const w = done ? levelWinners[i] : null;
          const c = LEVEL_COLORS[i];
          const isNext = i === levelWinners.length;
          const canClick = myPlayer === 0 && isNext;
          return (
            <motion.button key={lv.id} whileTap={canClick ? { scale: 0.97 } : {}}
              onClick={() => { if (canClick) startLevel(i); }}
              disabled={!canClick}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 text-left transition-all
                ${done ? "bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed"
                  : isNext ? `${c.bg} ${c.border} shadow-sm ${canClick ? "cursor-pointer" : "cursor-default"}`
                  : "bg-gray-50 border-gray-100 opacity-40 cursor-not-allowed"}`}>
              <span className="text-3xl">{lv.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className={`font-bold text-sm ${isNext || done ? "text-gray-900" : "text-gray-500"}`}>Level {lv.id}: {lv.name}</p>
                  <span className={`text-[9px] text-white px-2 py-0.5 rounded-full font-bold ${c.badge}`}>{DIFFICULTY[i]}</span>
                </div>
                <p className="text-gray-400 text-xs mt-0.5">{lv.pairs} pairs · {lv.pairs * 2} cards</p>
              </div>
              <div className="shrink-0">
                {done ? (
                  <div className="text-center">
                    <div className="text-lg">{w === "draw" ? "🤝" : w === 0 ? "👑" : "🥈"}</div>
                    <p className="text-[9px] text-gray-500 font-medium">{w === "draw" ? "Draw" : w === 0 ? names[0] : names[1]}</p>
                  </div>
                ) : isNext ? (
                  canClick ? <ChevronRight className={`w-5 h-5 ${c.text}`} /> : <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
                ) : (
                  <span className="text-gray-300 text-lg">🔒</span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );

  // ── PLAYING ───────────────────────────────────────────────────────────────
  if (phase === "playing") return (
    <div className="px-3 pb-6">
      <div className="flex items-center gap-2 mb-3">
        <div className={`flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl ${lc.bg} border ${lc.border}`}>
          <span>{level.emoji}</span>
          <span className={`text-xs font-bold ${lc.text}`}>Level {level.id}: {level.name}</span>
          <span className={`ml-auto text-[9px] text-white px-2 py-0.5 rounded-full font-bold ${lc.badge}`}>{level.pairs * 2} cards</span>
        </div>
        <div className="bg-green-50 border border-green-100 px-2.5 py-1.5 rounded-xl flex items-center gap-1 shrink-0">
          <Wifi className="w-3 h-3 text-green-500" />
          <span className="text-[9px] text-green-600 font-bold">LIVE</span>
        </div>
      </div>

      <div className="flex gap-2 mb-2">
        {([0, 1] as const).map(p => (
          <div key={p} className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl border transition-all
            ${currentPlayer === p
              ? (p === 0 ? "border-indigo-300 bg-indigo-50" : "border-violet-300 bg-violet-50")
              : "border-gray-100 bg-gray-50"}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className={`w-2 h-2 rounded-full shrink-0 ${p === 0 ? "bg-indigo-500" : "bg-violet-500"}`} />
              <span className={`text-xs font-bold truncate ${currentPlayer === p ? (p === 0 ? "text-indigo-700" : "text-violet-700") : "text-gray-500"}`}>
                {names[p]}{p === myPlayer ? " (You)" : ""}
              </span>
              {currentPlayer === p && <span className="text-[8px] bg-indigo-500 text-white px-1.5 py-0.5 rounded-full font-bold shrink-0">TURN</span>}
            </div>
            <span className={`font-black text-lg ${currentPlayer === p ? (p === 0 ? "text-indigo-600" : "text-violet-600") : "text-gray-400"}`}>
              {levelScores[p]}
            </span>
          </div>
        ))}
      </div>

      {!myTurn && !feedback && (
        <p className="text-center text-xs text-gray-400 h-5 flex items-center justify-center">Waiting for {names[currentPlayer]} to flip...</p>
      )}
      {(myTurn || feedback) && <div className="h-5" />}

      <div className="relative">
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
              <span className={`px-4 py-2 rounded-full text-xs font-black shadow-lg ${feedback === "match" ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                {feedback === "match"
                  ? `✅ Match! ${names[currentPlayer]} plays again!`
                  : `❌ No match — ${names[currentPlayer === 0 ? 1 : 0]}'s turn`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }}>
        {cards.map(card => (
          <motion.button key={card.idx}
            whileTap={myTurn && !card.flipped && !card.matched && !locked ? { scale: 0.88 } : {}}
            onClick={() => { if (myTurn && !locked && !card.flipped && !card.matched) flipCard(card.idx); }}
            className={`aspect-square rounded-xl flex items-center justify-center transition-all duration-200 border-2
              ${card.matched ? "bg-green-50 border-green-200"
                : card.flipped
                  ? (currentPlayer === 0 ? "bg-indigo-50 border-indigo-300" : "bg-violet-50 border-violet-300")
                  : myTurn && !locked
                    ? "bg-gradient-to-br from-indigo-500 to-violet-600 border-indigo-400 cursor-pointer"
                    : "bg-gradient-to-br from-gray-300 to-gray-400 border-gray-300"}`}
            style={{ fontSize: `calc((min(100vw, 512px) - 32px) / ${level.cols} * 0.62)` }}>
            {card.flipped || card.matched
              ? card.symbol
              : <span className="text-white/80 font-black" style={{fontSize:'1rem'}}>?</span>}
          </motion.button>
        ))}
        </div>
      </div>{/* end relative */}
    </div>
  );

  // ── LEVEL DONE ────────────────────────────────────────────────────────────
  if (phase === "levelDone") {
    const isLastLevel = currentLevel === 4;
    return (
      <div className="px-4 pb-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }}
          className="text-6xl mb-3 mt-4">
          {levelWinner === "draw" ? "🤝" : "🥇"}
        </motion.div>
        <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">Level {level.id} Complete!</p>
        <p className="text-gray-900 font-black text-xl mb-4">
          {levelWinner === "draw" ? "It's a Draw! 🤝" : `${names[levelWinner as 0 | 1]} Wins! 🎉`}
        </p>
        <div className="flex gap-4 justify-center mb-6">
          {([0, 1] as const).map(p => (
            <div key={p} className="text-center">
              <p className={`font-black text-3xl ${p === 0 ? "text-indigo-600" : "text-violet-600"}`}>{levelScores[p]}</p>
              <p className="text-gray-400 text-xs">{names[p]}{p === myPlayer ? " (You)" : ""}</p>
            </div>
          ))}
        </div>
        <div className="bg-gray-50 rounded-2xl px-4 py-3 mb-5 flex items-center justify-between">
          <p className="text-xs text-gray-500 font-medium">Total Score</p>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="text-indigo-600">{names[0]}: {totalScores[0]}</span>
            <span className="text-gray-300">|</span>
            <span className="text-violet-600">{names[1]}: {totalScores[1]}</span>
          </div>
        </div>

        {myPlayer === 0 ? (
          isLastLevel ? (
            <motion.button whileTap={{ scale: 0.96 }}
              onClick={async () => { await update(ref(getDb(), `games/${roomCodeRef.current}`), { phase: "allDone" }); }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm shadow-lg">
              🏆 See Final Results
            </motion.button>
          ) : (
            <motion.button whileTap={{ scale: 0.96 }}
              onClick={async () => { await update(ref(getDb(), `games/${roomCodeRef.current}`), { phase: "waiting" }); }}
              className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-lg shadow-indigo-200 flex items-center justify-center gap-2">
              Next Level <ChevronRight className="w-4 h-4" />
            </motion.button>
          )
        ) : (
          <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-2">
            <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            Waiting for host to continue...
          </div>
        )}
      </div>
    );
  }

  // ── ALL DONE ──────────────────────────────────────────────────────────────
  if (phase === "allDone") return (
    <div className="px-4 pb-8">
      <div className="text-center pt-2 mb-5">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
          className="text-6xl mb-3">
          {overallWinner === "draw" ? "🤝" : overallWinner === myPlayer ? "🏆" : "🥈"}
        </motion.div>
        <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">Game Over!</p>
        <p className="text-gray-900 font-black text-2xl">
          {overallWinner === "draw" ? "Perfect Draw!" : overallWinner === myPlayer ? "You Win! 🎉" : `${names[overallWinner as 0|1]} Wins!`}
        </p>
        <div className="flex gap-6 justify-center mt-3">
          {([0, 1] as const).map(p => (
            <div key={p} className="text-center">
              <p className={`font-black text-4xl ${p === 0 ? "text-indigo-600" : "text-violet-600"}`}>{totalScores[p]}</p>
              <p className="text-gray-500 text-xs font-medium">{names[p]}{p === myPlayer ? " (You)" : ""}</p>
            </div>
          ))}
        </div>
      </div>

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
                  <span className={`text-xs font-bold ${w === 0 ? "text-indigo-600" : "text-violet-600"}`}>
                    👑 {names[w as 0 | 1]}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <motion.button whileTap={{ scale: 0.96 }} onClick={onBack}
        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm shadow-lg shadow-indigo-200">
        🔄 Play Again
      </motion.button>
    </div>
  );

  return null;
}
