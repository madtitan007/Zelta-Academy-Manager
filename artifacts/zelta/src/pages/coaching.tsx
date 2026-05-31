import { useListCoaches } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Star, Users, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Coaching() {
  const { data: coaches, isLoading } = useListCoaches();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Coaching Staff</h1>
        <Button className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Coach
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => (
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
                <div className="flex gap-4 mt-6">
                  <Skeleton className="h-10 flex-1 bg-muted rounded-md" />
                  <Skeleton className="h-10 flex-1 bg-muted rounded-md" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          coaches?.map(coach => (
            <Card key={coach.id} className="bg-card border-border border-t-2 border-t-transparent hover:border-t-primary transition-all overflow-hidden group">
              <div className="h-24 bg-gradient-to-b from-muted to-card border-b border-border/50 relative">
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
                    <Badge key={i} variant="outline" className="border-border text-muted-foreground uppercase text-[10px] tracking-wider">
                      {spec}
                    </Badge>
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
    </div>
  );
}