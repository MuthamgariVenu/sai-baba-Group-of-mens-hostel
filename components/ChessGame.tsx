"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, ChevronRight, Copy, Check, Wifi } from "lucide-react";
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

// ─── Chess Engine ─────────────────────────────────────────────────────────────
type PT = "K"|"Q"|"R"|"B"|"N"|"P";
type PC = "w"|"b";
type Sq = { t: PT; c: PC } | null;
type Board = Sq[][];
type Pos = [number, number];
type CR = { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean };

export interface GS {
  board: Board;
  turn: PC;
  ep: Pos | null;
  cr: CR;
  status: "playing"|"check"|"checkmate"|"stalemate";
  winner: PC | null;
}

const SYM: Record<string, string> = {
  wK:"♔", wQ:"♕", wR:"♖", wB:"♗", wN:"♘", wP:"♙",
  bK:"♚", bQ:"♛", bR:"♜", bB:"♝", bN:"♞", bP:"♟",
};

function ib(r: number, c: number) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
function op(c: PC): PC { return c === "w" ? "b" : "w"; }

function initBoard(): Board {
  const b: Board = Array(8).fill(null).map(() => Array(8).fill(null));
  const back: PT[] = ["R","N","B","Q","K","B","N","R"];
  back.forEach((t, c) => { b[0][c] = { t, c: "b" }; b[7][c] = { t, c: "w" }; });
  for (let c = 0; c < 8; c++) { b[1][c] = { t: "P", c: "b" }; b[6][c] = { t: "P", c: "w" }; }
  return b;
}

export function initGame(): GS {
  return { board: initBoard(), turn: "w", ep: null, cr: { wK:true, wQ:true, bK:true, bQ:true }, status: "playing", winner: null };
}

function isAttacked(board: Board, [r, c]: Pos, by: PC): boolean {
  const pd = by === "w" ? 1 : -1;
  for (const dc of [-1, 1]) {
    const p = ib(r+pd, c+dc) ? board[r+pd][c+dc] : null;
    if (p?.c === by && p.t === "P") return true;
  }
  for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
    const p = ib(r+dr, c+dc) ? board[r+dr][c+dc] : null;
    if (p?.c === by && p.t === "N") return true;
  }
  for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
    let nr = r+dr, nc = c+dc;
    while (ib(nr, nc)) { const p = board[nr][nc]; if (p) { if (p.c===by&&(p.t==="B"||p.t==="Q")) return true; break; } nr+=dr; nc+=dc; }
  }
  for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    let nr = r+dr, nc = c+dc;
    while (ib(nr, nc)) { const p = board[nr][nc]; if (p) { if (p.c===by&&(p.t==="R"||p.t==="Q")) return true; break; } nr+=dr; nc+=dc; }
  }
  for (const [dr, dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]) {
    const p = ib(r+dr, c+dc) ? board[r+dr][c+dc] : null;
    if (p?.c === by && p.t === "K") return true;
  }
  return false;
}

function kingPos(board: Board, c: PC): Pos {
  for (let r = 0; r < 8; r++) for (let col = 0; col < 8; col++) {
    const p = board[r][col];
    if (p?.t === "K" && p.c === c) return [r, col];
  }
  return [-1, -1];
}

function inCheck(board: Board, c: PC): boolean {
  return isAttacked(board, kingPos(board, c), op(c));
}

function pseudoMoves(board: Board, [r, c]: Pos, ep: Pos | null, cr: CR): Pos[] {
  const sq = board[r][c];
  if (!sq) return [];
  const { t, c: col } = sq;
  const moves: Pos[] = [];
  const ray = (dr: number, dc: number) => {
    let nr = r+dr, nc = c+dc;
    while (ib(nr, nc)) { const p = board[nr][nc]; if (p?.c === col) break; moves.push([nr, nc]); if (p) break; nr+=dr; nc+=dc; }
  };
  if (t === "P") {
    const d = col === "w" ? -1 : 1, sr = col === "w" ? 6 : 1;
    if (ib(r+d, c) && !board[r+d][c]) { moves.push([r+d, c]); if (r === sr && !board[r+2*d][c]) moves.push([r+2*d, c]); }
    for (const dc of [-1, 1]) {
      if (!ib(r+d, c+dc)) continue;
      if (board[r+d][c+dc]?.c === op(col)) moves.push([r+d, c+dc]);
      if (ep && r+d === ep[0] && c+dc === ep[1]) moves.push([r+d, c+dc]);
    }
  } else if (t === "N") {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])
      if (ib(r+dr, c+dc) && board[r+dr][c+dc]?.c !== col) moves.push([r+dr, c+dc]);
  } else if (t === "B") { for (const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) ray(dr,dc); }
  else if (t === "R") { for (const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]) ray(dr,dc); }
  else if (t === "Q") { for (const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]) ray(dr,dc); }
  else if (t === "K") {
    for (const [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]])
      if (ib(r+dr, c+dc) && board[r+dr][c+dc]?.c !== col) moves.push([r+dr, c+dc]);
    const br = col === "w" ? 7 : 0;
    if (r === br && c === 4) {
      if ((col==="w"?cr.wK:cr.bK) && !board[br][5] && !board[br][6] && board[br][7]?.t==="R") moves.push([br,6]);
      if ((col==="w"?cr.wQ:cr.bQ) && !board[br][3] && !board[br][2] && !board[br][1] && board[br][0]?.t==="R") moves.push([br,2]);
    }
  }
  return moves;
}

function doMove(board: Board, from: Pos, to: Pos, ep: Pos | null): Board {
  const nb = board.map(row => [...row]);
  const piece = nb[from[0]][from[1]];
  if (!piece) return nb;
  nb[to[0]][to[1]] = piece; nb[from[0]][from[1]] = null;
  if (piece.t==="P" && ep && to[0]===ep[0] && to[1]===ep[1]) nb[piece.c==="w"?ep[0]+1:ep[0]-1][ep[1]] = null;
  if (piece.t==="K" && Math.abs(to[1]-from[1])===2) {
    const r = from[0];
    if (to[1]===6) { nb[r][5]=nb[r][7]; nb[r][7]=null; } else { nb[r][3]=nb[r][0]; nb[r][0]=null; }
  }
  if (piece.t==="P" && (to[0]===0||to[0]===7)) nb[to[0]][to[1]] = { t:"Q", c:piece.c };
  return nb;
}

export function legalMoves(gs: GS, pos: Pos): Pos[] {
  const piece = gs.board[pos[0]][pos[1]];
  if (!piece || piece.c !== gs.turn) return [];
  return pseudoMoves(gs.board, pos, gs.ep, gs.cr).filter(to => {
    const nb = doMove(gs.board, pos, to, gs.ep);
    if (inCheck(nb, piece.c)) return false;
    if (piece.t==="K" && Math.abs(to[1]-pos[1])===2) {
      if (inCheck(gs.board, piece.c)) return false;
      const mid: Pos = [pos[0], pos[1]+(to[1]>pos[1]?1:-1)];
      if (inCheck(doMove(gs.board, pos, mid, null), piece.c)) return false;
    }
    return true;
  });
}

export function applyMove(gs: GS, from: Pos, to: Pos): GS {
  const piece = gs.board[from[0]][from[1]];
  if (!piece) return gs;
  const nb = doMove(gs.board, from, to, gs.ep);
  const nc: CR = { ...gs.cr };
  if (piece.t==="K") { if (piece.c==="w") { nc.wK=false; nc.wQ=false; } else { nc.bK=false; nc.bQ=false; } }
  if (piece.t==="R") {
    if (from[0]===7&&from[1]===7) nc.wK=false; if (from[0]===7&&from[1]===0) nc.wQ=false;
    if (from[0]===0&&from[1]===7) nc.bK=false; if (from[0]===0&&from[1]===0) nc.bQ=false;
  }
  let nep: Pos | null = null;
  if (piece.t==="P" && Math.abs(to[0]-from[0])===2) nep = [(from[0]+to[0])/2, from[1]];
  const nextTurn = op(piece.c);
  const nextGs: GS = { board:nb, turn:nextTurn, ep:nep, cr:nc, status:"playing", winner:null };
  const hasMove = Array.from({length:8},(_,r)=>Array.from({length:8},(_,c):Pos=>[r,c])).flat()
    .some(p => nb[p[0]][p[1]]?.c===nextTurn && legalMoves(nextGs, p).length>0);
  const chk = inCheck(nb, nextTurn);
  let status: GS["status"] = "playing"; let winner: PC|null = null;
  if (!hasMove) { if (chk) { status="checkmate"; winner=piece.c; } else status="stalemate"; }
  else if (chk) status="check";
  return { ...nextGs, status, winner };
}

// ─── Board UI (shared) ────────────────────────────────────────────────────────
function ChessBoard({
  gs, myColor, onMove,
}: {
  gs: GS;
  myColor: PC | null; // null = local (both sides)
  onMove: (from: Pos, to: Pos) => void;
}) {
  const [sel, setSel] = useState<Pos | null>(null);
  const [moves, setMoves] = useState<Pos[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Pos; to: Pos } | null>(null);

  const kp = kingPos(gs.board, gs.turn);
  const isMyTurn = myColor === null || gs.turn === myColor;
  const isOver = gs.status === "checkmate" || gs.status === "stalemate";

  // Flip board so Black sees their pieces at the bottom
  const flip = myColor === "b";
  const displayRows = flip ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const displayCols = flip ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const rankLabels = flip ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
  const fileLabels = flip ? ["h","g","f","e","d","c","b","a"] : ["a","b","c","d","e","f","g","h"];

  const handleClick = (pos: Pos) => {
    if (isOver || !isMyTurn) return;
    const piece = gs.board[pos[0]][pos[1]];
    if (sel && moves.some(([r, c]) => r === pos[0] && c === pos[1])) {
      onMove(sel, pos);
      setLastMove({ from: sel, to: pos });
      setSel(null); setMoves([]);
      return;
    }
    if (piece?.c === gs.turn) { setSel(pos); setMoves(legalMoves(gs, pos)); return; }
    setSel(null); setMoves([]);
  };

  const isValid = (pos: Pos) => moves.some(([r, c]) => r === pos[0] && c === pos[1]);

  return (
    <div className="px-1 flex justify-center">
      {/* Cap board size so it fits both width and height on all screens */}
      <div style={{ width: '100%', maxWidth: 'calc(90vh - 180px)' }}>
      <div className="flex">
        {/* Rank labels */}
        <div className="flex flex-col shrink-0" style={{ width: 14 }}>
          {rankLabels.map(n => (
            <div key={n} className="flex-1 flex items-center justify-center">
              <span className="text-[8px] text-gray-400 font-mono">{n}</span>
            </div>
          ))}
        </div>
        {/* Board */}
        <div className="flex-1 grid grid-cols-8 border border-gray-300 rounded-lg overflow-hidden shadow-md aspect-square">
          {displayRows.flatMap(r => displayCols.map(c => {
            const isLight = (r+c)%2 === 0;
            const piece = gs.board[r][c];
            const isSel = sel&&sel[0]===r&&sel[1]===c;
            const isVM = isValid([r,c]);
            const isLF = lastMove?.from[0]===r&&lastMove?.from[1]===c;
            const isLT = lastMove?.to[0]===r&&lastMove?.to[1]===c;
            const isKC = gs.status!=="playing"&&gs.status!=="stalemate"&&r===kp[0]&&c===kp[1];
            return (
              <button key={`${r}${c}`} onClick={() => handleClick([r,c])}
                className={`aspect-square flex items-center justify-center relative transition-colors
                  ${isKC?"bg-red-400":isSel?"bg-yellow-300":isLF||isLT?"bg-blue-200":isLight?"bg-[#f0d9b5]":"bg-[#b58863]"}`}>
                {isVM && (
                  piece
                    ? <div className="absolute inset-0 ring-[3px] ring-green-500 ring-inset z-10 rounded-sm"/>
                    : <div className="w-3 h-3 rounded-full bg-black/25 absolute z-10"/>
                )}
                {piece && (
                  <span className="select-none leading-none z-20" style={{
                    fontSize: 'calc((min(100vw, 512px, 90vh - 180px) - 22px) / 9)',
                    color: piece.c === "w" ? "#f8f0d8" : "#1a0a00",
                    filter: piece.c === "w"
                      ? "drop-shadow(0 0 1.5px #000) drop-shadow(0 1px 2px rgba(0,0,0,0.9))"
                      : "drop-shadow(0 0 1px rgba(255,255,255,0.5)) drop-shadow(0 1px 1px rgba(0,0,0,0.6))",
                  }}>
                    {SYM[piece.c + piece.t]}
                  </span>
                )}
              </button>
            );
          }))}
        </div>
      </div>
      {/* File labels */}
      <div className="flex ml-[14px]">
        {fileLabels.map(f => (
          <div key={f} className="flex-1 text-center"><span className="text-[8px] text-gray-400 font-mono">{f}</span></div>
        ))}
      </div>
      </div>{/* end maxWidth wrapper */}
    </div>
  );
}

// ─── LOCAL GAME ───────────────────────────────────────────────────────────────
export function ChessGameLocal({ onBack }: { onBack: () => void }) {
  const [gs, setGs] = useState<GS>(initGame);
  const [names, setNames] = useState(["White", "Black"]);
  const [phase, setPhase] = useState<"names"|"playing">("names");

  const handleMove = useCallback((from: Pos, to: Pos) => {
    setGs(prev => applyMove(prev, from, to));
  }, []);

  if (phase === "names") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500"/></button>
        <h3 className="text-gray-900 font-bold text-base">♟ Chess · Local</h3>
      </div>
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">♟</div>
        <p className="text-gray-900 font-black text-lg">Enter Player Names</p>
        <p className="text-gray-400 text-xs mt-1">2 players · same device · take turns</p>
      </div>
      <div className="space-y-3 mb-6">
        {[0,1].map(i => (
          <div key={i} className={`flex items-center gap-3 border-2 rounded-2xl px-4 py-3 ${i===0?"border-amber-200 bg-amber-50":"border-gray-200 bg-gray-800"}`}>
            <span className="text-2xl shrink-0">{i===0?"♔":"♚"}</span>
            <input
              className={`flex-1 font-bold text-sm outline-none placeholder:text-gray-400 bg-transparent ${i===0?"text-gray-900":"text-white placeholder:text-gray-400"}`}
              placeholder={`${i===0?"White":"Black"} player name...`}
              value={names[i]}
              onChange={e => setNames(n => { const nn=[...n]; nn[i]=e.target.value; return nn; })}
              maxLength={16}
            />
          </div>
        ))}
      </div>
      <motion.button whileTap={{scale:0.96}} onClick={() => setPhase("playing")}
        className="w-full py-4 rounded-2xl bg-gray-900 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2">
        Start Game ♟
      </motion.button>
    </div>
  );

  const isOver = gs.status==="checkmate"||gs.status==="stalemate";

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2 px-2">
        <button onClick={() => { setPhase("names"); setGs(initGame()); }}
          className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center shrink-0">
          <RotateCcw className="w-3.5 h-3.5 text-gray-500"/>
        </button>
        <div className="flex-1 flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
          {[0,1].map(i => {
            const c = i===0?"w":"b";
            const active = gs.turn===c && !isOver;
            return (
              <div key={i} className={`flex items-center gap-1.5 transition-opacity ${active?"opacity-100":"opacity-40"}`}>
                <span className="text-base">{i===0?"♔":"♚"}</span>
                <span className={`text-xs font-bold ${active?"text-gray-900":"text-gray-400"}`}>{names[i]}</span>
                {active && <span className="text-[8px] bg-gray-800 text-white px-1.5 py-0.5 rounded-full font-bold">TURN</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Status */}
      <AnimatePresence>
        {gs.status!=="playing" && (
          <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            className={`text-center text-xs font-bold mb-2 py-2 mx-2 rounded-xl
              ${gs.status==="checkmate"?"bg-red-100 text-red-700":gs.status==="stalemate"?"bg-gray-100 text-gray-600":"bg-orange-100 text-orange-700"}`}>
            {gs.status==="check" && `⚠️ Check! ${names[gs.turn==="w"?0:1]} is under attack`}
            {gs.status==="checkmate" && `♟ Checkmate! ${names[gs.winner==="w"?0:1]} wins! 🎉`}
            {gs.status==="stalemate" && "🤝 Stalemate — it's a draw!"}
          </motion.div>
        )}
      </AnimatePresence>

      <ChessBoard gs={gs} myColor={null} onMove={handleMove} />

      {isOver && (
        <div className="mt-3 px-2">
          <motion.button whileTap={{scale:0.96}} onClick={() => setGs(initGame())}
            className="w-full py-3.5 rounded-2xl bg-gray-900 text-white font-black text-sm">
            🔄 Play Again
          </motion.button>
        </div>
      )}
    </div>
  );
}

// ─── ONLINE GAME ──────────────────────────────────────────────────────────────
type OPhase = "menu"|"setup_host"|"waiting_host"|"setup_guest"|"waiting_guest"|"playing"|"ended";

export function ChessGameOnline({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<OPhase>("menu");
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [myColor, setMyColor] = useState<PC>("w");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const [hostName, setHostName] = useState("");
  const [guestName, setGuestName] = useState("");
  const [gs, setGs] = useState<GS>(initGame);

  const myColorRef = useRef<PC>("w");
  const listenerRef = useRef<(()=>void)|null>(null);
  const roomCodeRef = useRef("");

  const unsubscribe = () => { listenerRef.current?.(); };
  const setColor = (c: PC) => { myColor; myColorRef.current = c; setMyColor(c); };

  const subscribeToRoom = useCallback((code: string) => {
    const db = getDb();
    const unsub = onValue(ref(db, `chess/${code}`), snap => {
      const d = snap.val();
      if (!d) return;
      setHostName(d.hostName || "");
      setGuestName(d.guestName || "");
      try {
        const newGs: GS = {
          board: JSON.parse(d.board),
          turn: d.turn,
          ep: d.ep ? JSON.parse(d.ep) : null,
          cr: JSON.parse(d.cr),
          status: d.status,
          winner: d.winner || null,
        };
        setGs(newGs);
      } catch {}
      const mc = myColorRef.current;
      if (d.fbPhase === "waiting" && d.guestName) {
        if (mc === "w") setPhase("playing");
        else setPhase("playing");
      }
      if (d.fbPhase === "playing") setPhase("playing");
      if (d.fbPhase === "ended") setPhase("ended");
    });
    listenerRef.current = unsub;
  }, [myColor]);

  const writeGs = async (code: string, newGs: GS) => {
    await update(ref(getDb(), `chess/${code}`), {
      board: JSON.stringify(newGs.board),
      turn: newGs.turn,
      ep: newGs.ep ? JSON.stringify(newGs.ep) : null,
      cr: JSON.stringify(newGs.cr),
      status: newGs.status,
      winner: newGs.winner || null,
      fbPhase: newGs.status==="checkmate"||newGs.status==="stalemate" ? "ended" : "playing",
    });
  };

  const createRoom = async () => {
    if (!nameInput.trim()) return;
    setLoading(true); setErrorMsg("");
    try {
      const code = Math.floor(1000+Math.random()*9000).toString();
      const startGs = initGame();
      await set(ref(getDb(), `chess/${code}`), {
        hostName: nameInput.trim(), guestName: null, fbPhase: "waiting",
        board: JSON.stringify(startGs.board), turn: "w", ep: null,
        cr: JSON.stringify(startGs.cr), status: "playing", winner: null, createdAt: Date.now(),
      });
      setColor("w"); setRoomCode(code); roomCodeRef.current = code;
      setGs(startGs); setPhase("waiting_host");
      subscribeToRoom(code);
    } catch { setErrorMsg("Failed. Check connection."); }
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!nameInput.trim() || codeInput.length !== 4) return;
    setLoading(true); setErrorMsg("");
    try {
      const code = codeInput.trim();
      const snap = await get(ref(getDb(), `chess/${code}`));
      if (!snap.exists()) { setErrorMsg("Room not found!"); setLoading(false); return; }
      const d = snap.val();
      if (d.guestName) { setErrorMsg("Room is full!"); setLoading(false); return; }
      await update(ref(getDb(), `chess/${code}`), { guestName: nameInput.trim(), fbPhase: "playing" });
      setColor("b"); setRoomCode(code); roomCodeRef.current = code;
      setPhase("playing"); subscribeToRoom(code);
    } catch { setErrorMsg("Failed. Check connection."); }
    setLoading(false);
  };

  const handleMove = useCallback(async (from: Pos, to: Pos) => {
    const code = roomCodeRef.current;
    if (!code) return;
    const snap = await get(ref(getDb(), `chess/${code}`));
    const d = snap.val();
    if (!d) return;
    const curGs: GS = { board: JSON.parse(d.board), turn: d.turn, ep: d.ep?JSON.parse(d.ep):null, cr: JSON.parse(d.cr), status: d.status, winner: d.winner||null };
    if (curGs.turn !== myColorRef.current) return;
    const newGs = applyMove(curGs, from, to);
    setGs(newGs);
    await writeGs(code, newGs);
  }, []);

  const names: [string, string] = [hostName||"White", guestName||"Black"];
  const isOver = gs.status==="checkmate"||gs.status==="stalemate";

  if (phase==="menu") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500"/></button>
        <h3 className="text-gray-900 font-bold text-base">🌐 Chess · Online</h3>
      </div>
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">♟</div>
        <p className="text-gray-900 font-black text-lg">Play Chess with a Friend</p>
        <p className="text-gray-400 text-xs mt-1">Different phones · Real-time</p>
      </div>
      <div className="space-y-3">
        <motion.button whileTap={{scale:0.97}} onClick={() => setPhase("setup_host")}
          className="w-full flex items-center gap-4 bg-amber-50 border border-amber-100 rounded-2xl p-4 text-left">
          <span className="text-4xl">🏠</span>
          <div><p className="text-gray-900 font-bold text-sm">Create Room</p><p className="text-gray-400 text-xs mt-0.5">You play White · share code with friend</p></div>
          <ChevronRight className="ml-auto w-5 h-5 text-amber-400"/>
        </motion.button>
        <motion.button whileTap={{scale:0.97}} onClick={() => setPhase("setup_guest")}
          className="w-full flex items-center gap-4 bg-gray-100 border border-gray-200 rounded-2xl p-4 text-left">
          <span className="text-4xl">🔗</span>
          <div><p className="text-gray-900 font-bold text-sm">Join Room</p><p className="text-gray-400 text-xs mt-0.5">You play Black · enter friend&apos;s code</p></div>
          <ChevronRight className="ml-auto w-5 h-5 text-gray-400"/>
        </motion.button>
      </div>
    </div>
  );

  if (phase==="setup_host") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setPhase("menu")} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500"/></button>
        <h3 className="text-gray-900 font-bold text-base">🏠 Create Room</h3>
      </div>
      <div className="mb-6">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Your Name (White ♔)</label>
        <input className="w-full border-2 border-amber-100 bg-amber-50 rounded-2xl px-4 py-3 text-gray-900 font-bold text-sm outline-none focus:border-amber-300 placeholder:text-gray-400"
          placeholder="Enter your name..." value={nameInput} onChange={e => setNameInput(e.target.value)} maxLength={16}/>
      </div>
      {errorMsg && <p className="text-red-500 text-xs font-medium mb-3 text-center">{errorMsg}</p>}
      <motion.button whileTap={{scale:0.96}} onClick={createRoom} disabled={loading||!nameInput.trim()}
        className="w-full py-4 rounded-2xl bg-gray-900 text-white font-black text-sm shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? "Creating..." : <><span>Create Room</span><ChevronRight className="w-4 h-4"/></>}
      </motion.button>
    </div>
  );

  if (phase==="waiting_host") return (
    <div className="px-4 pb-8 text-center">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => { unsubscribe(); setPhase("menu"); }} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500"/></button>
        <h3 className="text-gray-900 font-bold text-base">Waiting for Friend</h3>
      </div>
      <div className="text-5xl mb-3">⏳</div>
      <p className="text-gray-900 font-bold text-sm mb-1">Share this code</p>
      <p className="text-gray-400 text-xs mb-5">Friend enters this in &quot;Join Room&quot;</p>
      <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl py-5 px-6 mb-4">
        <p className="text-amber-700 font-black text-5xl tracking-widest">{roomCode}</p>
      </div>
      <motion.button whileTap={{scale:0.95}}
        onClick={() => { navigator.clipboard?.writeText(roomCode); setCopied(true); setTimeout(()=>setCopied(false),2000); }}
        className="flex items-center gap-2 mx-auto bg-gray-100 px-5 py-2.5 rounded-full text-sm font-bold text-gray-700 mb-6">
        {copied ? <><Check className="w-4 h-4 text-green-500"/> Copied!</> : <><Copy className="w-4 h-4"/> Copy Code</>}
      </motion.button>
      <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"/>Waiting for Black player...
      </div>
    </div>
  );

  if (phase==="setup_guest") return (
    <div className="px-4 pb-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setPhase("menu")} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5 text-gray-500"/></button>
        <h3 className="text-gray-900 font-bold text-base">🔗 Join Room</h3>
      </div>
      <div className="space-y-4 mb-6">
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Your Name (Black ♚)</label>
          <input className="w-full border-2 border-gray-200 bg-gray-50 rounded-2xl px-4 py-3 text-gray-900 font-bold text-sm outline-none focus:border-gray-400 placeholder:text-gray-400"
            placeholder="Enter your name..." value={nameInput} onChange={e => setNameInput(e.target.value)} maxLength={16}/>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Room Code</label>
          <input className="w-full border-2 border-gray-200 bg-gray-50 rounded-2xl px-4 py-3 text-gray-900 font-black text-2xl tracking-widest text-center outline-none focus:border-gray-400 placeholder:text-gray-300"
            placeholder="0000" value={codeInput} onChange={e => setCodeInput(e.target.value.replace(/\D/g,"").slice(0,4))} maxLength={4} inputMode="numeric"/>
        </div>
      </div>
      {errorMsg && <p className="text-red-500 text-xs font-medium mb-3 text-center">{errorMsg}</p>}
      <motion.button whileTap={{scale:0.96}} onClick={joinRoom} disabled={loading||!nameInput.trim()||codeInput.length!==4}
        className="w-full py-4 rounded-2xl bg-gray-900 text-white font-black text-sm shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? "Joining..." : <><span>Join Game</span><ChevronRight className="w-4 h-4"/></>}
      </motion.button>
    </div>
  );

  if (phase==="waiting_guest") return (
    <div className="px-4 pb-8 text-center">
      <div className="text-5xl mb-3 mt-4">♟</div>
      <p className="text-gray-900 font-bold text-sm mb-1">Joined! Waiting for host to move...</p>
      <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-4">
        <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse"/>Connecting...
      </div>
    </div>
  );

  // Playing / Ended
  const myTurn = gs.turn === myColor && !isOver;

  return (
    <div className="pb-4">
      <div className="flex items-center gap-2 mb-2 px-2">
        <div className="flex-1 flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
          {[0,1].map(i => {
            const c = i===0?"w":"b";
            const active = gs.turn===c && !isOver;
            const isMe = myColor===c;
            return (
              <div key={i} className={`flex items-center gap-1.5 transition-opacity ${active?"opacity-100":"opacity-40"}`}>
                <span className="text-base">{i===0?"♔":"♚"}</span>
                <span className={`text-xs font-bold ${active?"text-gray-900":"text-gray-400"}`}>
                  {names[i]}{isMe?" (You)":""}
                </span>
                {active && <span className="text-[8px] bg-gray-800 text-white px-1.5 py-0.5 rounded-full font-bold">TURN</span>}
              </div>
            );
          })}
        </div>
        <div className="bg-green-50 border border-green-100 px-2.5 py-1.5 rounded-xl flex items-center gap-1 shrink-0">
          <Wifi className="w-3 h-3 text-green-500"/>
          <span className="text-[9px] text-green-600 font-bold">LIVE</span>
        </div>
      </div>

      <AnimatePresence>
        {gs.status!=="playing" && (
          <motion.div initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            className={`text-center text-xs font-bold mb-2 py-2 mx-2 rounded-xl
              ${gs.status==="checkmate"?"bg-red-100 text-red-700":gs.status==="stalemate"?"bg-gray-100 text-gray-600":"bg-orange-100 text-orange-700"}`}>
            {gs.status==="check" && `⚠️ Check! ${names[gs.turn==="w"?0:1]} is under attack`}
            {gs.status==="checkmate" && `♟ Checkmate! ${names[gs.winner==="w"?0:1]} wins! 🎉`}
            {gs.status==="stalemate" && "🤝 Stalemate — it's a draw!"}
          </motion.div>
        )}
      </AnimatePresence>

      {!myTurn && !isOver && (
        <p className="text-center text-xs text-gray-400 mb-2">Waiting for {names[gs.turn==="w"?0:1]} to move...</p>
      )}

      <ChessBoard gs={gs} myColor={myColor} onMove={handleMove}/>

      {isOver && (
        <div className="mt-3 px-2">
          <motion.button whileTap={{scale:0.96}} onClick={onBack}
            className="w-full py-3.5 rounded-2xl bg-gray-900 text-white font-black text-sm">
            🔄 Play Again
          </motion.button>
        </div>
      )}
    </div>
  );
}
