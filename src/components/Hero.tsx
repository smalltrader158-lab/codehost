"use client";

import { motion } from "framer-motion";
import { Bell, Shield, Zap, ArrowRight } from "lucide-react";

export const Hero = () => {
    return (
        <section className="relative pt-32 pb-20 overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 blur-[120px] rounded-full" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/10 blur-[120px] rounded-full" />
            </div>

            <div className="container px-4 mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center px-4 py-2 mb-8 text-sm font-medium border rounded-full glass border-white/10 text-white/80"
                >
                    <span className="flex w-2 h-2 mr-2 bg-pink-500 rounded-full animate-pulse" />
                    Self-Hosted & Unlimited Usage
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="max-w-4xl mx-auto mb-8 text-5xl font-bold tracking-tight md:text-7xl"
                >
                    Own Your <span className="gradient-text">Engagement</span>. <br />
                    No Monthly Subscriptions.
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="max-w-2xl mx-auto mb-12 text-lg text-white/60 md:text-xl"
                >
                    Notifly is a high-performance, self-hosted push notification platform.
                    Send unlimited notifications to millions of subscribers with zero recurring costs.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="flex flex-col items-center justify-center gap-4 sm:flex-row"
                >
                    <button className="flex items-center px-8 py-4 text-lg font-bold text-white transition-all bg-purple-600 rounded-xl hover:bg-purple-700 hover:scale-105 active:scale-95">
                        Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
                    </button>
                    <button className="flex items-center px-8 py-4 text-lg font-bold transition-all border rounded-xl glass border-white/10 hover:bg-white/5">
                        View Documentation
                    </button>
                </motion.div>

                {/* Feature Grid */}
                <div className="grid max-w-5xl gap-8 mx-auto mt-24 md:grid-cols-3">
                    <FeatureCard
                        icon={<Zap className="w-8 h-8 text-yellow-400" />}
                        title="Blazing Fast"
                        description="Deliver up to 1.5M notifications per minute with our optimized engine."
                        delay={0.4}
                    />
                    <FeatureCard
                        icon={<Shield className="w-8 h-8 text-blue-400" />}
                        title="Privacy First"
                        description="Your subscriber data stays on your server. Full ownership, 100% privacy."
                        delay={0.5}
                    />
                    <FeatureCard
                        icon={<Bell className="w-8 h-8 text-pink-400" />}
                        title="Advanced Segmentation"
                        description="Target users by device, location, or custom tags with precision."
                        delay={0.6}
                    />
                </div>
            </div>
        </section>
    );
};

const FeatureCard = ({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        className="p-8 text-left rounded-2xl glass border-white/5 group hover:border-white/20 transition-colors"
    >
        <div className="mb-6 p-3 rounded-lg bg-white/5 w-fit group-hover:scale-110 transition-transform">
            {icon}
        </div>
        <h3 className="mb-4 text-xl font-bold">{title}</h3>
        <p className="text-white/50 leading-relaxed">{description}</p>
    </motion.div>
);
