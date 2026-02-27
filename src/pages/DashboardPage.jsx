import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer
} from 'recharts';
import { Camera, Search, Clock } from 'lucide-react';
import { useCountUp } from '../hooks/useAnimations';
import {
    MOCK_OCCUPANCY_CHART_DATA, MOCK_HEATMAP_DATA, HEATMAP_HOURS
} from '../data/mockData';
import './DashboardPage.css';

/* ────────── Counter Component ────────── */
function AnimatedNumber({ value, color }) {
    const { count } = useCountUp(value, 1800, true);
    return <span style={{ color }}>{typeof value === 'number' && value % 1 !== 0 ? count.toFixed(2) : count}</span>;
}

/* ────────── Circular Progress Ring ────────── */
function ProgressRing({ percentage }) {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const [offset, setOffset] = useState(circumference);

    useEffect(() => {
        const timer = setTimeout(() => {
            setOffset(circumference - (percentage / 100) * circumference);
        }, 300);
        return () => clearTimeout(timer);
    }, [percentage, circumference]);

    return (
        <svg width="100" height="100" viewBox="0 0 100 100" className="progress-ring">
            <circle
                cx="50" cy="50" r={radius}
                fill="none" stroke="var(--border)" strokeWidth="6"
            />
            <circle
                cx="50" cy="50" r={radius}
                fill="none" stroke="var(--accent)" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
            />
            <text x="50" y="50" textAnchor="middle" dy="0.35em"
                fill="var(--text-primary)" fontSize="16"
                fontFamily="var(--font-display)" fontWeight="700">
                {percentage}%
            </text>
        </svg>
    );
}

/* ────────── Camera View Polygons ────────── */
const cameraSlots = [
    { label: 'A1', status: 'occupied', x: 5, y: 5, w: 28, h: 40 },
    { label: 'A2', status: 'free', x: 36, y: 5, w: 28, h: 40 },
    { label: 'A3', status: 'occupied', x: 67, y: 5, w: 28, h: 40 },
    { label: 'B1', status: 'free', x: 5, y: 52, w: 28, h: 40 },
    { label: 'B2', status: 'occupied', x: 36, y: 52, w: 28, h: 40 },
    { label: 'B3', status: 'free', x: 67, y: 52, w: 28, h: 40 },
];

/* ════════════════════════════════════════════
   DASHBOARD PAGE
   ════════════════════════════════════════════ */
export default function DashboardPage() {
    const { occupancy, loading, error, cameras, activeCameraId } = useOutletContext();
    const activeCamera = cameras.find(c => c.id === activeCameraId);

    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState('today');

    if (loading && !occupancy) {
        return <div className="dashboard-page animate-fade-in" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>Loading live data...</div>;
    }

    if (!occupancy || error) {
        return <div className="dashboard-page animate-fade-in" style={{ padding: '2rem', color: 'var(--text-secondary)' }}>No data yet for this camera.</div>;
    }

    const {
        total_slots = 0,
        occupied_slots = 0,
        free_slots = 0,
        occupancy_percentage = 0,
        slot_states = {}
    } = occupancy;

    const slotStateArray = Object.keys(slot_states).map(label => ({
        label,
        status: slot_states[label],
        duration: null
    }));

    const filteredSlots = slotStateArray.filter((s) => {
        if (filter === 'occupied' && s.status !== 'occupied') return false;
        if (filter === 'free' && s.status !== 'free') return false;
        if (search && !s.label.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="dashboard-page animate-fade-in">
            {/* ───── KPI Row ───── */}
            <div className="kpi-row">
                <div className="card kpi-card">
                    <div className="kpi-value font-display">
                        <AnimatedNumber value={Number(total_slots)} />
                    </div>
                    <div className="kpi-label font-body">Total Slots</div>
                </div>
                <div className="card kpi-card">
                    <div className="kpi-value font-display">
                        <AnimatedNumber value={Number(occupied_slots)} color="var(--occupied)" />
                    </div>
                    <div className="kpi-label font-body">Occupied</div>
                </div>
                <div className="card kpi-card">
                    <div className="kpi-value font-display">
                        <AnimatedNumber value={Number(free_slots)} color="var(--free)" />
                    </div>
                    <div className="kpi-label font-body">Available</div>
                </div>
                <div className="card kpi-card kpi-ring-card">
                    <ProgressRing percentage={Number(occupancy_percentage)} />
                    <div className="kpi-label font-body" style={{ marginTop: 8 }}>Occupancy</div>
                </div>
            </div>

            {/* ───── Main Content (2 columns) ───── */}
            <div className="main-columns">
                {/* Left — Camera View */}
                <div className="card camera-card">
                    <div className="card-header">
                        <Camera size={18} color="var(--accent)" />
                        <span className="card-title font-display">Live Camera View</span>
                    </div>
                    <div className="camera-viewport">
                        <div className="camera-placeholder">
                            {/* Grid / slot overlays */}
                            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="camera-svg">
                                {cameraSlots.map((slot) => {
                                    const liveStatus = slot_states[slot.label] || 'free';
                                    return (
                                        <g key={slot.label}>
                                            <rect
                                                x={slot.x} y={slot.y}
                                                width={slot.w} height={slot.h}
                                                rx="1"
                                                fill={liveStatus === 'occupied' ? 'rgba(255,77,77,0.2)' : 'transparent'}
                                                stroke={liveStatus === 'occupied' ? '#FF4D4D' : '#00E676'}
                                                strokeWidth="0.6"
                                            />
                                            <text
                                                x={slot.x + slot.w / 2} y={slot.y + slot.h / 2}
                                                textAnchor="middle" dominantBaseline="central"
                                                fill="white" fontSize="3.5"
                                                fontFamily="var(--font-mono)" fontWeight="600"
                                            >
                                                {slot.label}
                                            </text>
                                        </g>
                                    )
                                })}
                            </svg>
                        </div>
                    </div>
                    <div className="camera-info font-mono">
                        Camera: {activeCamera ? activeCamera.name : 'Unknown'} &nbsp;|&nbsp; Live Output &nbsp;|&nbsp; Auto-Refresh
                    </div>
                </div>

                {/* Right — Slot Status */}
                <div className="card slot-panel">
                    <div className="card-header">
                        <span className="card-title font-display">Slot Status</span>
                    </div>
                    <div className="slot-filters">
                        <button
                            className={`filter-tab font-mono ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All ({total_slots})
                        </button>
                        <button
                            className={`filter-tab font-mono ${filter === 'occupied' ? 'active' : ''}`}
                            onClick={() => setFilter('occupied')}
                        >
                            Occupied ({occupied_slots})
                        </button>
                        <button
                            className={`filter-tab font-mono ${filter === 'free' ? 'active' : ''}`}
                            onClick={() => setFilter('free')}
                        >
                            Free ({free_slots})
                        </button>
                    </div>
                    <div className="slot-search-wrap">
                        <Search size={14} color="var(--text-secondary)" />
                        <input
                            type="text"
                            className="input input-mono slot-search"
                            placeholder="Search slots..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="slot-grid">
                        {filteredSlots.map((s) => (
                            <div key={s.label} className={`slot-card ${s.status}`}>
                                <div className="slot-label font-mono">{s.label}</div>
                                <span className={`pill pill-${s.status === 'occupied' ? 'occupied' : 'free'}`}>
                                    {s.status === 'occupied' ? 'Occupied' : 'Free'}
                                </span>
                                {s.duration && (
                                    <div className="slot-duration font-mono">
                                        <Clock size={10} /> {s.duration}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ───── Analytics ───── */}
            <div className="card analytics-section">
                <div className="analytics-tabs">
                    {['today', 'week', 'month'].map((t) => (
                        <button
                            key={t}
                            className={`filter-tab font-mono ${activeTab === t ? 'active' : ''}`}
                            onClick={() => setActiveTab(t)}
                        >
                            {t === 'today' ? 'Today' : t === 'week' ? 'This Week' : 'This Month'}
                        </button>
                    ))}
                </div>

                {/* Line Chart */}
                <div className="chart-section">
                    <h3 className="chart-title font-display">Occupancy % Over Time</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={MOCK_OCCUPANCY_CHART_DATA}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis
                                dataKey="time" tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                                axisLine={{ stroke: 'var(--border)' }} tickLine={false}
                            />
                            <YAxis
                                domain={[0, 100]} tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                                axisLine={{ stroke: 'var(--border)' }} tickLine={false}
                                tickFormatter={(v) => `${v}%`}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
                                    borderRadius: 8, color: 'var(--text-primary)', fontFamily: 'IBM Plex Mono', fontSize: 13
                                }}
                                formatter={(val) => [`${val}%`, 'Occupancy']}
                            />
                            <Line
                                type="monotone" dataKey="occupancy"
                                stroke="var(--accent)" strokeWidth={2.5}
                                dot={false} activeDot={{ r: 5, fill: 'var(--accent)' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Heatmap */}
                <div className="chart-section">
                    <h3 className="chart-title font-display">Weekly Pattern</h3>
                    <div className="heatmap">
                        <div className="heatmap-row heatmap-header">
                            <div className="heatmap-day-label" />
                            {HEATMAP_HOURS.map((h) => (
                                <div key={h} className="heatmap-hour-label font-mono">{h}</div>
                            ))}
                        </div>
                        {MOCK_HEATMAP_DATA.map((row) => (
                            <div key={row.day} className="heatmap-row">
                                <div className="heatmap-day-label font-body">{row.day}</div>
                                {row.hours.map((val, i) => (
                                    <div
                                        key={i}
                                        className="heatmap-cell"
                                        style={{
                                            background: val > 80
                                                ? `rgba(255,77,77,${val / 100})`
                                                : val > 50
                                                    ? `rgba(255,176,32,${val / 100})`
                                                    : `rgba(0,212,255,${val / 100 * 0.5})`,
                                        }}
                                        title={`${row.day} ${HEATMAP_HOURS[i]}: ${val}%`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
