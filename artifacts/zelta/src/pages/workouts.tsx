import { useState } from "react";
import {
  useListWorkouts, useCreateWorkout, useDeleteWorkout,
  getListWorkoutsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Dumbbell, Clock, Flame, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const EMPTY_FORM = {
  name: "", category: "strength", difficulty: "Intermediate",
  duration: 45, description: "", muscleGroup: "", equipment: ""
};

export default function Workouts() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: workouts, isLoading } = useListWorkouts();
  const createWorkout = useCreateWorkout();
  const deleteWorkout = useDeleteWorkout();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListWorkoutsQueryKey() });

  const openAdd = () => { setForm(EMPTY_FORM); setModalOpen(true); };

  const handleSave = () => {
    if (!form.name) return;
    createWorkout.mutate({ data: { ...form, duration: Number(form.duration) } }, {
      onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Protocol added" }); }
    });
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this workout protocol?")) return;
    deleteWorkout.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Protocol removed" }); } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Exercise Arsenal</h1>
        <Button onClick={openAdd} className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Protocol
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [1,2,3,4,5,6].map(i => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4 bg-muted" />
                <Skeleton className="h-4 w-full bg-muted" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-6 w-20 bg-muted rounded-full" />
                  <Skeleton className="h-6 w-20 bg-muted rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          workouts?.map(workout => (
            <Card key={workout.id} className="bg-card border-border hover:border-primary/50 transition-colors flex flex-col group">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-xl text-foreground font-serif tracking-wide flex-1 pr-2">{workout.name}</h3>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`
                      ${workout.difficulty === 'Elite' ? 'border-primary text-primary' : ''}
                      ${workout.difficulty === 'Advanced' ? 'border-destructive text-destructive' : ''}
                      ${workout.difficulty === 'Intermediate' ? 'border-yellow-500 text-yellow-500' : ''}
                      ${workout.difficulty === 'Beginner' ? 'border-green-500 text-green-500' : ''}
                      uppercase tracking-widest text-[10px]
                    `}>{workout.difficulty}</Badge>
                    <button onClick={() => handleDelete(workout.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-6 flex-1">{workout.description}</p>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="font-mono">{workout.duration} min</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <Flame className="w-4 h-4 text-primary" />
                    <span className="capitalize">{workout.category}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-foreground col-span-2">
                    <Dumbbell className="w-4 h-4 text-primary" />
                    <span className="text-muted-foreground text-xs uppercase tracking-wider">
                      {workout.equipment || 'No Equipment'} • {workout.muscleGroup}
                    </span>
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
            <DialogTitle className="font-serif tracking-wider text-primary">Add Workout Protocol</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Protocol Name *</Label>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="bg-black border-border" placeholder="e.g. Tactical Strength Circuit" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Category</Label>
                <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="strength">Strength</SelectItem>
                    <SelectItem value="cardio">Cardio</SelectItem>
                    <SelectItem value="hiit">HIIT</SelectItem>
                    <SelectItem value="mobility">Mobility</SelectItem>
                    <SelectItem value="endurance">Endurance</SelectItem>
                    <SelectItem value="combat">Combat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Difficulty</Label>
                <Select value={form.difficulty} onValueChange={v => setForm(p => ({ ...p, difficulty: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                    <SelectItem value="Elite">Elite</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Duration (min)</Label>
                <Input type="number" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: Number(e.target.value) }))} className="bg-black border-border" min={5} max={240} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Muscle Group</Label>
                <Input value={form.muscleGroup} onChange={e => setForm(p => ({ ...p, muscleGroup: e.target.value }))} className="bg-black border-border" placeholder="e.g. Full Body" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Equipment</Label>
                <Input value={form.equipment} onChange={e => setForm(p => ({ ...p, equipment: e.target.value }))} className="bg-black border-border" placeholder="e.g. Barbell, Kettlebell" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Description</Label>
                <Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="bg-black border-border resize-none" rows={3} placeholder="Protocol overview and objectives..." />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="border-border">Cancel</Button>
            <Button onClick={handleSave} disabled={createWorkout.isPending || !form.name} className="font-bold tracking-widest uppercase">
              {createWorkout.isPending ? "Adding..." : "Add Protocol"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
