import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-purple-500/30">
      <Navbar />
      <Hero />

      {/* Additional sections can be added here */}
      <footer className="py-12 border-t glass border-white/5">
        <div className="container px-4 mx-auto text-center">
          <p className="text-white/40 text-sm">
            &copy; 2025 Notifly. All rights reserved. Self-hosted with ❤️
          </p>
        </div>
      </footer>
    </main>
  );
}
