import { useGetDashboardStats, useGetRevenueChart, useGetAttendanceChart, useGetMembershipDistribution, useGetRecentActivity } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, Activity, TrendingUp, CalendarCheck, UserPlus } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const PIE_COLORS = ["hsl(43, 58%, 56%)", "hsl(43, 68%, 72%)", "hsl(0, 0%, 15%)"];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueChart();
  const { data: attendanceData, isLoading: attendanceLoading } = useGetAttendanceChart();
  const { data: distributionData, isLoading: distributionLoading } = useGetMembershipDistribution();
  const { data: activityData, isLoading: activityLoading } = useGetRecentActivity();

  const formattedRevenueData = revenueData?.labels.map((label, i) => ({
    name: label,
    total: revenueData.values[i]
  })) || [];

  const formattedAttendanceData = attendanceData?.labels.map((label, i) => ({
    name: label,
    total: attendanceData.values[i]
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Mission Control</h1>
        <div className="text-sm font-mono text-primary bg-primary/10 px-3 py-1 border border-primary/20 rounded-md">
          {format(new Date(), "MMM dd, yyyy | HH:mm")}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Total Members" value={stats?.totalMembers} icon={Users} loading={statsLoading} />
        <StatCard title="Active Today" value={stats?.activeToday} icon={Activity} loading={statsLoading} />
        <StatCard title="Monthly Revenue" value={`$${stats?.monthlyRevenue?.toLocaleString()}`} icon={DollarSign} loading={statsLoading} />
        <StatCard title="Classes This Week" value={stats?.classesThisWeek} icon={CalendarCheck} loading={statsLoading} />
        <StatCard title="New Signups" value={stats?.newSignups} icon={UserPlus} loading={statsLoading} />
        <StatCard title="Retention Rate" value={`${stats?.retentionRate}%`} icon={TrendingUp} loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="xl:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Revenue Trajectory</CardTitle>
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

        {/* Membership Distribution */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex flex-col items-center justify-center">
            {distributionLoading ? <Skeleton className="w-full h-full bg-muted" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="plan"
                  >
                    {distributionData?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="flex gap-4 mt-4 w-full justify-center">
              {distributionData?.map((entry, index) => (
                <div key={entry.plan} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></div>
                  <span className="text-muted-foreground uppercase tracking-wider">{entry.plan}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attendance Chart */}
        <Card className="xl:col-span-2 border-border bg-card">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Daily Attendance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {attendanceLoading ? <Skeleton className="w-full h-full bg-muted" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedAttendanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}
                  />
                  <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--background))", stroke: "hsl(var(--primary))" }} activeDot={{ r: 6, fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border bg-card flex flex-col">
          <CardHeader>
            <CardTitle className="font-serif tracking-wider text-lg">Live Feed</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {activityLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="w-full h-12 bg-muted" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {activityData?.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.memberName}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                      <p className="text-xs text-muted-foreground/50 mt-1 font-mono">{format(new Date(item.timestamp), "HH:mm")}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, loading }: { title: string, value?: string | number, icon: any, loading: boolean }) {
  return (
    <Card className="bg-card border-border border-t-2 border-t-primary overflow-hidden relative group">
      <div className="absolute inset-0 bg-primary/5 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300"></div>
      <CardContent className="p-6 relative z-10">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-24 bg-muted" />
            ) : (
              <p className="text-2xl font-bold text-foreground font-mono">{value}</p>
            )}
          </div>
          <div className="p-2 bg-primary/10 rounded-md border border-primary/20 text-primary">
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}