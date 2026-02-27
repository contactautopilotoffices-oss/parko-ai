// ============================================
// ANTIGRAVITY — Mock Data
// ============================================

export const MOCK_CAMERAS = [
  { id: 'cam-001', name: 'Entrance Lot A', location: 'Koramangala', is_active: true, last_seen: '2s ago', rtsp_url: 'rtsp://192.168.1.10:554/stream1' },
  { id: 'cam-002', name: 'Basement Level 1', location: 'Koramangala', is_active: true, last_seen: '3s ago', rtsp_url: 'rtsp://192.168.1.11:554/stream1' },
  { id: 'cam-003', name: 'Exit Gate Camera', location: 'Koramangala', is_active: false, last_seen: '4 hrs ago', rtsp_url: 'rtsp://192.168.1.12:554/stream1' },
];

export const MOCK_SLOT_STATES = [
  { label: 'A1', status: 'occupied', duration: '14 min' },
  { label: 'A2', status: 'free', duration: null },
  { label: 'A3', status: 'occupied', duration: '2 min' },
  { label: 'A4', status: 'occupied', duration: '31 min' },
  { label: 'B1', status: 'free', duration: null },
  { label: 'B2', status: 'occupied', duration: '8 min' },
  { label: 'B3', status: 'free', duration: null },
  { label: 'B4', status: 'occupied', duration: '45 min' },
  { label: 'C1', status: 'occupied', duration: '1h 2min' },
  { label: 'C2', status: 'occupied', duration: '23 min' },
  { label: 'C3', status: 'free', duration: null },
  { label: 'C4', status: 'occupied', duration: '7 min' },
  { label: 'D1', status: 'free', duration: null },
  { label: 'D2', status: 'free', duration: null },
  { label: 'D3', status: 'occupied', duration: '12 min' },
  { label: 'D4', status: 'occupied', duration: '19 min' },
  { label: 'E1', status: 'occupied', duration: '4 min' },
  { label: 'E2', status: 'occupied', duration: '38 min' },
  { label: 'E3', status: 'free', duration: null },
  { label: 'E4', status: 'occupied', duration: '55 min' },
  { label: 'F1', status: 'free', duration: null },
  { label: 'F2', status: 'occupied', duration: '9 min' },
];

export const MOCK_OCCUPANCY = {
  camera_id: 'cam-001',
  total_slots: 24,
  occupied_slots: 17,
  free_slots: 7,
  occupancy_percentage: 70.83,
  captured_at: new Date().toISOString(),
};

export const MOCK_OCCUPANCY_CHART_DATA = [
  { time: '6 AM', occupancy: 10 },
  { time: '7 AM', occupancy: 18 },
  { time: '8 AM', occupancy: 35 },
  { time: '9 AM', occupancy: 52 },
  { time: '10 AM', occupancy: 65 },
  { time: '11 AM', occupancy: 72 },
  { time: '12 PM', occupancy: 78 },
  { time: '1 PM', occupancy: 85 },
  { time: '2 PM', occupancy: 80 },
  { time: '3 PM', occupancy: 70 },
  { time: '4 PM', occupancy: 60 },
  { time: '5 PM', occupancy: 65 },
  { time: '6 PM', occupancy: 70 },
  { time: '7 PM', occupancy: 75 },
  { time: '8 PM', occupancy: 55 },
  { time: '9 PM', occupancy: 30 },
  { time: '10 PM', occupancy: 15 },
];

// Weekly heatmap: rows = days, cols = hours 8am-8pm
export const MOCK_HEATMAP_DATA = [
  { day: 'Mon', hours: [15, 25, 40, 55, 70, 80, 85, 75, 60, 65, 70, 45, 30] },
  { day: 'Tue', hours: [10, 20, 35, 50, 65, 75, 80, 70, 55, 60, 65, 40, 25] },
  { day: 'Wed', hours: [20, 30, 45, 60, 75, 85, 90, 80, 65, 70, 75, 50, 35] },
  { day: 'Thu', hours: [12, 22, 38, 52, 68, 78, 82, 72, 58, 62, 68, 42, 28] },
  { day: 'Fri', hours: [18, 28, 42, 58, 72, 82, 88, 78, 62, 68, 72, 48, 32] },
  { day: 'Sat', hours: [30, 45, 60, 75, 88, 95, 98, 92, 80, 85, 78, 55, 40] },
  { day: 'Sun', hours: [8, 15, 25, 35, 45, 55, 60, 50, 40, 35, 30, 20, 12] },
];

export const HEATMAP_HOURS = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'];

export const MOCK_DEFINED_SLOTS = [
  { label: 'A1', points: 4 },
  { label: 'A2', points: 4 },
  { label: 'A3', points: 4 },
  { label: 'B1', points: 4 },
  { label: 'B2', points: 4 },
  { label: 'B3', points: 4 },
];

export const PROPERTIES = [
  { id: 'prop-001', name: 'Koramangala Mall — Lot A' },
  { id: 'prop-002', name: 'Koramangala Mall — Lot B' },
  { id: 'prop-003', name: 'Whitefield Tech Park — P1' },
];
