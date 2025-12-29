import { getStatsAction } from '@/app/actions/push';
import { Users, Send, Calendar, Settings, Zap } from 'lucide-react';
import { CampaignForm } from '@/components/CampaignForm';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
    const { subscriberCount, campaignCount, recentCampaigns } = await getStatsAction();

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white">
            {/* Sidebar / Header */}
            <div className="border-b glass border-white/5 sticky top-0 z-40">
                <div className="container px-4 mx-auto py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold tracking-tight">Notifly Admin</h1>
                    <div className="flex space-x-4">
                        <button className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                            <Settings className="w-5 h-5 text-white/60" />
                        </button>
                    </div>
                </div>
            </div>

            <main className="container px-4 py-12 mx-auto">
                {/* Stats Grid */}
                <div className="grid gap-8 mb-12 md:grid-cols-3">
                    <StatCard
                        icon={<Users className="w-8 h-8 text-purple-400" />}
                        label="Total Subscribers"
                        value={subscriberCount.toLocaleString()}
                    />
                    <StatCard
                        icon={<Send className="w-8 h-8 text-pink-400" />}
                        label="Campaigns Sent"
                        value={campaignCount.toLocaleString()}
                    />
                    <StatCard
                        icon={<Calendar className="w-8 h-8 text-blue-400" />}
                        label="Uptime"
                        value="100%"
                    />
                </div>

                {/* Vercel Persistence Warning */}
                <div className="mb-12 p-8 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-100/90 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Zap className="w-16 h-16" />
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-xl font-bold flex items-center mb-3">
                            ⚠️ Important: Data Persistence
                        </h3>
                        <p className="leading-relaxed opacity-80 max-w-2xl">
                            You are currently running on Vercel with a temporary <b>SQLite</b> database.
                            Your subscribers will be <b>lost</b> every time you redeploy or the server restarts.
                            To keep your subscribers permanently, you should link a real database (Supabase/PostgreSQL).
                        </p>
                    </div>
                </div>

                <div className="grid gap-12 lg:grid-cols-2">
                    {/* Left Column: Campaign Form */}
                    <CampaignForm />

                    {/* Right Column: Recent Activity */}
                    <div className="p-8 rounded-2xl glass border-white/5">
                        <h2 className="mb-6 text-2xl font-bold">Recent Campaigns</h2>
                        <div className="space-y-6">
                            {recentCampaigns.length > 0 ? (
                                recentCampaigns.map((camp) => (
                                    <div key={camp.id} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="font-bold">{camp.title}</h4>
                                            <span className="text-xs font-mono text-white/30">{new Date(camp.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-sm text-white/50 line-clamp-2">{camp.message}</p>
                                        <div className="mt-4 text-xs font-medium text-purple-400">
                                            Sent to {camp.sentCount} subscribers
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-12 text-center text-white/30 italic">
                                    No campaigns sent yet. Start engaging your audience!
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

const StatCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
    <div className="p-8 rounded-2xl glass border-white/5">
        <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-lg bg-white/5 w-fit">{icon}</div>
            <p className="text-lg font-medium text-white/60">{label}</p>
        </div>
        <div className="text-4xl font-bold tracking-tight">{value}</div>
    </div>
);
