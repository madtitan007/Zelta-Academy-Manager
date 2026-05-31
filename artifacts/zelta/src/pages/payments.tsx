import { useListTransactions, useGetTransactionSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, DollarSign, FileText, CheckCircle2, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Payments() {
  const { data: transactions, isLoading: txLoading } = useListTransactions();
  const { data: summary, isLoading: summaryLoading } = useGetTransactionSummary();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-serif font-bold tracking-wider text-foreground">Treasury & Payments</h1>
        <Button className="font-bold tracking-widest uppercase">
          <Plus className="w-4 h-4 mr-2" /> Record Payment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard 
          title="Total Revenue" 
          value={`$${summary?.totalRevenue?.toLocaleString() || '0'}`} 
          icon={DollarSign} 
          loading={summaryLoading} 
        />
        <SummaryCard 
          title="Outstanding" 
          value={`$${summary?.outstandingInvoices?.toLocaleString() || '0'}`} 
          icon={FileText} 
          loading={summaryLoading} 
          accent="destructive"
        />
        <SummaryCard 
          title="Paid Invoices" 
          value={summary?.paidCount?.toString() || '0'} 
          icon={CheckCircle2} 
          loading={summaryLoading} 
          accent="success"
        />
        <SummaryCard 
          title="Pending Invoices" 
          value={summary?.pendingCount?.toString() || '0'} 
          icon={Clock} 
          loading={summaryLoading} 
          accent="warning"
        />
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="font-serif tracking-wider">Transaction Ledger</CardTitle>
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
                [1, 2, 3, 4, 5].map(i => (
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
                      <Badge variant="outline" className="border-border text-muted-foreground uppercase tracking-widest text-[10px]">
                        {tx.type}
                      </Badge>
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
                      `}>
                        {tx.status}
                      </Badge>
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
            {loading ? (
              <Skeleton className="h-8 w-24 bg-muted" />
            ) : (
              <p className="text-2xl font-bold text-foreground font-mono">{value}</p>
            )}
          </div>
          <div className={`p-2 bg-muted rounded-md ${accentColors[accent as keyof typeof accentColors].split(' ')[1]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}