require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/frame', async (req, res) => {
  try {
    const { camera_id, frame_base64 } = req.body;
    if (!camera_id || !frame_base64) {
      return res.status(400).json({ error: 'camera_id and frame_base64 required' });
    }
    const detections = await detectVehicles(frame_base64);
    const { data: slots, error: slotError } = await supabase
      .from('parking_slots').select('*').eq('camera_id', camera_id).eq('is_active', true);
    if (slotError) throw slotError;
    const slot_states = {};
    let occupied_count = 0;
    for (const slot of slots) {
      const isOccupied = checkSlotOccupancy(slot.polygon, detections);
      slot_states[slot.slot_label] = isOccupied ? 'occupied' : 'free';
      if (isOccupied) occupied_count++;
    }
    const total_slots = slots.length;
    const free_slots = total_slots - occupied_count;
    const occupancy_percentage = total_slots > 0 ? ((occupied_count / total_slots) * 100).toFixed(2) : 0;
    const { error: insertError } = await supabase.from('occupancy_snapshots').insert({
      camera_id, total_slots, occupied_slots: occupied_count, free_slots,
      occupancy_percentage, slot_states, detections, captured_at: new Date().toISOString()
    });
    if (insertError) throw insertError;
    res.json({ success: true, total_slots, occupied_slots: occupied_count, free_slots, occupancy_percentage, slot_states });
  } catch (err) {
    console.error('Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/occupancy/:camera_id', async (req, res) => {
  const { data, error } = await supabase.from('occupancy_snapshots').select('*')
    .eq('camera_id', req.params.camera_id).order('captured_at', { ascending: false }).limit(1).single();
  if (error) return res.status(404).json({ error: 'No data found' });
  res.json(data);
});

app.get('/api/cameras', async (req, res) => {
  const { data, error } = await supabase.from('cameras').select('*').eq('is_active', true);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/cameras', async (req, res) => {
  const { name, rtsp_url, location } = req.body;
  const { data, error } = await supabase.from('cameras').insert({ name, rtsp_url, location }).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/slots', async (req, res) => {
  const { camera_id, slots } = req.body;
  const rows = slots.map(s => ({ camera_id, ...s }));
  const { data, error } = await supabase.from('parking_slots').insert(rows).select();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

async function detectVehicles(frame_base64) {
  const response = await axios.post(
    `${process.env.OVERSHOOT_API_URL}/v1/detect`,
    { image: frame_base64, classes: ['car', 'truck', 'motorcycle', 'bus'] },
    { headers: { 'Authorization': `Bearer ${process.env.OVERSHOOT_API_KEY}`, 'Content-Type': 'application/json' } }
  );
  return response.data.detections || [];
}

function checkSlotOccupancy(polygon, detections) {
  for (const det of detections) {
    const cx = (det.bbox.x1 + det.bbox.x2) / 2;
    const cy = (det.bbox.y1 + det.bbox.y2) / 2;
    if (pointInPolygon({ x: cx, y: cy }, polygon)) return true;
  }
  return false;
}

function pointInPolygon(point, polygon) {
  let inside = false;
  const n = polygon.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect = ((yi > point.y) !== (yj > point.y)) &&
      (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Parko backend running on port ${PORT}`));
