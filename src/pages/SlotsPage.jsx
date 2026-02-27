import React, { useState, useRef, useCallback } from 'react';
import { ParkingSquare, Trash2, Save } from 'lucide-react';
import { MOCK_DEFINED_SLOTS } from '../data/mockData';
import './SlotsPage.css';

export default function SlotsPage() {
    const [slots, setSlots] = useState(MOCK_DEFINED_SLOTS);
    const [currentPoints, setCurrentPoints] = useState([]);
    const [labelPrompt, setLabelPrompt] = useState(false);
    const [labelInput, setLabelInput] = useState('');
    const canvasRef = useRef(null);

    const handleCanvasClick = useCallback((e) => {
        if (labelPrompt) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
        const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);

        const newPoints = [...currentPoints, { x: parseFloat(x), y: parseFloat(y) }];
        setCurrentPoints(newPoints);

        if (newPoints.length === 4) {
            setLabelPrompt(true);
        }
    }, [currentPoints, labelPrompt]);

    const handleSaveSlot = () => {
        if (!labelInput.trim()) return;
        setSlots([...slots, { label: labelInput.trim(), points: 4 }]);
        setCurrentPoints([]);
        setLabelInput('');
        setLabelPrompt(false);
    };

    const handleClear = () => {
        setCurrentPoints([]);
        setLabelPrompt(false);
        setLabelInput('');
    };

    const handleDelete = (label) => {
        setSlots(slots.filter((s) => s.label !== label));
    };

    return (
        <div className="slots-page page-enter">
            <div className="page-header">
                <h1 className="page-title font-display">
                    <ParkingSquare size={24} color="var(--accent)" /> Parking Slot Configuration
                </h1>
            </div>

            <div className="slots-layout">
                {/* Left — Canvas */}
                <div className="card canvas-panel">
                    <div className="canvas-toolbar">
                        <p className="font-mono canvas-instruction">
                            Click 4 corners on the image to define a parking slot boundary
                        </p>
                        <button className="btn-secondary" onClick={handleClear}>Clear All</button>
                    </div>
                    <div
                        className="canvas-area"
                        ref={canvasRef}
                        onClick={handleCanvasClick}
                    >
                        {/* Background placeholder */}
                        <div className="canvas-bg" />

                        {/* SVG overlay */}
                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="canvas-svg">
                            {/* Draw current points */}
                            {currentPoints.map((p, i) => (
                                <circle key={i} cx={p.x} cy={p.y} r="1.2" fill="var(--accent)" />
                            ))}
                            {/* Connect lines */}
                            {currentPoints.length > 1 && (
                                <polyline
                                    points={currentPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                                    fill="none"
                                    stroke="var(--accent)"
                                    strokeWidth="0.5"
                                    strokeDasharray="1,1"
                                />
                            )}
                            {/* Close polygon if 4 points */}
                            {currentPoints.length === 4 && (
                                <polygon
                                    points={currentPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                                    fill="rgba(0,212,255,0.15)"
                                    stroke="var(--accent)"
                                    strokeWidth="0.6"
                                />
                            )}
                        </svg>
                    </div>

                    {/* Label prompt overlay */}
                    {labelPrompt && (
                        <div className="label-prompt-overlay">
                            <div className="label-prompt card">
                                <h3 className="font-display">Name this slot</h3>
                                <input
                                    className="input input-mono"
                                    placeholder="e.g. A4"
                                    value={labelInput}
                                    onChange={(e) => setLabelInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveSlot()}
                                    autoFocus
                                />
                                <div className="label-prompt-actions">
                                    <button className="btn-secondary" onClick={handleClear}>Cancel</button>
                                    <button className="btn-primary" onClick={handleSaveSlot}>Save Slot</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right — Defined Slots */}
                <div className="card slots-list-panel">
                    <h2 className="card-title font-display" style={{ marginBottom: 16 }}>
                        Defined Slots ({slots.length})
                    </h2>
                    <div className="defined-slots-list">
                        {slots.map((s) => (
                            <div key={s.label} className="defined-slot-item">
                                <div>
                                    <span className="font-mono slot-item-label">{s.label}</span>
                                    <span className="font-body slot-item-points">{s.points} points</span>
                                </div>
                                <button className="action-btn" onClick={() => handleDelete(s.label)}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <button className="btn-primary save-config-btn">
                        <Save size={16} /> Save Configuration
                    </button>
                </div>
            </div>
        </div>
    );
}
