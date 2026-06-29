import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setError("");
    const r = await updateProfile({ name, phone });
    setSaving(false);
    if (r.ok) toast.success("Profile updated");
    else setError(r.error);
  };

  return (
    <div className="space-y-6" data-testid="profile-page">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Profile & Settings</h1>
        <p className="mt-1 text-slate-500">Update your account details.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Account</CardTitle>
            <CardDescription>Your basic profile information.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input value={user?.email} disabled data-testid="profile-email-input" className="mt-1 bg-slate-50" />
              </div>
              <div>
                <Label>Full name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} data-testid="profile-name-input" className="mt-1" />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={phone || ""} onChange={(e) => setPhone(e.target.value)} data-testid="profile-phone-input" className="mt-1" />
              </div>
              {error && <div className="text-sm text-red-600" data-testid="profile-error">{error}</div>}
              <Button type="submit" disabled={saving} data-testid="profile-save-button">{saving ? "Saving…" : "Save changes"}</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Notifications & Preferences</CardTitle>
            <CardDescription>Mock — the production app would wire these to email/SMS providers.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 bg-emerald-500 rounded-full" />
                <div>
                  <div className="font-medium">Booking confirmations</div>
                  <div className="text-slate-500 text-xs">A mock confirmation toast is shown after every successful booking.</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 bg-emerald-500 rounded-full" />
                <div>
                  <div className="font-medium">Gate scan alerts</div>
                  <div className="text-slate-500 text-xs">In production, the visitor would receive an SMS/WhatsApp the moment their QR is used.</div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 bg-slate-400 rounded-full" />
                <div>
                  <div className="font-medium">Role</div>
                  <div className="text-slate-500 text-xs uppercase tracking-wider">{user?.role}</div>
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
