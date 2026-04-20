import React from "react";
import Link from "next/link";
import { Map, Activity, ShieldCheck, Users } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-background">
      <div className="hidden lg:flex w-1/2 bg-gregori-green flex-col justify-between p-12 lg:p-20 text-white relative overflow-hidden">
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-3 w-fit hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <span className="text-background font-serif text-xl italic">S</span>
            </div>
            <span className="text-2xl font-serif tracking-tight text-white">
              SmartSeason
            </span>
          </Link>
        </div>

        {/* Middle Content */}
        <div className="relative z-10 max-w-md">
          <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-white/60 mb-4 flex items-center gap-3">
            <div className="w-6 h-px bg-white/60"></div>
            Agricultural Monitoring
          </div>

          <h1 className="text-5xl font-serif mb-6 tracking-tight text-white leading-[1.1]">
            Your fields.<br />
            <span className="italic text-white/70">Your data.</span>
          </h1>

          <p className="text-sm text-white/80 font-light leading-relaxed mb-12">
            Track crop progress, monitor field risks, and manage your agricultural operations collaboratively in one elegant interface.
          </p>

          {/* Feature List */}
          <div className="space-y-6">
            <FeatureItem icon={<Map className="w-4 h-4" />} title="Interactive Field Mapping" />
            <FeatureItem icon={<Activity className="w-4 h-4" />} title="Real-Time Stage Sync" />
            <FeatureItem icon={<ShieldCheck className="w-4 h-4" />} title="Automated Risk Tracking" />
            <FeatureItem icon={<Users className="w-4 h-4" />} title="Strict Role Isolation" />
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 text-[10px] font-semibold tracking-[0.15em] uppercase text-white/40">
          © {new Date().getFullYear()} SmartSeason System
        </div>

        {/* Subtle Background Pattern for texture */}
        <div
          className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}
        />
      </div>

      {/* Right Panel - The Auth Forms */}
      <div className="flex w-full lg:w-1/2 flex-col justify-center items-center p-6 sm:p-12">
        {/* Mobile Logo (Visible only on small screens) */}
        <div className="lg:hidden w-full max-w-md flex justify-center mb-10">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gregori-green flex items-center justify-center">
              <span className="text-background font-serif italic text-xl">S</span>
            </div>
            <span className="text-2xl font-serif tracking-tight text-gregori-green">
              SmartSeason
            </span>
          </Link>
        </div>

        {/* The children prop will render either the Login or Register page here */}
        <div className="w-full flex justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}

// Internal component for the left-panel feature list
function FeatureItem({ icon, title }: { icon: React.ReactNode, title: string }) {
  return (
    <div className="flex items-center gap-4 text-white/80 group">
      <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center bg-white/5 group-hover:bg-white/10 group-hover:border-white/40 transition-all">
        {icon}
      </div>
      <span className="text-sm font-light tracking-wide">{title}</span>
    </div>
  );
}