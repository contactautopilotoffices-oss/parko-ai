import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardLayout from './components/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import CamerasPage from './pages/CamerasPage';
import SlotsPage from './pages/SlotsPage';
import SettingsPage from './pages/SettingsPage';
import ParkingStatusPage from './pages/ParkingStatusPage';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="cameras" element={<CamerasPage />} />
                    <Route path="slots" element={<SlotsPage />} />
                    <Route path="parking-status" element={<ParkingStatusPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
