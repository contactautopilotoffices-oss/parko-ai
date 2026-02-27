import React, { useState } from 'react';
import { Settings, Shield, Bell, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import './SettingsPage.css';

export default function SettingsPage() {
    const [backendUrl, setBackendUrl] = useState('http://your-gcp-vm-ip:3001');
    const [apiKey, setApiKey] = useState('');
    const [frameInterval, setFrameInterval] = useState(3);
    const [alertThreshold, setAlertThreshold] = useState(85);
    const [alertEmail, setAlertEmail] = useState('');
    const [emailAlerts, setEmailAlerts] = useState(false);
    const [testResult, setTestResult] = useState(null); // 'success' | 'error' | null

    const handleTestConnection = () => {
        // Simulate test
        setTestResult('loading');
        setTimeout(() => {
            setTestResult(backendUrl.includes('your-gcp-vm') ? 'error' : 'success');
        }, 1500);
    };

    return (
        <div className="settings-page page-enter">
            <div className="page-header">
                <h1 className="page-title font-display">
                    <Settings size={24} color="var(--accent)" /> Settings
                </h1>
            </div>

            {/* API Configuration */}
            <div className="card settings-section">
                <h2 className="settings-section-title font-display">
                    <Shield size={18} color="var(--accent)" /> API Configuration
                </h2>
                <div className="settings-row">
                    <div className="settings-field">
                        <label className="form-label font-body">Backend URL</label>
                        <input
                            className="input input-mono"
                            value={backendUrl}
                            onChange={(e) => setBackendUrl(e.target.value)}
                        />
                    </div>
                    <div className="settings-field">
                        <label className="form-label font-body">Overshoot API Key</label>
                        <input
                            className="input input-mono"
                            type="password"
                            placeholder="sk-••••••••••••••••"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                        />
                    </div>
                </div>
                <div className="test-connection-row">
                    <button className="btn-secondary" onClick={handleTestConnection}>
                        Test Connection
                    </button>
                    {testResult === 'success' && (
                        <span className="test-result success font-mono">
                            <CheckCircle size={14} /> Connected
                        </span>
                    )}
                    {testResult === 'error' && (
                        <span className="test-result error font-mono">
                            <XCircle size={14} /> Failed
                        </span>
                    )}
                    {testResult === 'loading' && (
                        <span className="test-result loading font-mono">Testing...</span>
                    )}
                </div>
            </div>

            {/* Detection Settings */}
            <div className="card settings-section">
                <h2 className="settings-section-title font-display">Detection Settings</h2>
                <div className="settings-row">
                    <div className="settings-field">
                        <label className="form-label font-body">
                            Frame Interval: <span className="font-mono accent-text">{frameInterval}s</span>
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="10"
                            value={frameInterval}
                            onChange={(e) => setFrameInterval(parseInt(e.target.value))}
                            className="slider"
                        />
                        <div className="slider-labels font-mono">
                            <span>1s</span>
                            <span>10s</span>
                        </div>
                    </div>
                    <div className="settings-field">
                        <label className="form-label font-body">
                            Alert Threshold: <span className="font-mono accent-text">{alertThreshold}%</span>
                        </label>
                        <input
                            type="range"
                            min="50"
                            max="100"
                            value={alertThreshold}
                            onChange={(e) => setAlertThreshold(parseInt(e.target.value))}
                            className="slider"
                        />
                        <div className="slider-labels font-mono">
                            <span>50%</span>
                            <span>100%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notifications */}
            <div className="card settings-section">
                <h2 className="settings-section-title font-display">
                    <Bell size={18} color="var(--accent)" /> Notifications
                </h2>
                <div className="settings-row">
                    <div className="settings-field">
                        <label className="form-label font-body">Alert Email</label>
                        <input
                            className="input"
                            type="email"
                            placeholder="your@email.com"
                            value={alertEmail}
                            onChange={(e) => setAlertEmail(e.target.value)}
                        />
                    </div>
                    <div className="settings-field">
                        <label className="form-label font-body">Email Alerts</label>
                        <div className="toggle-wrap" onClick={() => setEmailAlerts(!emailAlerts)}>
                            <div className={`toggle ${emailAlerts ? 'active' : ''}`}>
                                <div className="toggle-knob" />
                            </div>
                            <span className="font-body toggle-label">
                                {emailAlerts ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="card settings-section danger-zone">
                <h2 className="settings-section-title font-display danger-title">
                    <AlertTriangle size={18} color="var(--occupied)" /> Danger Zone
                </h2>
                <div className="danger-actions">
                    <div className="danger-item">
                        <div>
                            <p className="font-body danger-item-title">Reset Slot Configuration</p>
                            <p className="font-body danger-item-desc">Remove all defined parking slot boundaries.</p>
                        </div>
                        <button className="btn-danger">Reset Slots</button>
                    </div>
                    <div className="danger-item">
                        <div>
                            <p className="font-body danger-item-title">Clear Historical Data</p>
                            <p className="font-body danger-item-desc">Delete all occupancy snapshots and analytics data.</p>
                        </div>
                        <button className="btn-danger">Clear Data</button>
                    </div>
                </div>
            </div>

            <button className="btn-primary save-settings-btn">Save Settings</button>
        </div>
    );
}
