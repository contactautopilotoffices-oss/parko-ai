require('dotenv').config();
const { RealtimeVision } = require('overshoot');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const CAMERA_ID = 'f09d96b5-19f5-48ce-b48f-5c9ffc596136';
const VIDEO_PATH = '/Users/lohitaksha/Downloads/test.mp4';

console.log('Parko worker starting...');

const vision = new RealtimeVision({
  apiKey: process.env.OVERSHOOT_API_KEY,
  source: { type: 'video', file: VIDEO_PATH },
  model: 'Qwen/Qwen2.5-VL-7B-Instruct',
  prompt: 'Count all parked cars and visible people. Return only JSON: {"cars": 0, "people": 0, "efficiency": "good"}',
  mode: 'frame',
  onResult: async (result) => {
    try {
      const clean = result.result.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      await supabase.from('occupancy_snapshots').insert({
        camera_id: CAMERA_ID,
        total_slots: 20,
        occupied_slots: parsed.cars || 0,
        free_slots: 20 - (parsed.cars || 0),
        occupancy_percentage: (((parsed.cars || 0) / 20) * 100).toFixed(2),
        slot_states: { efficiency: parsed.efficiency },
        detections: { cars: parsed.cars, people: parsed.people },
        captured_at: new Date().toISOString()
      });
      console.log(`Cars: ${parsed.cars} | People: ${parsed.people} | Efficiency: ${parsed.efficiency}`);
    } catch(err) {
      console.error('Error:', err.message);
    }
  },
  onError: (err) => console.error('Vision error:', err.message)
});

vision.start();
console.log('Processing video...');
