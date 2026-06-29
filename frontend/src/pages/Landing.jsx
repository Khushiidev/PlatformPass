import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, QrCode, ScanLine, IndianRupee } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <div className="gov-accent-bar" />
      <header className="gov-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Brand inverse />
          <div className="flex items-center gap-2">
            {user ? (
              <Button data-testid="landing-goto-dashboard" onClick={() => navigate("/dashboard")} className="bg-white text-blue-900 hover:bg-slate-100">
                Open Dashboard
              </Button>
            ) : (
              <>
                <Link to="/login" data-testid="landing-login-link" className="text-sm text-blue-100 hover:text-white px-3 py-2">
                  Log in
                </Link>
                <Button data-testid="landing-register-btn" onClick={() => navigate("/register")} className="bg-white text-blue-900 hover:bg-slate-100">
                  Create account
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1582217900003-2b19c0e3a7d0?auto=format&fit=crop&w=1600&q=60')",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" /> Concept Prototype
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900">
              Digital platform tickets,<br/>
              <span className="text-blue-700">paperless and frictionless.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-2xl">
              PlatformPass demonstrates a modern booking experience for Indian Railways station entry —
              verify a PNR, pay a small platform fee, and walk through the gate with a single QR.
              Designed as a portfolio prototype; the mock services are architected to be swapped with
              real Railway APIs in the future.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                data-testid="landing-get-started"
                onClick={() => navigate(user ? "/book" : "/register")}
                className="h-11 px-6 text-base"
              >
                {user ? "Book a platform ticket" : "Get started — it's free"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                data-testid="landing-scanner-demo"
                variant="outline"
                onClick={() => navigate(user ? "/scanner" : "/login")}
                className="h-11 px-6 text-base"
              >
                Try the Gate Scanner
              </Button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Not affiliated with Indian Railways or IRCTC. No real money is charged.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-3 gap-6">
          {[
            { icon: ShieldCheck, title: "PNR-aware", desc: "Verify against a mock railway service before booking — the same flow that would call real PNR APIs in production." },
            { icon: IndianRupee, title: "Mock payments", desc: "₹10 per visitor. Architecture-ready to plug into Razorpay, UPI, or any PG provider later." },
            { icon: QrCode, title: "QR-secured entry", desc: "Each ticket is signed with a unique token. Once scanned at a gate, it cannot be reused." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="h-10 w-10 rounded-md bg-blue-600 text-white flex items-center justify-center mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">How it works</h2>
        <ol className="mt-8 grid md:grid-cols-4 gap-4">
          {[
            "Log in or create an account",
            "Pick a station, date, and add a PNR",
            "Pay the mock platform fee",
            "Scan QR at the gate — entry granted",
          ].map((step, i) => (
            <li key={i} className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="text-blue-700 text-2xl font-bold font-mono">0{i + 1}</div>
              <div className="mt-2 text-sm text-slate-700 leading-relaxed">{step}</div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-xs text-slate-500 flex flex-col md:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} PlatformPass — Portfolio Prototype</span>
          <span>Concept demo. Not an official Indian Railways / IRCTC product.</span>
        </div>
      </footer>
    </div>
  );
}
