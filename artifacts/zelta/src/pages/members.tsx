import { useState } from "react";
import { useListMembers, useDeleteMember, getListMembersQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, UserX } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Members() {
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  
  const queryParams = {
    ...(search && { search }),
    ...(plan !== "all" && { plan }),
    ...(status !== "all" && { status })
  };

  const { data: members, isLoading } = useListMembers(queryParams);
  const deleteMember = useDeleteMember();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this member?")) {
      deleteMember.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });
          toast({ title: "Member deleted" });
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Personnel Directory</h1>
        <Button className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3 border-b border-border/50">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name or email..." 
                className="pl-9 bg-black border-border"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-4">
              <Select value={plan} onValueChange={setPlan}>
                <SelectTrigger className="w-[150px] bg-black border-border">
                  <SelectValue placeholder="All Plans" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  <SelectItem value="Elite">Elite</SelectItem>
                  <SelectItem value="Pro">Pro</SelectItem>
                  <SelectItem value="Starter">Starter</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[150px] bg-black border-border">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="trial">Trial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Name</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Contact</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Plan</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Status</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Sessions</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <TableRow key={i} className="border-border">
                    <TableCell><Skeleton className="h-4 w-[150px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[200px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] bg-muted rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] bg-muted rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[40px] bg-muted ml-auto" /></TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                ))
              ) : members?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No members found.</TableCell>
                </TableRow>
              ) : (
                members?.map(member => (
                  <TableRow key={member.id} className="border-border hover:bg-muted/30">
                    <TableCell className="font-medium text-foreground">{member.name}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{member.email}</span>
                        <span className="text-xs text-muted-foreground">{member.phone || '-'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`
                        ${member.plan === 'Elite' ? 'border-primary text-primary' : ''}
                        ${member.plan === 'Pro' ? 'border-foreground/50 text-foreground' : ''}
                        ${member.plan === 'Starter' ? 'border-muted-foreground text-muted-foreground' : ''}
                      `}>
                        {member.plan}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`
                        ${member.status === 'active' ? 'border-green-500 text-green-500' : ''}
                        ${member.status === 'expired' ? 'border-destructive text-destructive' : ''}
                        ${member.status === 'trial' ? 'border-blue-500 text-blue-500' : ''}
                      `}>
                        {member.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold">{member.sessions}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(member.id)}>
                        <UserX className="w-4 h-4" />
                      </Button>
                    </TableCell>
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