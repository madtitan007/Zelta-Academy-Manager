import { useGetAnalyticsSummary, useGetTopClasses, useGetAcquisitionSources, useGetRevenueChart } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, Users, Target, Activity } from "lucide-react";

const PIE_COLORS = ["hsl(43, 58%, 56%)", "hsl(0, 0%, 30%)", "hsl(0, 0%, 20%)", "hsl(0, 0%, 10%)"];

export default function Analytics() {
  const { data: summary, isLoading: summaryLoading } = useGetAnalyticsSummary();
  const { data: topClasses, isLoading: classesLoading } = useGetTopClasses();
  const { data: sources, isLoading: sourcesLoading } = useGetAcquisitionSources();
  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueChart();

  const formattedRevenueData = revenueData?.labels.map((label, i) => ({
    name: label,
    total: revenueData.values[i]
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Intelligence & Analytics</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard 
          title="Monthly Recurring Revenue" 
          value={`$${summary?.mrr?.toLocaleString() || '0'}`} 
          icon={TrendingUp} 
          loading={summaryLoading} 
        />
        <MetricCard 
          title="Churn Rate" 
          value={`${summary?.churnRate?.toFixed(1) || '0'}%`} 
          icon={Activity} 
          loading={summaryLoading} 
          inverse
        />
        <MetricCard 
          title="Lifetime Value (LTV)" 
          value={`$${summary?.ltv?.toLocaleString() || '0'}`} 
          icon={Target} 
          loading={summaryLoading} 
        />
        <MetricCard 
          title="Acquisition Cost (CAC)" 
          value={`$${summary?.cac?.toLocaleString() || '0'}`} 
          icon={Users} 
          loading={summaryLoading} 
          inverse
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Revenue Growth</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {revenueLoading ? <Skeleton className="w-full h-full bg-muted" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={formattedRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Acquisition Sources</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {sourcesLoading ? <Skeleton className="w-full h-full bg-muted" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sources}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="count"
                    nameKey="source"
                  >
                    {sources?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                    formatter={(value, name, props) => [`${value} (${props.payload.percentage}%)`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Top Performing Protocols</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Protocol Name</TableHead>
                  <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Attendance Rate</TableHead>
                  <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Total Bookings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classesLoading ? (
                  [1, 2, 3].map(i => (
                    <TableRow key={i} className="border-border">
                      <TableCell><Skeleton className="h-4 w-[200px] bg-muted" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-[60px] bg-muted ml-auto" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-[60px] bg-muted ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : (
                  topClasses?.map((c, i) => (
                    <TableRow key={i} className="border-border hover:bg-muted/30">
                      <TableCell className="font-medium text-foreground">{c.name}</TableCell>
                      <TableCell className="text-right font-mono">
                        <span className={c.attendanceRate > 85 ? "text-primary" : "text-foreground"}>
                          {c.attendanceRate}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">{c.totalBookings}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, loading, inverse = false }: any) {
  return (
    <Card className="bg-card border-border overflow-hidden group hover:border-primary/30 transition-colors">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold w-2/3">{title}</p>
          <div className="text-muted-foreground/50 group-hover:text-primary transition-colors">
            <Icon className="w-5 h-5" />
          </div>
        </div>
        {loading ? (
          <Skeleton className="h-8 w-24 bg-muted" />
        ) : (
          <p className={`text-3xl font-bold font-mono tracking-tight ${inverse && parseFloat(value.replace(/[^0-9.-]+/g,"")) > 10 ? 'text-destructive' : 'text-foreground'}`}>
            {value}
          </p>
        )}
      </CardContent>
    </Card>
  );
}