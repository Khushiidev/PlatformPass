import React, { useState } from "react";
import { api, formatApiError } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle, ScanLine, Clipboard } from "lucide-react";

export default function GateScanner() {
  const [token, setToken] = useState("");
  const [gate, setGate] = useState("GATE-01");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const scan = async (e) => {
    e?.preventDefault();
    setResult(null); setError("");
    if (!token.trim()) { setError("Enter a QR token to scan."); return; }
    setLoading(true);
    try {
      const { data } = await api.post("/gate/scan", { qr_token: token.trim(), gate_code: gate });
      setResult(data);
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setLoading(false);
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setToken(text);
    } catch (_) {
      /* clipboard not available */
    }
  };

  return (
    <div className="space-y-6" data-testid="scanner-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Gate Scanner</h1>
        <p className="mt-1 text-slate-500">For station staff. Paste a QR token to validate entry.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><ScanLine className="h-5 w-5" /> Scan input</CardTitle>
            <CardDescription>In production this field would be filled by a camera reader. Use copy/paste here.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={scan} className="space-y-4">
              <div>
                <Label>Gate code</Label>
                <Input value={gate} onChange={(e) => setGate(e.target.value)} data-testid="scanner-gate-input" className="mt-1" />
              </div>
              <div>
                <Label>QR token</Label>
                <div className="mt-1 flex gap-2">
                  <Input
                    value={token} onChange={(e) => setToken(e.target.value)}
                    placeholder="PP-xxxxxxxxxx" className="font-mono"
                    data-testid="scanner-token-input"
                  />
                  <Button type="button" variant="outline" onClick={pasteFromClipboard} data-testid="scanner-paste-btn">
                    <Clipboard className="h-4 w-4 mr-2" />Paste
                  </Button>
                </div>
                <div className="mt-1 text-xs text-slate-500">Tip: open a ticket in another tab, copy its QR token, and paste here.</div>
              </div>
              {error && (<div className="text-sm text-red-600" data-testid="scanner-error">{error}</div>)}
              <Button type="submit" className="w-full h-10" disabled={loading} data-testid="scanner-submit">
                {loading ? "Validating…" : "Validate ticket"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card data-testid="scanner-result-card">
          <CardHeader>
            <CardTitle className="text-lg">Result</CardTitle>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="text-sm text-slate-500 py-8 text-center">No scan yet.</div>
            ) : result.valid ? (
              <div data-testid="scanner-result-valid">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" />
                  <span className="text-lg font-semibold">Entry granted</span>
                </div>
                <div className="mt-1 text-sm text-slate-500">{result.message}</div>
                {result.ticket && (
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-xs text-slate-500 uppercase tracking-wider">Visitor</dt><dd className="font-medium">{result.ticket.visitor_name}</dd></div>
                    <div><dt className="text-xs text-slate-500 uppercase tracking-wider">Station</dt><dd className="font-medium">{result.ticket.station_name}</dd></div>
                    <div><dt className="text-xs text-slate-500 uppercase tracking-wider">Date</dt><dd className="font-medium">{result.ticket.journey_date}</dd></div>
                    <div><dt className="text-xs text-slate-500 uppercase tracking-wider">Persons</dt><dd className="font-medium">{result.ticket.num_persons}</dd></div>
                    {result.ticket.pnr && (<div><dt className="text-xs text-slate-500 uppercase tracking-wider">PNR</dt><dd className="font-mono">{result.ticket.pnr}</dd></div>)}
                  </dl>
                )}
              </div>
            ) : (
              <div data-testid="scanner-result-invalid">
                <div className="flex items-center gap-2 text-red-700">
                  <XCircle className="h-6 w-6" />
                  <span className="text-lg font-semibold">Entry denied</span>
                </div>
                <div className="mt-1 text-sm text-slate-600">{result.message}</div>
                {result.ticket && (
                  <div className="mt-4 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-md p-3">
                    Ticket status: <span className="font-medium text-slate-900">{result.ticket.status}</span>
                    {result.ticket.used_at && (<><br/>Previously used at {new Date(result.ticket.used_at).toLocaleString()} via {result.ticket.used_at_gate}.</>)}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
