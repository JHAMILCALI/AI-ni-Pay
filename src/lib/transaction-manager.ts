export interface Transaction {
  id: string
  type: "sent" | "received"
  recipient: string
  sender: string
  amount: number
  currency: string
  status: "pending" | "completed" | "failed" | "cancelled"
  timestamp: Date
  txHash?: string
  note?: string
  networkFee: number
  serviceFee: number
  blockNumber?: number
  confirmations?: number
  avatar?: string
}

export interface TransactionFilter {
  type?: "sent" | "received" | "all"
  status?: "pending" | "completed" | "failed" | "cancelled" | "all"
  currency?: string | "all"
  dateRange?: {
    from: Date
    to: Date
  }
  searchQuery?: string
}

// Mock transaction data - in real app this would come from blockchain/database
const mockTransactions: Transaction[] = [
  {
    id: "tx_001",
    type: "sent",
    recipient: "José Martinez",
    sender: "You",
    amount: 25.0,
    currency: "USDT",
    status: "completed",
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    txHash: "0x1234567890abcdef1234567890abcdef12345678",
    note: "Dinner payment",
    networkFee: 2.5,
    serviceFee: 1.0,
    blockNumber: 18500123,
    confirmations: 12,
    avatar: "https://i.pravatar.cc/150?u=a2",
  },
  {
    id: "tx_002",
    type: "received",
    recipient: "You",
    sender: "Sarah Chen",
    amount: 0.05,
    currency: "ETH",
    status: "completed",
    timestamp: new Date(Date.now() - 60 * 60 * 1000),
    txHash: "0xabcdef1234567890abcdef1234567890abcdef12",
    networkFee: 0.002,
    serviceFee: 0.001,
    blockNumber: 18500100,
    confirmations: 35,
    avatar: "https://i.pravatar.cc/150?u=a1",
  },
  {
    id: "tx_003",
    type: "sent",
    recipient: "Mom",
    sender: "You",
    amount: 100.0,
    currency: "USDT",
    status: "pending",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    txHash: "0x9876543210fedcba9876543210fedcba98765432",
    note: "Monthly allowance",
    networkFee: 2.5,
    serviceFee: 1.0,
    confirmations: 2,
    avatar: "https://i.pravatar.cc/150?u=a3",
  },
  {
    id: "tx_004",
    type: "sent",
    recipient: "John Smith",
    sender: "You",
    amount: 50.0,
    currency: "USDC",
    status: "failed",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    note: "Refund payment",
    networkFee: 2.5,
    serviceFee: 1.0,
    avatar: "https://i.pravatar.cc/150?u=a32",
  },
  {
    id: "tx_005",
    type: "received",
    recipient: "You",
    sender: "Maria Rodriguez",
    amount: 75.5,
    currency: "USDT",
    status: "completed",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    txHash: "0xfedcba0987654321fedcba0987654321fedcba09",
    note: "Freelance work payment",
    networkFee: 2.5,
    serviceFee: 1.0,
    blockNumber: 18499800,
    confirmations: 150,
    avatar: "https://i.pravatar.cc/150?u=a12",
  },
]

export class TransactionManager {
  static getTransactions(filter?: TransactionFilter): Transaction[] {
    let filtered = [...mockTransactions]

    if (filter) {
      if (filter.type && filter.type !== "all") {
        filtered = filtered.filter((tx) => tx.type === filter.type)
      }

      if (filter.status && filter.status !== "all") {
        filtered = filtered.filter((tx) => tx.status === filter.status)
      }

      if (filter.currency && filter.currency !== "all") {
        filtered = filtered.filter((tx) => tx.currency === filter.currency)
      }

      if (filter.dateRange) {
        filtered = filtered.filter(
          (tx) => tx.timestamp >= filter.dateRange!.from && tx.timestamp <= filter.dateRange!.to,
        )
      }

      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase()
        filtered = filtered.filter(
          (tx) =>
            tx.recipient.toLowerCase().includes(query) ||
            tx.sender.toLowerCase().includes(query) ||
            tx.note?.toLowerCase().includes(query) ||
            tx.txHash?.toLowerCase().includes(query),
        )
      }
    }

    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  static getTransactionById(id: string): Transaction | undefined {
    return mockTransactions.find((tx) => tx.id === id)
  }

  static getTransactionStats() {
    const total = mockTransactions.length
    const completed = mockTransactions.filter((tx) => tx.status === "completed").length
    const pending = mockTransactions.filter((tx) => tx.status === "pending").length
    const failed = mockTransactions.filter((tx) => tx.status === "failed").length

    const totalSent = mockTransactions
      .filter((tx) => tx.type === "sent" && tx.status === "completed")
      .reduce((sum, tx) => sum + tx.amount, 0)

    const totalReceived = mockTransactions
      .filter((tx) => tx.type === "received" && tx.status === "completed")
      .reduce((sum, tx) => sum + tx.amount, 0)

    return {
      total,
      completed,
      pending,
      failed,
      totalSent,
      totalReceived,
    }
  }

  static exportTransactions(format: "csv" | "json" = "csv"): string {
    const transactions = this.getTransactions()

    if (format === "json") {
      return JSON.stringify(transactions, null, 2)
    }

    // CSV format
    const headers = ["ID", "Type", "Recipient", "Amount", "Currency", "Status", "Date", "TX Hash", "Note"]
    const rows = transactions.map((tx) => [
      tx.id,
      tx.type,
      tx.recipient,
      tx.amount.toString(),
      tx.currency,
      tx.status,
      tx.timestamp.toISOString(),
      tx.txHash || "",
      tx.note || "",
    ])

    return [headers, ...rows].map((row) => row.join(",")).join("\n")
  }
}
