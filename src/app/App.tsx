import { useState, useEffect, useCallback, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw, Check, X, SkipForward, Copy, Settings, Wifi, WifiOff } from 'lucide-react';
import { db, FIREBASE_CONFIGURED } from '../firebase';
import { ref, onValue, set, get } from 'firebase/database';

// ─── Constantes ────────────────────────────────────────────────────────────────

const ALPHABET = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','Ñ','O','P','Q','R','S','T','U','V','W','X','Y','Z'];

const ROSCOS: Record<string, string>[] = [
  { A:"Empieza con A: Líquido vital que cubre el 70% de la Tierra", B:"Empieza con B: Deporte con pelota naranja", C:"Empieza con C: Animal doméstico que maúlla", D:"Empieza con D: Tiene 10 unidades", E:"Empieza con E: Continente donde está España", F:"Empieza con F: Deporte rey mundial", G:"Empieza con G: Instrumento de seis cuerdas", H:"Empieza con H: Agua solidificada por el frío", I:"Empieza con I: País en Asia del Sur", J:"Empieza con J: Ciudad capital de Indonesia", K:"Empieza con K: Deporte de patadas y golpes", L:"Empieza con L: Satélite natural de la Tierra", M:"Empieza con M: Capital de España", N:"Empieza con N: Número después del ocho", Ñ:"Contiene la Ñ: Persona pequeña", O:"Empieza con O: Metal precioso amarillo", P:"Empieza con P: Fruta tropical amarilla alargada", Q:"Empieza con Q: Producto lácteo de leche cuajada", R:"Empieza con R: Animal que roe", S:"Empieza con S: Estrella del sistema solar", T:"Empieza con T: Bebida caliente con hierbas", U:"Empieza con U: Fruto morado usado para vino", V:"Empieza con V: Animal que produce leche", W:"Contiene la W: Deporte acuático con tabla y vela", X:"Contiene la X: Instrumento musical de percusión", Y:"Empieza con Y: Embarcación de lujo", Z:"Empieza con Z: Calzado deportivo" },
  { A:"Empieza con A: Color que resulta de mezclar rojo y amarillo", B:"Empieza con B: Prenda de vestir para la cabeza", C:"Empieza con C: Utensilio para comer sopa", D:"Empieza con D: Séptimo día de la semana", E:"Empieza con E: Medio de transporte que sube pisos", F:"Empieza con F: Mes del año con 28 o 29 días", G:"Empieza con G: Ave de corral que pone huevos", H:"Empieza con H: Órgano que bombea sangre", I:"Empieza con I: Arco de colores en el cielo", J:"Empieza con J: Deporte con raqueta y red", K:"Empieza con K: Unidad de peso de mil gramos", L:"Empieza con L: Instrumento de lectura", M:"Empieza con M: Fruta roja redonda", N:"Empieza con N: Postre helado", Ñ:"Empieza con Ñ: Animal herbívoro similar al búfalo", O:"Empieza con O: Sentido para escuchar", P:"Empieza con P: Alimento que se hace con harina", Q:"Empieza con Q: Verbo de amar", R:"Empieza con R: Prenda de vestir femenina", S:"Empieza con S: Día después del viernes", T:"Empieza con T: Tela resistente azul para pantalones", U:"Empieza con U: Dedo más grande de la mano", V:"Empieza con V: Día anterior al sábado", W:"Contiene la W: Sistema operativo de Microsoft", X:"Contiene la X: Deporte de lucha mexicana", Y:"Contiene la Y: Pantalón vaquero", Z:"Empieza con Z: Verdura alargada verde" },
  { A:"Empieza con A: Insecto que produce miel", B:"Empieza con B: Prenda que se usa en la playa", C:"Empieza con C: Vehículo con cuatro ruedas", D:"Empieza con D: Instrumento de percusión circular", E:"Empieza con E: Animal grande con trompa", F:"Empieza con F: Instrumento musical de viento", G:"Empieza con G: Deporte que se juega en un campo verde", H:"Empieza con H: Insecto que vuela y pica", I:"Empieza con I: País europeo con forma de bota", J:"Empieza con J: Líquido para lavarse las manos", K:"Empieza con K: Prenda tradicional japonesa", L:"Empieza con L: Animal salvaje con melena", M:"Empieza con M: Instrumento de medición del tiempo", N:"Empieza con N: Fenómeno atmosférico de agua congelada", Ñ:"Empieza con Ñ: Raíz comestible de color blanco", O:"Empieza con O: Animal marino con ocho tentáculos", P:"Empieza con P: Ave que habla y tiene colores vivos", Q:"Empieza con Q: Profesión médica que opera", R:"Empieza con R: Reptil de sangre fría", S:"Empieza con S: Mueble para sentarse", T:"Empieza con T: Animal de caparazón que vive en agua y tierra", U:"Empieza con U: Continente que contiene Europa y Asia", V:"Empieza con V: Recipiente para beber", W:"Contiene la W: Dispositivo electrónico con pantalla táctil", X:"Empieza con X: Instrumento musical parecido al piano", Y:"Contiene la Y: Fruta roja pequeña", Z:"Empieza con Z: Animal rayado blanco y negro" },
];

const ANSWERS: Record<string, string>[] = [
  { A:"Agua", B:"Baloncesto", C:"Gato", D:"Decena", E:"Europa", F:"Fútbol", G:"Guitarra", H:"Hielo", I:"India", J:"Yakarta", K:"Karate", L:"Luna", M:"Madrid", N:"Nueve", Ñ:"Niño / Enano", O:"Oro", P:"Plátano", Q:"Queso", R:"Rata", S:"Sol", T:"Té", U:"Uva", V:"Vaca", W:"Windsurf", X:"Xilófono", Y:"Yate", Z:"Zapatilla" },
  { A:"Naranja", B:"Boina", C:"Cuchara", D:"Domingo", E:"Ascensor", F:"Febrero", G:"Gallina", H:"Corazón", I:"Iris / Arcoíris", J:"Tenis / Judo", K:"Kilogramo", L:"Libro", M:"Manzana", N:"Nieve", Ñ:"Ñu", O:"Oído", P:"Pan", Q:"Querer", R:"Falda", S:"Sábado", T:"Tejano", U:"Pulgar", V:"Viernes", W:"Windows", X:"Lucha libre", Y:"Jeans / Vaquero", Z:"Zanahoria / Zucchini" },
  { A:"Abeja", B:"Bañador", C:"Coche", D:"Tambor", E:"Elefante", F:"Flauta", G:"Golf", H:"Avispa / Hornet", I:"Italia", J:"Jabón", K:"Kimono", L:"León", M:"Metrónomo", N:"Nieve", Ñ:"Ñame", O:"Pulpo", P:"Loro / Papagayo", Q:"Cirujano", R:"Reptil", S:"Silla", T:"Tortuga", U:"Eurasia", V:"Vaso", W:"Tablet / Wearable", X:"Xilófono", Y:"Frambuesa / Fresa", Z:"Cebra" },
];

// ─── Tipos ─────────────────────────────────────────────────────────────────────

type LetterStatus = 'pending' | 'correct' | 'incorrect' | 'passed';
type Role = 'lobby' | 'animator' | 'team1' | 'team2' | 'public' | 'admin';

interface TeamState {
  letterStatus: Record<string, LetterStatus>;
  letterIndex: number;
  timeLeft: number;
  roscoIndex: number;
  score: number;
}

interface GameState {
  roomCode: string;
  teamNames: [string, string];
  currentTeam: 1 | 2;
  isRunning: boolean;
  gameStarted: boolean;
  nextRoscoPosition: number;
  team1: TeamState;
  team2: TeamState;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeTeamState = (roscoIndex: number): TeamState => ({
  letterStatus: Object.fromEntries(ALPHABET.map(l => [l, 'pending' as LetterStatus])),
  letterIndex: 0,
  timeLeft: 180,
  roscoIndex,
  score: 0,
});

const makeInitialGameState = (roomCode: string, teamNames: [string, string]): GameState => ({
  roomCode, teamNames,
  currentTeam: 1, isRunning: false, gameStarted: false, nextRoscoPosition: 2,
  team1: makeTeamState(0), team2: makeTeamState(1),
});

const visualStatus = (s: LetterStatus): 'pending' | 'correct' | 'incorrect' =>
  s === 'passed' ? 'pending' : s;

const isAnswerable = (s: LetterStatus) => s === 'pending' || s === 'passed';

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const generateCode = () =>
  Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');

// localStorage helpers (fallback local)
const STORAGE_KEY = (code: string) => `pasapalabra_room_${code}`;
const saveLocal  = (s: GameState) => { try { localStorage.setItem(STORAGE_KEY(s.roomCode), JSON.stringify(s)); } catch {} };
const loadLocal  = (code: string): GameState | null => {
  try { const r = localStorage.getItem(STORAGE_KEY(code)); return r ? JSON.parse(r) : null; } catch { return null; }
};

// ─── Hook: sincronización dual Firebase / BroadcastChannel ───────────────────
//
//  • Si Firebase está configurado (src/firebase.ts con credenciales reales):
//      usa Realtime Database → funciona en internet, distintas redes.
//  • Si no está configurado (valores PEGA_AQUI_...):
//      usa BroadcastChannel + localStorage → funciona en red local / misma WiFi.
//
// En ambos modos la API del hook es idéntica: { gameState, broadcast, syncMode }

type SyncMode = 'firebase' | 'local';

function useGameSync(roomCode: string) {
  const [gameState, setGameState] = useState<GameState | null>(() => loadLocal(roomCode));
  const [syncMode]  = useState<SyncMode>(FIREBASE_CONFIGURED ? 'firebase' : 'local');
  const channelRef  = useRef<BroadcastChannel | null>(null);

  // ── Firebase listener ────────────────────────────────────────────────────
  useEffect(() => {
    if (!FIREBASE_CONFIGURED || !db || roomCode === 'ADMIN') return;
    const roomRef = ref(db, `rooms/${roomCode}`);
    const unsub = onValue(roomRef, snapshot => {
      if (snapshot.exists()) {
        const data = snapshot.val() as GameState;
        setGameState(data);
        saveLocal(data);
      }
    });
    return unsub;
  }, [roomCode]);

  // ── BroadcastChannel listener (fallback local) ───────────────────────────
  useEffect(() => {
    if (FIREBASE_CONFIGURED || roomCode === 'ADMIN') return;
    const ch = new BroadcastChannel(`pasapalabra_${roomCode}`);
    channelRef.current = ch;
    ch.onmessage = (e: MessageEvent) => {
      if (e.data?.roomCode) {
        setGameState(e.data as GameState);
        saveLocal(e.data as GameState);
      }
    };
    return () => { ch.close(); channelRef.current = null; };
  }, [roomCode]);

  // ── broadcast: escribe en Firebase o BroadcastChannel según modo ─────────
  const broadcast = useCallback((updater: (prev: GameState) => GameState) => {
    setGameState(prev => {
      if (!prev) return prev;
      const next = updater(prev);
      saveLocal(next);
      if (FIREBASE_CONFIGURED && db) {
        // Firebase: escribe el estado completo, todos los listeners reciben onValue
        set(ref(db, `rooms/${next.roomCode}`), next).catch(console.error);
      } else {
        // Local: propaga por BroadcastChannel a otras pestañas/dispositivos en red
        channelRef.current?.postMessage(next);
      }
      return next;
    });
  }, []);

  return { gameState, broadcast, syncMode };
}

// Helper para crear sala: guarda en Firebase O en localStorage según modo
async function createRoom(state: GameState): Promise<void> {
  saveLocal(state);
  if (FIREBASE_CONFIGURED && db) {
    await set(ref(db, `rooms/${state.roomCode}`), state);
  }
}

// Helper para cargar sala al unirse: primero Firebase, luego localStorage
async function joinRoom(code: string): Promise<GameState | null> {
  if (FIREBASE_CONFIGURED && db) {
    try {
      const snap = await get(ref(db, `rooms/${code}`));
      if (snap.exists()) return snap.val() as GameState;
    } catch {}
  }
  return loadLocal(code);
}

// ─── Componente: Rosco ────────────────────────────────────────────────────────

function RoscoWheel({ team, currentLetterIndex, gameStarted, size = 'lg' }: {
  team: TeamState; currentLetterIndex: number; gameStarted: boolean; size?: 'lg' | 'sm';
}) {
  const dim = size === 'lg' ? 'w-10 h-10 text-sm' : 'w-6 h-6 text-xs';
  return (
    <div className={`relative w-full aspect-square ${size === 'sm' ? 'max-w-xs' : 'max-w-lg'} mx-auto`}>
      {ALPHABET.map((letter, index) => {
        const angle = (index / ALPHABET.length) * Math.PI * 2;
        const r = 40;
        const x = 50 + Math.cos(angle - Math.PI / 2) * r;
        const y = 50 + Math.sin(angle - Math.PI / 2) * r;
        const ds = visualStatus(team.letterStatus[letter]);
        const isCurrent = index === currentLetterIndex && gameStarted;
        return (
          <div key={letter}
            className={`absolute flex items-center justify-center font-bold rounded-full transition-all duration-300
              ${dim}
              ${isCurrent ? 'ring-4 ring-purple-500 scale-125 z-10' : ''}
              ${ds === 'correct'   ? 'bg-green-500 text-white shadow-lg' : ''}
              ${ds === 'incorrect' ? 'bg-red-500 text-white shadow-lg' : ''}
              ${ds === 'pending'   ? 'bg-gradient-to-br from-purple-200 to-blue-200 text-gray-700 shadow-md' : ''}
            `}
            style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)' }}
          >
            {letter}
          </div>
        );
      })}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-xl">
        <span className="text-white font-black text-xl">{team.score}</span>
      </div>
    </div>
  );
}

// ─── Vista: Lobby ─────────────────────────────────────────────────────────────

function LobbyView({ onJoin }: { onJoin: (role: Role, code: string, teamNames?: [string,string]) => void }) {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [team1Name, setTeam1Name] = useState('');
  const [team2Name, setTeam2Name] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinRole, setJoinRole] = useState<'team1' | 'team2' | 'public'>('team1');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!team1Name.trim() || !team2Name.trim()) { setError('Ponle nombre a ambos equipos'); return; }
    setLoading(true);
    const code = generateCode();
    const state = makeInitialGameState(code, [team1Name.trim(), team2Name.trim()]);
    await createRoom(state);
    setLoading(false);
    onJoin('animator', code, [team1Name.trim(), team2Name.trim()]);
  };

  const handleJoin = async () => {
    const code = joinCode.toUpperCase().trim();
    if (code.length !== 4) { setError('El código tiene 4 letras'); return; }
    setLoading(true);
    const room = await joinRoom(code);
    setLoading(false);
    if (!room) { setError('Sala no encontrada. ¿El animador ya creó la partida?'); return; }
    onJoin(joinRole, code);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-4xl font-bold text-center text-purple-900 mb-2">🎯 Pasapalabra</h1>
        <p className="text-center text-gray-400 mb-4 text-sm">Juego en equipo</p>

        {/* Badge modo sync */}
        <div className={`flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full mx-auto w-fit mb-6 ${FIREBASE_CONFIGURED ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
          {FIREBASE_CONFIGURED
            ? <><Wifi className="w-3 h-3" /> Conectado a Firebase — funciona en internet</>
            : <><WifiOff className="w-3 h-3" /> Modo local — solo misma red WiFi · Ver FIREBASE_SETUP.md</>}
        </div>

        <div className="flex rounded-xl bg-gray-100 p-1 mb-6">
          {(['create','join'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all
                ${tab === t ? 'bg-white shadow text-purple-700' : 'text-gray-500'}`}>
              {t === 'create' ? '✨ Crear sala' : '🔗 Unirse'}
            </button>
          ))}
        </div>

        {tab === 'create' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Nombre Equipo 1</label>
              <input value={team1Name} onChange={e => { setTeam1Name(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                placeholder="Ej: Los Tigres"
                className="w-full border-2 border-gray-200 focus:border-purple-400 rounded-xl px-4 py-3 text-lg outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Nombre Equipo 2</label>
              <input value={team2Name} onChange={e => { setTeam2Name(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                placeholder="Ej: Los Leones"
                className="w-full border-2 border-gray-200 focus:border-purple-400 rounded-xl px-4 py-3 text-lg outline-none transition-colors" />
            </div>
            <button onClick={handleCreate} disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 active:scale-95 text-white py-4 rounded-xl font-bold text-lg transition-all">
              {loading ? 'Creando...' : 'Crear como Animador 🎙️'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Código de sala</label>
              <input value={joinCode} onChange={e => { setJoinCode(e.target.value.toUpperCase()); setError(''); }}
                placeholder="XXXX" maxLength={4}
                className="w-full border-2 border-gray-200 focus:border-purple-400 rounded-xl px-4 py-3 text-3xl font-black text-center tracking-widest outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Entrar como</label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { r: 'team1', label: '⚡ Equipo 1' },
                  { r: 'team2', label: '🔥 Equipo 2' },
                  { r: 'public', label: '📺 Público' },
                ] as const).map(({ r, label }) => (
                  <button key={r} onClick={() => setJoinRole(r)}
                    className={`py-3 rounded-xl text-sm font-semibold border-2 transition-all
                      ${joinRole === r ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleJoin} disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 active:scale-95 text-white py-4 rounded-xl font-bold text-lg transition-all">
              {loading ? 'Buscando sala...' : 'Unirse'}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm text-center">
            {error}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <button onClick={() => onJoin('admin', 'ADMIN')}
            className="text-xs text-gray-300 hover:text-purple-400 flex items-center gap-1 mx-auto transition-colors">
            <Settings className="w-3 h-3" /> Modo Super Admin
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Hook: lógica de juego ────────────────────────────────────────────────────

function useGameLogic(gameState: GameState | null, broadcast: (updater: (prev: GameState) => GameState) => void) {

  // Temporizador local (solo corre en quien tiene el hook activo = animador / admin)
  useEffect(() => {
    if (!gameState?.isRunning || !gameState?.gameStarted) return;
    const id = setInterval(() => {
      broadcast(prev => {
        const t = prev.currentTeam;
        const team = t === 1 ? prev.team1 : prev.team2;
        if (team.timeLeft <= 1) {
          return doSwitchTeam({ ...prev, [t === 1 ? 'team1' : 'team2']: { ...team, timeLeft: 0 } });
        }
        const updated = { ...team, timeLeft: team.timeLeft - 1 };
        return t === 1 ? { ...prev, team1: updated } : { ...prev, team2: updated };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [gameState?.isRunning, gameState?.gameStarted, gameState?.currentTeam]); // eslint-disable-line react-hooks/exhaustive-deps

  const findNext = (status: Record<string, LetterStatus>, from: number): number | null => {
    let next = (from + 1) % ALPHABET.length;
    for (let i = 0; i < ALPHABET.length; i++) {
      if (isAnswerable(status[ALPHABET[next]])) return next;
      next = (next + 1) % ALPHABET.length;
    }
    return null;
  };

  const doSwitchTeam = (gs: GameState): GameState => {
    const next = (gs.currentTeam === 1 ? 2 : 1) as 1 | 2;
    const nextTeam = next === 1 ? gs.team1 : gs.team2;
    const allDone = ALPHABET.every(l => !isAnswerable(nextTeam.letterStatus[l]));
    if (allDone) {
      const fresh = makeTeamState(gs.nextRoscoPosition % ROSCOS.length);
      fresh.score = nextTeam.score;
      return {
        ...gs, currentTeam: next, isRunning: true,
        nextRoscoPosition: gs.nextRoscoPosition + 1,
        ...(next === 1 ? { team1: fresh } : { team2: fresh }),
      };
    }
    return { ...gs, currentTeam: next, isRunning: true };
  };

  const togglePause = () => broadcast(prev => ({ ...prev, isRunning: !prev.isRunning }));
  const startGame  = (rosco1?: number, rosco2?: number) => broadcast(prev => ({
    ...prev,
    gameStarted: true,
    isRunning: true,
    team1: rosco1 !== undefined ? { ...prev.team1, roscoIndex: rosco1 } : prev.team1,
    team2: rosco2 !== undefined ? { ...prev.team2, roscoIndex: rosco2 } : prev.team2,
  }));
  const resetGame  = () => broadcast(prev => ({
    ...prev, currentTeam: 1, isRunning: false, gameStarted: false, nextRoscoPosition: 2,
    team1: makeTeamState(0), team2: makeTeamState(1),
  }));
  // Pasapalabra iniciado por el propio equipo (sin pasar por el animador)
  const teamPass = (teamNumber: 1 | 2) => broadcast(prev => {
    if (prev.currentTeam !== teamNumber || !prev.isRunning) return prev;
    return handleAnswer('passed')(prev);
  });
  // handleAnswer como función pura para reusar en teamPass
  function handleAnswer(status: 'correct' | 'incorrect' | 'passed') {
    return (prev: GameState): GameState => {
      const t = prev.currentTeam;
      const team = t === 1 ? prev.team1 : prev.team2;
      const letter = ALPHABET[team.letterIndex];
      const updatedStatus = { ...team.letterStatus, [letter]: status };
      const nextIdx = findNext(updatedStatus, team.letterIndex);
      const updatedTeam = { ...team, letterStatus: updatedStatus, letterIndex: nextIdx ?? team.letterIndex };
      if (status === 'correct') {
        const scored = { ...updatedTeam, score: updatedTeam.score + 1 };
        const ns = t === 1 ? { ...prev, team1: scored } : { ...prev, team2: scored };
        return nextIdx !== null ? { ...ns, isRunning: true } : { ...ns, isRunning: false };
      } else {
        const ns = t === 1 ? { ...prev, team1: updatedTeam } : { ...prev, team2: updatedTeam };
        return doSwitchTeam(ns);
      }
    };
  }

  return {
    handleAnswer: (status: 'correct' | 'incorrect' | 'passed') => broadcast(handleAnswer(status)),
    togglePause, startGame, resetGame, teamPass,
  };
}

// ─── Vista: Animador ──────────────────────────────────────────────────────────

function AnimatorView({ gameState, roomCode, logic, syncMode }: {
  gameState: GameState; roomCode: string;
  logic: ReturnType<typeof useGameLogic>;
  syncMode?: SyncMode;
}) {
  const { handleAnswer, togglePause, startGame, resetGame } = logic;
  const [copied, setCopied] = useState(false);
  const [rosco1, setRosco1] = useState(gameState.team1.roscoIndex);
  const [rosco2, setRosco2] = useState(gameState.team2.roscoIndex);
  const t = gameState.currentTeam;
  const team = t === 1 ? gameState.team1 : gameState.team2;
  const letter = ALPHABET[team.letterIndex];
  const question = ROSCOS[team.roscoIndex]?.[letter] ?? '';
  const answer   = ANSWERS[team.roscoIndex]?.[letter] ?? '';
  const teamName = gameState.teamNames[t - 1];

  const copyCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 p-4">
      <div className="max-w-5xl mx-auto space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between bg-white rounded-2xl shadow px-6 py-3">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-purple-900">🎙️ Animador</h1>
            {syncMode && (
              <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 ${syncMode === 'firebase' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                {syncMode === 'firebase' ? <><Wifi className="w-3 h-3"/>Internet</> : <><WifiOff className="w-3 h-3"/>Local</>}
              </span>
            )}
          </div>
          <button onClick={copyCode}
            className="flex items-center gap-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 px-4 py-2 rounded-xl font-mono font-bold text-lg transition-colors">
            <span className="tracking-widest">{roomCode}</span>
            <Copy className="w-4 h-4" />
            {copied && <span className="text-xs text-green-600 font-normal ml-1">¡Copiado!</span>}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Columna izq: cronómetros y marcador */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow p-5">
              <div className="flex items-center gap-2 mb-2">
                <Timer className="w-5 h-5 text-purple-500" />
                <span className="font-semibold text-gray-600 text-sm">Turno: <strong>{teamName}</strong></span>
              </div>
              <div className={`text-6xl font-black text-center mb-4 tabular-nums transition-colors ${team.timeLeft <= 30 ? 'text-red-500' : 'text-purple-800'}`}>
                {formatTime(team.timeLeft)}
              </div>
              <div className="flex gap-2">
                <button onClick={togglePause} disabled={!gameState.gameStarted}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 text-white py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-semibold">
                  {gameState.isRunning ? <><Pause className="w-4 h-4"/> Pausar</> : <><Play className="w-4 h-4"/> Reanudar</>}
                </button>
                <button onClick={resetGame} title="Reiniciar"
                  className="bg-gray-400 hover:bg-gray-500 text-white py-2 px-3 rounded-lg">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {([1, 2] as const).map(n => {
              const ts = n === 1 ? gameState.team1 : gameState.team2;
              const active = gameState.currentTeam === n;
              const color = n === 1 ? { border:'border-blue-500', name:'text-blue-600', score:'text-blue-900', time:'text-blue-500' } : { border:'border-green-500', name:'text-green-600', score:'text-green-900', time:'text-green-500' };
              return (
                <div key={n} className={`bg-white rounded-2xl shadow p-5 border-4 transition-colors ${active ? color.border : 'border-gray-100'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`font-bold text-base ${color.name}`}>{gameState.teamNames[n-1]}</span>
                    {active && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-semibold">Turno ●</span>}
                  </div>
                  <div className={`text-4xl font-black text-center my-1 ${color.score}`}>{ts.score}</div>
                  <div className={`text-center text-sm font-mono ${color.time}`}>{formatTime(ts.timeLeft)}</div>
                </div>
              );
            })}
          </div>

          {/* Columna central: pregunta + respuesta + rosco */}
          <div className="lg:col-span-2 space-y-4">
            {gameState.gameStarted ? (
              <>
                {/* Tarjeta pregunta */}
                <div className="bg-white rounded-2xl shadow p-6">
                  <div className="text-center mb-5">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-purple-100 text-purple-900 text-5xl font-black mb-3">
                      {letter}
                    </div>
                    <p className="text-xl text-gray-700">{question}</p>
                  </div>

                  {/* Respuesta — solo animador la ve */}
                  <div className="bg-green-50 border-2 border-green-200 rounded-xl px-5 py-3 text-center mb-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-green-500 mb-1">Respuesta</p>
                    <p className="text-2xl font-black text-green-800">{answer}</p>
                  </div>

                  {/* Solo Correcta e Incorrecta — Pasapalabra lo pulsa el equipo desde su pantalla */}
                  <div className="flex gap-3">
                    <button onClick={() => handleAnswer('correct')} disabled={!gameState.isRunning}
                      className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-200 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-base transition-all active:scale-95">
                      <Check className="w-5 h-5" /> Correcta
                    </button>
                    <button onClick={() => handleAnswer('incorrect')} disabled={!gameState.isRunning}
                      className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-200 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-base transition-all active:scale-95">
                      <X className="w-5 h-5" /> Incorrecta
                    </button>
                  </div>
                </div>

                {/* Rosco equipo activo */}
                <div className="bg-white rounded-2xl shadow p-5">
                  <p className="text-center text-sm text-gray-400 mb-1">Rosco #{team.roscoIndex + 1} · {teamName}</p>
                  <RoscoWheel team={team} currentLetterIndex={team.letterIndex} gameStarted={gameState.gameStarted} />
                </div>
              </>
            ) : (
              /* ── Pre-game: selector de roscos + inicio ── */
              <div className="bg-white rounded-2xl shadow p-8 space-y-6">
                <div className="text-center">
                  <p className="text-gray-400 mb-2 text-sm">Código de sala</p>
                  <div className="text-6xl font-black text-purple-600 tracking-[0.2em] mb-1">{roomCode}</div>
                  <p className="text-xs text-gray-300">Todos deben conectarse a la misma red</p>
                </div>

                {/* Selector de roscos por equipo */}
                <div className="border-t border-gray-100 pt-5">
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 text-center">Asignar rosco a cada equipo</p>
                  <div className="grid grid-cols-2 gap-4">
                    {([1, 2] as const).map(n => {
                      const tn = gameState.teamNames[n - 1];
                      const selected = n === 1 ? rosco1 : rosco2;
                      const otherSelected = n === 1 ? rosco2 : rosco1;
                      const selColor = n === 1
                        ? 'border-blue-400 bg-blue-50 text-blue-700'
                        : 'border-green-400 bg-green-50 text-green-700';
                      return (
                        <div key={n}>
                          <p className={`text-sm font-black mb-2 ${n===1?'text-blue-600':'text-green-600'}`}>{tn}</p>
                          <div className="space-y-1.5">
                            {ROSCOS.map((_, idx) => {
                              const isSelected = selected === idx;
                              const blocked = otherSelected === idx;
                              return (
                                <button key={idx}
                                  onClick={() => n === 1 ? setRosco1(idx) : setRosco2(idx)}
                                  disabled={blocked}
                                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold border-2 transition-all
                                    ${isSelected ? selColor : 'border-gray-200 text-gray-500 hover:border-gray-300'}
                                    ${blocked ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                                  `}>
                                  Rosco #{idx + 1}
                                  {blocked && <span className="ml-1 text-xs opacity-70">(otro equipo)</span>}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button onClick={() => startGame(rosco1, rosco2)}
                  className="w-full bg-purple-600 hover:bg-purple-700 active:scale-95 text-white py-5 rounded-2xl font-black text-2xl transition-all">
                  ▶ Iniciar Juego
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Vista: Equipo jugador ─────────────────────────────────────────────────────

function TeamView({ gameState, teamNumber, onPass }: {
  gameState: GameState; teamNumber: 1 | 2;
  onPass?: () => void;
}) {
  const myTeam  = teamNumber === 1 ? gameState.team1 : gameState.team2;
  const myName  = gameState.teamNames[teamNumber - 1];
  const isMyTurn = gameState.currentTeam === teamNumber;
  const letter  = ALPHABET[myTeam.letterIndex];
  const question = ROSCOS[myTeam.roscoIndex]?.[letter] ?? '';
  const bg = teamNumber === 1 ? 'from-blue-600 to-indigo-700' : 'from-green-600 to-emerald-700';
  const ring = teamNumber === 1 ? 'ring-blue-400' : 'ring-green-400';
  const textAccent = teamNumber === 1 ? 'text-blue-700' : 'text-green-700';
  const bgAccent = teamNumber === 1 ? 'bg-blue-50' : 'bg-green-50';

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header banner */}
      <div className={`bg-gradient-to-r ${bg} text-white px-6 py-4 flex items-center justify-between`}>
        <div>
          <p className="text-xs opacity-70 font-semibold uppercase tracking-widest">Sala {gameState.roomCode}</p>
          <p className="text-2xl font-black">{myName}</p>
        </div>
        <div className="text-right">
          <p className="text-xs opacity-70">Puntos</p>
          <p className="text-4xl font-black">{myTeam.score}</p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 space-y-4 mt-4">
        {/* Cronómetro */}
        <div className={`bg-white rounded-2xl shadow p-6 text-center ${isMyTurn && gameState.gameStarted ? `ring-4 ${ring}` : ''}`}>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">Tu tiempo</p>
          <div className={`text-7xl font-black tabular-nums transition-colors ${myTeam.timeLeft <= 30 ? 'text-red-500' : textAccent}`}>
            {formatTime(myTeam.timeLeft)}
          </div>
          {gameState.gameStarted && !isMyTurn && (
            <p className="mt-3 text-sm text-gray-400">Turno de <strong>{gameState.teamNames[gameState.currentTeam - 1]}</strong></p>
          )}
        </div>

        {/* Pregunta + botón pasapalabra */}
        {gameState.gameStarted && (
          <div className={`bg-white rounded-2xl shadow p-6 transition-all ${!isMyTurn ? 'opacity-50' : ''}`}>
            {isMyTurn ? (
              <>
                <div className="text-center mb-5">
                  <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${bgAccent} ${textAccent} text-5xl font-black mb-3`}>
                    {letter}
                  </div>
                  <p className="text-xl text-gray-700">{question}</p>
                </div>
                {/* Botón pasapalabra — lo pulsa el propio equipo */}
                <button
                  onClick={onPass}
                  disabled={!gameState.isRunning || !onPass}
                  className={`w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all active:scale-95
                    ${teamNumber === 1
                      ? 'bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200'
                      : 'bg-green-500 hover:bg-green-600 disabled:bg-gray-200'}
                    text-white`}
                >
                  <SkipForward className="w-6 h-6" />
                  Pasapalabra
                </button>
                <p className="text-center text-xs text-gray-300 mt-3 italic">El animador marcará si es correcta o incorrecta</p>
              </>
            ) : (
              <div className="text-center py-4 text-gray-400">
                <p className="text-4xl mb-2">⏳</p>
                <p className="font-medium">Esperando tu turno...</p>
              </div>
            )}
          </div>
        )}

        {!gameState.gameStarted && (
          <div className="bg-white rounded-2xl shadow p-8 text-center text-gray-400">
            <p className="text-5xl mb-3">🎯</p>
            <p>Esperando que el animador inicie...</p>
          </div>
        )}

        {/* Rosco propio */}
        <div className="bg-white rounded-2xl shadow p-5">
          <p className="text-center text-xs text-gray-400 mb-1 font-semibold uppercase tracking-widest">
            Tu rosco · #{myTeam.roscoIndex + 1}
          </p>
          <RoscoWheel team={myTeam} currentLetterIndex={myTeam.letterIndex} gameStarted={gameState.gameStarted} />
        </div>
      </div>
    </div>
  );
}

// ─── Vista: Pantalla Pública ───────────────────────────────────────────────────

function PublicView({ gameState }: { gameState: GameState }) {
  const t        = gameState.currentTeam;
  const team     = t === 1 ? gameState.team1 : gameState.team2;
  const letter   = ALPHABET[team.letterIndex];
  const question = ROSCOS[team.roscoIndex]?.[letter] ?? '';
  const teamName = gameState.teamNames[t - 1];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col p-4 gap-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-purple-300 tracking-wide">PASAPALABRA</h1>
        <div className="flex gap-4">
          {([1, 2] as const).map(n => {
            const ts = n === 1 ? gameState.team1 : gameState.team2;
            const active = gameState.currentTeam === n;
            return (
              <div key={n} className={`px-6 py-3 rounded-2xl text-center font-bold transition-colors ${active ? (n===1?'bg-blue-600':'bg-green-600') : 'bg-gray-700'}`}>
                <div className="text-xs opacity-75 mb-0.5">{gameState.teamNames[n-1]}</div>
                <div className="text-3xl">{ts.score}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">

        {/* Columna izq: turno, pregunta, cronómetros */}
        <div className="flex flex-col gap-4">
          {/* Banner turno */}
          <div className={`rounded-2xl px-5 py-3 text-center font-bold text-lg ${t===1?'bg-blue-700':'bg-green-700'}`}>
            🎙️ Turno de <span className="text-white font-black">{teamName}</span>
          </div>

          {/* Pregunta */}
          {gameState.gameStarted && (
            <div className="bg-gray-800 rounded-2xl p-6 text-center flex-1">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full text-6xl font-black mb-4 ${t===1?'bg-blue-600':'bg-green-600'}`}>
                {letter}
              </div>
              <p className="text-xl text-gray-200 leading-relaxed">{question}</p>
            </div>
          )}

          {/* Cronómetros */}
          <div className="grid grid-cols-2 gap-3">
            {([1,2] as const).map(n => {
              const ts = n === 1 ? gameState.team1 : gameState.team2;
              const active = gameState.currentTeam === n;
              return (
                <div key={n} className={`rounded-xl p-4 text-center ${active?(n===1?'bg-blue-700':'bg-green-700'):'bg-gray-700'}`}>
                  <div className="text-xs opacity-70 mb-1 truncate">{gameState.teamNames[n-1]}</div>
                  <div className={`text-3xl font-black tabular-nums ${ts.timeLeft <= 30 ? 'text-red-300' : 'text-white'}`}>
                    {formatTime(ts.timeLeft)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rosco */}
        <div className="bg-gray-800 rounded-2xl p-5">
          <p className="text-center text-xs text-gray-500 mb-2 font-semibold uppercase tracking-widest">
            Rosco de {teamName}
          </p>
          <RoscoWheel team={team} currentLetterIndex={team.letterIndex} gameStarted={gameState.gameStarted} />
        </div>
      </div>

      {!gameState.gameStarted && (
        <div className="text-center text-gray-500 py-6">
          <p className="text-5xl mb-3">⏳</p>
          <p className="text-lg">Esperando inicio del juego...</p>
        </div>
      )}
    </div>
  );
}

// ─── Vista: Super Admin ───────────────────────────────────────────────────────
//
//  Acceso:  URL con ?admin  →  pide contraseña  →  panel completo
//  Puede:   crear sala con nombres reales, controlar el juego como animador,
//           ver las 4 pantallas en grid (solo lectura) o simular cualquier rol.
//  El grid muestra vistas "dumb" sin lógica propia — el admin es el único
//  que corre el temporizador y hace broadcast.

const ADMIN_PASSWORD = 'admin1234'; // ← cámbialo aquí

function AdminView({ onBack }: { onBack: () => void }) {
  const [authed, setAuthed]   = useState(false);
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState(false);
  const [activeCode, setActiveCode] = useState<string | null>(null);

  // ── Contraseña ────────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-sm space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <button onClick={onBack} className="text-gray-500 hover:text-white text-lg">←</button>
            <h2 className="text-xl font-bold text-white">⚙️ Super Admin</h2>
          </div>
          <p className="text-gray-400 text-sm">Acceso restringido. Ingresa la contraseña.</p>
          <input
            type="password" value={pwInput}
            onChange={e => { setPwInput(e.target.value); setPwError(false); }}
            onKeyDown={e => { if (e.key === 'Enter') { if (pwInput === ADMIN_PASSWORD) setAuthed(true); else setPwError(true); } }}
            placeholder="Contraseña"
            className={`w-full bg-gray-700 border-2 ${pwError?'border-red-500':'border-gray-600'} rounded-xl px-4 py-3 text-white text-lg outline-none`}
          />
          {pwError && <p className="text-red-400 text-sm">Contraseña incorrecta</p>}
          <button onClick={() => { if (pwInput === ADMIN_PASSWORD) setAuthed(true); else setPwError(true); }}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-xl font-bold">
            Entrar
          </button>
        </div>
      </div>
    );
  }

  // ── Selector de sala (antes de tener código) ──────────────────────────────
  if (!activeCode) {
    return <AdminRoomSelector onBack={onBack} onReady={setActiveCode} />;
  }

  // ── Panel principal — renderizado solo cuando ya hay código real ──────────
  // AdminPanel tiene su propio useGameSync con el código correcto desde el inicio
  return <AdminPanel onBack={() => setActiveCode(null)} roomCode={activeCode} />;
}

// Selector de sala: crear nueva o unirse a existente
function AdminRoomSelector({ onBack, onReady }: { onBack: () => void; onReady: (code: string) => void }) {
  const [tab, setTab]             = useState<'create'|'join'>('create');
  const [team1Input, setTeam1Input] = useState('Equipo 1');
  const [team2Input, setTeam2Input] = useState('Equipo 2');
  const [codeInput, setCodeInput] = useState('');
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-gray-500 hover:text-white text-lg">←</button>
            <h2 className="text-xl font-bold text-white">⚙️ Super Admin</h2>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${FIREBASE_CONFIGURED?'bg-green-900 text-green-300':'bg-amber-900 text-amber-300'}`}>
            {FIREBASE_CONFIGURED ? '🟢 Firebase' : '🟡 Local'}
          </span>
        </div>

        <div className="flex rounded-xl bg-gray-700 p-1">
          {(['create','join'] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${tab===t?'bg-gray-900 text-white':'text-gray-400'}`}>
              {t==='create' ? '✨ Crear sala' : '🔗 Unirse a sala'}
            </button>
          ))}
        </div>

        {tab === 'create' ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-widest">Nombre Equipo 1</label>
              <input value={team1Input} onChange={e => setTeam1Input(e.target.value)}
                className="w-full bg-gray-700 border-2 border-gray-600 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-lg outline-none transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-widest">Nombre Equipo 2</label>
              <input value={team2Input} onChange={e => setTeam2Input(e.target.value)}
                className="w-full bg-gray-700 border-2 border-gray-600 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-lg outline-none transition-colors" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              disabled={loading}
              onClick={async () => {
                if (!team1Input.trim() || !team2Input.trim()) { setError('Ponle nombre a ambos equipos'); return; }
                setLoading(true);
                const code = generateCode();
                const state = makeInitialGameState(code, [team1Input.trim(), team2Input.trim()]);
                await createRoom(state);
                setLoading(false);
                onReady(code);
              }}
              className="w-full bg-amber-600 hover:bg-amber-700 disabled:opacity-50 active:scale-95 text-white py-4 rounded-xl font-black text-lg transition-all">
              {loading ? 'Creando...' : 'Crear sala y entrar'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <input value={codeInput} onChange={e => { setCodeInput(e.target.value.toUpperCase()); setError(''); }}
              placeholder="XXXX" maxLength={4}
              className="w-full bg-gray-700 border-2 border-gray-600 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-3xl font-black text-center tracking-widest outline-none" />
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button
              disabled={loading}
              onClick={async () => {
                const code = codeInput.trim();
                if (code.length !== 4) { setError('El código tiene 4 letras'); return; }
                setLoading(true);
                const room = await joinRoom(code);
                setLoading(false);
                if (!room) { setError('Sala no encontrada'); return; }
                onReady(code);
              }}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 active:scale-95 text-white py-4 rounded-xl font-black text-lg transition-all">
              {loading ? 'Buscando...' : 'Conectar'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Panel principal del admin — este componente existe SOLO cuando roomCode ya es válido,
// así useGameSync siempre recibe el código real desde el primer render.
function AdminPanel({ onBack, roomCode }: { onBack: () => void; roomCode: string }) {
  const [simulateRole, setSimulateRole] = useState<Role | 'grid'>('grid');
  const { gameState, broadcast } = useGameSync(roomCode);
  const logic = useGameLogic(gameState, broadcast);

  // Estado aún cargando desde Firebase/localStorage
  if (!gameState) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <p className="text-5xl mb-4">⚙️</p>
          <p className="text-lg">Cargando sala <span className="font-mono font-black text-amber-400">{roomCode}</span>...</p>
        </div>
      </div>
    );
  }

  const roleLabel: Partial<Record<Role | 'grid', string>> = {
    grid:'⊞ Grid 4 vistas', animator:'🎙️ Animador', team1:'⚡ Equipo 1', team2:'🔥 Equipo 2', public:'📺 Público'
  };
  const views: Role[] = ['animator','team1','team2','public'];

  const renderGridView = (r: Role) => {
    // En el grid todas las vistas son reales con sus botones funcionales.
    // AnimatorView no tiene Pasapalabra (ese botón es de los equipos).
    // PublicView no tiene botones de acción (solo lectura).
    switch (r) {
      case 'animator': return <AnimatorView gameState={gameState} roomCode={roomCode} logic={logic} syncMode={FIREBASE_CONFIGURED?'firebase':'local'} />;
      case 'team1':    return <TeamView gameState={gameState} teamNumber={1} onPass={() => logic.teamPass(1)} />;
      case 'team2':    return <TeamView gameState={gameState} teamNumber={2} onPass={() => logic.teamPass(2)} />;
      case 'public':   return <PublicView gameState={gameState} />;
      default:         return null;
    }
  };

  const renderFullView = (r: Role) => {
    switch (r) {
      case 'animator': return <AnimatorView gameState={gameState} roomCode={roomCode} logic={logic} syncMode={FIREBASE_CONFIGURED?'firebase':'local'} />;
      case 'team1':    return <TeamView gameState={gameState} teamNumber={1} onPass={() => logic.teamPass(1)} />;
      case 'team2':    return <TeamView gameState={gameState} teamNumber={2} onPass={() => logic.teamPass(2)} />;
      case 'public':   return <PublicView gameState={gameState} />;
      default:         return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Barra de admin */}
      <div className="bg-gray-800 border-b border-gray-700 px-3 py-2 flex items-center gap-2 flex-wrap shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="text-gray-500 hover:text-white text-sm px-1">←</button>
          <span className="text-xs text-gray-500 font-semibold uppercase tracking-widest">Admin</span>
          <span className="font-mono font-black text-amber-400 text-base tracking-widest bg-amber-400/10 px-2 py-0.5 rounded">
            {roomCode}
          </span>
          <span className="text-gray-600 text-xs hidden sm:block">
            {gameState.teamNames[0]} <span className="text-gray-700">vs</span> {gameState.teamNames[1]}
          </span>
        </div>

        {/* Selector de vista */}
        <div className="flex gap-1 ml-auto">
          {(['grid', ...views] as (Role|'grid')[]).map(r => (
            <button key={r} onClick={() => setSimulateRole(r)}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap
                ${simulateRole===r ? 'bg-amber-500 text-black' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
              {roleLabel[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-hidden">
        {simulateRole === 'grid' ? (
          // 4 celdas que llenan exactamente la pantalla disponible (sin scroll)
          // Cada vista se escala al 50% dentro de su celda
          <div className="grid grid-cols-2 gap-0.5 bg-gray-950 p-0.5"
               style={{ height: 'calc(100vh - 44px)', gridTemplateRows: '1fr 1fr' }}>
            {views.map(r => (
              <div key={r} className="relative overflow-hidden rounded-lg border border-gray-800 bg-gray-900">
                {/* Etiqueta rol */}
                <div className="absolute top-1.5 left-1.5 z-20 bg-black/80 text-white text-xs px-2 py-0.5 rounded font-bold pointer-events-none select-none">
                  {roleLabel[r]}
                </div>
                {/* Vista escalada al 50% — interactiva (los botones funcionan) */}
                <div style={{
                  transform: 'scale(0.5)',
                  transformOrigin: 'top left',
                  width: '200%',
                  height: '200%',
                }}>
                  {renderGridView(r)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full overflow-auto">
            {renderFullView(simulateRole as Role)}
          </div>
        )}
      </div>
    </div>
  );
}


// ─── App root ─────────────────────────────────────────────────────────────────

export default function App() {
  // Si la URL contiene ?admin, saltamos directo al panel de admin
  const isAdminUrl = typeof window !== 'undefined' &&
    window.location.search.includes('admin');

  const [role, setRole]         = useState<Role>(isAdminUrl ? 'admin' : 'lobby');
  const [roomCode, setRoomCode] = useState('');

  const handleJoin = (r: Role, code: string) => {
    setRoomCode(code);
    setRole(r);
  };

  if (role === 'lobby') return <LobbyView onJoin={handleJoin} />;
  if (role === 'admin') return <AdminView onBack={() => setRole('lobby')} />;

  return <SyncedGame role={role} roomCode={roomCode} onBack={() => setRole('lobby')} />;
}

function SyncedGame({ role, roomCode, onBack }: { role: Role; roomCode: string; onBack: () => void }) {
  const { gameState, broadcast, syncMode } = useGameSync(roomCode);
  // Solo el animador corre el temporizador
  const logic = useGameLogic(role === 'animator' ? gameState : null, broadcast);

  if (!gameState) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center text-gray-400">
        <p className="text-5xl mb-4">🔄</p>
        <p className="text-lg">Conectando a sala <strong>{roomCode}</strong>...</p>
        <button onClick={onBack} className="mt-6 text-purple-500 hover:underline text-sm">← Volver</button>
      </div>
    </div>
  );

  switch (role) {
    case 'animator': return <AnimatorView gameState={gameState} roomCode={roomCode} logic={logic} syncMode={syncMode} />;
    case 'team1':    return <TeamView gameState={gameState} teamNumber={1} onPass={() => logic.teamPass(1)} />;
    case 'team2':    return <TeamView gameState={gameState} teamNumber={2} onPass={() => logic.teamPass(2)} />;
    case 'public':   return <PublicView gameState={gameState} />;
    default:         return null;
  }
}
