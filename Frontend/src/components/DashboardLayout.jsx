import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function DashboardLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-[#0b0f19] text-slate-100 flex overflow-hidden selection:bg-indigo-500/30">
      {/* Ambient background glowing orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/25 rounded-full blur-3xl animate-float-1" />
        <div className="absolute top-1/3 -right-20 w-[30rem] h-[30rem] bg-purple-600/20 rounded-full blur-3xl animate-float-2" />
        <div className="absolute -bottom-40 left-1/3 w-[32rem] h-[32rem] bg-cyan-600/15 rounded-full blur-3xl animate-float-3" />
        <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl animate-float-1" />
        {/* Subtle grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{
            backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} 
        />
      </div>

      {/* Main Layout */}
      <div className="relative z-10 flex w-full h-screen">
        <Sidebar />

        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar />

          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="mx-auto max-w-7xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}