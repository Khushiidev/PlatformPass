import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line,
} from "recharts";
import { Users, Ticket, IndianRupee, Activity } from "lucide-react";

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase font-semibold tracking-wider text-slate-500">{label}</div>
        <Icon className="h-4 w-4 text-blue-600" />
      </div>
      <div className="mt-2 text-3xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [scans, setScans] = useState([]);

  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data));
    api.get("/admin/tickets").then((r) => setTickets(r.data));
    api.get("/admin/scan-history").then((r) => setScans(r.data));
  }, []);

  if (!stats) return <div className="text-slate-500" data-testid="admin-loading">Loading admin data…</div>;

  return (
    <div className="space-y-6" data-testid="admin-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Console</h1>
        <p className="mt-1 text-slate-500">System-wide analytics, tickets, and gate scan history.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Users" value={stats.users} icon={Users} />
        <Stat label="Tickets" value={stats.tickets.total} icon={Ticket} />
        <Stat label="Active" value={stats.tickets.active} icon={Activity} />
        <Stat label="Revenue" value={`₹${stats.revenue}`} icon={IndianRupee} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Daily revenue (last 14 days)</CardTitle>
            <CardDescription>Total platform fee collected per day.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.daily_revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="hsl(221 83% 53%)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top stations</CardTitle>
            <CardDescription>By ticket count.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.by_station}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="station_code" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(221 83% 53%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent tickets</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Visitor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.slice(0, 20).map((t) => (
                <TableRow key={t.id} data-testid={`admin-ticket-row-${t.id}`}>
                  <TableCell className="font-mono text-xs">{t.id.slice(0,8)}</TableCell>
                  <TableCell>{t.station_name}</TableCell>
                  <TableCell>{t.journey_date}</TableCell>
                  <TableCell>{t.visitor_name}</TableCell>
                  <TableCell className="capitalize">{t.status.replace("_"," ")}</TableCell>
                  <TableCell>₹{t.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent gate scans</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Gate</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Token</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scans.slice(0, 20).map((s) => (
                <TableRow key={s.id} data-testid={`admin-scan-row-${s.id}`}>
                  <TableCell>{new Date(s.scanned_at).toLocaleString()}</TableCell>
                  <TableCell>{s.gate_code}</TableCell>
                  <TableCell className={s.result === "valid" ? "text-emerald-700" : "text-red-700"}>{s.result}</TableCell>
                  <TableCell className="font-mono text-xs">{s.qr_token}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
