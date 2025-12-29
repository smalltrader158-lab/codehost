'use client';

import { useEffect, useState } from 'react';
import { Bell, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

declare global {
    interface Window {
        Notifly?: {
            subscribe: () => Promise<void>;
            showPopup: () => void;
        };
        PushNitro?: {
            subscribe: () => Promise<void>;
            showPopup: () => void;
        };
    }
}

export default function TestPage() {
    const [status, setStatus] = useState('Checking SDK...');
    const [supported, setSupported] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            setSupported(true);
            setStatus('Ready to subscribe');
        } else {
            setStatus('Push notifications not supported in this browser');
        }
    }, []);

    const handleReset = async () => {
        setStatus('Cleaning all workers...');
        const regs = await navigator.serviceWorker.getRegistrations();
        for (let reg of regs) await reg.unregister();
        setStatus('Cleaned! Please Force Refresh (Ctrl+F5) now.');
    };

    const handleSubscribe = async () => {
        setStatus('Subscribing...');
        const sdk = window.Notifly || window.PushNitro;
        if (sdk) {
            try {
                await sdk.subscribe();
                setStatus('SUCCESS! Now refresh /admin.');
            } catch (err) {
                console.error('Test Error:', err);
                setStatus('FAILED: ' + (err as Error).message);
            }
        } else {
            setStatus('SDK script not loaded.');
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-4">
            <div className="max-w-md w-full p-10 rounded-[32px] glass border-white/5 text-center shadow-2xl">
                <div className="mb-8 p-6 bg-purple-500/10 rounded-2xl w-fit mx-auto">
                    <Bell className="w-12 h-12 text-purple-400" />
                </div>

                <h1 className="text-3xl font-bold mb-4 tracking-tight">Functional Test</h1>
                <p className="text-white/40 mb-8 text-sm leading-relaxed">
                    Testing on: <code className="bg-white/5 px-2 py-1 rounded">{mounted ? window.location.origin : 'http://localhost:3000'}</code>
                </p>

                <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 ${supported ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                    {supported ? <ShieldCheck className="w-5 h-5 flex-shrink-0" /> : <AlertTriangle className="w-5 h-5 flex-shrink-0" />}
                    <span className="font-medium text-sm text-left">{status}</span>
                </div>

                <div className="flex flex-col gap-3">
                    {supported && (
                        <button
                            onClick={handleSubscribe}
                            className="w-full py-4 bg-purple-600 hover:bg-purple-700 rounded-2xl font-bold transition-all transform active:scale-95 shadow-lg shadow-purple-900/40"
                        >
                            Subscribe Now
                        </button>
                    )}

                    <button
                        onClick={handleReset}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/80 rounded-2xl text-xs font-medium transition-all"
                    >
                        Force Reset Service Worker
                    </button>

                    <a href="/admin" className="mt-4 text-xs text-white/20 hover:text-white/50 transition-colors uppercase tracking-widest font-bold">
                        Back to Admin
                    </a>
                </div>
            </div>

            {/* Load the SDK locally */}
            <script src="/sdk.js" async></script>
        </div>
    );
}
