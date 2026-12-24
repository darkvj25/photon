import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'
import {
  ArrowLeft, Bell, Check, Crosshair, Diamond, Grid3X3, Home, Pause, Play, RotateCw,
  Shield, Target, Trophy, UserRound, Users, Zap,
} from 'lucide-react'
import './App.css'
import { auth, isFirebaseConfigured } from './services/firebase'
import {
  publishMatchScore,
  watchMatchScores,
  watchMatchmaking,
  type OnlineMatchMode,
  type OnlineMatchSession,
} from './services/matchmaking'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'

type MainScreen = 'lobby' | 'loadout' | 'missions' | 'profile' | 'leaderboard'
type Screen = 'splash' | 'auth' | 'arena' | 'matchmaking' | MainScreen

type PlayMode = 'targetHunt' | OnlineMatchMode

type WeaponDefinition = {
  id: string
  name: string
  category: string
  path: string
  impact: number
  rate: number
  control: number
}

const WEAPON_LOADOUT: WeaponDefinition[] = [
  { id: 'rifle', name: 'Rifle', category: 'ASSAULT // PRIMARY', path: '/guns/Rifle/Rifle.fbx', impact: 76, rate: 82, control: 74 },
  { id: 'sniper', name: 'Sniper Rifle', category: 'PRECISION // PRIMARY', path: '/guns/Sniper Rifle/Sniper rifle.fbx', impact: 96, rate: 34, control: 56 },
  { id: 'pistol', name: 'Pistol', category: 'SIDEARM // SECONDARY', path: '/guns/Pistol/Pistol.fbx', impact: 58, rate: 70, control: 92 },
  { id: 'long-pistol', name: 'Long Pistol', category: 'HEAVY SIDEARM', path: '/guns/Long Pistol/LongPistol.fbx', impact: 78, rate: 49, control: 68 },
  { id: 'compact-pistol', name: 'Long Pistol (Small)', category: 'COMPACT // SIDEARM', path: '/guns/Long Pistol (Small)/LongPistol_small.fbx', impact: 51, rate: 84, control: 95 },
  { id: 'ray-gun', name: 'Ray Gun', category: 'ENERGY // SPECIAL', path: '/guns/Ray Gun/Ray Gun.fbx', impact: 91, rate: 63, control: 72 },
  { id: 'lightning-gun', name: 'Lightning Gun', category: 'ENERGY // HEAVY', path: '/guns/Lightning Gun/Lightning Gun.fbx', impact: 86, rate: 79, control: 59 },
]

function readEquippedWeaponId() {
  try {
    const saved = window.localStorage.getItem('photon.equippedWeapon')
    if (saved && WEAPON_LOADOUT.some(weapon => weapon.id === saved)) return saved
  } catch {
    // Keep the default weapon when browser storage is unavailable.
  }
  return WEAPON_LOADOUT[0].id
}

const navItems = [
  { id: 'lobby', label: 'Lobby', icon: Home },
  { id: 'loadout', label: 'Loadout', icon: Grid3X3 },
  { id: 'missions', label: 'Missions', icon: Target },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
] as const

type PracticeRun = { hits: number; completedAt: string }
type PracticeStats = { runs: number; totalHits: number; bestRun: number; history: PracticeRun[] }
type DailyMission = { id: string; title: string; description: string; progress: number; target: number; unit: string }

function practiceStatsKey() {
  const userId = auth?.currentUser?.uid
  return userId ? `photon.practiceStats.${userId}` : 'photon.practiceStats.guest'
}

function readPracticeStats(): PracticeStats {
  const empty: PracticeStats = { runs: 0, totalHits: 0, bestRun: 0, history: [] }
  try {
    const saved = window.localStorage.getItem(practiceStatsKey())
    if (!saved) return empty
    const parsed: unknown = JSON.parse(saved)
    if (typeof parsed !== 'object' || parsed === null) return empty
    const value = parsed as Partial<PracticeStats>
    const integer = (number: unknown) => typeof number === 'number' && Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0
    const history = Array.isArray(value.history)
      ? value.history.flatMap((entry): PracticeRun[] => {
        if (typeof entry !== 'object' || entry === null) return []
        const run = entry as Partial<PracticeRun>
        if (typeof run.completedAt !== 'string' || !Number.isFinite(Date.parse(run.completedAt))) return []
        return [{ hits: integer(run.hits), completedAt: run.completedAt }]
      }).slice(-100)
      : []
    return { runs: integer(value.runs), totalHits: integer(value.totalHits), bestRun: integer(value.bestRun), history }
  } catch {
    return empty
  }
}

function recordPracticeRun(hits: number) {
  const stats = readPracticeStats()
  const safeHits = Math.max(0, Math.floor(hits))
  const history = [...stats.history, { hits: safeHits, completedAt: new Date().toISOString() }].slice(-100)
  try {
    window.localStorage.setItem(practiceStatsKey(), JSON.stringify({
      runs: stats.runs + 1,
      totalHits: stats.totalHits + safeHits,
      bestRun: Math.max(stats.bestRun, safeHits),
      history,
    }))
  } catch {
    // Practice continues if browser storage is unavailable.
  }
}

function localDateKey(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value)
  if (!Number.isFinite(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function getDailyMissions(stats: PracticeStats): DailyMission[] {
  const today = localDateKey(new Date())
  const runsToday = stats.history.filter(run => localDateKey(run.completedAt) === today)
  const hitsToday = runsToday.reduce((total, run) => total + run.hits, 0)
  const bestToday = runsToday.reduce((best, run) => Math.max(best, run.hits), 0)
  return [
    { id: 'daily-runs', title: 'Range regular', description: 'Complete 3 practice runs today.', progress: runsToday.length, target: 3, unit: 'runs' },
    { id: 'daily-hits', title: 'Target sweep', description: 'Land 20 target hits today.', progress: hitsToday, target: 20, unit: 'hits' },
    { id: 'daily-best', title: 'Sharpshooter', description: 'Score 10 or more hits in one run today.', progress: bestToday, target: 10, unit: 'hits' },
  ]
}

function formatRunDate(value: string) {
  const date = new Date(value)
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date)
    : 'Unknown date'
}

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2600)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <motion.main className="app-shell splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div>
        <div className="splash-core">
          <div className="splash-ring" />
          <div className="splash-logo">PHOTON <strong>STRIKE AR</strong></div>
        </div>
        <div className="loading"><span /></div>
        <div className="version">COMBAT SYSTEM // BUILD 1.0.0</div>
      </div>
    </motion.main>
  )
}

function Auth({ onLogin }: { onLogin: (displayName: string) => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = (event: FormEvent) => {
    event.preventDefault()
  }

  const submitAccount = async () => {
    setError('')
    if (!email.trim()) {
      setError('Enter a player email.')
      return
    }
    if (!auth) {
      setError('Firebase authentication is not configured.')
      return
    }
    if (mode !== 'reset' && password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }
    if (mode === 'register' && !username.trim()) {
      setError('Enter a player name.')
      return
    }

    setBusy(true)
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email)
        setError('Recovery email sent. Check your inbox.')
      } else if (mode === 'register') {
        const result = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(result.user, { displayName: username.trim() })
        onLogin(username.trim())
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password)
        onLogin(result.user.displayName?.trim() || email.split('@')[0])
      }
    } catch (caught) {
      const code = typeof caught === 'object' && caught !== null && 'code' in caught
        ? String(caught.code)
        : ''
      if (code.includes('auth/configuration-not-found')) {
        setError('Firebase Authentication is not configured for this project. Enable Email/Password and verify the web API key.')
      } else if (code.includes('auth/invalid-api-key') || code.includes('auth/api-key-not-valid')) {
        setError('The Firebase web API key is invalid or revoked. Copy the current apiKey from Project settings > Your apps.')
      } else if (code.includes('auth/operation-not-allowed')) {
        setError('This sign-in provider is disabled. Enable it in Firebase Authentication > Sign-in method.')
      } else if (code.includes('auth/invalid-credential') || code.includes('auth/wrong-password') || code.includes('auth/user-not-found')) {
        setError('Email or password is incorrect.')
      } else {
        const message = caught instanceof Error ? caught.message : 'Authentication failed.'
        setError(message.replace('Firebase:', '').trim())
      }
    } finally {
      setBusy(false)
    }
  }

  const googleLogin = async () => {
    if (!auth) {
      setError('Firebase authentication is not configured.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider())
      onLogin(result.user.displayName?.trim() || result.user.email?.split('@')[0] || 'PHOTON_X')
    } catch (caught) {
      const code = typeof caught === 'object' && caught !== null && 'code' in caught
        ? String(caught.code)
        : ''
      if (code.includes('auth/operation-not-allowed') || code.includes('auth/configuration-not-found')) {
        setError('Google sign-in is not configured. Enable Google in Firebase Authentication > Sign-in method.')
      } else if (code.includes('auth/invalid-api-key') || code.includes('auth/api-key-not-valid')) {
        setError('The Firebase web API key is invalid or revoked. Copy the current apiKey from Project settings > Your apps.')
      } else if (code.includes('auth/unauthorized-domain')) {
        setError('This local domain is not authorized. Add 127.0.0.1 in Firebase Authentication > Settings > Authorized domains.')
      } else {
        const message = caught instanceof Error ? caught.message : 'Google authentication failed.'
        setError(message.replace('Firebase:', '').trim())
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <motion.main className="app-shell auth-layout" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <section className="auth-visual">
        <h1>Enter the <span>next arena.</span></h1>
      </section>
      <section className="auth-panel">
        <div className="brand" style={{ marginBottom: 44 }}>
          <div className="brand-mark"><span>P</span></div>
          <div className="brand-name">PHOTON <strong>STRIKE</strong></div>
        </div>
        <h2>{mode === 'login' ? 'Operator Login' : mode === 'register' ? 'Create Identity' : 'Recover Identity'}</h2>
        <p>{mode === 'reset' ? 'Request a secure recovery link.' : 'Authenticate to access the combat network.'}</p>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="field"><label>Player name</label><input value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. Viper_77" /></div>
          )}
          <div className="field"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="operator@network.com" /></div>
          {mode !== 'reset' && (
            <div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" /></div>
          )}
          {error && <div className="setup-note" style={{ borderColor: '#ff6f8b' }}>{error}</div>}
          {mode !== 'reset' && (
            <button className="auth-submit" type="button" onClick={submitAccount} disabled={busy}>
              {busy ? 'PROCESSING...' : mode === 'login' ? 'AUTHENTICATE' : 'CREATE OPERATOR'}
            </button>
          )}
          {mode === 'reset' && (
            <button className="auth-submit" type="button" onClick={submitAccount} disabled={busy}>
              {busy ? 'PROCESSING...' : 'SEND RECOVERY LINK'}
            </button>
          )}
        </form>
        <div className="auth-options">
          <button className="text-button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create account' : 'Back to login'}
          </button>
          {mode !== 'reset' && <button className="text-button" onClick={() => setMode('reset')}>Forgot password</button>}
        </div>
        {mode !== 'reset' && (
          <button className="auth-submit" type="button" onClick={googleLogin} disabled={busy} style={{ background: 'rgba(12,25,35,.9)' }}>
            CONTINUE WITH GOOGLE
          </button>
        )}
        {!isFirebaseConfigured && (
          <div className="setup-note">
            Firebase authentication is not configured. Set the VITE_FIREBASE_* values in .env to enable secure accounts.
          </div>
        )}
      </section>
    </motion.main>
  )
}

function Topbar({ onProfile }: { onProfile: () => void }) {
  return (
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><span>P</span></div><div className="brand-name">PHOTON <strong>STRIKE</strong></div></div>
      <div className="hud-row">
        <div className="currency"><Diamond size={15} /> 2,480</div>
        <button className="icon-button" aria-label="Notifications"><Bell size={17} /></button>
        <button className="icon-button" aria-label="Profile" onClick={onProfile}><UserRound size={17} /></button>
      </div>
    </header>
  )
}

function Lobby({ onNavigate, onPractice, onFindMatch, playerName }: { onNavigate: (screen: MainScreen) => void; onPractice: () => void; onFindMatch: (mode: OnlineMatchMode) => void; playerName: string }) {
  const [activeMode, setActiveMode] = useState<PlayMode>('targetHunt')
  const [stats] = useState(readPracticeStats)
  const initials = playerName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'PX'
  const missions = getDailyMissions(stats)
  const modes = [
    { id: 'teamDeathmatch', name: 'Team Deathmatch', icon: Users, subtitle: 'ONLINE // 2–4 OPERATORS' },
    { id: 'freeForAll', name: 'Free For All', icon: Crosshair, subtitle: 'ONLINE // 2–4 OPERATORS' },
    { id: 'targetHunt', name: 'Target Hunt', icon: Target, subtitle: 'SOLO // CAMERA RANGE' },
  ] as const
  const startSelectedMode = () => {
    if (activeMode === 'targetHunt') onPractice()
    else onFindMatch(activeMode)
  }
  return (
    <div className="app-shell">
      <Topbar onProfile={() => onNavigate('profile')} />
      <main className="lobby">
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${item.id === 'lobby' ? 'active' : ''}`}
              aria-current={item.id === 'lobby' ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <item.icon size={17} /><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <section className="main-stage">
          <motion.div className="player-strip" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="avatar">{initials}</div>
            <div className="player-copy"><small>OPERATOR // ACTIVE</small><strong>{playerName}</strong></div>
            <div className="xp"><div className="xp-meta"><span>XP</span><span>68%</span></div><div className="xp-track"><span /></div></div>
          </motion.div>
          <motion.div className="hero-action" initial={{ scale: .98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="status-line">{activeMode === 'targetHunt' ? 'Local // Practice range ready' : 'Online // Matchmaking ready'}</div>
            <button className="play-button" onClick={startSelectedMode}>
              <Zap size={29} />
              <div>
                <span>{activeMode === 'targetHunt' ? 'START PRACTICE' : 'FIND ONLINE MATCH'}</span>
                <small>{activeMode === 'targetHunt' ? 'SOLO // CAMERA TARGET RANGE' : 'LIVE PLAYERS // FIRESTORE MATCHMAKING'}</small>
              </div>
            </button>
          </motion.div>
          <div className="mode-grid">
            {modes.map(({ id, name, icon: Icon, subtitle }) => (
              <button
                key={id}
                className={`mode-card ${activeMode === id ? 'active' : ''}`}
                aria-pressed={activeMode === id}
                aria-label={`Select ${name}`}
                onClick={() => setActiveMode(id)}
              >
                <Icon size={17} /><strong>{name}</strong><small>{subtitle}</small>
              </button>
            ))}
          </div>
        </section>
        <aside className="right-panel">
          <div className="panel-title"><span>Daily directives</span><span>LOCAL // TODAY</span></div>
          {missions.map(mission => {
            const progress = Math.min(mission.progress, mission.target)
            const completion = Math.round((progress / mission.target) * 100)
            return (
              <button className="mission mission-link" key={mission.id} onClick={() => onNavigate('missions')}>
                <div className="mission-top">
                  <div className="mission-icon"><Shield size={15} /></div>
                  <div><strong>{mission.title}</strong><small>{progress} / {mission.target} {mission.unit}</small></div>
                </div>
                <div className="progress"><span style={{ width: `${completion}%` }} /></div>
              </button>
            )
          })}
        </aside>
      </main>
    </div>
  )
}

function Matchmaking({ mode, displayName, onCancel, onFound, onProfile }: {
  mode: OnlineMatchMode
  displayName: string
  onCancel: () => void
  onFound: (match: OnlineMatchSession) => void
  onProfile: () => void
}) {
  const [waitingCount, setWaitingCount] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => watchMatchmaking(
    mode,
    displayName,
    setWaitingCount,
    onFound,
    caught => {
      const message = caught instanceof Error ? caught.message : 'Could not connect to matchmaking.'
      setError(message.replace('Firebase:', '').trim())
    },
  ), [mode, displayName, onFound])

  const modeName = mode === 'teamDeathmatch' ? 'TEAM DEATHMATCH' : 'FREE FOR ALL'

  return (
    <div className="app-shell feature-shell matchmaking-shell">
      <Topbar onProfile={onProfile} />
      <main className="matchmaking-page">
        <div className="matchmaking-emblem"><Crosshair size={32} /></div>
        <small>ONLINE // LIVE QUEUE</small>
        <h1>{modeName}</h1>
        <p>{error || 'Searching for other signed-in players. Match starts when at least two operators are ready.'}</p>
        {!error && (
          <div className="matchmaking-count">
            <span className="matchmaking-pulse" />
            <strong>{waitingCount}</strong>
            <span>{waitingCount === 1 ? 'OPERATOR SEARCHING' : 'OPERATORS SEARCHING'}</span>
          </div>
        )}
        {error && <div className="matchmaking-error" role="alert">{error}</div>}
        <button className="matchmaking-cancel" onClick={onCancel}>CANCEL SEARCH</button>
      </main>
    </div>
  )
}

type PracticeTarget = { left: string; top: string }

function createPracticeTarget(): PracticeTarget {
  return {
    left: `${12 + Math.random() * 76}%`,
    top: `${20 + Math.random() * 58}%`,
  }
}

function WeaponPreview({ weapon, presentation }: { weapon: WeaponDefinition; presentation: 'arena' | 'loadout' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [weaponStatus, setWeaponStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let active = true
    setWeaponStatus('loading')
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(presentation === 'loadout' ? 42 : 44, 1, 0.01, 100)
    camera.position.set(0, 0, presentation === 'loadout' ? 4.8 : 0)
    camera.lookAt(0, 0, presentation === 'loadout' ? 0 : -1)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      setWeaponStatus('failed')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25

    scene.add(new THREE.HemisphereLight(0xe7f4ff, 0x18222c, 2.1))
    const keyLight = new THREE.DirectionalLight(0xf5f9ff, 3.2)
    keyLight.position.set(-2, 3, 2)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0x57dfff, 1.7)
    rimLight.position.set(2, -1, 1)
    scene.add(rimLight)

    const resize = () => {
      const container = canvas.parentElement?.getBoundingClientRect()
      const width = Math.round(container?.width || canvas.getBoundingClientRect().width)
      const height = Math.round(container?.height || canvas.getBoundingClientRect().height)
      if (width < 1 || height < 1) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      scene.updateMatrixWorld(true)
      renderer.render(scene, camera)
    }
    const resizeObserver = typeof ResizeObserver !== 'undefined' && canvas.parentElement
      ? new ResizeObserver(resize)
      : null
    resizeObserver?.observe(canvas.parentElement ?? canvas)
    window.addEventListener('resize', resize)
    requestAnimationFrame(() => {
      if (active) resize()
    })

    const loader = new FBXLoader()
    loader.load(weapon.path, model => {
      if (!active) {
        model.traverse(node => {
          if (node instanceof THREE.Mesh) node.geometry.dispose()
        })
        return
      }
      model.position.set(0, 0, 0)
      model.scale.setScalar(1)
      model.rotation.order = 'ZYX'
      model.rotation.y = Math.PI / 2
      model.rotation.z = presentation === 'arena' ? 2.32 : -0.12
      model.updateMatrixWorld(true)
      const bounds = new THREE.Box3().setFromObject(model)
      const size = bounds.getSize(new THREE.Vector3())
      const center = bounds.getCenter(new THREE.Vector3())
      const longestSide = Math.max(size.x, size.y, size.z)
      if (!Number.isFinite(longestSide) || longestSide <= 0) {
        setWeaponStatus('failed')
        return
      }
      const scale = (presentation === 'arena' ? 1.36 : 3.2) / longestSide
      model.scale.setScalar(scale)
      model.position.copy(center).multiplyScalar(-scale)
      model.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return
        node.renderOrder = 2
        node.material = Array.isArray(node.material) ? node.material.map(material => {
          material.side = THREE.DoubleSide
          material.needsUpdate = true
          return material
        }) : node.material
        if (!Array.isArray(node.material)) {
          node.material.side = THREE.DoubleSide
          node.material.needsUpdate = true
        }
      })

      const mount = new THREE.Group()
      if (presentation === 'arena') mount.position.set(0.4, -0.42, -1.28)
      mount.add(model)
      scene.add(mount)
      setWeaponStatus('ready')
      resize()
    }, undefined, () => {
      if (active) setWeaponStatus('failed')
    })

    resize()
    return () => {
      active = false
      window.removeEventListener('resize', resize)
      resizeObserver?.disconnect()
      scene.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return
        node.geometry.dispose()
        const materials = Array.isArray(node.material) ? node.material : [node.material]
        materials.forEach(material => material.dispose())
      })
      renderer.dispose()
    }
  }, [weapon.path, weapon.name, presentation])

  return (
    <>
      <canvas ref={canvasRef} className={`weapon-canvas ${presentation === 'loadout' ? 'loadout-model-canvas' : ''}`} aria-hidden="true" />
      {weaponStatus === 'loading' && <span className="weapon-status">LOADING {weapon.name.toUpperCase()}</span>}
      {weaponStatus === 'failed' && <span className="weapon-status" role="status">{weapon.name.toUpperCase()} ASSET UNAVAILABLE</span>}
    </>
  )
}

function Loadout({
  equippedWeaponId,
  onEquip,
  onBack,
  onPractice,
  onProfile,
}: {
  equippedWeaponId: string
  onEquip: (weaponId: string) => void
  onBack: () => void
  onPractice: () => void
  onProfile: () => void
}) {
  const [previewWeaponId, setPreviewWeaponId] = useState(equippedWeaponId)
  const weapon = WEAPON_LOADOUT.find(item => item.id === previewWeaponId) ?? WEAPON_LOADOUT[0]
  const isEquipped = weapon.id === equippedWeaponId

  const testWeapon = () => {
    if (!isEquipped) onEquip(weapon.id)
    onPractice()
  }

  return (
    <div className="app-shell loadout-shell">
      <Topbar onProfile={onProfile} />
      <main className="loadout-page">
        <div className="loadout-heading">
          <button className="loadout-back" onClick={onBack}><ArrowLeft size={16} /> LOBBY</button>
          <div className="loadout-title"><small>ARSENAL // FIELD CONFIGURATION</small><h1>WEAPON LOADOUT</h1></div>
          <div className="loadout-count"><small>AVAILABLE</small><strong>{String(WEAPON_LOADOUT.length).padStart(2, '0')}</strong></div>
        </div>
        <div className="loadout-layout">
          <aside className="weapon-list-panel">
            <div className="weapon-list-heading"><div><small>ARMORY</small><strong>SELECT WEAPON</strong></div><span>{String(WEAPON_LOADOUT.length).padStart(2, '0')} UNITS</span></div>
            <div className="weapon-list">
              {WEAPON_LOADOUT.map((item, index) => {
                const equipped = item.id === equippedWeaponId
                const selected = item.id === weapon.id
                return (
                  <button
                    className={`weapon-select-card ${selected ? 'selected' : ''}`}
                    key={item.id}
                    onClick={() => setPreviewWeaponId(item.id)}
                    aria-pressed={selected}
                    aria-label={`${item.name}, ${item.category}${equipped ? ', currently equipped' : ''}`}
                  >
                    <span className="weapon-card-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="weapon-card-copy"><strong>{item.name}</strong><small>{item.category}</small></span>
                    {equipped ? <span className="weapon-card-equipped"><Check size={13} /> ON</span> : <span className="weapon-card-mark">›</span>}
                  </button>
                )
              })}
            </div>
          </aside>
          <section className="weapon-detail" aria-label={`${weapon.name} details`}>
            <div className="weapon-detail-top"><span>PRIMARY SLOT // 01</span><span className={`weapon-state-pill ${isEquipped ? 'equipped' : ''}`}>{isEquipped ? 'CURRENTLY EQUIPPED' : 'READY TO EQUIP'}</span></div>
            <div className="weapon-preview-stage">
              <div className="weapon-preview-grid" aria-hidden="true" />
              <WeaponPreview weapon={weapon} presentation="loadout" />
              <div className="weapon-preview-index">MODEL // {String(WEAPON_LOADOUT.indexOf(weapon) + 1).padStart(2, '0')}</div>
              <div className="weapon-preview-caption"><small>{weapon.category}</small><h2>{weapon.name}</h2><span>3D ASSET // READY</span></div>
            </div>
            <div className="weapon-detail-bottom">
              <div className="weapon-stats" aria-label={`${weapon.name} game stats`}>
                {([
                  ['IMPACT', weapon.impact],
                  ['RATE', weapon.rate],
                  ['CONTROL', weapon.control],
                ] as const).map(([label, value]) => (
                  <div className="weapon-stat" key={label}>
                    <div><span>{label}</span><strong>{value}</strong></div>
                    <div className="weapon-stat-track"><i style={{ width: `${value}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="weapon-actions">
                <button className={`weapon-equip-button ${isEquipped ? 'is-equipped' : ''}`} onClick={() => onEquip(weapon.id)} disabled={isEquipped}>
                  {isEquipped ? <><Check size={17} /> EQUIPPED</> : 'EQUIP WEAPON'}
                </button>
                <button className="weapon-test-button" onClick={testWeapon}><Crosshair size={16} /> TEST IN PRACTICE</button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

function PracticeArena({ weapon, match, onExit }: { weapon: WeaponDefinition; match: OnlineMatchSession | null; onExit: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraUnavailable, setCameraUnavailable] = useState(false)
  const [target, setTarget] = useState(createPracticeTarget)
  const [score, setScore] = useState(0)
  const [ammo, setAmmo] = useState(7)
  const [reserve, setReserve] = useState(50)
  const [remaining, setRemaining] = useState(() => match ? Math.max(0, Math.ceil((match.startedAt + match.durationSeconds * 1000 - Date.now()) / 1000)) : 180)
  const [onlineScores, setOnlineScores] = useState<Record<string, number>>({})
  const userId = auth?.currentUser?.uid ?? ''
  const [finished, setFinished] = useState(false)
  const [paused, setPaused] = useState(false)
  const [gyroEnabled, setGyroEnabled] = useState(false)
  const [gyroStatus, setGyroStatus] = useState<'off' | 'connecting' | 'active' | 'denied' | 'unavailable'>('off')
  const [aimPoint, setAimPoint] = useState({ x: 50, y: 50 })
  const orientationBaselineRef = useRef<{ horizontal: number; vertical: number } | null>(null)
  const [notice, setNotice] = useState('')
  const sessionRecordedRef = useRef(false)

  useEffect(() => {
    let active = true
    let stream: MediaStream | null = null

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraUnavailable(true)
        return
      }
      try {
        const cameraStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })
        if (!active) {
          cameraStream.getTracks().forEach(track => track.stop())
          return
        }
        stream = cameraStream
        if (videoRef.current) videoRef.current.srcObject = cameraStream
        setCameraReady(true)
      } catch {
        if (active) setCameraUnavailable(true)
      }
    }

    void startCamera()
    return () => {
      active = false
      stream?.getTracks().forEach(track => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!gyroEnabled) return

    let receivedReading = false
    let sensorTimeout: number | undefined
    const getScreenAngle = () => {
      const angle = window.screen.orientation?.angle
        ?? (window as Window & { orientation?: number }).orientation
        ?? 0
      return ((angle % 360) + 360) % 360
    }
    const resetCalibration = () => {
      orientationBaselineRef.current = null
      setAimPoint({ x: 50, y: 50 })
    }
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return

      receivedReading = true
      if (sensorTimeout !== undefined) window.clearTimeout(sensorTimeout)
      setGyroStatus('active')

      const angle = getScreenAngle() * Math.PI / 180
      const horizontal = event.gamma * Math.cos(angle) + event.beta * Math.sin(angle)
      const vertical = event.beta * Math.cos(angle) - event.gamma * Math.sin(angle)
      if (!orientationBaselineRef.current) {
        orientationBaselineRef.current = { horizontal, vertical }
        return
      }

      const delta = (value: number, baseline: number) => ((value - baseline + 540) % 360) - 180
      const nextX = Math.max(8, Math.min(92, 50 + delta(horizontal, orientationBaselineRef.current.horizontal) * 2))
      const nextY = Math.max(14, Math.min(86, 50 + delta(vertical, orientationBaselineRef.current.vertical) * 2))
      setAimPoint(current => ({
        x: current.x + (nextX - current.x) * 0.38,
        y: current.y + (nextY - current.y) * 0.38,
      }))
    }

    window.addEventListener('deviceorientation', handleOrientation)
    window.screen.orientation?.addEventListener('change', resetCalibration)
    sensorTimeout = window.setTimeout(() => {
      if (!receivedReading) {
        setGyroEnabled(false)
        setGyroStatus('unavailable')
        setNotice('GYRO SENSOR NOT DETECTED')
      }
    }, 3000)

    return () => {
      if (sensorTimeout !== undefined) window.clearTimeout(sensorTimeout)
      window.removeEventListener('deviceorientation', handleOrientation)
      window.screen.orientation?.removeEventListener('change', resetCalibration)
    }
  }, [gyroEnabled])

  useEffect(() => {
    if (!match || !userId) return
    return watchMatchScores(match.id, setOnlineScores, caught => {
      const message = caught instanceof Error ? caught.message : 'Live match scores could not be loaded.'
      setNotice(message.replace('Firebase:', '').trim())
    })
  }, [match?.id, userId])

  useEffect(() => {
    if (!match || !userId) return
    const timer = window.setTimeout(() => {
      void publishMatchScore(match.id, userId, score).catch(caught => {
        const message = caught instanceof Error ? caught.message : 'Your score could not be published.'
        setNotice(message.replace('Firebase:', '').trim())
      })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [match?.id, userId, score])

  useEffect(() => {
    if (finished || (paused && !match) || (!cameraReady && !cameraUnavailable)) return
    const timer = window.setInterval(() => {
      if (match) {
        const timeLeft = Math.max(0, Math.ceil((match.startedAt + match.durationSeconds * 1000 - Date.now()) / 1000))
        setRemaining(timeLeft)
      } else {
        setRemaining(current => Math.max(current - 1, 0))
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [finished, paused, cameraReady, cameraUnavailable, match])

  useEffect(() => {
    if (remaining === 0) setFinished(true)
  }, [remaining])

  useEffect(() => {
    if (!finished || sessionRecordedRef.current) return
    sessionRecordedRef.current = true
    recordPracticeRun(score)
  }, [finished, score])

  const toggleGyroAim = async () => {
    if (gyroEnabled) {
      orientationBaselineRef.current = null
      setGyroEnabled(false)
      setGyroStatus('off')
      setNotice('GYRO AIM OFF')
      return
    }

    if (!window.isSecureContext) {
      setGyroStatus('unavailable')
      setNotice('GYRO AIM REQUIRES HTTPS')
      return
    }
    if (typeof window.DeviceOrientationEvent === 'undefined') {
      setGyroStatus('unavailable')
      setNotice('DEVICE ORIENTATION IS NOT SUPPORTED')
      return
    }

    try {
      const orientationApi = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<'granted' | 'denied'>
      }
      if (orientationApi.requestPermission) {
        const permission = await orientationApi.requestPermission()
        if (permission !== 'granted') {
          setGyroStatus('denied')
          setNotice('MOTION PERMISSION DENIED')
          return
        }
      }
      orientationBaselineRef.current = null
      setAimPoint({ x: 50, y: 50 })
      setGyroStatus('connecting')
      setGyroEnabled(true)
      setNotice('GYRO READY // MOVE TO AIM')
    } catch {
      setGyroStatus('denied')
      setNotice('MOTION PERMISSION DENIED')
    }
  }

  const fire = () => {
    if (finished || paused) return
    if (ammo === 0) {
      setNotice('MAG EMPTY // RELOAD')
      return
    }
    setAmmo(current => Math.max(current - 1, 0))

    if (gyroEnabled) {
      const targetX = Number.parseFloat(target.left)
      const targetY = Number.parseFloat(target.top)
      const dx = (aimPoint.x - targetX) * window.innerWidth / 100
      const dy = (aimPoint.y - targetY) * window.innerHeight / 100
      if (Math.hypot(dx, dy) > 40) {
        setNotice('SHOT MISSED // ALIGN RETICLE')
        return
      }
    }

    setScore(current => current + 1)
    setTarget(createPracticeTarget())
    setNotice('')
  }

  const reload = () => {
    if (finished || paused || ammo >= 7 || reserve <= 0) return
    const loaded = Math.min(7 - ammo, reserve)
    setAmmo(current => current + loaded)
    setReserve(current => current - loaded)
    setNotice('')
  }

  const timeLabel = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
  const targetDx = (aimPoint.x - Number.parseFloat(target.left)) * window.innerWidth / 100
  const targetDy = (aimPoint.y - Number.parseFloat(target.top)) * window.innerHeight / 100
  const targetLocked = gyroEnabled && Math.hypot(targetDx, targetDy) <= 40
  const scoreFor = (playerUid: string) => playerUid === userId ? score : onlineScores[playerUid] ?? 0
  const alphaScore = match?.players.filter(player => player.team === 'alpha').reduce((total, player) => total + scoreFor(player.uid), 0) ?? 0
  const bravoScore = match?.players.filter(player => player.team === 'bravo').reduce((total, player) => total + scoreFor(player.uid), 0) ?? 0
  const ownTeam = match?.players.find(player => player.uid === userId)?.team
  const ffaRanking = match?.mode === 'freeForAll'
    ? [...match.players].sort((first, second) => scoreFor(second.uid) - scoreFor(first.uid))
    : []
  const ffaPlace = match ? ffaRanking.findIndex(player => player.uid === userId) + 1 : 0
  const resultHeading = !match
    ? `${score} HITS`
    : match.mode === 'teamDeathmatch'
      ? alphaScore === bravoScore ? 'DRAW' : (ownTeam === 'alpha' ? alphaScore > bravoScore : bravoScore > alphaScore) ? 'VICTORY' : 'DEFEAT'
      : `PLACE ${ffaPlace} OF ${match.players.length}`
  const resultDetail = !match
    ? 'TARGET RANGE COMPLETE'
    : match.mode === 'teamDeathmatch'
      ? `ALPHA ${alphaScore} // BRAVO ${bravoScore}`
      : `${score} TARGET HITS`

  return (
    <main className={`app-shell practice-shell ${match ? 'online-match-arena' : ''} ${cameraReady ? 'camera-ready' : ''} ${gyroEnabled ? 'is-aiming' : ''}`}>
      <video ref={videoRef} className="practice-video" autoPlay muted playsInline aria-hidden="true" />
      <div className="practice-scrim" />
      <WeaponPreview weapon={weapon} presentation="arena" />
      <header className="fps-header">
        <div className="fps-time-block">
          <button className="fps-pause" onClick={() => setPaused(current => !current)} disabled={Boolean(match)} aria-label={match ? 'Online matches cannot be paused' : paused ? 'Resume mission' : 'Pause mission'}>
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
          <div className="fps-time"><strong>{timeLabel}</strong><small>{match ? 'MATCH TIME' : 'MISSION TIME'}</small></div>
        </div>
        <div className="fps-objective">
          <small>{match ? `ONLINE // ${match.players.length} PLAYERS` : 'OBJECTIVE // TARGET HUNT'}</small>
          <strong>{match?.mode === 'teamDeathmatch' ? 'TEAM DEATHMATCH' : match?.mode === 'freeForAll' ? 'FREE FOR ALL' : <>TARGET DOWN <span>·</span> RAVEN</>}</strong>
        </div>
        <div className="fps-status-stack">
          <div className="fps-camera-state"><span className={cameraReady ? 'live-dot' : 'idle-dot'} />{cameraReady ? 'CAMERA LIVE' : cameraUnavailable ? 'CAMERA OFFLINE' : 'CONNECTING'}</div>
          <small className={`fps-gyro-state gyro-${gyroStatus}`} aria-live="polite">
            {gyroStatus === 'active' ? 'GYRO ON' : gyroStatus === 'connecting' ? 'SENSOR SETUP' : gyroStatus === 'denied' ? 'MOTION BLOCKED' : gyroStatus === 'unavailable' ? 'GYRO UNAVAILABLE' : 'GYRO OFF'}
          </small>
        </div>
      </header>
      {match && (
        <section className="online-match-scoreboard" aria-live="polite" aria-label="Live match scores">
          <small>LIVE SCORE // YOUR HITS {String(score).padStart(2, '0')}</small>
          {match.mode === 'teamDeathmatch' ? (
            <div className="online-team-scores">
              <div className={ownTeam === 'alpha' ? 'your-team' : ''}><span>ALPHA</span><strong>{alphaScore}</strong></div>
              <b>VS</b>
              <div className={ownTeam === 'bravo' ? 'your-team' : ''}><span>BRAVO</span><strong>{bravoScore}</strong></div>
            </div>
          ) : (
            <div className="online-ffa-scores">
              {ffaRanking.map((player, index) => (
                <div className={player.uid === userId ? 'your-team' : ''} key={player.uid}>
                  <small>{player.uid === userId ? 'YOU' : player.displayName}</small><strong>{scoreFor(player.uid)}</strong>
                  <span>#{index + 1}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {!cameraReady && (
        <div className="fps-camera-note" role="status">
          {cameraUnavailable ? 'CAMERA OFFLINE // DRY RANGE' : 'CONNECTING CAMERA'}
        </div>
      )}
      <aside className="fps-left-rail" aria-label="Ammo and hit count">
        <small>MAG</small>
        <div className="fps-ammo"><strong>{String(ammo).padStart(2, '0')}</strong><span>/{String(reserve).padStart(2, '0')}</span></div>
        <div className="fps-ammo-meter"><span style={{ height: `${(ammo / 7) * 100}%` }} /></div>
        <div className="fps-hit-count"><strong>{String(score).padStart(2, '0')}</strong><small>HITS</small></div>
      </aside>
      <div className={`fps-reticle ${targetLocked ? 'target-locked' : ''}`} style={{ left: `${aimPoint.x}%`, top: `${aimPoint.y}%` }} aria-hidden="true"><Crosshair size={24} strokeWidth={1.4} /></div>
      {!finished && !paused && (
        <button
          className="practice-target fps-target"
          style={{ left: target.left, top: target.top }}
          onClick={fire}
          aria-label={`Fire at target. ${score} hits so far.`}
        ><span /></button>
      )}
      <div className="fps-controls">
        <button
          className={`fps-control fps-aim ${gyroEnabled ? 'active' : ''}`}
          onClick={() => void toggleGyroAim()}
          aria-pressed={gyroEnabled}
          aria-label={gyroEnabled ? 'Disable gyro aiming' : 'Enable gyro aiming'}
        >
          <Crosshair size={24} /><span>{gyroEnabled ? 'GYRO ON' : gyroStatus === 'denied' ? 'RETRY' : 'GYRO AIM'}</span>
        </button>
        <button className="fps-control fps-reload" onClick={reload} disabled={ammo >= 7 || reserve === 0 || finished} aria-label="Reload weapon">
          <RotateCw size={22} /><span>RELOAD</span>
        </button>
        <button className="fps-control fps-fire" onClick={fire} disabled={finished || paused} aria-label="Fire weapon">
          <Zap size={22} /><span>FIRE</span>
        </button>
      </div>
      {notice && <div className="fps-notice" role="status">{notice}</div>}
      {paused && !finished && (
        <section className="fps-overlay" role="dialog" aria-modal="true" aria-label="Mission paused">
          <small>PHOTON AR // SESSION PAUSED</small>
          <h1>MISSION PAUSED</h1>
          <button className="fps-overlay-primary" onClick={() => setPaused(false)}>RESUME</button>
          <button className="fps-overlay-secondary" onClick={onExit}>EXIT TO LOBBY</button>
        </section>
      )}
      {finished && (
        <section className="fps-overlay" aria-live="polite">
          <small>{match ? 'ONLINE MATCH COMPLETE' : 'RANGE COMPLETE'}</small>
          <h1>{resultHeading}</h1>
          {match && <p className="fps-result-detail">{resultDetail}</p>}
          <button className="fps-overlay-primary" onClick={onExit}>RETURN TO LOBBY</button>
        </section>
      )}
    </main>
  )
}

function Profile({ displayName, equippedWeaponName, onNameChange, onBack, onSignOut }: {
  displayName: string
  equippedWeaponName: string
  onNameChange: (displayName: string) => void
  onBack: () => void
  onSignOut: () => void
}) {
  const user = auth?.currentUser ?? null
  const [draftName, setDraftName] = useState(displayName)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [stats] = useState(readPracticeStats)

  useEffect(() => setDraftName(displayName), [displayName])

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    const nextName = draftName.trim()
    if (!nextName) {
      setFeedback({ tone: 'error', text: 'Enter a display name.' })
      return
    }
    if (!user) {
      setFeedback({ tone: 'error', text: 'Sign in again to update this profile.' })
      return
    }

    setBusy(true)
    setFeedback(null)
    try {
      await updateProfile(user, { displayName: nextName })
      onNameChange(nextName)
      setFeedback({ tone: 'success', text: 'Profile updated.' })
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Profile update failed.'
      setFeedback({ tone: 'error', text: message.replace('Firebase:', '').trim() })
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = async () => {
    setBusy(true)
    setFeedback(null)
    try {
      if (auth) await signOut(auth)
      onSignOut()
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Sign out failed.'
      setFeedback({ tone: 'error', text: message.replace('Firebase:', '').trim() })
    } finally {
      setBusy(false)
    }
  }

  const initials = displayName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'PX'

  return (
    <div className="app-shell profile-shell">
      <Topbar onProfile={onBack} />
      <main className="profile-layout">
        <div className="profile-heading-row">
          <button className="text-button profile-back" onClick={onBack}>← RETURN TO LOBBY</button>
          <span>PLAYER // PROFILE</span>
        </div>
        <section className="profile-card">
          <div className="avatar profile-avatar">
            {user?.photoURL ? <img src={user.photoURL} alt={`${displayName} avatar`} /> : <span>{initials}</span>}
          </div>
          <div className="profile-identity">
            <small>OPERATOR ACCOUNT</small>
            <h1>{displayName}</h1>
            <p>{user?.email ?? 'Firebase account not available'}</p>
          </div>
          <span className={`profile-verified ${user?.emailVerified ? 'verified' : ''}`}>{user?.emailVerified ? 'EMAIL VERIFIED' : 'PLAYER PROFILE'}</span>
        </section>
        <form className="profile-edit-card" onSubmit={saveProfile}>
          <div className="profile-section-heading"><div><small>IDENTITY</small><h2>Operator details</h2></div><span>ACCOUNT SYNC</span></div>
          <label htmlFor="profile-display-name">Display name</label>
          <div className="profile-edit-row">
            <input id="profile-display-name" value={draftName} onChange={event => setDraftName(event.target.value)} maxLength={32} autoComplete="nickname" />
            <button className="profile-save" type="submit" disabled={busy || draftName.trim() === displayName.trim()}>{busy ? 'SAVING...' : 'SAVE PROFILE'}</button>
          </div>
          {feedback && <p className={`profile-feedback ${feedback.tone}`} role="status">{feedback.text}</p>}
        </form>
        <section className="profile-stats-section" aria-label="Practice statistics">
          <div className="profile-section-heading"><div><small>FIELD RECORD</small><h2>Practice stats</h2></div><span>SAVED ON THIS DEVICE</span></div>
          <div className="stats-grid">
            {[
              [String(stats.runs), 'PRACTICE RUNS'],
              [String(stats.totalHits), 'TARGET HITS'],
              [String(stats.bestRun), 'BEST RUN'],
              [equippedWeaponName, 'EQUIPPED'],
            ].map(([value, label]) => (
              <div className={`stat ${label === 'EQUIPPED' ? 'stat-weapon' : ''}`} key={label}><strong>{value}</strong><span>{label}</span></div>
            ))}
          </div>
        </section>
        <div className="profile-actions">
          <button className="profile-signout" onClick={() => void handleSignOut()} disabled={busy}>{busy ? 'PLEASE WAIT...' : 'SIGN OUT'}</button>
        </div>
      </main>
    </div>
  )
}

function Missions({ playerName, onBack, onPractice, onProfile }: {
  playerName: string
  onBack: () => void
  onPractice: () => void
  onProfile: () => void
}) {
  const [stats] = useState(readPracticeStats)
  const missions = getDailyMissions(stats)
  const completed = missions.filter(mission => mission.progress >= mission.target).length

  return (
    <div className="app-shell feature-shell">
      <Topbar onProfile={onProfile} />
      <main className="feature-page">
        <div className="feature-heading">
          <button className="feature-back" onClick={onBack}><ArrowLeft size={15} /> LOBBY</button>
          <div><small>FIELD OPERATIONS // DAILY</small><h1>MISSIONS</h1></div>
          <span className="feature-player">{playerName}</span>
        </div>
        <section className="missions-summary">
          <div><small>DAILY OBJECTIVES</small><strong>{completed} / {missions.length} COMPLETE</strong></div>
          <p>Progress updates after a practice run ends. Your objectives reset at local midnight.</p>
        </section>
        <div className="mission-board">
          {missions.map(mission => {
            const progress = Math.min(mission.progress, mission.target)
            const completion = Math.round((progress / mission.target) * 100)
            const isComplete = progress >= mission.target
            return (
              <article className={`mission-card ${isComplete ? 'complete' : ''}`} key={mission.id}>
                <div className="mission-card-top">
                  <span className="mission-card-icon">{isComplete ? <Check size={19} /> : <Target size={19} />}</span>
                  <span className="mission-state">{isComplete ? 'COMPLETE' : 'IN PROGRESS'}</span>
                </div>
                <h2>{mission.title}</h2>
                <p>{mission.description}</p>
                <div className="mission-progress-meta"><span>{progress} / {mission.target} {mission.unit}</span><strong>{completion}%</strong></div>
                <div className="mission-progress-track" role="progressbar" aria-label={mission.title} aria-valuemin={0} aria-valuemax={mission.target} aria-valuenow={progress}><span style={{ width: `${completion}%` }} /></div>
              </article>
            )
          })}
        </div>
        <button className="feature-primary" onClick={onPractice}><Crosshair size={17} /> START PRACTICE</button>
      </main>
    </div>
  )
}

function Leaderboard({ playerName, onBack, onProfile, onPractice }: {
  playerName: string
  onBack: () => void
  onProfile: () => void
  onPractice: () => void
}) {
  const [history] = useState(() => readPracticeStats().history)
  const records = [...history]
    .sort((first, second) => second.hits - first.hits || Date.parse(first.completedAt) - Date.parse(second.completedAt))
    .slice(0, 10)

  return (
    <div className="app-shell feature-shell">
      <Topbar onProfile={onProfile} />
      <main className="feature-page">
        <div className="feature-heading">
          <button className="feature-back" onClick={onBack}><ArrowLeft size={15} /> LOBBY</button>
          <div><small>RANGE RECORDS // PERSONAL</small><h1>LEADERBOARD</h1></div>
          <span className="feature-player">{playerName}</span>
        </div>
        <section className="leaderboard-summary">
          <Trophy size={22} />
          <div><small>LOCAL // THIS DEVICE</small><strong>{records.length ? `${records[0].hits} HIT PERSONAL BEST` : 'NO SCORES RECORDED'}</strong></div>
          <span>{records.length} / 10 RECORDS</span>
        </section>
        {records.length ? (
          <ol className="leaderboard-list" aria-label="Personal practice leaderboard">
            {records.map((run, index) => (
              <li className={index === 0 ? 'top-record' : ''} key={`${run.completedAt}-${index}`}>
                <span className="leaderboard-rank">{String(index + 1).padStart(2, '0')}</span>
                <span className="leaderboard-operator"><strong>{playerName}</strong><small>SOLO // TARGET RANGE</small></span>
                <span className="leaderboard-score"><strong>{run.hits}</strong><small>HITS</small></span>
                <time dateTime={run.completedAt}>{formatRunDate(run.completedAt)}</time>
              </li>
            ))}
          </ol>
        ) : (
          <section className="leaderboard-empty">
            <Trophy size={30} />
            <h2>Your board starts here</h2>
            <p>Complete a practice range to save your first score on this device.</p>
            <button className="feature-primary" onClick={onPractice}><Crosshair size={17} /> START PRACTICE</button>
          </section>
        )}
      </main>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash')
  const [operatorName, setOperatorName] = useState('PHOTON_X')
  const [onlineMode, setOnlineMode] = useState<OnlineMatchMode>('teamDeathmatch')
  const [onlineMatch, setOnlineMatch] = useState<OnlineMatchSession | null>(null)
  const [equippedWeaponId, setEquippedWeaponId] = useState<string>(readEquippedWeaponId)
  const equippedWeapon = WEAPON_LOADOUT.find(weapon => weapon.id === equippedWeaponId) ?? WEAPON_LOADOUT[0]

  const enterLobby = (name: string) => {
    setOperatorName(name || 'PHOTON_X')
    setScreen('lobby')
  }

  const leaveAccount = () => {
    setOperatorName('PHOTON_X')
    setScreen('auth')
  }

  const equipWeapon = (weaponId: string) => {
    setEquippedWeaponId(weaponId)
    try {
      window.localStorage.setItem('photon.equippedWeapon', weaponId)
    } catch {
      // The selected weapon still works for this session when storage is unavailable.
    }
  }

  const startPractice = () => {
    setOnlineMatch(null)
    setScreen('arena')
  }

  const findOnlineMatch = (mode: OnlineMatchMode) => {
    setOnlineMode(mode)
    setOnlineMatch(null)
    setScreen('matchmaking')
  }

  const openOnlineMatch = (match: OnlineMatchSession) => {
    setOnlineMatch(match)
    setScreen('arena')
  }

  return (
    <AnimatePresence mode="wait">
      {screen === 'splash' && <Splash key="splash" onDone={() => setScreen('auth')} />}
      {screen === 'auth' && <Auth key="auth" onLogin={enterLobby} />}
      {screen === 'lobby' && <Lobby key="lobby" playerName={operatorName} onNavigate={setScreen} onPractice={startPractice} onFindMatch={findOnlineMatch} />}
      {screen === 'loadout' && <Loadout key="loadout" equippedWeaponId={equippedWeaponId} onEquip={equipWeapon} onBack={() => setScreen('lobby')} onPractice={startPractice} onProfile={() => setScreen('profile')} />}
      {screen === 'missions' && <Missions key="missions" playerName={operatorName} onBack={() => setScreen('lobby')} onPractice={startPractice} onProfile={() => setScreen('profile')} />}
      {screen === 'leaderboard' && <Leaderboard key="leaderboard" playerName={operatorName} onBack={() => setScreen('lobby')} onProfile={() => setScreen('profile')} onPractice={startPractice} />}
      {screen === 'matchmaking' && <Matchmaking key="matchmaking" mode={onlineMode} displayName={operatorName} onCancel={() => setScreen('lobby')} onFound={openOnlineMatch} onProfile={() => setScreen('profile')} />}
      {screen === 'arena' && <PracticeArena key={onlineMatch ? onlineMatch.id : 'practice-arena'} weapon={equippedWeapon} match={onlineMatch} onExit={() => { setOnlineMatch(null); setScreen('lobby') }} />}
      {screen === 'profile' && <Profile key="profile" displayName={operatorName} equippedWeaponName={equippedWeapon.name} onNameChange={setOperatorName} onBack={() => setScreen('lobby')} onSignOut={leaveAccount} />}
    </AnimatePresence>
  )
}
