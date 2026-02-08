import { useState, useEffect, useRef } from 'react';

export default function useAudioAnalysis(stream) {
    const [isBlowing, setIsBlowing] = useState(false);
    const [volume, setVolume] = useState(0);
    const [steadiness, setSteadiness] = useState(0);
    const [audioData, setAudioData] = useState(new Uint8Array(256));

    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const sourceRef = useRef(null);
    const rafRef = useRef(null);

    // Steadiness calculation state
    const volumeHistoryRef = useRef([]);

    const FFT_SIZE = 256;

    useEffect(() => {
        if (!stream) {
            cleanup();
            return;
        }

        // Only process if audio track exists
        if (stream.getAudioTracks().length === 0) return;

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            // Re-use context if exists/closed? Better to create new one or clear old
            if (audioContextRef.current) audioContextRef.current.close();

            const ctx = new AudioContext();
            audioContextRef.current = ctx;

            const analyser = ctx.createAnalyser();
            analyser.fftSize = FFT_SIZE;
            analyserRef.current = analyser;

            const source = ctx.createMediaStreamSource(stream);
            source.connect(analyser);
            sourceRef.current = source;

            analyze();
        } catch (err) {
            console.error("Error initializing audio context:", err);
        }

        return cleanup;
    }, [stream]);

    const isBlowingRef = useRef(false);
    const BLOW_START_THRESHOLD = 0.05;
    const BLOW_STOP_THRESHOLD = 0.02;

    const analyze = () => {
        if (!analyserRef.current) return;

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteTimeDomainData(dataArray);

        // Calculate volume (RMS)
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
            const x = (dataArray[i] - 128) / 128;
            sum += x * x;
        }
        const rms = Math.sqrt(sum / bufferLength);
        const normalizedVolume = Math.min(rms / 0.5, 1);

        setVolume(normalizedVolume);
        setAudioData(dataArray);

        // Hysteresis Logic
        let isBlowingNow = isBlowingRef.current;
        if (!isBlowingNow && normalizedVolume > BLOW_START_THRESHOLD) {
            isBlowingNow = true;
        } else if (isBlowingNow && normalizedVolume < BLOW_STOP_THRESHOLD) {
            isBlowingNow = false;
        }

        isBlowingRef.current = isBlowingNow;
        setIsBlowing(isBlowingNow);

        // Steadiness Logic
        if (isBlowingNow) {
            volumeHistoryRef.current.push(normalizedVolume);
            if (volumeHistoryRef.current.length > 30) {
                volumeHistoryRef.current.shift();
            }

            const history = volumeHistoryRef.current;
            const mean = history.reduce((a, b) => a + b, 0) / history.length;
            const variance = history.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / history.length;
            const stdDev = Math.sqrt(variance);

            const score = Math.max(0, 100 - (stdDev * 1000));
            setSteadiness(score);
        } else {
            volumeHistoryRef.current = [];
            setSteadiness(0);
        }

        rafRef.current = requestAnimationFrame(analyze);
    };

    const cleanup = () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close().catch(e => console.error("Error closing ctx", e));
        }
        analyserRef.current = null;
        setIsBlowing(false);
        setVolume(0);
        setSteadiness(0);
    };

    return { isBlowing, volume, steadiness, audioData, analyser: analyserRef.current };
}
