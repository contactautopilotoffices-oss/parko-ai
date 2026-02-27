import { useState, useEffect, useRef } from 'react';

export function useCountUp(target, duration = 1500, startOnMount = true) {
    const [count, setCount] = useState(0);
    const [started, setStarted] = useState(false);
    const frameRef = useRef(null);

    const start = () => setStarted(true);

    useEffect(() => {
        if (startOnMount) setStarted(true);
    }, [startOnMount]);

    useEffect(() => {
        if (!started) return;

        let startTime = null;
        const isFloat = target % 1 !== 0;

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            const current = eased * target;
            setCount(isFloat ? parseFloat(current.toFixed(2)) : Math.floor(current));

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(animate);
            }
        };

        frameRef.current = requestAnimationFrame(animate);
        return () => {
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
        };
    }, [started, target, duration]);

    return { count, start };
}

export function useInView(threshold = 0.3) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { threshold }
        );

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [threshold]);

    return [ref, inView];
}
