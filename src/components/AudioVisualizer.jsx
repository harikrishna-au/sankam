"use client";

import React, { useEffect, useRef } from 'react';

export default function AudioVisualizer({ analyser, visualizationType = 'waveform' }) {
    const canvasRef = useRef(null);
    const rafRef = useRef(null);

    useEffect(() => {
        if (!analyser || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            rafRef.current = requestAnimationFrame(draw);

            const width = canvas.width;
            const height = canvas.height;

            ctx.clearRect(0, 0, width, height);

            if (visualizationType === 'waveform') {
                analyser.getByteTimeDomainData(dataArray);
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#e5e5e5'; // neutral-200 (Silver)
                ctx.beginPath();

                const sliceWidth = width * 1.0 / bufferLength;
                let x = 0;

                for (let i = 0; i < bufferLength; i++) {
                    const v = dataArray[i] / 128.0;
                    const y = v * height / 2;

                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);

                    x += sliceWidth;
                }

                ctx.lineTo(canvas.width, canvas.height / 2);
                ctx.stroke();
            } else if (visualizationType === 'bars') {
                analyser.getByteFrequencyData(dataArray);
                const barWidth = (width / bufferLength) * 2.5;
                let barHeight;
                let x = 0;

                for (let i = 0; i < bufferLength; i++) {
                    barHeight = dataArray[i] / 2;
                    // Charcoal gradient: Dark Gray to White
                    const h = barHeight;
                    ctx.fillStyle = `rgb(${h + 50}, ${h + 50}, ${h + 50})`; // Grayscale
                    ctx.fillRect(x, height - barHeight, barWidth, barHeight);
                    x += barWidth + 1;
                }
            } else if (visualizationType === 'ripple') {
                // Simplified Ripple effect using time domain for radius pulsing
                analyser.getByteTimeDomainData(dataArray);
                let sum = 0;
                for (let i = 0; i < bufferLength; i++) sum += Math.abs(dataArray[i] - 128);
                const avg = sum / bufferLength;

                const radius = (avg / 128) * (height / 3);

                ctx.beginPath();
                ctx.arc(width / 2, height / 2, radius, 0, 2 * Math.PI);
                ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(avg / 50, 1)})`; // White
                ctx.lineWidth = 5;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(width / 2, height / 2, radius * 1.5, 0, 2 * Math.PI);
                ctx.strokeStyle = `rgba(163, 163, 163, ${Math.min(avg / 80, 0.5)})`; // neutral-400
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        };

        draw();

        return () => {
            cancelAnimationFrame(rafRef.current);
        };
    }, [analyser, visualizationType]);

    const [dimensions, setDimensions] = React.useState({ width: 0, height: 300 });

    useEffect(() => {
        setDimensions({ width: window.innerWidth, height: 300 });

        const handleResize = () => setDimensions({ width: window.innerWidth, height: 300 });
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            width={dimensions.width}
            height={dimensions.height}
            className="w-full h-full"
        />
    );
}
