"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Copy,
  ExternalLink,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react"
import { useState } from "react"
import type { Transaction } from "@/lib/transaction-manager"

interface TransactionDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: Transaction | null
}

export function TransactionDetailsDialog({ open, onOpenChange, transaction }: TransactionDetailsDialogProps) {
  const [copied, setCopied] = useState(false)

  if (!transaction) return null

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />
      case "cancelled":
        return <AlertCircle className="w-4 h-4 text-gray-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "failed":
        return "bg-red-100 text-red-800 border-red-200"
      case "cancelled":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {transaction.type === "sent" ? (
              <ArrowUpRight className="w-5 h-5 text-orange-600" />
            ) : (
              <ArrowDownLeft className="w-5 h-5 text-green-600" />
            )}
            Transaction Details
          </DialogTitle>
          <DialogDescription>
            {transaction.type === "sent" ? "Payment sent" : "Payment received"} •{" "}
            {transaction.timestamp.toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <Badge className={`${getStatusColor(transaction.status)} flex items-center gap-1`}>
              {getStatusIcon(transaction.status)}
              {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
            </Badge>
          </div>

          <Separator />

          {/* Amount */}
          <div className="text-center py-4">
            <div className="text-3xl font-bold">
              {transaction.type === "sent" ? "-" : "+"}
              {transaction.amount} {transaction.currency}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              ≈ $
              {(
                transaction.amount *
                (transaction.currency === "ETH" ? 2000 : transaction.currency === "BTC" ? 45000 : 1)
              ).toLocaleString()}
            </div>
          </div>

          <Separator />

          {/* Participants */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">From</span>
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarImage src={transaction.type === "sent" ? "/diverse-user-avatars.png" : transaction.avatar} />
                  <AvatarFallback className="text-xs">
                    {transaction.sender
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{transaction.sender}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">To</span>
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarImage
                    src={transaction.type === "received" ? "/diverse-user-avatars.png" : transaction.avatar}
                  />
                  <AvatarFallback className="text-xs">
                    {transaction.recipient
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{transaction.recipient}</span>
              </div>
            </div>
          </div>

          {transaction.note && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Note</span>
                <span className="text-sm font-medium">{transaction.note}</span>
              </div>
            </>
          )}

          <Separator />

          {/* Fees */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Network Fee</span>
              <span className="text-sm">
                {transaction.networkFee} {transaction.currency}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Service Fee</span>
              <span className="text-sm">
                {transaction.serviceFee} {transaction.currency}
              </span>
            </div>
          </div>

          {/* Blockchain Details */}
          {transaction.txHash && (
            <>
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Transaction Hash</span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(transaction.txHash!)}
                      className="h-6 px-2"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`https://etherscan.io/tx/${transaction.txHash}`, "_blank")}
                      className="h-6 px-2"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground font-mono break-all">{transaction.txHash}</div>

                {transaction.blockNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Block Number</span>
                    <span className="text-sm font-mono">{transaction.blockNumber.toLocaleString()}</span>
                  </div>
                )}

                {transaction.confirmations && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Confirmations</span>
                    <span className="text-sm">{transaction.confirmations}</span>
                  </div>
                )}
              </div>
            </>
          )}

          {copied && <div className="text-center text-sm text-green-600">Copied to clipboard!</div>}
        </div>
      </DialogContent>
    </Dialog>
  )
}
