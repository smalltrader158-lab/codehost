"use client";

import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

export const CampaignForm = () => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        icon: '',
        link: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const res = await fetch('/api/notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (data.success) {
                setMessage(`Success! Notification sent to ${data.sentCount} subscribers.`);
                setFormData({ title: '', message: '', icon: '', link: '' });
            } else {
                setMessage('Error: ' + data.error);
            }
        } catch (err: unknown) {
            const error = err as { message?: string };
            setMessage('Error: ' + (error.message || 'Unknown error occurred'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 rounded-2xl glass border-white/5">
            <h2 className="mb-6 text-2xl font-bold">Launch New Campaign</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block mb-2 text-sm font-medium text-white/60">Campaign Title</label>
                    <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 outline-none transition-all"
                        placeholder="e.g., New Post Published!"
                    />
                </div>
                <div>
                    <label className="block mb-2 text-sm font-medium text-white/60">Notification Message</label>
                    <textarea
                        required
                        rows={3}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 outline-none transition-all"
                        placeholder="What do you want to tell your subscribers?"
                    />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    <div>
                        <label className="block mb-2 text-sm font-medium text-white/60">Icon URL (Optional)</label>
                        <input
                            type="url"
                            value={formData.icon}
                            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 outline-none transition-all"
                            placeholder="https://example.com/icon.png"
                        />
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium text-white/60">Target Link URL (Optional)</label>
                        <input
                            type="url"
                            value={formData.link}
                            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                            className="w-full p-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 outline-none transition-all"
                            placeholder="https://yourwebsite.com/new-post"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center w-full py-4 font-bold text-white transition-all bg-purple-600 rounded-xl hover:bg-purple-700 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="mr-2 w-5 h-5" /> Send Notification Now</>}
                </button>

                {message && (
                    <div className={cn(
                        "p-4 rounded-lg text-center font-medium",
                        message.startsWith('Error') ? "bg-red-500/10 text-red-400" : "bg-green-500/10 text-green-400"
                    )}>
                        {message}
                    </div>
                )}
            </form>
        </div>
    );
};

// Helper for conditional classes
const cn = (...classes: string[]) => classes.filter(Boolean).join(' ');
