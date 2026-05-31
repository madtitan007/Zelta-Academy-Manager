import { useState, useEffect } from "react";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    studioName: "Zelta Training Academy",
    address: "507 North Azusa Ave. Suite A, La Puente, CA 91744",
    phone: "(626) 324-7482",
    email: "admin@zelta.com",
    website: "https://zelta.com",
    notifyNewSignups: true,
    notifyPayments: true,
    notifyClassCapacity: false,
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        studioName: settings.studioName || "Zelta Training Academy",
        address: settings.address || "507 North Azusa Ave. Suite A, La Puente, CA 91744",
        phone: settings.phone || "(626) 324-7482",
        email: settings.email || "admin@zelta.com",
        website: settings.website || "https://zelta.com",
        notifyNewSignups: settings.notifyNewSignups ?? true,
        notifyPayments: settings.notifyPayments ?? true,
        notifyClassCapacity: settings.notifyClassCapacity ?? false,
      });
    }
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        toast({
          title: "System Configured",
          description: "Studio settings have been updated successfully.",
        });
      }
    });
  };

  if (isLoading) {
    return <div className="text-muted-foreground font-mono">LOADING SYSTEM CONFIGURATION...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">System Configuration</h1>
        <Button 
          onClick={handleSave}
          disabled={updateSettings.isPending}
          className="font-bold tracking-widest uppercase"
        >
          {updateSettings.isPending ? "Saving..." : "Save Configuration"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border md:col-span-2">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-primary">Headquarters Profile</CardTitle>
            <CardDescription className="uppercase tracking-widest text-[10px]">Official studio identity and contact details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Academy Name</Label>
              <Input 
                value={formData.studioName}
                onChange={e => setFormData(p => ({ ...p, studioName: e.target.value }))}
                className="bg-black border-border font-medium"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Command Center Address</Label>
              <Input 
                value={formData.address}
                onChange={e => setFormData(p => ({ ...p, address: e.target.value }))}
                className="bg-black border-border"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Comms Line (Phone)</Label>
                <Input 
                  value={formData.phone}
                  onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                  className="bg-black border-border font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Primary Email</Label>
                <Input 
                  value={formData.email}
                  onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                  className="bg-black border-border"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-primary">Alert Protocols</CardTitle>
            <CardDescription className="uppercase tracking-widest text-[10px]">System notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">New Enlistments</Label>
                <p className="text-xs text-muted-foreground">Notify on new member signups</p>
              </div>
              <Switch 
                checked={formData.notifyNewSignups}
                onCheckedChange={c => setFormData(p => ({ ...p, notifyNewSignups: c }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">Payment Received</Label>
                <p className="text-xs text-muted-foreground">Notify when a transaction clears</p>
              </div>
              <Switch 
                checked={formData.notifyPayments}
                onCheckedChange={c => setFormData(p => ({ ...p, notifyPayments: c }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">Capacity Warnings</Label>
                <p className="text-xs text-muted-foreground">Notify when class hits 90% capacity</p>
              </div>
              <Switch 
                checked={formData.notifyClassCapacity}
                onCheckedChange={c => setFormData(p => ({ ...p, notifyClassCapacity: c }))}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}