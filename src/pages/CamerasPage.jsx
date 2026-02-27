import React, { useState } from 'react';
import { Camera, Plus, X, Edit, Power } from 'lucide-react';
import { MOCK_CAMERAS } from '../data/mockData';
import './CamerasPage.css';

export default function CamerasPage() {
    const [cameras, setCameras] = useState(MOCK_CAMERAS);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [form, setForm] = useState({ name: '', location: '', rtsp_url: '' });

    const handleSave = () => {
        if (!form.name) return;
        setCameras([
            ...cameras,
            {
                id: `cam-${Date.now()}`,
                name: form.name,
                location: form.location,
                rtsp_url: form.rtsp_url,
                is_active: true,
                last_seen: 'just now',
            },
        ]);
        setForm({ name: '', location: '', rtsp_url: '' });
        setDrawerOpen(false);
    };

    const toggleActive = (id) => {
        setCameras(cameras.map((c) =>
            c.id === id ? { ...c, is_active: !c.is_active } : c
        ));
    };

    return (
        <div className="cameras-page page-enter">
            <div className="page-header">
                <h1 className="page-title font-display">
                    <Camera size={24} color="var(--accent)" /> Camera Management
                </h1>
                <button className="btn-primary" onClick={() => setDrawerOpen(true)}>
                    <Plus size={16} /> Add Camera
                </button>
            </div>

            <div className="card cameras-table-wrap">
                <table className="cameras-table">
                    <thead>
                        <tr>
                            <th className="font-body">Camera Name</th>
                            <th className="font-body">Location</th>
                            <th className="font-body">Status</th>
                            <th className="font-body">Last Seen</th>
                            <th className="font-body">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cameras.map((cam) => (
                            <tr key={cam.id}>
                                <td className="font-body cam-name">{cam.name}</td>
                                <td className="font-body">{cam.location}</td>
                                <td>
                                    <span className={`pill ${cam.is_active ? 'pill-active' : 'pill-offline'}`}>
                                        {cam.is_active ? '● Active' : '● Offline'}
                                    </span>
                                </td>
                                <td className="font-mono cam-time">{cam.last_seen}</td>
                                <td className="cam-actions">
                                    <button className="action-btn" title="Edit">
                                        <Edit size={14} />
                                    </button>
                                    <button
                                        className="action-btn"
                                        title={cam.is_active ? 'Disable' : 'Enable'}
                                        onClick={() => toggleActive(cam.id)}
                                    >
                                        <Power size={14} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Slide-out Drawer */}
            {drawerOpen && (
                <>
                    <div className="drawer-overlay" onClick={() => setDrawerOpen(false)} />
                    <div className="drawer">
                        <div className="drawer-header">
                            <h2 className="font-display">Add Camera</h2>
                            <button className="action-btn" onClick={() => setDrawerOpen(false)}>
                                <X size={18} />
                            </button>
                        </div>
                        <div className="drawer-body">
                            <label className="form-label font-body">Camera Name</label>
                            <input
                                className="input"
                                placeholder="e.g. Entrance Lot A"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                            <label className="form-label font-body">Location</label>
                            <input
                                className="input"
                                placeholder="e.g. Koramangala"
                                value={form.location}
                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                            />
                            <label className="form-label font-body">RTSP URL</label>
                            <input
                                className="input input-mono"
                                placeholder="rtsp://192.168.1.10:554/stream1"
                                value={form.rtsp_url}
                                onChange={(e) => setForm({ ...form, rtsp_url: e.target.value })}
                            />
                        </div>
                        <div className="drawer-footer">
                            <button className="btn-secondary" onClick={() => setDrawerOpen(false)}>
                                Cancel
                            </button>
                            <button className="btn-primary" onClick={handleSave}>
                                Save Camera
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
