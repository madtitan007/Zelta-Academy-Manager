import { useListNutritionEntries, useGetDailyNutritionTotals } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Nutrition() {
  const { data: entries, isLoading: entriesLoading } = useListNutritionEntries();
  const { data: totals, isLoading: totalsLoading } = useGetDailyNutritionTotals();

  const MACRO_GOALS = {
    calories: 3200,
    protein: 220,
    carbs: 350,
    fats: 90
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Fuel Tracking</h1>
        <Button className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Log Meal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MacroCard 
          title="Calories" 
          current={totals?.calories || 0} 
          goal={MACRO_GOALS.calories} 
          unit="kcal" 
          color="bg-primary" 
          loading={totalsLoading} 
        />
        <MacroCard 
          title="Protein" 
          current={totals?.protein || 0} 
          goal={MACRO_GOALS.protein} 
          unit="g" 
          color="bg-blue-500" 
          loading={totalsLoading} 
        />
        <MacroCard 
          title="Carbohydrates" 
          current={totals?.carbs || 0} 
          goal={MACRO_GOALS.carbs} 
          unit="g" 
          color="bg-green-500" 
          loading={totalsLoading} 
        />
        <MacroCard 
          title="Fats" 
          current={totals?.fats || 0} 
          goal={MACRO_GOALS.fats} 
          unit="g" 
          color="bg-yellow-500" 
          loading={totalsLoading} 
        />
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-serif tracking-wider">Today's Consumption Ledger</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Time</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Meal/Protocol</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Calories</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Protein</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Carbs</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Fats</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entriesLoading ? (
                [1, 2, 3].map(i => (
                  <TableRow key={i} className="border-border">
                    <TableCell><Skeleton className="h-4 w-[60px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[150px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[60px] bg-muted ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[60px] bg-muted ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[60px] bg-muted ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[60px] bg-muted ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : entries?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No entries logged today.</TableCell>
                </TableRow>
              ) : (
                entries?.map(entry => (
                  <TableRow key={entry.id} className="border-border hover:bg-muted/30">
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {format(new Date(entry.date), "HH:mm")}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{entry.meal}</TableCell>
                    <TableCell className="text-right font-mono text-foreground font-bold">{entry.calories}</TableCell>
                    <TableCell className="text-right font-mono text-blue-500">{entry.protein}g</TableCell>
                    <TableCell className="text-right font-mono text-green-500">{entry.carbs}g</TableCell>
                    <TableCell className="text-right font-mono text-yellow-500">{entry.fats}g</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function MacroCard({ title, current, goal, unit, color, loading }: any) {
  const percent = Math.min(100, Math.round((current / goal) * 100));
  
  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardContent className="p-5">
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-2">{title}</p>
        
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-24 bg-muted" />
            <Skeleton className="h-2 w-full bg-muted" />
          </div>
        ) : (
          <div>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-2xl font-bold text-foreground font-mono">{current}</span>
              <span className="text-sm text-muted-foreground font-mono">/ {goal}{unit}</span>
            </div>
            <Progress value={percent} className="h-1.5 bg-muted" indicatorClassName={color} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}