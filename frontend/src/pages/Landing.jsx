import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import { useAuth } from "@/context/AuthContext";

const IMAGES = {
  hero: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHwyfHxhcnRpZmljaWFsJTIwaW50ZWxsaWdlbmNlJTIwbmV1cmFsJTIwdGVjaG5vbG9neSUyMGZ1dHVyZXxlbnwwfHx8fDE3OTAyNjcwNjh8MA&ixlib=rb-4.1.0&q=85",
  healthcare: "https://images.unsplash.com/photo-1694903089438-bf28d4697d9a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwxfHxoZWFsdGhjYXJlJTIwbWVkaWNhbCUyMHRlY2hub2xvZ3klMjBhaXxlbnwwfHx8fDE3OTAyNjcwNzd8MA&ixlib=rb-4.1.0&q=85",
  education: "https://images.unsplash.com/photo-1771765764892-91f2ed4ddbf4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHw0fHxmdXR1cmUlMjBlZHVjYXRpb24lMjBsZWFybmluZyUyMHRlY2hub2xvZ3l8ZW58MHx8fHwxNzkwMjY3MDc3fDA&ixlib=rb-4.1.0&q=85",
  business: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTJ8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBidXNpbmVzcyUyMGFuYWx5dGljcyUyMGRhc2hib2FyZHxlbnwwfHx8fDE3OTAyNjcwNzh8MA&ixlib=rb-4.1.0&q=85",
  daily: "https://images.unsplash.com/photo-1709120395858-92f1c7c577f5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHw0fHxhcnRpZmljaWFsJTIwaW50ZWxsaWdlbmNlJTIwbmV1cmFsJTIwdGVjaG5vbG9neSUyMGZ1dHVyZXxlbnwwfHx8fDE3OTAyNjcwNjh8MA&ixlib=rb-4.1.0&q=85",
};

const INDUSTRIES = [
  { key: "healthcare", icon: "bi-heart-pulse", title: "Healthcare", img: IMAGES.healthcare, desc: "AI accelerates diagnosis, powers drug discovery and personalises treatment — detecting disease earlier than ever before." },
  { key: "education", icon: "bi-mortarboard", title: "Education", img: IMAGES.education, desc: "Adaptive tutors meet every learner where they are, tailoring lessons and feedback to individual pace and style." },
  { key: "business", icon: "bi-graph-up-arrow", title: "Business", img: IMAGES.business, desc: "From forecasting to automation, AI turns raw data into decisions — unlocking efficiency across every function." },
  { key: "daily", icon: "bi-house-heart", title: "Daily Life", img: IMAGES.daily, desc: "Navigation, recommendations, voice assistants and smart homes — AI quietly shapes millions of everyday moments." },
];

const TRENDS = [
  { year: "2026", icon: "bi-robot", title: "Autonomous Agents", desc: "AI systems that plan, act and complete multi-step tasks with minimal human oversight." },
  { year: "2026", icon: "bi-layers", title: "Multimodal Models", desc: "Single models that see, hear, read and speak — blending text, image, audio and video." },
  { year: "2027", icon: "bi-cpu", title: "On-Device AI", desc: "Powerful models running privately on phones and laptops, no cloud round-trip required." },
  { year: "2027", icon: "bi-shield-check", title: "Responsible AI", desc: "Governance, transparency and safety move from afterthought to product foundation." },
  { year: "2028", icon: "bi-diagram-3", title: "Quantum Integration", desc: "Early quantum-accelerated training reshapes what large-scale models can learn." },
];

const WHAT_IS_AI = [
  { icon: "bi-diagram-2", term: "Artificial Intelligence", desc: "The broad science of building machines that reason, perceive and act like humans." },
  { icon: "bi-graph-up", term: "Machine Learning", desc: "Systems that learn patterns from data and improve automatically without explicit rules." },
  { icon: "bi-stars", term: "Generative AI", desc: "Models that create new text, images, code and audio from what they have learned." },
];

export default function Landing() {
  const { user } = useAuth();

  useEffect(() => {
    AOS.init({ duration: 750, once: true, easing: "ease-out-cubic", offset: 60 });
  }, []);

  const dashHref = user ? (user.role === "ADMIN" ? "/admin" : "/dashboard") : "/signup";

  return (
    <div>
      {/* Nav */}
      <nav className="glass-nav fixed-top" style={{ padding: "0.9rem 0" }}>
        <div className="container d-flex align-items-center justify-content-between">
          <span className="brand-mark">
            <i className="bi bi-stars dot" /> AI Spotlight
          </span>
          <div className="d-none d-lg-flex align-items-center gap-4">
            <a href="#what" className="text-body">What is AI</a>
            <a href="#industries" className="text-body">Industry Impact</a>
            <a href="#trends" className="text-body">AI Trends</a>
          </div>
          <div className="d-flex align-items-center gap-2">
            {user ? (
              <Link to={dashHref} className="btn-spot" data-testid="nav-dashboard-button">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost d-none d-sm-inline-block" data-testid="nav-login-button">
                  Login
                </Link>
                <Link to="/signup" className="btn-spot" data-testid="nav-signup-button">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="section-pad" style={{ paddingTop: "9rem" }}>
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6" data-aos="fade-up">
              <span className="chip mb-3">
                <span className="pulse-dot" /> Intelligence, spotlighted
              </span>
              <h1 className="hero-title mb-4">
                The world runs on <span className="hero-gradient-text">Artificial Intelligence</span>.
                See why it matters.
              </h1>
              <p className="text-body mb-4" style={{ fontSize: "1.1rem", maxWidth: 520 }}>
                AI Spotlight is your window into how artificial intelligence transforms
                healthcare, education, business and everyday life — plus the tools and
                learning to help you keep up.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/signup" className="btn-spot" data-testid="hero-cta-button">
                  <i className="bi bi-rocket-takeoff me-2" /> Get Started Free
                </Link>
                <a href="#what" className="btn-ghost">
                  Explore the Pulse <i className="bi bi-arrow-down ms-1" />
                </a>
              </div>
              <div className="d-flex gap-4 mt-5">
                {[["4", "Industries"], ["10+", "Curated Resources"], ["2026", "Trends Tracked"]].map(([n, l]) => (
                  <div key={l}>
                    <div className="kpi-value">{n}</div>
                    <div className="mono-label">{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-6" data-aos="fade-left" data-aos-delay="150">
              <div className="hero-visual float-anim">
                <img src={IMAGES.hero} alt="Neural AI visualization" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container"><div className="divider-line" /></div>

      {/* What is AI */}
      <section id="what" className="section-pad">
        <div className="container">
          <div className="text-center mb-5" data-aos="fade-up">
            <div className="mono-label mb-2">01 — Foundations</div>
            <h2 className="mb-3">What exactly is AI?</h2>
            <p className="text-body mx-auto" style={{ maxWidth: 620 }}>
              Three nested ideas power everything you hear about. Here is the clearest way to think about them.
            </p>
          </div>
          <div className="row g-4">
            {WHAT_IS_AI.map((item, i) => (
              <div className="col-md-4" key={item.term} data-aos="fade-up" data-aos-delay={i * 120}>
                <div className="spot-card h-100 p-4">
                  <div className="card-glow" />
                  <div className="stat-icon mb-3" style={{ background: "rgba(255,107,53,0.1)", color: "var(--accent)" }}>
                    <i className={`bi ${item.icon}`} />
                  </div>
                  <h4 className="mb-2">{item.term}</h4>
                  <p className="text-body mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="section-pad">
        <div className="container">
          <div className="text-center mb-5" data-aos="fade-up">
            <div className="mono-label mb-2">02 — Impact</div>
            <h2 className="mb-3">AI is reshaping every industry</h2>
            <p className="text-body mx-auto" style={{ maxWidth: 620 }}>
              Not a distant future — a present-day shift happening across the fields that touch your life.
            </p>
          </div>
          <div className="row g-4">
            {INDUSTRIES.map((ind, i) => (
              <div className="col-md-6" key={ind.key} data-aos="fade-up" data-aos-delay={(i % 2) * 120}>
                <div className="spot-card h-100 overflow-hidden">
                  <div style={{ height: 190, overflow: "hidden", position: "relative" }}>
                    <img src={ind.img} alt={ind.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent, rgba(21,21,30,0.9))" }} />
                    <div className="stat-icon" style={{ position: "absolute", bottom: 14, left: 14, background: "rgba(11,10,16,0.7)", color: "var(--accent)", backdropFilter: "blur(6px)" }}>
                      <i className={`bi ${ind.icon}`} />
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="mb-2">{ind.title}</h4>
                    <p className="text-body mb-0">{ind.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trends */}
      <section id="trends" className="section-pad">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-5" data-aos="fade-up">
            <div>
              <div className="mono-label mb-2">03 — Horizon</div>
              <h2 className="mb-0">Trends defining the next wave</h2>
            </div>
            <p className="text-body mb-0 d-none d-md-block">Scroll to explore →</p>
          </div>
          <div className="trend-scroll" data-aos="fade-up">
            {TRENDS.map((t) => (
              <div className="trend-card spot-card p-4" key={t.title}>
                <div className="card-glow" />
                <span className="chip-tag mb-3 d-inline-block">{t.year}</span>
                <div className="stat-icon mb-3" style={{ background: "rgba(0,229,255,0.08)", color: "var(--beam)" }}>
                  <i className={`bi ${t.icon}`} />
                </div>
                <h4 className="mb-2">{t.title}</h4>
                <p className="text-body mb-0">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-pad">
        <div className="container">
          <div
            className="spot-card p-5 text-center position-relative"
            data-aos="zoom-in"
            style={{ background: "linear-gradient(135deg, rgba(255,107,53,0.12), rgba(124,58,237,0.1))", borderColor: "var(--border-hi)" }}
          >
            <div className="mono-label mb-2">Join the spotlight</div>
            <h2 className="mb-3" style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}>
              Start your AI journey today
            </h2>
            <p className="text-body mx-auto mb-4" style={{ maxWidth: 540 }}>
              Create a free account to unlock curated articles, tools and learning paths — and track your progress.
            </p>
            <Link to="/signup" className="btn-spot" data-testid="cta-signup-button">
              <i className="bi bi-person-plus me-2" /> Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "3rem 0", background: "var(--surface)" }}>
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-md-6">
              <span className="brand-mark mb-2"><i className="bi bi-stars dot" /> AI Spotlight</span>
              <p className="text-muted-2 mb-0" style={{ fontSize: "0.85rem" }}>
                Showcasing the importance and applications of artificial intelligence.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <div className="d-flex flex-wrap gap-2 justify-content-md-end mb-2">
                <span className="chip">React</span>
                <span className="chip">Spring Boot</span>
                <span className="chip">MySQL</span>
                <span className="chip">JWT</span>
              </div>
              <p className="text-muted-2 mb-0" style={{ fontSize: "0.8rem" }}>
                © {new Date().getFullYear()} AI Spotlight. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
