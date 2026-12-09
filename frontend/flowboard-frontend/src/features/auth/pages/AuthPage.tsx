import { FormEvent, useState } from "react";
import { ArrowRight, LockKeyhole, Mail, Network, PenTool, UserRound } from "lucide-react";
import { Button, Segmented } from "antd-mobile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin, useRegister } from "../hooks/useAuth";

type AuthMode = "login" | "register";

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const register = useRegister();
  const isRegister = mode === "register";
  const isPending = login.isPending || register.isPending;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (isRegister) {
      register.mutate({ full_name: fullName, email, password });
      return;
    }

    login.mutate({ email, password });
  }

  return (
    <main className="flow-auth-shell">
      <section className="flow-auth-story" aria-label="About FlowBoard">
        <p className="flow-eyebrow"><PenTool size={15}/> FLOWBOARD STUDIO</p>
        <h1>Think in diagrams.</h1>
        <p>Sketch an idea, map a database, or start with an AI draft you can make your own.</p>
        <svg viewBox="0 0 410 190" role="presentation" aria-hidden="true" className="flow-auth-art">
          <path d="M51 123C91 14 188 169 220 79S342 24 370 63M324 47l46 16-20 40" fill="none" stroke="#b9abff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="52" cy="123" r="16" fill="none" stroke="#a8f1de" strokeWidth="3"/>
          <path d="M120 153h37m9 0h12m92-30h34m-16-17v34" stroke="#a8f1de" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      </section>
      <Card className="flow-auth-card">
        <CardHeader>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-200"><Network size={24}/></div>
          <CardTitle className="text-2xl">{isRegister ? "Create your workspace" : "Sign in to FlowBoard"}</CardTitle>
          <CardDescription>{isRegister ? "Start a board and make your first sketch." : "Pick up where you left off."}</CardDescription>
        </CardHeader>
        <CardContent>
          <Segmented block value={mode} className="flow-auth-switch mb-6" disabled={isPending}
            options={[{label:"Sign in",value:"login"},{label:"Create account",value:"register"}]} onChange={value => setMode(value as AuthMode)}/>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <div className="relative">
                  <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="full_name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="pl-9" placeholder="Your name" autoComplete="name" required />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" placeholder="you@example.com" autoComplete="email" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" placeholder="Minimum 8 characters" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={8} />
              </div>
            </div>

            <Button className="flow-primary-action" color="primary" block type="submit" loading={isPending}>
              <span className="flow-action-label">{isRegister ? "Create account" : "Sign in"}<ArrowRight size={16}/></span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
