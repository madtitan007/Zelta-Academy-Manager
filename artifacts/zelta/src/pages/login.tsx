import { useState } from "react";
import { useAuth } from "@/lib/auth";
import scarFaceLion from "@assets/scar_face_lion_ORIGINAL_(1)_1780267787356.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [email, setEmail] = useState("admin@zelta.com");
  const [password, setPassword] = useState("admin123");
  const { login } = useAuth();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === "admin@zelta.com" && password === "admin123") {
      login();
    } else {
      toast({
        title: "Access Denied",
        description: "Invalid credentials. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-background via-primary to-background opacity-20" />
      
      <div className="w-full max-w-md p-8 bg-card border border-border rounded-xl shadow-2xl relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 rounded-full bg-black border border-primary/20 shadow-[0_0_15px_rgba(201,168,76,0.1)] mb-6">
            <img 
              src={scarFaceLion} 
              alt="Zelta Logo" 
              className="w-24 h-24 object-contain"
            />
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground text-center tracking-widest uppercase">Zelta</h1>
          <p className="text-primary text-sm font-sans tracking-widest uppercase mt-1">Training Academy</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-muted-foreground uppercase text-xs tracking-wider">Email Designation</Label>
            <Input 
              id="email" 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-black border-border focus-visible:ring-primary text-foreground"
              data-testid="input-email"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-muted-foreground uppercase text-xs tracking-wider">Passcode</Label>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-black border-border focus-visible:ring-primary text-foreground"
              data-testid="input-password"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-widest uppercase py-6 shadow-[0_0_10px_rgba(201,168,76,0.3)] hover:shadow-[0_0_20px_rgba(201,168,76,0.5)] transition-all"
            data-testid="button-submit-login"
          >
            Authorize Access
          </Button>
        </form>
        
        <div className="mt-8 text-center text-xs text-muted-foreground/50 font-mono">
          SYSTEM VERSION 0.1.0 // AUTHORIZED PERSONNEL ONLY
        </div>
      </div>
    </div>
  );
}