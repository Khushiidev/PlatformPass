import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle2, Search, Users, Train } from "lucide-react";

const PURPOSES = [
  { value: "pickup", label: "Pickup a passenger" },
  { value: "drop", label: "Drop a passenger" },
  { value: "meet", label: "Meet someone" },
  { value: "personal", label: "Personal" },
  { value: "other", label: "Other" },
];

export default function BookTicket() {
  const nav = useNavigate();
  const [stations, setStations] = useState([]);
  const [stationCode, setStationCode] = useState("");
  const [journeyDate, setJourneyDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [purpose, setPurpose] = useState("pickup");
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [numPersons, setNumPersons] = useState(1);

  const [pnr, setPnr] = useState("");
  const [pnrData, setPnrData] = useState(null);
  const [pnrError, setPnrError] = useState("");
  const [verifying, setVerifying] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/stations").then((r) => setStations(r.data));
  }, []);

  const verifyPnr = async () => {
    setPnrError(""); setPnrData(null);
    if (!pnr || pnr.length !== 10) {
      setPnrError("PNR must be exactly 10 digits.");
      return;
    }
    setVerifying(true);
    try {
      const { data } = await api.post("/pnr/verify", { pnr });
      setPnrData(data.pnr_data);
      toast.success("PNR verified");
    } catch (e) {
      setPnrError(formatApiError(e));
    } finally {
      setVerifying(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!stationCode) { setError("Please select a station."); return; }
    if (!visitorName.trim()) { setError("Please enter the visitor's name."); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post("/tickets", {
        station_code: stationCode,
        journey_date: journeyDate,
        pnr: pnr || null,
        purpose,
        visitor_name: visitorName.trim(),
        visitor_phone: visitorPhone || null,
        num_persons: Number(numPersons),
      });
      toast.success("Ticket created — proceed to payment");
      nav(`/payment/${data.id}`);
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const amount = 10 * Number(numPersons || 1);

  return (
    <div className="space-y-6" data-testid="book-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Book a Platform Ticket</h1>
        <p className="mt-1 text-slate-500">Fill in the details below. Mock PNR verification is optional but recommended.</p>
      </div>

      <form onSubmit={onSubmit} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Trip details</CardTitle>
              <CardDescription>Where and when you need station entry.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Station</Label>
                <Select value={stationCode} onValueChange={setStationCode}>
                  <SelectTrigger data-testid="book-station-select" className="mt-1">
                    <SelectValue placeholder="Select a station" />
                  </SelectTrigger>
                  <SelectContent>
                    {stations.map((s) => (
                      <SelectItem key={s.code} value={s.code} data-testid={`station-option-${s.code}`}>
                        {s.name} ({s.code}) — {s.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="journeyDate">Journey date</Label>
                  <Input
                    id="journeyDate" type="date" required value={journeyDate}
                    onChange={(e) => setJourneyDate(e.target.value)}
                    data-testid="book-date-input" className="mt-1"
                    min={new Date().toISOString().slice(0,10)}
                  />
                </div>
                <div>
                  <Label>Purpose of visit</Label>
                  <Select value={purpose} onValueChange={setPurpose}>
                    <SelectTrigger data-testid="book-purpose-select" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PURPOSES.map((p) => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">PNR verification (optional)</CardTitle>
              <CardDescription>
                Add a passenger&apos;s PNR so the gate operator can cross-check who you&apos;re meeting.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="10-digit PNR" value={pnr}
                  onChange={(e) => setPnr(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  data-testid="book-pnr-input" inputMode="numeric"
                />
                <Button type="button" onClick={verifyPnr} disabled={verifying} variant="outline" data-testid="book-pnr-verify">
                  <Search className="h-4 w-4 mr-2" />{verifying ? "Verifying…" : "Verify"}
                </Button>
              </div>
              {pnrError && <div className="text-sm text-red-600" data-testid="book-pnr-error">{pnrError}</div>}
              {pnrData && (
                <div className="border border-emerald-200 bg-emerald-50 rounded-md p-4 text-sm" data-testid="book-pnr-result">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                    <CheckCircle2 className="h-4 w-4" /> PNR verified
                  </div>
                  <div className="mt-3 grid sm:grid-cols-2 gap-2 text-slate-700">
                    <div><Train className="h-3.5 w-3.5 inline mr-1 text-slate-500" />{pnrData.train_number} — {pnrData.train_name}</div>
                    <div>Route: <span className="font-medium">{pnrData.from_station} → {pnrData.to_station}</span></div>
                    <div>Journey: <span className="font-medium">{pnrData.journey_date}</span></div>
                    <div>Status: <span className="font-medium text-emerald-700">{pnrData.status}</span></div>
                  </div>
                  <div className="mt-3">
                    <div className="text-xs uppercase font-semibold text-slate-500 tracking-wider mb-1">Passengers</div>
                    <ul className="space-y-1">
                      {pnrData.passengers.map((p, i) => (
                        <li key={i} className="text-slate-700">
                          {p.name} <span className="text-slate-500">— {p.age}/{p.gender}, seat {p.seat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              <div className="text-xs text-slate-500">
                Try a mock PNR: <span className="font-mono">2541678901</span>, <span className="font-mono">8841234567</span>, or <span className="font-mono">1122334455</span>.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Visitor details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="visitorName">Visitor&apos;s name</Label>
                  <Input id="visitorName" required value={visitorName} onChange={(e) => setVisitorName(e.target.value)} data-testid="book-visitor-name" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="visitorPhone">Visitor phone (optional)</Label>
                  <Input id="visitorPhone" value={visitorPhone} onChange={(e) => setVisitorPhone(e.target.value)} data-testid="book-visitor-phone" className="mt-1" />
                </div>
                <div>
                  <Label>Number of visitors</Label>
                  <Select value={String(numPersons)} onValueChange={(v) => setNumPersons(Number(v))}>
                    <SelectTrigger data-testid="book-persons-select" className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[1,2,3,4].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-lg p-6 sticky top-24" data-testid="book-summary">
            <h3 className="text-lg font-semibold text-slate-900">Summary</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Station</dt><dd className="font-medium text-slate-900">{stations.find(s => s.code === stationCode)?.name || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd className="font-medium text-slate-900">{journeyDate}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Visitors</dt><dd className="font-medium text-slate-900 flex items-center gap-1"><Users className="h-3.5 w-3.5" />{numPersons}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Fee per visitor</dt><dd className="font-medium text-slate-900">₹10</dd></div>
            </dl>
            <div className="mt-4 pt-4 border-t border-slate-200 flex items-end justify-between">
              <div className="text-xs uppercase text-slate-500 font-semibold tracking-wider">Total</div>
              <div className="text-2xl font-bold text-blue-700" data-testid="book-total-amount">₹{amount}</div>
            </div>
            {error && (
              <div className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" data-testid="book-error">{error}</div>
            )}
            <Button type="submit" className="w-full mt-4 h-10" disabled={submitting} data-testid="book-submit-button">
              {submitting ? "Creating ticket…" : "Proceed to payment"}
            </Button>
            <div className="mt-3 text-[11px] text-slate-500 leading-relaxed">
              This is a mock booking. No real money will be charged. By continuing, you agree to the
              prototype's terms.
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
