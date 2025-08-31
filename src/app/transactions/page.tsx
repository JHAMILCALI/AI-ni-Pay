import { TransactionManagement } from "@/components/transaction-management"

export default function TransactionsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Transaction History</h1>
          <p className="text-muted-foreground mt-2">View, search, and manage all your payment transactions</p>
        </div>

        <TransactionManagement />
      </div>
    </div>
  )
}
