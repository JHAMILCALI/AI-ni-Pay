"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ArrowUpRight, ArrowDownLeft, Clock, MoreHorizontal } from "lucide-react"
import { useState } from "react"
import { TransactionManager, type Transaction } from "@/lib/transaction-manager"
import { TransactionDetailsDialog } from "./transaction-details-dialog"

export function RecentTransactions() {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const transactions = TransactionManager.getTransactions().slice(0, 3) // Show only recent 3

  const handleTransactionClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction)
    setShowDetails(true)
  }

  const formatTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`

    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours}h ago`

    return `${Math.floor(diffInHours / 24)}d ago`
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => handleTransactionClick(tx)}
            >
              <div className="relative">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={tx.avatar || "/placeholder.svg"} />
                  <AvatarFallback>
                    {(tx.type === "sent" ? tx.recipient : tx.sender)
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center ${
                    tx.type === "sent" ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"
                  }`}
                >
                  {tx.type === "sent" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm truncate">{tx.type === "sent" ? tx.recipient : tx.sender}</p>
                  <p className="font-medium text-sm">
                    {tx.type === "sent" ? "-" : "+"}
                    {tx.amount} {tx.currency}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {formatTimeAgo(tx.timestamp)}
                  </div>
                  <Badge
                    variant={
                      tx.status === "completed" ? "default" : tx.status === "pending" ? "secondary" : "destructive"
                    }
                    className="text-xs"
                  >
                    {tx.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <TransactionDetailsDialog open={showDetails} onOpenChange={setShowDetails} transaction={selectedTransaction} />
    </>
  )
}
