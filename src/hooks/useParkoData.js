import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Only initialize Supabase if keys are present (prevents crashing if not set)
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== 'your_anon_key_here'
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

// Helper to derive occupancy stats from parking_status rows
const computeOccupancy = (slots) => {
    if (!slots || slots.length === 0) {
        return {
            total_slots: 0,
            occupied_slots: 0,
            free_slots: 0,
            occupancy_percentage: 0,
            slot_states: {},
            captured_at: new Date().toISOString()
        };
    }

    const occupied = slots.filter(s => s.status === 'Occupied').length;
    const total = slots.length;

    return {
        total_slots: total,
        occupied_slots: occupied,
        free_slots: total - occupied,
        occupancy_percentage: total > 0 ? ((occupied / total) * 100).toFixed(1) : 0,
        slot_states: Object.fromEntries(
            slots.map(s => [s.slot_id, s.status === 'Occupied' ? 'occupied' : 'free'])
        ),
        captured_at: new Date().toISOString()
    };
};

export function useParkoData() {
    // Single synthetic camera for MVP
    const [cameras] = useState([{ id: 'parko-cam-1', name: 'Parko Camera 1' }]);
    const [activeCameraId, setActiveCameraId] = useState('parko-cam-1');
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Derive occupancy from slots
    const occupancy = computeOccupancy(slots);

    // Initial fetch from parking_status table
    useEffect(() => {
        const fetchParkingStatus = async () => {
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

                setSlots(data || []);
                setError(null);
            } catch (err) {
                console.error('Error fetching parking status:', err);
                setError(err.message || 'Failed to fetch parking status');
                setSlots([]);
            } finally {
                setLoading(false);
            }
        };

        fetchParkingStatus();
    }, []);

    // Realtime subscription to parking_status table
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
                    console.log('Parking status realtime update:', payload);

                    setSlots(prevSlots => {
                        if (payload.eventType === 'INSERT') {
                            const exists = prevSlots.find(s => s.slot_id === payload.new.slot_id);
                            if (exists) return prevSlots;
                            return [...prevSlots, payload.new].sort((a, b) =>
                                a.slot_id.localeCompare(b.slot_id)
                            );
                        } else if (payload.eventType === 'UPDATE') {
                            return prevSlots.map(s =>
                                s.slot_id === payload.new.slot_id ? payload.new : s
                            );
                        } else if (payload.eventType === 'DELETE') {
                            return prevSlots.filter(s => s.slot_id !== payload.old.slot_id);
                        }
                        return prevSlots;
                    });
                }
            )
            .subscribe();

        return () => {
            if (subscription) {
                supabase.removeChannel(subscription);
            }
        };
    }, []);

    return {
        cameras,
        activeCameraId,
        setActiveCameraId,
        occupancy,
        loading,
        error
    };
}
