import { useState } from "react";
import {
  useListClasses, useCreateClass, useUpdateClass, useDeleteClass,
  getListClassesQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Users, Pencil, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const EMPTY_FORM = { name: "", coach: "", day: "Mon", time: "07:00", duration: 60, capacity: 20 };

export default function Schedule() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM);

  const { data: classes, isLoading } = useListClasses();
  const createClass = useCreateClass();
  const updateClass = useUpdateClass();
  const deleteClass = useDeleteClass();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListClassesQueryKey() });

  const openAdd = () => { setEditTarget(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (c: any) => {
    setEditTarget(c);
    setForm({ name: c.name, coach: c.coach, day: c.day, time: c.time, duration: c.duration, capacity: c.capacity });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.coach) return;
    const payload = { ...form, duration: Number(form.duration), capacity: Number(form.capacity) };
    if (editTarget) {
      updateClass.mutate({ id: editTarget.id, data: payload }, {
        onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Class updated" }); }
      });
    } else {
      createClass.mutate({ data: payload }, {
        onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Class scheduled" }); }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this class from the schedule?")) return;
    deleteClass.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Class removed" }); } });
  };

  const isPending = createClass.isPending || updateClass.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Training Schedule</h1>
        <Button onClick={openAdd} className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Class
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-7 gap-4">
        {DAYS.map(day => (
          <div key={day} className="space-y-4">
            <h2 className="font-serif font-bold text-center tracking-widest text-primary border-b border-primary/20 pb-2 uppercase">{day}</h2>
            <div className="space-y-3">
              {isLoading ? (
                [1,2].map(i => (
                  <Card key={i} className="bg-card border-border">
                    <CardContent className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4 bg-muted" />
                      <Skeleton className="h-3 w-1/2 bg-muted" />
                      <Skeleton className="h-2 w-full bg-muted mt-4" />
                    </CardContent>
                  </Card>
                ))
              ) : (
                classes?.filter(c => c.day === day).map(c => {
                  const capacityPercent = Math.min(100, Math.round((c.booked / c.capacity) * 100));
                  const isFull = capacityPercent >= 100;
                  return (
                    <Card key={c.id} className={`bg-card border-border hover:border-primary/50 transition-colors relative overflow-hidden group ${isFull ? 'opacity-70' : ''}`}>
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                      <CardContent className="p-4 pl-5">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-mono text-sm font-bold text-primary">{c.time}</p>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEdit(c)} className="p-0.5 text-muted-foreground hover:text-primary">
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button onClick={() => handleDelete(c.id)} className="p-0.5 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <h3 className="font-bold text-foreground mb-1 leading-tight text-sm">{c.name}</h3>
                        <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" /> {c.coach}
                        </p>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] uppercase font-mono tracking-wider text-muted-foreground">
                            <span>Cap</span>
                            <span className={isFull ? 'text-destructive font-bold' : ''}>{c.booked}/{c.capacity}</span>
                          </div>
                          <Progress value={capacityPercent} className="h-1 bg-muted" indicatorClassName={isFull ? 'bg-destructive' : 'bg-primary'} />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
              {!isLoading && classes?.filter(c => c.day === day).length === 0 && (
                <div className="text-center text-xs text-muted-foreground p-4 border border-dashed border-border rounded-md">No classes</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif tracking-wider text-primary">
              {editTarget ? "Edit Class" : "Schedule New Class"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Class Name *</Label>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="bg-black border-border" placeholder="e.g. Strength & Conditioning" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Coach *</Label>
              <Input value={form.coach} onChange={e => setForm(p => ({ ...p, coach: e.target.value }))} className="bg-black border-border" placeholder="Coach name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Day</Label>
                <Select value={form.day} onValueChange={v => setForm(p => ({ ...p, day: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DAYS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Time</Label>
                <Input type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} className="bg-black border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Duration (min)</Label>
                <Input type="number" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: Number(e.target.value) }))} className="bg-black border-border" min={15} max={180} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Capacity</Label>
                <Input type="number" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: Number(e.target.value) }))} className="bg-black border-border" min={1} max={100} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="border-border">Cancel</Button>
            <Button onClick={handleSave} disabled={isPending || !form.name || !form.coach} className="font-bold tracking-widest uppercase">
              {isPending ? "Saving..." : editTarget ? "Update Class" : "Schedule Class"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
