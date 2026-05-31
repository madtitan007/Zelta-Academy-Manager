import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CreditCard, 
  Dumbbell, 
  Utensils, 
  BarChart3, 
  Medal, 
  Settings,
  LogOut
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import scarFaceLion from "@assets/scar_face_lion_ORIGINAL_(1)_1780267787356.png";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/members", label: "Members", icon: Users },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/nutrition", label: "Nutrition", icon: Utensils },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/coaching", label: "Coaching", icon: Medal },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-sidebar flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 flex flex-col items-center justify-center border-b border-border mb-4">
            <img 
              src={scarFaceLion} 
              alt="Zelta Lion" 
              className="w-20 h-20 mb-3 object-contain"
            />
            <h1 className="font-serif text-xl font-bold text-primary tracking-widest uppercase">Zelta</h1>
            <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Training Academy</p>
          </div>
          
          <nav className="space-y-1 px-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div 
                    data-testid={`nav-${item.label.toLowerCase()}`}
                    className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all cursor-pointer ${
                      isActive 
                        ? "bg-primary/10 text-primary border border-primary/20" 
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="font-sans font-semibold tracking-wide">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-border mt-auto bg-sidebar">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                <span className="text-primary font-serif font-bold text-sm">A</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Administrator</p>
                <p className="text-xs text-primary">System Auth</p>
              </div>
            </div>
            <button 
              onClick={logout}
              data-testid="button-logout"
              className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors text-muted-foreground"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-20"></div>
        <div className="flex-1 overflow-y-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}