import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell, Camera, Crosshair, Diamond, Grid3X3, Home, Shield,
  Target, Trophy, UserRound, Users, Zap,
} from 'lucide-react'
import './App.css'
import { auth, isFirebaseConfigured } from './services/firebase'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'

type Screen = 'splash' | 'auth' | 'lobby' | 'profile' | 'arena'

const navItems = [
  { id: 'lobby', label: 'Lobby', icon: Home },
  { id: 'loadout', label: 'Loadout', icon: Grid3X3 },
  { id: 'missions', label: 'Missions', icon: Target },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'ranked', label: 'Leaderboard', icon: Trophy },
]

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

function Auth({ onLogin }: { onLogin: () => void }) {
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
        onLogin()
      } else {
        await signInWithEmailAndPassword(auth, email, password)
        onLogin()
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
      await signInWithPopup(auth, new GoogleAuthProvider())
      onLogin()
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

function Lobby({ onProfile, onPractice }: { onProfile: () => void; onPractice: () => void }) {
  const [activeMode, setActiveMode] = useState('Target Hunt')
  const modes = [
    { name: 'Team Deathmatch', icon: Users, available: false },
    { name: 'Free For All', icon: Crosshair, available: false },
    { name: 'Target Hunt', icon: Target, available: true },
  ]
  return (
    <div className="app-shell">
      <Topbar onProfile={onProfile} />
      <main className="lobby">
        <aside className="side-nav">
          {navItems.map((item, index) => (
            <button key={item.id} className={`nav-item ${index === 0 ? 'active' : ''}`} onClick={index === 3 ? onProfile : undefined}>
              <item.icon size={17} /><span>{item.label}</span>
            </button>
          ))}
        </aside>
        <section className="main-stage">
          <motion.div className="player-strip" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="avatar">PX</div>
            <div className="player-copy"><small>LEVEL 18 // COMMANDER</small><strong>PHOTON_X</strong></div>
            <div className="xp"><div className="xp-meta"><span>XP</span><span>68%</span></div><div className="xp-track"><span /></div></div>
          </motion.div>
          <motion.div className="hero-action" initial={{ scale: .98, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="status-line">Local // Practice range ready</div>
            <button className="play-button" onClick={onPractice}>
              <Zap size={29} />
              <div><span>START PRACTICE</span><small>SOLO // CAMERA TARGET RANGE</small></div>
            </button>
          </motion.div>
          <div className="mode-grid">
            {modes.map(({ name, icon: Icon, available }) => (
              <button
                key={name}
                className={`mode-card ${activeMode === name ? 'active' : ''}`}
                disabled={!available}
                aria-label={available ? `Select ${name}` : `${name} unavailable: online matchmaking is not configured`}
                title={available ? undefined : 'Online matchmaking is not configured yet'}
                onClick={() => available && setActiveMode(name)}
              >
                <Icon size={17} /><strong>{name}</strong>
                {!available && <small>ONLINE // UNAVAILABLE</small>}
              </button>
            ))}
          </div>
        </section>
        <aside className="right-panel">
          <div className="panel-title"><span>Daily directives</span><span>06H 42M</span></div>
          {[
            ['20 Target hits', '14 / 20', '70'],
            ['Win 3 matches', '1 / 3', '33'],
            ['Accuracy 65%', '58 / 65', '89'],
          ].map(([title, value, progress]) => (
            <div className="mission" key={title}>
              <div className="mission-top"><div className="mission-icon"><Shield size={15} /></div><div><strong>{title}</strong><small>{value} complete</small></div></div>
              <div className="progress"><span style={{ width: `${progress}%` }} /></div>
            </div>
          ))}
        </aside>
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

function PracticeArena({ onExit }: { onExit: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [cameraUnavailable, setCameraUnavailable] = useState(false)
  const [target, setTarget] = useState(createPracticeTarget)
  const [score, setScore] = useState(0)
  const [remaining, setRemaining] = useState(45)
  const [finished, setFinished] = useState(false)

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
    if (finished || (!cameraReady && !cameraUnavailable)) return
    const timer = window.setInterval(() => {
      setRemaining(current => Math.max(current - 1, 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [finished, cameraReady, cameraUnavailable])

  useEffect(() => {
    if (remaining === 0) setFinished(true)
  }, [remaining])

  const hitTarget = () => {
    if (finished) return
    setScore(current => current + 1)
    setTarget(createPracticeTarget())
  }

  return (
    <main className={`app-shell practice-shell ${cameraReady ? 'camera-ready' : ''}`}>
      <video ref={videoRef} className="practice-video" autoPlay muted playsInline aria-hidden="true" />
      <div className="practice-scrim" />
      <header className="practice-header">
        <button className="practice-back" onClick={onExit}>← LOBBY</button>
        <span>TARGET HUNT // SOLO PRACTICE</span>
        <span className="camera-state"><Camera size={14} /> {cameraReady ? 'CAMERA LIVE' : cameraUnavailable ? 'CAMERA OFFLINE' : 'CONNECTING'}</span>
      </header>
      {!cameraReady && (
        <div className="camera-message" role="status">
          {cameraUnavailable ? 'Camera access is unavailable. You can still use the practice range.' : 'Starting camera…'}
        </div>
      )}
      <div className="practice-hud">
        <div><small>HITS</small><strong>{score}</strong></div>
        <div><small>TIME</small><strong>00:{String(remaining).padStart(2, '0')}</strong></div>
      </div>
      {!finished && (
        <button
          className="practice-target"
          style={{ left: target.left, top: target.top }}
          onClick={hitTarget}
          aria-label={`Hit target. ${score} hits so far.`}
        ><span /></button>
      )}
      {finished && (
        <section className="practice-result" aria-live="polite">
          <small>RANGE COMPLETE</small>
          <h1>{score} HITS</h1>
          <p>Solo target practice finished.</p>
          <button className="play-button" onClick={onExit}>RETURN TO LOBBY</button>
        </section>
      )}
      <div className="practice-hint">TAP THE TARGETS TO SCORE</div>
    </main>
  )
}

function Profile({ onBack }: { onBack: () => void }) {
  return (
    <div className="app-shell">
      <Topbar onProfile={() => onBack()} />
      <main className="profile-layout">
        <button className="text-button" onClick={onBack}>← RETURN TO LOBBY</button>
        <div className="profile-card" style={{ marginTop: 14 }}>
          <div className="avatar profile-avatar">PX</div>
          <div><small style={{ color: '#62d7ef' }}>OPERATOR // 7F2-8K</small><h1>PHOTON_X</h1><p>LEVEL 18 // NOVA DIVISION</p></div>
        </div>
        <div className="stats-grid">
          {[['142','MATCHES'],['91','WINS'],['68.4%','ACCURACY'],['1,284','ELIMINATIONS']].map(([value,label]) =>
            <div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash')
  return (
    <AnimatePresence mode="wait">
      {screen === 'splash' && <Splash key="splash" onDone={() => setScreen('auth')} />}
      {screen === 'auth' && <Auth key="auth" onLogin={() => setScreen('lobby')} />}
      {screen === 'lobby' && <Lobby key="lobby" onProfile={() => setScreen('profile')} onPractice={() => setScreen('arena')} />}
      {screen === 'arena' && <PracticeArena key="arena" onExit={() => setScreen('lobby')} />}
      {screen === 'profile' && <Profile key="profile" onBack={() => setScreen('lobby')} />}
    </AnimatePresence>
  )
}
