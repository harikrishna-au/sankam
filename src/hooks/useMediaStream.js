import { useState, useEffect, useRef } from 'react';

export default function useMediaStream(active) {
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!active) {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
            return;
        }

        async function enableStream() {
            try {
                const newStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "user" },
                    audio: true // We need both for recording and analysis
                });
                setStream(newStream);
                setError(null);
            } catch (err) {
                console.error("Error accessing media devices:", err);
                setError(err.message);
            }
        }

        if (!stream) {
            enableStream();
        }

        return () => {
            // We don't necessarily want to kill stream on every re-render, 
            // but if active changes to false, yes.
            // The dependency array is [active].
        };
    }, [active]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        }
    }, [stream]);

    return { stream, error };
}
