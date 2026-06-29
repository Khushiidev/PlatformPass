import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { CreditCard, ShieldCheck, IndianRupee } from "lucide-react";

export default function Payment() {
  const { ticketId } = useParams();
  const nav = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    card_number: "4111 1111 1111 1234",
    card_holder: "",
    expiry: "12/29",
    cvv: "123",
  });

  useEffect(() => {
    api.get(`/tickets/${ticketId}`)
      .then((r) => setTicket(r.data))
      .catch((e) => setError(formatApiError(e)))
      .finally(() => setLoading(false));
  }, [ticketId]);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onPay = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/payments/mock", {
        ticket_id: ticketId,
        card_number: form.card_number,
        card_holder: form.card_holder || ticket.visitor_name,
        expiry: form.expiry,
        cvv: form.cvv,
      });
      if (data.ok) {
        toast.success("Payment successful");
        nav(`/ticket/${ticketId}`);
      } else {
        setError(data.message || "Payment failed");
      }
    } catch (e) {
      setError(formatApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-slate-500" data-testid="payment-loading">Loading ticket…</div>;
  if (!ticket) return <div className="text-red-600" data-testid="payment-load-error">{error || "Ticket not found"}</div>;
  if (ticket.status !== "pending_payment") {
    return (
      <Card data-testid="payment-already-paid">
        <CardContent className="py-8 text-center">
          <ShieldCheck className="h-10 w-10 text-emerald-600 mx-auto" />
          <div className="mt-3 font-semibold">This ticket is already {ticket.status.replace("_"," ")}.</div>
          <Button className="mt-4" onClick={() => nav(`/ticket/${ticketId}`)}>View ticket</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="payment-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Confirm & Pay</h1>
        <p className="mt-1 text-slate-500">Mock payment gateway — no real charge is made.</p>
      </div>

      <form onSubmit={onPay} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><CreditCard className="h-5 w-5" /> Card details</CardTitle>
              <CardDescription>This is a mock form. Cards ending in <span className="font-mono">0000</span> are intentionally rejected.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Card number</Label>
                <Input value={form.card_number} onChange={update("card_number")} required data-testid="payment-card-number" className="mt-1 font-mono" />
              </div>
              <div>
                <Label>Card holder</Label>
                <Input value={form.card_holder} onChange={update("card_holder")} placeholder={ticket.visitor_name} data-testid="payment-card-holder" className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Expiry (MM/YY)</Label>
                  <Input value={form.expiry} onChange={update("expiry")} required data-testid="payment-expiry" className="mt-1 font-mono" />
                </div>
                <div>
                  <Label>CVV</Label>
                  <Input value={form.cvv} onChange={update("cvv")} required type="password" data-testid="payment-cvv" className="mt-1 font-mono" />
                </div>
              </div>
              {error && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" data-testid="payment-error">{error}</div>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-lg p-6 sticky top-24" data-testid="payment-summary">
            <h3 className="text-lg font-semibold text-slate-900">Order summary</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Station</dt><dd className="font-medium">{ticket.station_name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd className="font-medium">{ticket.journey_date}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Visitor</dt><dd className="font-medium">{ticket.visitor_name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Visitors</dt><dd className="font-medium">{ticket.num_persons}</dd></div>
            </dl>
            <div className="mt-4 pt-4 border-t border-slate-200 flex items-end justify-between">
              <div className="text-xs uppercase text-slate-500 font-semibold tracking-wider">Pay now</div>
              <div className="text-2xl font-bold text-blue-700 flex items-center" data-testid="payment-total">
                <IndianRupee className="h-5 w-5" />{ticket.amount}
              </div>
            </div>
            <Button type="submit" className="w-full mt-4 h-10" disabled={submitting} data-testid="payment-pay-button">
              {submitting ? "Processing…" : `Pay ₹${ticket.amount}`}
            </Button>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5" /> Mock gateway. No real card is processed.
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
