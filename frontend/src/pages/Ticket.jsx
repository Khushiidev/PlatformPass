import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, MapPin, CalendarDays, Users, IndianRupee, CheckCircle2, AlertCircle, Clock } from "lucide-react";

const STATUS_UI = {
  active: { color: "text-emerald-700 bg-emerald-50 border-emerald-200", icon: CheckCircle2, label: "Active" },
  used: { color: "text-slate-700 bg-slate-100 border-slate-200", icon: CheckCircle2, label: "Used" },
  pending_payment: { color: "text-amber-700 bg-amber-50 border-amber-200", icon: Clock, label: "Pending payment" },
  expired: { color: "text-slate-500 bg-slate-100 border-slate-200", icon: AlertCircle, label: "Expired" },
  cancelled: { color: "text-red-700 bg-red-50 border-red-200", icon: AlertCircle, label: "Cancelled" },
};

export default function Ticket() {
  const { ticketId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/payments/ticket/${ticketId}/qr`)
      .then((r) => setData(r.data))
      .catch(async (e) => {
        // Maybe no QR yet — fetch raw ticket
        if (e?.response?.status === 400) {
          try {
            const t = await api.get(`/tickets/${ticketId}`);
            setData({ ticket: t.data, qr_image: null, qr_token: null });
          } catch (err) { setError(formatApiError(err)); }
        } else {
          setError(formatApiError(e));
        }
      });
  }, [ticketId]);

  if (error) return <div className="text-red-600" data-testid="ticket-error">{error}</div>;
  if (!data) return <div className="text-slate-500" data-testid="ticket-loading">Loading ticket…</div>;

  const t = data.ticket;
  const ui = STATUS_UI[t.status] || STATUS_UI.active;
  const Icon = ui.icon;

  const downloadQR = () => {
    if (!data.qr_image) return;
    const a = document.createElement("a");
    a.href = data.qr_image;
    a.download = `platformpass-${t.id.slice(0,8)}.png`;
    a.click();
  };

  return (
    <div className="space-y-6" data-testid="ticket-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Your platform ticket</h1>
          <p className="mt-1 text-slate-500">Show the QR code at the gate scanner to enter the platform.</p>
        </div>
        <span className={`text-xs font-medium px-3 py-1.5 rounded-full border inline-flex items-center gap-1.5 ${ui.color}`} data-testid="ticket-status-badge">
          <Icon className="h-3.5 w-3.5" /> {ui.label}
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-1" data-testid="ticket-qr-card">
          <CardHeader>
            <CardTitle className="text-base">QR Pass</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {data.qr_image ? (
              <>
                <div className="qr-frame">
                  <img src={data.qr_image} alt="Platform ticket QR" className="h-56 w-56" data-testid="ticket-qr-image" />
                </div>
                <div className="mt-3 text-[11px] font-mono text-slate-500 break-all text-center" data-testid="ticket-qr-token">{data.qr_token}</div>
                <Button variant="outline" className="mt-4" onClick={downloadQR} data-testid="ticket-download-qr">
                  <Download className="h-4 w-4 mr-2" /> Download QR
                </Button>
              </>
            ) : (
              <div className="text-center text-sm text-slate-500 py-8">
                <Clock className="h-8 w-8 text-amber-500 mx-auto" />
                <div className="mt-2">QR will appear after payment is completed.</div>
                <Link to={`/payment/${t.id}`}><Button className="mt-4" data-testid="ticket-go-pay">Pay ₹{t.amount} now</Button></Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2" data-testid="ticket-details-card">
          <CardHeader>
            <CardTitle className="text-base">Ticket details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Ticket ID</dt>
                <dd className="mt-1 font-mono text-slate-900">{t.id}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Station</dt>
                <dd className="mt-1 text-slate-900 flex items-center gap-1.5"><MapPin className="h-4 w-4 text-blue-600" />{t.station_name} ({t.station_code})</dd>
              </div>
              <div>
                <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Journey date</dt>
                <dd className="mt-1 text-slate-900 flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-blue-600" />{t.journey_date}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Visitor(s)</dt>
                <dd className="mt-1 text-slate-900 flex items-center gap-1.5"><Users className="h-4 w-4 text-blue-600" />{t.visitor_name} ×{t.num_persons}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Purpose</dt>
                <dd className="mt-1 text-slate-900 capitalize">{t.purpose}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Amount</dt>
                <dd className="mt-1 text-slate-900 flex items-center gap-0.5"><IndianRupee className="h-4 w-4" />{t.amount}</dd>
              </div>
              {t.pnr && (
                <div>
                  <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">PNR</dt>
                  <dd className="mt-1 font-mono text-slate-900">{t.pnr}</dd>
                </div>
              )}
              {t.used_at && (
                <div>
                  <dt className="text-xs uppercase font-semibold text-slate-500 tracking-wider">Used at</dt>
                  <dd className="mt-1 text-slate-900">{new Date(t.used_at).toLocaleString()} {t.used_at_gate && `@ ${t.used_at_gate}`}</dd>
                </div>
              )}
            </dl>

            <div className="mt-6 rounded-md bg-blue-50 border border-blue-100 p-4 text-xs text-slate-600 leading-relaxed">
              <strong className="text-blue-900">Important.</strong> This is a portfolio prototype — the QR is not
              accepted at any real station. The Gate Scanner page in this app simulates the validation experience.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
