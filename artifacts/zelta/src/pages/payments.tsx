import { useState } from "react";
import {
  useListTransactions, useGetTransactionSummary, useCreateTransaction,
  getListTransactionsQueryKey, getGetTransactionSummaryQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, DollarSign, FileText, CheckCircle2, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const EMPTY_FORM = {
  memberName: "", description: "", amount: "" as string | number,
  type: "membership", status: "paid", date: new Date().toISOString().split("T")[0]
};

export default function Payments() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: transactions, isLoading: txLoading } = useListTransactions();
  const { data: summary, isLoading: summaryLoading } = useGetTransactionSummary();
  const createTransaction = useCreateTransaction();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetTransactionSummaryQueryKey() });
  };

  const openAdd = () => { setForm(EMPTY_FORM); setModalOpen(true); };

  const handleSave = () => {
    if (!form.description || !form.amount) return;
    createTransaction.mutate({
      data: {
        description: form.description,
        amount: Number(form.amount),
        type: form.type,
        status: form.status,
        date: form.date || new Date().toISOString()
      }
    }, {
      onSuccess: () => { invalidate(); setModalOpen(false); toast({ title: "Transaction recorded" }); }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Treasury & Payments</h1>
        <Button onClick={openAdd} className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Record Payment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard title="Total Revenue" value={`$${summary?.totalRevenue?.toLocaleString() || '0'}`} icon={DollarSign} loading={summaryLoading} />
        <SummaryCard title="Outstanding" value={`$${summary?.outstandingInvoices?.toLocaleString() || '0'}`} icon={FileText} loading={summaryLoading} accent="destructive" />
        <SummaryCard title="Paid Invoices" value={summary?.paidCount?.toString() || '0'} icon={CheckCircle2} loading={summaryLoading} accent="success" />
        <SummaryCard title="Pending Invoices" value={summary?.pendingCount?.toString() || '0'} icon={Clock} loading={summaryLoading} accent="warning" />
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="font-serif tracking-wider">Transaction Ledger</CardTitle>
            <Button variant="outline" size="sm" onClick={openAdd} className="border-border text-xs uppercase tracking-widest">
              <Plus className="w-3 h-3 mr-1" /> New
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Date</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Member</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Description</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs">Type</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Amount</TableHead>
                <TableHead className="font-serif tracking-wider text-muted-foreground uppercase text-xs text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {txLoading ? (
                [1,2,3,4,5].map(i => (
                  <TableRow key={i} className="border-border">
                    <TableCell><Skeleton className="h-4 w-[100px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[150px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[200px] bg-muted" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] bg-muted rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px] bg-muted ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] bg-muted rounded-full ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : transactions?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No transactions found.</TableCell>
                </TableRow>
              ) : (
                transactions?.map(tx => (
                  <TableRow key={tx.id} className="border-border hover:bg-muted/30">
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {format(new Date(tx.date), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">{tx.memberName || 'N/A'}</TableCell>
                    <TableCell>{tx.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-border text-muted-foreground uppercase tracking-widest text-[10px]">{tx.type}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-foreground">
                      ${tx.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className={`
                        ${tx.status === 'paid' ? 'border-green-500 text-green-500' : ''}
                        ${tx.status === 'pending' ? 'border-yellow-500 text-yellow-500' : ''}
                        ${tx.status === 'overdue' ? 'border-destructive text-destructive' : ''}
                        uppercase tracking-widest text-[10px]
                      `}>{tx.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif tracking-wider text-primary">Record Transaction</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Description *</Label>
              <Input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="bg-black border-border" placeholder="e.g. Elite Membership — June 2026" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Member Name</Label>
              <Input value={form.memberName} onChange={e => setForm(p => ({ ...p, memberName: e.target.value }))} className="bg-black border-border" placeholder="Optional" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Amount ($) *</Label>
                <Input type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className="bg-black border-border" min={0} step={0.01} placeholder="149.00" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Date</Label>
                <Input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="bg-black border-border" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Type</Label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="membership">Membership</SelectItem>
                    <SelectItem value="session">Session</SelectItem>
                    <SelectItem value="product">Product</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger className="bg-black border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} className="border-border">Cancel</Button>
            <Button onClick={handleSave} disabled={createTransaction.isPending || !form.description || !form.amount} className="font-bold tracking-widest uppercase">
              {createTransaction.isPending ? "Recording..." : "Record Transaction"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, loading, accent = "primary" }: any) {
  const accentColors = {
    primary: "border-t-primary text-primary",
    destructive: "border-t-destructive text-destructive",
    success: "border-t-green-500 text-green-500",
    warning: "border-t-yellow-500 text-yellow-500",
  };
  return (
    <Card className={`bg-card border-border border-t-2 ${accentColors[accent as keyof typeof accentColors].split(' ')[0]} overflow-hidden`}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{title}</p>
            {loading ? <Skeleton className="h-8 w-24 bg-muted" /> : <p className="text-2xl font-bold text-foreground font-mono">{value}</p>}
          </div>
          <div className={`p-2 bg-muted rounded-md ${accentColors[accent as keyof typeof accentColors].split(' ')[1]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
