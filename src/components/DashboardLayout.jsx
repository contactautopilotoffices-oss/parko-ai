import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Camera, ParkingSquare, BarChart2,
    Settings, Zap, ChevronDown
} from 'lucide-react';
import { useParkoData } from '../hooks/useParkoData';
import './DashboardLayout.css';

function timeAgo(dateString) {
    if (!dateString) return 'Waiting...';
    const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
    if (seconds < 60) return `${Math.max(0, seconds)}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
}

const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', exact: true },
    { icon: Camera, label: 'Cameras', path: '/dashboard/cameras' },
    { icon: ParkingSquare, label: 'Parking Status', path: '/dashboard/parking-status' },
    { icon: ParkingSquare, label: 'Slots', path: '/dashboard/slots' },
    { icon: BarChart2, label: 'Analytics', path: '/dashboard' },
    { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

export default function DashboardLayout() {
    const parkoData = useParkoData();
    const { cameras, activeCameraId, setActiveCameraId, occupancy } = parkoData;

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const location = useLocation();

    const [, setTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    const activeCamera = cameras.find(c => c.id === activeCameraId);
    const selectedPropertyName = activeCamera ? activeCamera.name : 'Select Camera...';

    return (
        <div className="dash-layout">
            {/* ───── Sidebar ───── */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <Zap size={22} color="#00D4FF" />
                </div>
                <nav className="sidebar-nav">
                    {navItems.map((item) => {
                        const isActive = item.exact
                            ? location.pathname === item.path
                            : location.pathname === item.path;
                        return (
                            <NavLink
                                key={item.label}
                                to={item.path}
                                className={`sidebar-item ${isActive ? 'active' : ''}`}
                                title={item.label}
                                end={item.exact}
                            >
                                <item.icon size={20} />
                                <span className="sidebar-tooltip">{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </aside>

            {/* ───── Main Area ───── */}
            <div className="dash-main">
                {/* ───── Top Nav ───── */}
                <header className="topnav">
                    <div className="topnav-left">
                        <Zap size={18} color="#00D4FF" />
                        <span className="topnav-brand font-display">ANTIGRAVITY</span>
                    </div>

                    <div className="topnav-center">
                        {cameras.length <= 1 ? (
                            <span className="property-selector static font-body">{selectedPropertyName}</span>
                        ) : (
                            <>
                                <button
                                    className="property-selector"
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                >
                                    <span className="font-body">{selectedPropertyName}</span>
                                    <ChevronDown size={16} />
                                </button>
                                {dropdownOpen && (
                                    <div className="property-dropdown">
                                        {cameras.map((p) => (
                                            <button
                                                key={p.id}
                                                className="property-option font-body"
                                                onClick={() => {
                                                    setActiveCameraId(p.id);
                                                    setDropdownOpen(false);
                                                }}
                                            >
                                                {p.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <div className="topnav-right">
                        <div className="live-badge">
                            <span className="live-dot animate-live-pulse" />
                            <span className="font-mono live-text">LIVE</span>
                        </div>
                        <span className="font-mono topnav-updated">
                            Updated {occupancy?.captured_at ? timeAgo(occupancy.captured_at) : 'Waiting...'}
                        </span>
                    </div>
                </header>

                {/* ───── Page Content ───── */}
                <main className="dash-content page-enter">
                    <Outlet context={parkoData} />
                </main>
            </div>
        </div>
    );
}
