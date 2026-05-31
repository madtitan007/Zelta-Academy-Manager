import { useListWorkouts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Dumbbell, Clock, Flame } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Workouts() {
  const { data: workouts, isLoading } = useListWorkouts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Exercise Arsenal</h1>
        <Button className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Protocol
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4 bg-muted" />
                <Skeleton className="h-4 w-full bg-muted" />
                <Skeleton className="h-4 w-5/6 bg-muted" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-6 w-20 bg-muted rounded-full" />
                  <Skeleton className="h-6 w-20 bg-muted rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          workouts?.map(workout => (
            <Card key={workout.id} className="bg-card border-border hover:border-primary/50 transition-colors flex flex-col">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-xl text-foreground font-serif tracking-wide">{workout.name}</h3>
                  <Badge variant="outline" className={`
                    ${workout.difficulty === 'Elite' ? 'border-primary text-primary' : ''}
                    ${workout.difficulty === 'Advanced' ? 'border-destructive text-destructive' : ''}
                    ${workout.difficulty === 'Intermediate' ? 'border-yellow-500 text-yellow-500' : ''}
                    ${workout.difficulty === 'Beginner' ? 'border-green-500 text-green-500' : ''}
                    uppercase tracking-widest text-[10px]
                  `}>
                    {workout.difficulty}
                  </Badge>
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
    </div>
  );
}