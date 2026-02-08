"use client";

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calendar, Clock, Trophy } from 'lucide-react';

export default function SessionHistory({ history = [], clearHistory }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="glass-card rounded-2xl overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-6 hover:bg-white/5 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <span className="text-xl font-bold">Session History</span>
                    <span className="text-sm px-2 py-0.5 bg-white/10 rounded-full text-gray-300">{history.length}</span>
                </div>
                {isOpen ? <ChevronUp /> : <ChevronDown />}
            </button>

            {isOpen && (
                <div className="p-6 pt-0 border-t border-white/10">
                    {history.length === 0 ? (
                        <p className="text-center text-gray-400 py-4">No sessions recorded yet.</p>
                    ) : (
                        <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                            {history.map((session) => (
                                <div key={session.id} className="glass-panel p-3 rounded-xl flex items-center justify-between">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2 text-xs text-gray-300">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(session.date).toLocaleDateString()}
                                            <Clock className="w-3 h-3 ml-1" />
                                            {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                        <div className="text-sm font-medium">
                                            Duration: {(session.duration / 1000).toFixed(1)}s
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="text-xs text-neutral-400 flex items-center gap-1">
                                            <Trophy className="w-3 h-3 text-yellow-600" /> Best: {(session.longestBlow / 1000).toFixed(1)}s
                                        </span>
                                        <span className="text-xs text-neutral-600">
                                            {session.blowCount || 0} blows
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {history.length > 0 && (
                                <button
                                    onClick={clearHistory}
                                    className="w-full py-2 text-xs text-red-400/80 hover:text-red-300 hover:bg-white/5 rounded-lg transition-colors"
                                >
                                    Clear History
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
