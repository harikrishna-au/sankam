"use client";

import React, { useState, useEffect } from 'react';
import { Mic, Video, Play, Square, RotateCcw, ChevronDown, ChevronUp, Maximize2, Minimize2 } from 'lucide-react';

import CameraFeed from './CameraFeed';
import AudioVisualizer from './AudioVisualizer';
import SessionHistory from './SessionHistory';
import useAudioAnalysis from '@/hooks/useAudioAnalysis';
import usePracticeSession from '@/hooks/usePracticeSession';
import useMediaStream from '@/hooks/useMediaStream';
import useVideoRecorder from '@/hooks/useVideoRecorder';

export default function ConchTracker() {
    const [hasPermissions, setHasPermissions] = useState(false);
    const [visType, setVisType] = useState('waveform');
    const [showHistory, setShowHistory] = useState(false);

    const { stream, error } = useMediaStream(hasPermissions);
    const { isBlowing, steadiness, analyser } = useAudioAnalysis(stream);
    const { isRecording, startRecording, stopRecording } = useVideoRecorder(stream);

    const {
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
    } = usePracticeSession(isBlowing);

    const handleStartSession = () => {
        startSession();
        startRecording();
    };

    const handleStopSession = () => {
        stopSession();
        stopRecording();
    };

    const getSteadinessColor = (score) => {
        if (score >= 75) return 'bg-white';
        if (score >= 50) return 'bg-neutral-400';
        return 'bg-neutral-600';
    };

    if (!hasPermissions) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-white bg-black">
                <div className="glass-card p-8 rounded-2xl max-w-md w-full text-center space-y-6">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                        Conch Practice Tracker
                    </h1>
                    <p className="text-gray-400">
                        This app requires camera and microphone access to track your practice sessions.
                    </p>
                    <button
                        onClick={() => setHasPermissions(true)}
                        className="w-full py-3 px-6 bg-white text-black hover:bg-neutral-200 rounded-lg font-semibold transition-all shadow-lg hover:shadow-white/20 flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <Mic className="w-5 h-5" />
                        <Video className="w-5 h-5" />
                        Grant Permissions
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-black text-white">
            {/* 1. Full Screen Camera Background */}
            <div className="absolute inset-0 z-0">
                <CameraFeed active={hasPermissions} stream={stream} error={error} />
                <div className="absolute inset-0 bg-black/20 pointer-events-none"></div> {/* Subtle dark overlay for readability */}
            </div>

            {/* 2. Audio Visualizer Overlay (Full Screen) */}
            <div className="absolute inset-0 pointer-events-none z-10 opacity-70">
                <AudioVisualizer analyser={analyser} visualizationType={visType} />
            </div>

            {/* 3. Top HUD: Stats */}
            <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start">

                {/* Left: Main Stats */}
                <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col gap-4 min-w-[200px]">
                    <div>
                        <p className="text-xs text-neutral-400 uppercase tracking-wider">Total Duration</p>
                        <p className="text-3xl font-mono font-bold">{formatTime(totalDuration)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-neutral-400 uppercase tracking-wider">Current Blow</p>
                        <p className={`text-4xl font-mono font-bold ${isBlowing && sessionActive ? 'text-white scale-110 transition-transform' : 'text-neutral-500'}`}>
                            {(currentBlowDuration / 1000).toFixed(1)}s
                        </p>
                        {isBlowing && sessionActive && (
                            <span className="text-white text-xs animate-pulse flex items-center gap-2 mt-1">
                                <div className="w-2 h-2 bg-white rounded-full"></div> Blowing Detected
                            </span>
                        )}
                    </div>
                </div>

                {/* Center: Rec Indicator */}
                {isRecording && (
                    <div className="flex items-center gap-2 bg-rose-600/90 backdrop-blur px-4 py-2 rounded-full">
                        <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                        <span className="text-sm font-bold">REC</span>
                    </div>
                )}

                {/* Right: Secondary Stats */}
                <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col gap-4 min-w-[200px] items-end text-right">
                    <div>
                        <p className="text-xs text-neutral-400 uppercase tracking-wider">Personal Best</p>
                        <p className="text-2xl font-mono font-bold text-yellow-500">{(longestBlow / 1000).toFixed(1)}s</p>
                    </div>
                    <div className="w-full">
                        <p className="text-xs text-neutral-400 uppercase tracking-wider mb-2">Steadiness</p>
                        <div className="w-full h-2 bg-neutral-700/50 rounded-full overflow-hidden mb-1">
                            <div
                                className={`h-full transition-all duration-300 ${getSteadinessColor(steadiness)}`}
                                style={{ width: `${Math.min(steadiness, 100)}%` }}
                            ></div>
                        </div>
                        <span className="text-xs text-neutral-300">{isBlowing ? `${steadiness.toFixed(0)}%` : '-'}</span>
                    </div>
                </div>
            </div>

            {/* 4. Bottom HUD: Controls & History Toggle */}
            <div className="absolute bottom-10 left-0 w-full px-8 z-20 flex flex-col items-center gap-6">

                {/* Visualizer Selector */}
                <div className="flex bg-black/40 backdrop-blur-md rounded-full p-1 gap-1 border border-white/10">
                    {['waveform', 'ripple', 'bars'].map(t => (
                        <button
                            key={t}
                            onClick={() => setVisType(t)}
                            className={`px-4 py-1 text-xs rounded-full transition-all uppercase tracking-wide cursor-pointer ${visType === t ? 'bg-white text-black font-bold' : 'text-neutral-400 hover:text-white'}`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Main Controls */}
                <div className="flex items-center gap-6">
                    <button
                        onClick={resetSession}
                        className="p-4 bg-neutral-900/80 hover:bg-neutral-800 text-white rounded-full backdrop-blur-md border border-white/10 transition-all hover:scale-105"
                        title="Reset Session"
                    >
                        <RotateCcw className="w-6 h-6" />
                    </button>

                    {!sessionActive ? (
                        <button
                            onClick={handleStartSession}
                            className="px-12 py-5 bg-white text-black hover:bg-neutral-200 rounded-full font-bold text-xl shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] transition-all hover:scale-105 flex items-center gap-3"
                        >
                            <Play className="w-6 h-6 fill-current" /> START SESSION
                        </button>
                    ) : (
                        <button
                            onClick={handleStopSession}
                            className="px-12 py-5 bg-red-600 hover:bg-red-500 text-white rounded-full font-bold text-xl shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] transition-all hover:scale-105 flex items-center gap-3"
                        >
                            <Square className="w-6 h-6 fill-current" /> STOP SESSION
                        </button>
                    )}

                    <button
                        onClick={() => setShowHistory(!showHistory)}
                        className={`p-4 rounded-full backdrop-blur-md border border-white/10 transition-all hover:scale-105 ${showHistory ? 'bg-white text-black' : 'bg-neutral-900/80 text-white hover:bg-neutral-800'}`}
                        title="History"
                    >
                        {showHistory ? <ChevronDown className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* 5. History Drawer (Slide Up) */}
            <div className={`absolute bottom-0 left-0 w-full z-30 transition-transform duration-500 ease-in-out ${showHistory ? 'translate-y-0' : 'translate-y-full'}`}>
                <div className="bg-black/90 backdrop-blur-xl border-t border-white/10 rounded-t-3xl p-8 pb-12 max-h-[50vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold">Session History</h3>
                        <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-white/10 rounded-full"><ChevronDown /></button>
                    </div>
                    {/* Reuse SessionHistory logic here mostly, but simplified for HUD */}
                    {sessionHistory.length === 0 ? (
                        <p className="text-neutral-500 text-center">No history yet.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {sessionHistory.map((session) => (
                                <div key={session.id} className="bg-white/5 p-4 rounded-xl flex justify-between items-center border border-white/5">
                                    <div>
                                        <div className="text-xs text-neutral-400">{new Date(session.date).toLocaleTimeString()}</div>
                                        <div className="font-bold">{formatTime(session.duration)}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-yellow-500">Best: {(session.longestBlow / 1000).toFixed(1)}s</div>
                                        <div className="text-xs text-neutral-500">{session.blowCount} blows</div>
                                    </div>
                                </div>
                            ))}
                            {sessionHistory.length > 0 && (
                                <button
                                    onClick={clearHistory}
                                    className="col-span-full mt-4 py-3 text-sm text-red-400 hover:bg-red-900/20 rounded-xl"
                                >
                                    Clear All History
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
