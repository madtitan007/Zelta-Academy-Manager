import { useState } from "react";
import {
  useListMembers, useCreateMember, useUpdateMember, useDeleteMember,
  getListMembersQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, UserX, Pencil } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const EMPTY_FORM = { name: "", email: "", phone: "", plan: "Starter", status: "active", notes: "" };

export default function Members() {
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const queryParams = {
    ...(search && { search }),
    ...(plan !== "all" && { plan }),
    ...(status !== "all" && { status })
  };

  const { data: members, isLoading } = useListMembers(queryParams);
  const createMember = useCreateMember();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListMembersQueryKey() });

  const openAdd = () => { setEditTarget(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (m: any) => {
    setEditTarget(m);
    setForm({ name: m.name, email: m.email, phone: m.phone || "", plan: m.plan, status: m.status, notes: m.notes || "" });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.email) return;
    if (editTarget) {
      updateMember.mutate({ id: editTarget.id, data: form }, {
        onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Member updated" }); }
      });
    } else {
      createMember.mutate({ data: form }, {
        onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Member enlisted" }); }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this member?")) return;
    deleteMember.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Member removed" }); } });
  };

  const isPending = createMember.isPending || updateMember.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Personnel Directory</h1>
        <Button onClick={openAdd} className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3 border-b border-border/50">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by name or email..." className="pl-9 bg-black border-border"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-4">
              <Select value={plan} onValueChange={setPlan}>
                <SelectTrigger className="w-[150px] bg-black border-border"><SelectValue placeholder="All Plans" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Plans</SelectItem>
                  <SelectItem value="Elite">Elite</SelectItem>
                  <SelectItem value="Pro">Pro</SelectItem>
                  <SelectItem value="Starter">Starter</SelectItem>
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-[150px] bg-black border-border"><SelectValue placeholder="All Statuses" /></SelectTrigger>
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
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [1,2,3,4,5].map(i => (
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
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No members found.</TableCell></TableRow>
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
                      `}>{member.plan}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`
                        ${member.status === 'active' ? 'border-green-500 text-green-500' : ''}
                        ${member.status === 'expired' ? 'border-destructive text-destructive' : ''}
                        ${member.status === 'trial' ? 'border-blue-500 text-blue-500' : ''}
                      `}>{member.status.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold">{member.sessions}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => openEdit(member)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(member.id)}>
                          <UserX className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif tracking-wider text-primary">
              {editTarget ? "Edit Member" : "Enlist New Member"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Full Name *</Label>
                <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="bg-black border-border" placeholder="Marcus Johnson" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Email *</Label>
                <Input value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} className="bg-black border-border" placeholder="marcus@email.com" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Phone</Label>
                <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} className="bg-black border-border" placeholder="(626) 000-0000" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Plan</Label>
                <Select value={form.plan} onValueChange={v => setForm(p => ({ ...p, plan: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Starter">Starter — $49/mo</SelectItem>
                    <SelectItem value="Pro">Pro — $99/mo</SelectItem>
                    <SelectItem value="Elite">Elite — $149/mo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="trial">Trial</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="bg-black border-border resize-none" rows={2} placeholder="Optional notes..." />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="border-border">Cancel</Button>
            <Button onClick={handleSave} disabled={isPending || !form.name || !form.email} className="font-bold tracking-widest uppercase">
              {isPending ? "Saving..." : editTarget ? "Update Member" : "Enlist Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
