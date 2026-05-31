import { useState } from "react";
import {
  useListCoaches, useCreateCoach, useUpdateCoach, useDeleteCoach,
  getListCoachesQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Star, Users, Calendar, Pencil, Trash2, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const EMPTY_FORM = { name: "", email: "", phone: "", bio: "", specializations: [] as string[], rating: 5.0, clients: 0, sessions: 0 };

export default function Coaching() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM);
  const [specInput, setSpecInput] = useState("");

  const { data: coaches, isLoading } = useListCoaches();
  const createCoach = useCreateCoach();
  const updateCoach = useUpdateCoach();
  const deleteCoach = useDeleteCoach();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListCoachesQueryKey() });

  const openAdd = () => { setEditTarget(null); setForm(EMPTY_FORM); setSpecInput(""); setModalOpen(true); };
  const openEdit = (c: any) => {
    setEditTarget(c);
    setForm({ name: c.name, email: c.email || "", phone: c.phone || "", bio: c.bio || "", specializations: [...c.specializations], rating: c.rating, clients: c.clients, sessions: c.sessions });
    setSpecInput("");
    setModalOpen(true);
  };

  const addSpec = () => {
    const s = specInput.trim();
    if (s && !form.specializations.includes(s)) {
      setForm(p => ({ ...p, specializations: [...p.specializations, s] }));
    }
    setSpecInput("");
  };

  const removeSpec = (s: string) => setForm(p => ({ ...p, specializations: p.specializations.filter(x => x !== s) }));

  const handleSave = () => {
    if (!form.name) return;
    const payload = { ...form, rating: Number(form.rating), clients: Number(form.clients), sessions: Number(form.sessions) };
    if (editTarget) {
      updateCoach.mutate({ id: editTarget.id, data: payload }, {
        onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Coach updated" }); }
      });
    } else {
      createCoach.mutate({ data: payload }, {
        onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Coach enlisted" }); }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this coach?")) return;
    deleteCoach.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Coach removed" }); } });
  };

  const isPending = createCoach.isPending || updateCoach.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Coaching Staff</h1>
        <Button onClick={openAdd} className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Coach
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [1,2,3].map(i => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <Skeleton className="w-16 h-16 rounded-full bg-muted" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-6 w-3/4 bg-muted" />
                    <Skeleton className="h-4 w-1/2 bg-muted" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full bg-muted mt-6" />
              </CardContent>
            </Card>
          ))
        ) : (
          coaches?.map(coach => (
            <Card key={coach.id} className="bg-card border-border border-t-2 border-t-transparent hover:border-t-primary transition-all overflow-hidden group">
              <div className="h-24 bg-gradient-to-b from-muted to-card border-b border-border/50 relative">
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(coach)} className="p-1.5 bg-black/60 rounded text-muted-foreground hover:text-primary">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(coach.id)} className="p-1.5 bg-black/60 rounded text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="absolute -bottom-8 left-6 w-16 h-16 rounded-full bg-black border-2 border-primary flex items-center justify-center text-primary font-serif font-bold text-2xl shadow-lg">
                  {coach.name.charAt(0)}
                </div>
              </div>
              <CardContent className="p-6 pt-10">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-xl text-foreground font-serif tracking-wide">{coach.name}</h3>
                    <div className="flex items-center gap-1 text-primary">
                      <Star className="w-3.5 h-3.5 fill-primary" />
                      <span className="font-mono text-sm font-bold">{coach.rating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-4 mb-4 line-clamp-2 min-h-[40px]">
                  {coach.bio || 'Elite performance specialist dedicated to extracting maximum potential.'}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {coach.specializations.map((spec, i) => (
                    <Badge key={i} variant="outline" className="border-border text-muted-foreground uppercase text-[10px] tracking-wider">{spec}</Badge>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 flex items-center gap-1">
                      <Users className="w-3 h-3" /> Active Clients
                    </span>
                    <span className="font-mono text-lg font-bold text-foreground">{coach.clients}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Total Sessions
                    </span>
                    <span className="font-mono text-lg font-bold text-foreground">{coach.sessions}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif tracking-wider text-primary">
              {editTarget ? "Edit Coach" : "Enlist New Coach"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Full Name *</Label>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="bg-black border-border" placeholder="Coach name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Email</Label>
                <Input value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="bg-black border-border" placeholder="coach@zelta.com" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Phone</Label>
                <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="bg-black border-border" placeholder="(626) 000-0000" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Rating (0–5)</Label>
                <Input type="number" value={form.rating} onChange={e => setForm(p => ({ ...p, rating: Number(e.target.value) }))} className="bg-black border-border" min={0} max={5} step={0.1} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Active Clients</Label>
                <Input type="number" value={form.clients} onChange={e => setForm(p => ({ ...p, clients: Number(e.target.value) }))} className="bg-black border-border" min={0} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Bio</Label>
              <Textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} className="bg-black border-border resize-none" rows={2} placeholder="Coach background and expertise..." />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Specializations</Label>
              <div className="flex gap-2">
                <Input value={specInput} onChange={e => setSpecInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSpec())} className="bg-black border-border flex-1" placeholder="e.g. Strength, Boxing..." />
                <Button type="button" variant="outline" onClick={addSpec} className="border-border">Add</Button>
              </div>
              {form.specializations.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {form.specializations.map(s => (
                    <Badge key={s} variant="outline" className="border-primary text-primary gap-1 pr-1">
                      {s}
                      <button onClick={() => removeSpec(s)} className="hover:text-destructive"><X className="w-3 h-3" /></button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="border-border">Cancel</Button>
            <Button onClick={handleSave} disabled={isPending || !form.name} className="font-bold tracking-widest uppercase">
              {isPending ? "Saving..." : editTarget ? "Update Coach" : "Enlist Coach"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
