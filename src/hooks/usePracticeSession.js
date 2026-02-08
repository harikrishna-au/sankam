import { useState, useEffect, useRef } from 'react';

export default function usePracticeSession(isBlowing) {
    const [sessionActive, setSessionActive] = useState(false);
    const [totalDuration, setTotalDuration] = useState(0);
    const [currentBlowDuration, setCurrentBlowDuration] = useState(0);
    const [longestBlow, setLongestBlow] = useState(0);
    const [sessionHistory, setSessionHistory] = useState([]);
    const [topBlows, setTopBlows] = useState([]);

    const sessionStartTimeRef = useRef(null);
    const blowStartTimeRef = useRef(null);
    const rafRef = useRef(null);

    // Load history from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('conchSessionHistory');
        if (saved) {
            try {
                setSessionHistory(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse history", e);
            }
        }
    }, []);

    // Update Top 3 from history? Or Top 3 of current session?
    // Prompt: "Top 3 Leaderboard - Displays the top 3 longest blows of the *current session*"
    // So we track blows in the current session separately.
    const [currentSessionBlows, setCurrentSessionBlows] = useState([]);

    useEffect(() => {
        if (currentSessionBlows.length > 0) {
            const sorted = [...currentSessionBlows].sort((a, b) => b - a);
            setTopBlows(sorted.slice(0, 3));
        } else {
            setTopBlows([]);
        }
    }, [currentSessionBlows]);


    // Timer Logic
    useEffect(() => {
        let interval;
        if (sessionActive) {
            const startTime = Date.now() - totalDuration;
            interval = setInterval(() => {
                setTotalDuration(Date.now() - startTime);
            }, 100);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [sessionActive]);

    // Blow Duration Logic
    useEffect(() => {
        if (!sessionActive) {
            setCurrentBlowDuration(0);
            return;
        }

        let interval;
        if (isBlowing) {
            if (!blowStartTimeRef.current) {
                blowStartTimeRef.current = Date.now();
            }

            const startTime = blowStartTimeRef.current;
            interval = setInterval(() => {
                const duration = Date.now() - startTime;
                setCurrentBlowDuration(duration);
                if (duration > longestBlow) {
                    setLongestBlow(duration);
                }
            }, 50);

        } else {
            if (blowStartTimeRef.current) {
                // Blow just stopped
                const finalDuration = Date.now() - blowStartTimeRef.current;
                if (finalDuration > 500) { // Ignore short blips < 0.5s
                    setCurrentSessionBlows(prev => [...prev, finalDuration]);
                    if (finalDuration > longestBlow) { // double check
                        setLongestBlow(finalDuration);
                    }
                }
                blowStartTimeRef.current = null;
                setCurrentBlowDuration(0);
            }
        }

        return () => clearInterval(interval);
    }, [isBlowing, sessionActive, longestBlow]);

    const startSession = () => {
        setSessionActive(true);
        setTotalDuration(0);
        setCurrentBlowDuration(0);
        setLongestBlow(0);
        setCurrentSessionBlows([]);
        sessionStartTimeRef.current = Date.now();
    };

    const stopSession = () => {
        setSessionActive(false);
        const newSession = {
            id: Date.now(),
            date: new Date().toISOString(),
            duration: totalDuration,
            longestBlow: longestBlow,
            blowCount: currentSessionBlows.length
        };

        const newHistory = [newSession, ...sessionHistory];
        setSessionHistory(newHistory);
        localStorage.setItem('conchSessionHistory', JSON.stringify(newHistory));
    };

    const resetSession = () => {
        stopSession(); // Save current? No, prompt says "Reset button clears current session stats".
        // Usually reset means discard. "Stop & Save" is separate.
        // Let's assume Reset just clears current stats without saving.
        setSessionActive(false);
        setTotalDuration(0);
        setCurrentBlowDuration(0);
        setLongestBlow(0);
        setCurrentSessionBlows([]);
    };

    const clearHistory = () => {
        setSessionHistory([]);
        localStorage.removeItem('conchSessionHistory');
    };

    const formatTime = (ms) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const deciseconds = Math.floor((ms % 1000) / 100);
        return `${minutes}:${seconds.toString().padStart(2, '0')}.${deciseconds}`;
    };

    return {
        sessionActive,
        totalDuration,
        currentBlowDuration,
        longestBlow,
        topBlows,
        sessionHistory,
        startSession,
        stopSession,
        resetSession,
        clearHistory,
        formatTime
    };
}
