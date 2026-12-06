import { useNavigate } from 'react-router-dom'
import {
  ArrowRight, Search, Pin, Cloud, Sparkles, Brain, PenLine,
  FolderHeart, Check, Play, Star, BookOpen, Clock3
} from 'lucide-react'
import './Landing.css'

const features = [
  {
    title: 'Brain Dump Zone',
    copy: 'Get every thought out of your head.',
    icon: Brain,
    className: 'lavender',
  },
  {
    title: 'Notes That Look Good',
    copy: 'Write with a rich-text editor.',
    icon: PenLine,
    className: 'yellow',
  },
  {
    title: 'Saved in the Clouds',
    copy: 'Your notes stay backed up.',
    icon: Cloud,
    className: 'mint',
  },
  {
    title: 'Find That One Thing',
    copy: 'Search your notes instantly.',
    icon: Search,
    className: 'blue',
  },
  {
    title: 'Pin Your Favourites',
    copy: 'Keep important ideas close.',
    icon: Pin,
    className: 'peach',
  },
  {
    title: 'Your Own Little Space',
    copy: 'Personal notes and organisation.',
    icon: FolderHeart,
    className: 'pink',
  },
]

export default function Landing() {
  const navigate = useNavigate()

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <main className="landing-page">
      <nav className="landing-nav" aria-label="Main navigation">
        <button className="landing-brand" type="button" onClick={() => scrollTo('top')}>
          <span className="landing-brand-mark"><BookOpen size={20} /></span>
          <span>NoteHub</span>
        </button>
        <div className="landing-nav-links">
          <button type="button" onClick={() => scrollTo('features')}>Features</button>
          <button type="button" onClick={() => scrollTo('how')}>How it works</button>
          <button type="button" onClick={() => scrollTo('about')}>About</button>
        </div>
        <div className="landing-nav-actions">
          <button className="landing-sign-in" type="button" onClick={() => navigate('/login')}>Sign In</button>
          <button className="landing-get-started" type="button" onClick={() => navigate('/register')}>Get Started</button>
        </div>
      </nav>

      <section className="landing-hero" id="top">
        <div className="hero-copy">
          <div className="hero-kicker"><Sparkles size={15} /> For wonderfully busy minds</div>
          <h1>
            Your brain has 37 tabs open.
            <span>Give your thoughts a home.</span>
          </h1>
          <p>Your notes, random ideas, lecture summaries and midnight brainstorms — all in one happy little workspace.</p>
          <div className="hero-actions">
            <button className="hero-primary" type="button" onClick={() => navigate('/register')}>
              Let's get organised <ArrowRight size={18} />
            </button>
            <button className="hero-secondary" type="button" onClick={() => scrollTo('preview')}>
              <Play size={16} fill="currentColor" /> Take a peek
            </button>
          </div>
          <div className="hero-proof">
            <span className="proof-faces">A N Y</span>
            <span><strong>Made for real-life chaos</strong><small>No perfect systems required</small></span>
          </div>
        </div>

        <div className="hero-art" id="preview">
          <div className="hero-doodle doodle-star"><Star size={34} fill="currentColor" /></div>
          <div className="hero-doodle doodle-spark">✦</div>
          <div className="hero-doodle doodle-smile">☺</div>

          <div className="product-window">
            <div className="product-sidebar">
              <div className="product-brand"><span><BookOpen size={13} /></span> NoteHub</div>
              <div className="product-new"><span>+</span> New note</div>
              <div className="product-nav active">☷ <span>All notes</span><b>6</b></div>
              <div className="product-nav">⌑ <span>Pinned</span><b>3</b></div>
            </div>
            <div className="product-main">
              <div className="product-topbar">
                <span>My workspace</span>
                <div className="mock-search"><Search size={12} /> Search notes...</div>
                <div className="mock-avatar">M</div>
              </div>
              <div className="product-greeting">
                <div><small>GOOD MORNING, MIA!</small><h3>Your thoughts, <em>in one place.</em></h3></div>
                <button type="button">+ Create</button>
              </div>
              <div className="mock-notes">
                <article className="mock-note yellow-note">
                  <div><span>STUDY</span><Pin size={11} fill="currentColor" /></div>
                  <h4>Exam battle plan</h4>
                  <p>Review chapter 4<br />Make flashcards</p>
                  <footer><Clock3 size={10} /> Today</footer>
                </article>
                <article className="mock-note lavender-note">
                  <div><span>IDEAS</span><Pin size={11} fill="currentColor" /></div>
                  <h4>Podcast idea</h4>
                  <p>Student creators share how they stay inspired...</p>
                  <footer><Check size={10} /> 3 saved points</footer>
                </article>
                <article className="mock-note mint-note">
                  <div><span>PERSONAL</span><span>•••</span></div>
                  <h4>Little life admin</h4>
                  <p>Groceries, laundry, call Mum!</p>
                  <footer><Clock3 size={10} /> Friday</footer>
                </article>
              </div>
            </div>
          </div>

          <div className="floating-card floating-card-one">
            <span>project</span>
            <strong>Make it cute!</strong>
            <div>✓ moodboard</div>
          </div>
          <div className="floating-card floating-card-two">
            <span>tiny win!</span>
            <strong>3 tasks done <b>✨</b></strong>
          </div>
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="section-heading">
          <div>
            <p className="section-kicker">THE GOOD STUFF</p>
            <h2>All the spaces your thoughts need.</h2>
          </div>
          <p>Less switching tabs. More making things happen.</p>
        </div>
        <div className="feature-grid">
          {features.map(({ title, copy, icon: Icon, className }) => (
            <article className={`feature-card ${className}`} key={title}>
              <div className="feature-icon"><Icon size={23} /></div>
              <h3>{title}</h3>
              <p>{copy}</p>
              <span className="feature-arrow"><ArrowRight size={18} /></span>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how">
        <div className="section-heading centered-heading">
          <p className="section-kicker">SO, HOW DOES IT WORK?</p>
          <h2>Three tiny steps. One calmer brain.</h2>
        </div>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number lavender-step">01</span>
            <div className="step-illustration sign-up-illustration">
              <div className="mini-card"><span>✦</span><b>hello, you!</b><i /></div>
            </div>
            <h3>Sign up.</h3>
            <p>Make a cosy little account for all your ideas.</p>
          </article>
          <article className="step-card">
            <span className="step-number yellow-step">02</span>
            <div className="step-illustration write-illustration">
              <div className="notebook-lines"><b>Things to remember</b><span /><span /><span /></div>
              <PenLine className="pen-icon" size={32} />
            </div>
            <h3>Write everything down.</h3>
            <p>Messy thoughts count. Perfect spelling does not.</p>
          </article>
          <article className="step-card">
            <span className="step-number mint-step">03</span>
            <div className="step-illustration find-illustration">
              <div className="find-bubble"><Search size={20} /><span>that important thing</span></div>
              <Sparkles className="find-stars" size={28} />
            </div>
            <h3>Find your flow.</h3>
            <p>Search, pin and organise when you are ready.</p>
          </article>
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-art" aria-hidden="true">
          <div className="about-paper paper-back"><span>to do later</span></div>
          <div className="about-paper paper-front">
            <span className="paper-tape" />
            <b>week vibes</b>
            <p>big ideas<br />tiny steps<br />good snacks</p>
            <strong>☺</strong>
          </div>
          <div className="about-scribble">you've got this!</div>
        </div>
        <div className="about-copy">
          <p className="section-kicker">HI, WE'RE NOTEHUB</p>
          <h2>Built for the beautifully busy student life.</h2>
          <p>NoteHub is your calm corner for lecture notes, project ideas, personal thoughts and everyday planning. No pressure to be perfectly organised — just one friendly place to keep the good stuff.</p>
          <button type="button" onClick={() => navigate('/register')}>Make yourself a little space <ArrowRight size={17} /></button>
        </div>
      </section>

      <section className="final-cta">
        <div className="cta-star left-star">✦</div>
        <div className="cta-star right-star">★</div>
        <p>YOUR NEXT GOOD IDEA IS WAITING</p>
        <h2>Less chaos. More main character energy.</h2>
        <button type="button" onClick={() => navigate('/register')}>
          Start your NoteHub journey <ArrowRight size={18} />
        </button>
      </section>

      <footer className="landing-footer">
        <button className="landing-brand footer-brand" type="button" onClick={() => scrollTo('top')}>
          <span className="landing-brand-mark"><BookOpen size={18} /></span>
          <span>NoteHub</span>
        </button>
        <p>Notes for real life, not imaginary inboxes.</p>
        <div>
          <button type="button" onClick={() => scrollTo('features')}>Features</button>
          <button type="button" onClick={() => scrollTo('how')}>How it works</button>
          <button type="button" onClick={() => scrollTo('about')}>About</button>
          <button type="button" onClick={() => navigate('/login')}>Sign in</button>
        </div>
      </footer>
    </main>
  )
}
