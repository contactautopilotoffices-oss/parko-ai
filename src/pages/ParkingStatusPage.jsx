import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ParkingSquare, Video, AlertCircle } from 'lucide-react';
import './ParkingStatusPage.css';

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Initialize Supabase client
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== 'your_anon_key_here'
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

// Video stream endpoint - update this with your actual M-JPEG endpoint
const VIDEO_STREAM_URL = process.env.REACT_APP_VIDEO_STREAM_URL || 'http://localhost:5000/video';

export default function ParkingStatusPage() {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    // Calculate statistics
    const totalSlots = slots.length;
    const occupiedSlots = slots.filter(s => s.status === 'Occupied').length;
    const vacantSlots = slots.filter(s => s.status === 'Vacant').length;
    const occupancyPercentage = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

    // Fetch initial state from parking_status table
    useEffect(() => {
        const fetchInitialData = async () => {
            if (!supabase) {
                setError('Supabase not configured');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const { data, error: fetchError } = await supabase
                    .from('parking_status')
                    .select('slot_id, status')
                    .order('slot_id', { ascending: true });

                if (fetchError) throw fetchError;

                if (data && data.length > 0) {
                    setSlots(data);
                    setError(null);
                } else {
                    setSlots([]);
                    setError('No parking slots found in database');
                }
            } catch (err) {
                console.error('Error fetching parking status:', err);
                setError(err.message || 'Failed to fetch parking status');
                setSlots([]);
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // Establish real-time subscription to parking_status table
    useEffect(() => {
        if (!supabase) return;

        const subscription = supabase
            .channel('public:parking_status')
            .on(
                'postgres_changes',
                {
                    event: '*', // Listen for INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'parking_status'
                },
                (payload) => {
                    console.log('Parking status update received:', payload);

                    if (payload.eventType === 'INSERT') {
                        // Add new slot
                        setSlots(prevSlots => {
                            const exists = prevSlots.find(s => s.slot_id === payload.new.slot_id);
                            if (exists) return prevSlots;
                            return [...prevSlots, payload.new].sort((a, b) =>
                                a.slot_id.localeCompare(b.slot_id)
                            );
                        });
                    } else if (payload.eventType === 'UPDATE') {
                        // Update existing slot
                        setSlots(prevSlots =>
                            prevSlots.map(s =>
                                s.slot_id === payload.new.slot_id ? payload.new : s
                            )
                        );
                    } else if (payload.eventType === 'DELETE') {
                        // Remove deleted slot
                        setSlots(prevSlots =>
                            prevSlots.filter(s => s.slot_id !== payload.old.slot_id)
                        );
                    }
                }
            )
            .subscribe();

        return () => {
            if (subscription) {
                supabase.removeChannel(subscription);
            }
        };
    }, []);

    // Filter slots based on search and filter
    const filteredSlots = slots.filter(slot => {
        if (filter === 'occupied' && slot.status !== 'Occupied') return false;
        if (filter === 'vacant' && slot.status !== 'Vacant') return false;
        if (search && !slot.slot_id.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    if (!supabase) {
        return (
            <div className="parking-status-page animate-fade-in">
                <div className="error-container">
                    <AlertCircle size={24} color="var(--accent)" />
                    <h2>Configuration Error</h2>
                    <p>Supabase is not configured. Please check your environment variables.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="parking-status-page animate-fade-in">
            {/* Page Header */}
            <div className="page-header">
                <h1 className="page-title font-display">
                    <ParkingSquare size={24} color="var(--accent)" /> Parking Status
                </h1>
            </div>

            {/* KPI Row */}
            <div className="kpi-row">
                <div className="card kpi-card">
                    <div className="kpi-value font-display">{totalSlots}</div>
                    <div className="kpi-label font-body">Total Slots</div>
                </div>
                <div className="card kpi-card">
                    <div className="kpi-value font-display" style={{ color: 'var(--occupied)' }}>
                        {occupiedSlots}
                    </div>
                    <div className="kpi-label font-body">Occupied</div>
                </div>
                <div className="card kpi-card">
                    <div className="kpi-value font-display" style={{ color: 'var(--free)' }}>
                        {vacantSlots}
                    </div>
                    <div className="kpi-label font-body">Vacant</div>
                </div>
                <div className="card kpi-card">
                    <div className="kpi-value font-display">{occupancyPercentage}%</div>
                    <div className="kpi-label font-body">Occupancy</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-columns-parking">
                {/* Left — Live Video Feed */}
                <div className="card video-card">
                    <div className="card-header">
                        <Video size={18} color="var(--accent)" />
                        <span className="card-title font-display">Live Camera Feed</span>
                    </div>
                    <div className="video-container">
                        <img
                            src={VIDEO_STREAM_URL}
                            alt="Live video feed from parking area"
                            className="video-stream"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement.innerHTML =
                                    '<div class="video-placeholder"><p>Video stream unavailable</p><p class="font-mono font-small">Configure VIDEO_STREAM_URL environment variable</p></div>';
                            }}
                        />
                    </div>
                    <div className="video-info font-mono">
                        Live Feed | Auto-Refresh | M-JPEG Stream
                    </div>
                </div>

                {/* Right — Slot Grid */}
                <div className="card slots-card">
                    <div className="card-header">
                        <span className="card-title font-display">Parking Slots</span>
                        <span className="slot-count font-mono">{filteredSlots.length} / {totalSlots}</span>
                    </div>

                    {/* Filters */}
                    <div className="slot-filters">
                        <button
                            className={`filter-tab font-mono ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All ({totalSlots})
                        </button>
                        <button
                            className={`filter-tab font-mono ${filter === 'occupied' ? 'active' : ''}`}
                            onClick={() => setFilter('occupied')}
                        >
                            Occupied ({occupiedSlots})
                        </button>
                        <button
                            className={`filter-tab font-mono ${filter === 'vacant' ? 'active' : ''}`}
                            onClick={() => setFilter('vacant')}
                        >
                            Vacant ({vacantSlots})
                        </button>
                    </div>

                    {/* Search */}
                    <div className="slot-search-wrap">
                        <input
                            type="text"
                            className="input input-mono slot-search"
                            placeholder="Search slot ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Slot Grid */}
                    {loading ? (
                        <div className="loading-container">
                            <p className="font-body">Fetching parking status...</p>
                        </div>
                    ) : error && slots.length === 0 ? (
                        <div className="error-container">
                            <AlertCircle size={18} color="var(--accent)" />
                            <p className="font-body">{error}</p>
                        </div>
                    ) : (
                        <div className="parking-grid">
                            {filteredSlots.map((slot) => (
                                <div
                                    key={slot.slot_id}
                                    className={`parking-slot-tile ${slot.status === 'Occupied' ? 'occupied' : 'vacant'}`}
                                >
                                    <div className="slot-id font-mono">{slot.slot_id}</div>
                                    <div className="slot-status font-body">
                                        {slot.status === 'Occupied' ? '🔴' : '🟢'} {slot.status}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Status Indicator */}
            {slots.length > 0 && (
                <div className="status-bar font-mono">
                    <span className="status-item">
                        <span className="status-dot occupied" /> {occupiedSlots} Occupied
                    </span>
                    <span className="status-item">
                        <span className="status-dot vacant" /> {vacantSlots} Vacant
                    </span>
                    <span className="status-item">Last updated: {new Date().toLocaleTimeString()}</span>
                </div>
            )}
        </div>
    );
}
