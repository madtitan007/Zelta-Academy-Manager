import { useListClasses } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Schedule() {
  const { data: classes, isLoading } = useListClasses();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Training Schedule</h1>
        <Button className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Class
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-7 gap-4">
        {DAYS.map(day => (
          <div key={day} className="space-y-4">
            <h2 className="font-serif font-bold text-center tracking-widest text-primary border-b border-primary/20 pb-2 uppercase">{day}</h2>
            <div className="space-y-3">
              {isLoading ? (
                [1, 2].map(i => (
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
                          <span className="text-[10px] text-muted-foreground uppercase">{c.duration}m</span>
                        </div>
                        <h3 className="font-bold text-foreground mb-1 leading-tight">{c.name}</h3>
                        <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground/30" /> {c.coach}
                        </p>
                        
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] uppercase font-mono tracking-wider text-muted-foreground">
                            <span>Capacity</span>
                            <span className={isFull ? 'text-destructive font-bold' : ''}>{c.booked} / {c.capacity}</span>
                          </div>
                          <Progress value={capacityPercent} className="h-1 bg-muted" indicatorClassName={isFull ? 'bg-destructive' : 'bg-primary'} />
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
              {!isLoading && classes?.filter(c => c.day === day).length === 0 && (
                <div className="text-center text-xs text-muted-foreground p-4 border border-dashed border-border rounded-md">
                  No classes scheduled
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}