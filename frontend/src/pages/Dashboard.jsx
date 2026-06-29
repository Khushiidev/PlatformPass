import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { TicketPlus, ScanLine, Train, IndianRupee, CalendarDays, MapPin } from "lucide-react";

const STATUS_VARIANT = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  used: "bg-slate-100 text-slate-600 border-slate-200",
  pending_payment: "bg-amber-50 text-amber-700 border-amber-200",
  expired: "bg-slate-100 text-slate-500 border-slate-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/tickets/my").then((r) => setTickets(r.data)).finally(() => setLoading(false));
  }, []);

  const active = tickets.filter((t) => t.status === "active").length;
  const used = tickets.filter((t) => t.status === "used").length;
  const totalSpent = tickets
    .filter((t) => ["active", "used"].includes(t.status))
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900" data-testid="dashboard-heading">
          Namaste, {user?.name?.split(" ")[0]}
        </h1>
        <p className="mt-1 text-slate-500">Manage your platform tickets and station entries.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="stat-card" data-testid="stat-active">
          <div className="text-xs uppercase font-semibold tracking-wider text-slate-500">Active Tickets</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{active}</div>
        </div>
        <div className="stat-card" data-testid="stat-used">
          <div className="text-xs uppercase font-semibold tracking-wider text-slate-500">Used Tickets</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{used}</div>
        </div>
        <div className="stat-card" data-testid="stat-spent">
          <div className="text-xs uppercase font-semibold tracking-wider text-slate-500">Total Paid</div>
          <div className="mt-2 text-3xl font-bold text-slate-900 flex items-center">
            <IndianRupee className="h-6 w-6" />{totalSpent}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Link to="/book" data-testid="quick-book-card" className="block bg-blue-600 hover:bg-blue-700 transition-colors text-white rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm text-blue-100">Quick action</div>
              <div className="mt-1 text-2xl font-semibold">Book a Platform Ticket</div>
              <div className="mt-2 text-sm text-blue-100">Pick a station, add a PNR, pay ₹10 per visitor.</div>
            </div>
            <TicketPlus className="h-7 w-7" />
          </div>
        </Link>
        <Link to="/scanner" data-testid="quick-scan-card" className="block bg-white border border-slate-200 hover:border-blue-300 transition-colors rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm text-slate-500">Gate operator</div>
              <div className="mt-1 text-2xl font-semibold text-slate-900">Open Gate Scanner</div>
              <div className="mt-2 text-sm text-slate-500">Validate visitor tickets at station entry.</div>
            </div>
            <ScanLine className="h-7 w-7 text-blue-600" />
          </div>
        </Link>
      </div>

      <Card data-testid="recent-tickets-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent tickets</CardTitle>
          <Link to="/history" data-testid="view-all-tickets" className="text-sm text-blue-700 hover:underline">View all →</Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-sm text-slate-500 py-8 text-center">Loading…</div>
          ) : tickets.length === 0 ? (
            <div className="text-sm text-slate-500 py-8 text-center" data-testid="no-tickets">
              <Train className="h-10 w-10 mx-auto text-slate-300" />
              <div className="mt-3">No tickets yet. Book your first platform ticket.</div>
              <Link to="/book"><Button className="mt-4" data-testid="empty-book-cta">Book Now</Button></Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tickets.slice(0, 5).map((t) => (
                <Link
                  key={t.id}
                  to={`/ticket/${t.id}`}
                  data-testid={`ticket-row-${t.id}`}
                  className="flex items-center justify-between py-3 hover:bg-slate-50 -mx-3 px-3 rounded-md"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      <div className="font-medium text-slate-900 truncate">{t.station_name}</div>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 flex items-center gap-3">
                      <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{t.journey_date}</span>
                      <span>•</span>
                      <span>{t.num_persons} visitor{t.num_persons>1?"s":""}</span>
                      <span>•</span>
                      <span>₹{t.amount}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_VARIANT[t.status] || "border-slate-200"}`}>
                    {t.status.replace("_", " ")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
