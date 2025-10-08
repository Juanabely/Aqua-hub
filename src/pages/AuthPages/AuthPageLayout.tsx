import React from "react";
import { Link } from "react-router";
import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
      <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row dark:bg-gray-900 sm:p-0">
        {children}
        <div className="items-center hidden w-full h-full lg:w-1/2 bg-brand-950 dark:bg-white/5 lg:flex relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/images/login/login.png"
              alt="Aqua Reach Hub - Clean Water for Communities"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-brand-600/80 via-brand-500/70 to-cyan-600/80"></div>
          </div>
          
          <div className="relative z-10 flex flex-col items-center max-w-md mx-auto px-8 text-center">
            <Link to="/" className="block mb-6">
              <div className="flex items-center gap-3">
                <img
                  src="/favicon.png"
                  alt="AquaHub Logo"
                  className="w-10 h-10"
                />
                <span className="text-2xl font-bold text-white">AquaHub</span>
              </div>
            </Link>
            <h2 className="text-2xl font-bold text-white mb-4">
              Welcome to AquaHub
            </h2>
            <p className="text-white/90 text-lg leading-relaxed">
              Join our mission to bring clean water to communities worldwide. 
              Every drop counts in transforming lives.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 gap-6 mt-8 w-full">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">2,847</div>
                <div className="text-white/80 text-sm">People Helped</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">15</div>
                <div className="text-white/80 text-sm">Communities</div>
              </div>
            </div>
          </div>
        </div>
        <div className="fixed z-50 hidden bottom-6 right-6 sm:block">
          <ThemeTogglerTwo />
        </div>
      </div>
    </div>
  );
}
