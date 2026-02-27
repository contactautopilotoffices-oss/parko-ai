import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp, useInView } from '../hooks/useAnimations';
import {
    ArrowRight, Plug, Cpu, Activity,
    Car, Bot, Map, BarChart2, Camera, Bell,
    Zap
} from 'lucide-react';
import './LandingPage.css';

/* ───────── Animated Parking Grid Background ───────── */
function ParkingGrid() {
    const slots = useMemo(() => {
        const items = [];
        for (let i = 0; i < 80; i++) {
            items.push({
                id: i,
                occupied: Math.random() > 0.45,
                delay: (Math.random() * 5).toFixed(2),
                duration: (3 + Math.random() * 4).toFixed(2),
                left: (Math.random() * 100).toFixed(1),
                top: (Math.random() * 100).toFixed(1),
            });
        }
        return items;
    }, []);

    return (
        <div className="parking-grid-bg">
            {slots.map((s) => (
                <div
                    key={s.id}
                    className={`parking-grid-slot ${s.occupied ? 'slot-occ' : 'slot-free'}`}
                    style={{
                        left: `${s.left}%`,
                        top: `${s.top}%`,
                        animationDelay: `${s.delay}s`,
                        animationDuration: `${s.duration}s`,
                    }}
                />
            ))}
        </div>
    );
}

/* ───────── Stat Counter ───────── */
function StatCounter({ value, suffix = '', label, inView }) {
    const numericValue = parseFloat(value.replace(/[^0-9.]/g, ''));
    const prefix = value.replace(/[0-9.]/g, '').replace(suffix, '');
    const { count } = useCountUp(numericValue, 2000, inView);

    const displayCount = value.includes('+')
        ? `${count.toLocaleString()}+`
        : value.includes('%')
            ? `${count}%`
            : `${count}`;

    return (
        <div className="stat-item">
            <div className="stat-value font-display">
                {prefix}{displayCount}{suffix && !value.includes(suffix) ? suffix : ''}
            </div>
            <div className="stat-label font-body">{label}</div>
        </div>
    );
}

/* ───────── How It Works Card ───────── */
const steps = [
    { icon: Plug, title: 'Connect', body: 'We plug into your existing RTSP camera stream. No new hardware needed.' },
    { icon: Cpu, title: 'Detect', body: 'Our AI scans every frame for vehicles and maps them to your defined parking zones.' },
    { icon: Activity, title: 'Monitor', body: 'Watch occupancy update live. Set alerts. Review historical trends.' },
];

/* ───────── Features ───────── */
const features = [
    { icon: Car, title: 'Live Occupancy', body: 'Real-time slot-by-slot status. Green means go.' },
    { icon: Bot, title: 'AI Detection', body: 'Overshoot-powered vehicle recognition on every frame.' },
    { icon: Map, title: 'Zone Mapping', body: 'Draw slot boundaries directly on your camera feed.' },
    { icon: BarChart2, title: 'Historical Analytics', body: 'Peak hours, daily trends, weekly utilization heatmaps.' },
    { icon: Camera, title: 'Multi-Camera', body: 'One dashboard, every lot, every camera.' },
    { icon: Bell, title: 'Instant Alerts', body: 'Get notified the moment your lot hits capacity.' },
];

/* ═══════════════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════════════ */
export default function LandingPage() {
    const [statsRef, statsInView] = useInView(0.3);

    return (
        <div className="landing-page">
            {/* ───── HERO ───── */}
            <section className="hero noise-overlay">
                <ParkingGrid />
                <div className="hero-content" style={{ position: 'relative', zIndex: 2 }}>
                    <div className="logo-mark animate-fade-up">
                        <Zap size={20} color="#00D4FF" />
                        <span className="logo-text font-display">ANTIGRAVITY</span>
                    </div>

                    <h1 className="hero-headline font-display animate-fade-up delay-1">
                        Your Parking Lot.<br /> Fully Intelligent.
                    </h1>

                    <p className="hero-sub font-body animate-fade-up delay-2">
                        Antigravity connects to your existing CCTV cameras and tells you exactly
                        how many slots are free — right now, in real time.
                    </p>

                    <Link to="/dashboard" className="btn-primary hero-cta animate-fade-up delay-3">
                        Open Dashboard <ArrowRight size={18} />
                    </Link>

                    <p className="hero-support font-mono animate-fade-up delay-4">
                        No hardware changes. No new cameras. Just intelligence.
                    </p>
                </div>
            </section>

            {/* ───── STATS BAR ───── */}
            <section className="stats-bar" ref={statsRef}>
                <div className="stats-container">
                    <StatCounter value="12000+" label="Slots Monitored" inView={statsInView} />
                    <div className="stat-divider" />
                    <StatCounter value="3" suffix=" sec" label="Average Update Speed" inView={statsInView} />
                    <div className="stat-divider" />
                    <StatCounter value="97.4%" label="Detection Accuracy" inView={statsInView} />
                    <div className="stat-divider" />
                    <StatCounter value="40+" label="Properties Live" inView={statsInView} />
                </div>
            </section>

            {/* ───── HOW IT WORKS ───── */}
            <section className="section how-it-works">
                <h2 className="section-heading font-display">How It Works</h2>
                <div className="steps-row">
                    {steps.map((s, i) => (
                        <div key={s.title} className={`step-card card card-hover animate-fade-up delay-${i + 2}`}>
                            <div className="step-icon-wrap">
                                <s.icon size={28} color="#00D4FF" />
                            </div>
                            <h3 className="step-title font-display">{s.title}</h3>
                            <p className="step-body font-body">{s.body}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ───── FEATURES ───── */}
            <section className="section features-section">
                <h2 className="section-heading font-display">Everything You Need</h2>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <div key={f.title} className={`feature-card card card-hover animate-fade-up delay-${i + 1}`}>
                            <div className="feature-icon-wrap">
                                <f.icon size={24} color="#00D4FF" />
                            </div>
                            <h3 className="feature-title font-display">{f.title}</h3>
                            <p className="feature-body font-body">{f.body}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ───── FOOTER ───── */}
            <footer className="footer">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <Zap size={16} color="#00D4FF" />
                        <span className="font-display footer-logo-text">ANTIGRAVITY</span>
                    </div>
                    <p className="footer-tagline font-body">Parking Intelligence for the Modern Property</p>
                    <nav className="footer-links font-body">
                        <Link to="/dashboard">Dashboard</Link>
                        <a href="#how-it-works">How It Works</a>
                        <a href="#contact">Contact</a>
                    </nav>
                    <p className="footer-copy font-mono">© 2025 Antigravity. Built for smart properties.</p>
                </div>
            </footer>
        </div>
    );
}
