
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { BookOpen, Mail, Lock, User, ArrowRight, ArrowLeft, Sparkles, Check } from 'lucide-react'
import './Auth.css'

export default function Auth({ initialMode = 'login' }) {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(initialMode !== 'register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
          },
        })
        if (error) throw error
        setMessage('Account created! Check your email if confirmation is enabled.')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-art-panel" aria-hidden="true">
        <button className="auth-back" type="button" onClick={() => navigate('/')}>
          <ArrowLeft size={16} /> Back to NoteHub
        </button>
        <div className="auth-art-copy">
          <div className="auth-art-kicker"><Sparkles size={14} /> A calmer place for your thoughts</div>
          <h2>{isLogin ? 'Welcome back to your little corner.' : 'Make room for your next big idea.'}</h2>
          <p>Lecture notes, random ideas and life admin — all organised in one happy workspace.</p>
        </div>
        <div className="auth-notes">
          <div className="auth-note auth-note-yellow">
            <span>THIS WEEK</span>
            <b>Plan the fun stuff</b>
            <p>project draft<br />coffee with Mia<br />review chapter 6</p>
          </div>
          <div className="auth-note auth-note-peach">
            <span>TINY WIN</span>
            <b>You showed up!</b>
            <strong><Check size={14} /> notes updated</strong>
          </div>
        </div>
      </section>

      <section className="auth-card">
        <button className="auth-brand" type="button" onClick={() => navigate('/')}>
          <span className="auth-brand-icon"><BookOpen size={21} /></span>
          <span>NoteHub</span>
        </button>

        <div className="auth-heading">
          <p className="eyebrow">{isLogin ? 'GOOD TO SEE YOU' : 'YOUR NEW WORKSPACE'}</p>
          <h1>{isLogin ? 'Welcome back.' : 'Create your account.'}</h1>
          <p>
            {isLogin
              ? 'Pick up where your ideas left off.'
              : 'A beautiful home for all your thoughts.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <label>
              Full name
              <div className="input-wrap">
                <User size={18} />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
            </label>
          )}

          <label>
            Email address
            <div className="input-wrap">
              <Mail size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
          </label>

          <label>
            Password
            <div className="input-wrap">
              <Lock size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>
          </label>

          {message && <p className="auth-message" role="status">{message}</p>}

          <button className="auth-submit" disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          <button onClick={() => {
            setIsLogin(!isLogin)
            setMessage('')
          }}>
            {isLogin ? 'Create account' : 'Sign in'}
          </button>
        </p>

        <p className="auth-footer">Your ideas. Organized. Always accessible.</p>
      </section>
    </main>
  )
}
