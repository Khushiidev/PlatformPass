import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Tabs, TabsList, TabsTrigger, TabsContent,
} from "@/components/ui/tabs";

const STATUS_COLOR = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  used: "bg-slate-100 text-slate-600 border-slate-200",
  pending_payment: "bg-amber-50 text-amber-700 border-amber-200",
  expired: "bg-slate-100 text-slate-500 border-slate-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function Row({ t }) {
  return (
    <TableRow data-testid={`history-row-${t.id}`}>
      <TableCell className="font-mono text-xs">{t.id.slice(0, 8)}</TableCell>
      <TableCell>{t.station_name} <span className="text-slate-400">({t.station_code})</span></TableCell>
      <TableCell>{t.journey_date}</TableCell>
      <TableCell>{t.visitor_name} <span className="text-slate-400">×{t.num_persons}</span></TableCell>
      <TableCell>₹{t.amount}</TableCell>
      <TableCell>
        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${STATUS_COLOR[t.status] || "border-slate-200"}`}>
          {t.status.replace("_", " ")}
        </span>
      </TableCell>
      <TableCell>
        <Link to={`/ticket/${t.id}`} className="text-blue-700 hover:underline text-sm" data-testid={`history-view-${t.id}`}>
          View →
        </Link>
      </TableCell>
    </TableRow>
  );
}

export default function History() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    api.get("/tickets/my").then((r) => setTickets(r.data)).finally(() => setLoading(false));
  }, []);

  const filter = (status) => {
    const lower = q.trim().toLowerCase();
    return tickets
      .filter((t) => (status === "all" ? true : t.status === status))
      .filter((t) => !lower || t.station_name.toLowerCase().includes(lower) || t.visitor_name.toLowerCase().includes(lower) || (t.pnr || "").includes(lower));
  };

  return (
    <div className="space-y-6" data-testid="history-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Ticket history</h1>
        <p className="mt-1 text-slate-500">All your platform tickets in one place.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Your tickets</CardTitle>
          <Input
            placeholder="Search station, visitor, PNR…"
            value={q} onChange={(e) => setQ(e.target.value)}
            data-testid="history-search-input"
            className="max-w-xs"
          />
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList data-testid="history-tabs">
              <TabsTrigger value="all" data-testid="history-tab-all">All</TabsTrigger>
              <TabsTrigger value="active" data-testid="history-tab-active">Active</TabsTrigger>
              <TabsTrigger value="used" data-testid="history-tab-used">Used</TabsTrigger>
              <TabsTrigger value="pending_payment" data-testid="history-tab-pending">Pending</TabsTrigger>
            </TabsList>
            {["all", "active", "used", "pending_payment"].map((st) => (
              <TabsContent key={st} value={st}>
                {loading ? (
                  <div className="text-sm text-slate-500 py-8 text-center">Loading…</div>
                ) : filter(st).length === 0 ? (
                  <div className="text-sm text-slate-500 py-8 text-center" data-testid={`history-empty-${st}`}>
                    No tickets in this list.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID</TableHead>
                          <TableHead>Station</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Visitor</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filter(st).map((t) => <Row key={t.id} t={t} />)}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
