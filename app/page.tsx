import Link from "next/link";
import { ArrowRight, Map, Activity, ShieldCheck, Users } from "lucide-react";
import React from "react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="w-full px-8 py-8 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          {/* Logo Mark */}
          <div className="w-10 h-10 bg-gregori-green flex items-center justify-center">
            <span className="text-background font-serif text-xl italic">S</span>
          </div>
          <span className="text-2xl font-serif tracking-tight text-gregori-green">
            SmartSeason
          </span>
        </div>

        <div className="flex items-center gap-8">
          <Link
            href="/login"
            className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gregori-green hover:opacity-70 transition-opacity"
          >
            Sign In
          </Link>
          <Link href="/register" className="gregori-btn">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pt-24 pb-32">
        {/* Hero Section */}
        <section className="max-w-4xl mx-auto text-center space-y-8 flex flex-col items-center">
          <div className="gregori-subheading mb-4">
            Agricultural Monitoring
          </div>

          <h1 className="text-6xl sm:text-7xl lg:text-8xl leading-[1.05] tracking-tight">
            Your fields.<br />
            <span className="italic text-gregori-accent">Your data.</span>
          </h1>

          <p className="text-lg sm:text-xl text-foreground font-light leading-relaxed max-w-2xl mt-6 mb-10">
            Plan, monitor, and track crop progress collaboratively with interactive tracking, automated risk alerts, and real-time field updates.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center mt-8">
            <Link href="/register" className="gregori-btn flex items-center gap-3 w-full sm:w-auto justify-center">
              Start Monitoring <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="gregori-btn-outline w-full sm:w-auto text-center">
              Live Demo
            </Link>
          </div>
        </section>

        {/* Feature Grid */}
        {/* Feature Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mt-40 w-full">
          <FeatureCard
            icon={<Map className="w-5 h-5" />}
            title="Field Mapping"
            desc="Keep an organized overview of all your planted, growing, and harvested fields in one elegant interface."
          />
          <FeatureCard
            icon={<Activity className="w-5 h-5" />}
            title="Real-Time Sync"
            desc="Agents update field stages on the go. Coordinators see the changes instantly across the dashboard."
          />
          <FeatureCard
            icon={<ShieldCheck className="w-5 h-5" />}
            title="Automated Risk"
            desc="Smart algorithms automatically flag fields 'At Risk' based on field notes and delayed updates."
          />
          <FeatureCard
            icon={<Users className="w-5 h-5" />}
            title="Role Isolation"
            desc="Strict data isolation ensures agents only see and manage their explicitly assigned workloads."
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 px-8 border-t border-border mt-auto flex flex-col items-center">
        <span className="text-[10px] font-semibold tracking-[0.15em] uppercase
">
          © {new Date().getFullYear()} SmartSeason System
        </span>
      </footer>
    </div>
  );
}

// Extracted Feature Card Component
function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="gregori-card group cursor-default">
      <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center mb-8 group-hover:bg-gregori-green group-hover:border-gregori-green transition-all duration-300">
        {/* We move the default green text color HERE, alongside the hover:white */}
        <span className="text-gregori-green group-hover:text-white transition-colors duration-300 flex items-center justify-center">
          {icon}
        </span>
      </div>
      <h3 className="text-2xl mb-3">{title}</h3>
      <p className="text-sm font-light text-muted leading-relaxed">
        {desc}
      </p>
    </div>
  );
}