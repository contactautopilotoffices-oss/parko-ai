import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

// Only initialize Supabase if keys are present (prevents crashing if not set)
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== 'your_anon_key_here'
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

export function useParkoData() {
    const [cameras, setCameras] = useState([]);
    const [activeCameraId, setActiveCameraId] = useState(null);
    const [occupancy, setOccupancy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCameras = useCallback(async () => {
        try {
            const res = await fetch(`${BACKEND_URL}/api/cameras`);
            if (!res.ok) throw new Error('Failed to fetch cameras');
            const data = await res.json();
            setCameras(data);

            // Auto-select first camera if none selected
            if (data.length > 0) {
                setActiveCameraId(prev => prev ? prev : data[0].id);
            }
        } catch (err) {
            console.error('Error fetching cameras:', err);
            setError(err.message);
        }
    }, []);

    const fetchOccupancy = useCallback(async (cameraId) => {
        if (!cameraId) return;
        try {
            const res = await fetch(`${BACKEND_URL}/api/occupancy/${cameraId}`);
            if (res.status === 404) {
                setOccupancy(null);
            } else if (!res.ok) {
                throw new Error('Failed to fetch occupancy');
            } else {
                const data = await res.json();
                setOccupancy(data);
            }
        } catch (err) {
            console.error('Error fetching occupancy:', err);
            setError(err.message);
        }
    }, []);

    // Initial fetch for cameras
    useEffect(() => {
        fetchCameras();
    }, [fetchCameras]);

    // Polling mechanism
    useEffect(() => {
        if (!activeCameraId) {
            setLoading(false);
            return;
        }

        setLoading(true);
        fetchOccupancy(activeCameraId).finally(() => setLoading(false));

        const intervalId = setInterval(() => {
            fetchOccupancy(activeCameraId);
        }, 3000);

        return () => clearInterval(intervalId);
    }, [activeCameraId, fetchOccupancy]);

    // Realtime subscription (Optional, only activates if supabase is configured)
    useEffect(() => {
        if (!supabase || !activeCameraId) return;

        const channel = supabase
            .channel('public:occupancy_snapshots')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'occupancy_snapshots',
                    filter: `camera_id=eq.${activeCameraId}`
                },
                (payload) => {
                    console.log('Realtime payload received:', payload);
                    setOccupancy(payload.new);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [activeCameraId]);

    return {
        cameras,
        activeCameraId,
        setActiveCameraId,
        occupancy,
        loading,
        error,
        fetchCameras,
        fetchOccupancy
    };
}
