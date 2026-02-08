"use client";

import React, { useEffect, useRef } from 'react';
import { CameraOff, AlertCircle } from 'lucide-react';

export default function CameraFeed({ stream, active, error }) {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    if (!active) {
        return (
            <div className="w-full h-full bg-black/60 flex flex-col items-center justify-center text-gray-400">
                <CameraOff className="w-12 h-12 mb-2 opacity-50" />
                <p>Camera inactive</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-full bg-red-900/20 flex flex-col items-center justify-center text-red-300 p-4 text-center">
                <AlertCircle className="w-12 h-12 mb-2" />
                <p>Camera Error: {error}</p>
                <p className="text-sm mt-2 opacity-75">Please check permissions and try again.</p>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full bg-black group">
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted // Mute local playback to avoid feedback
                className="w-full h-full object-cover transform scale-x-[-1]"
            />
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-white">LIVE</span>
            </div>
        </div>
    );
}
