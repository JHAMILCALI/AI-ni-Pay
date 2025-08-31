"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, TrendingUp } from "lucide-react"
import { useState } from "react"

export function WalletBalance() {
  const [showBalance, setShowBalance] = useState(true)

  return (
    <Card className="bg-white border-border">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">Total Balance</CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setShowBalance(!showBalance)}>
          {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{showBalance ? "$12,847.32" : "••••••"}</div>
        <div className="flex items-center text-sm text-secondary mt-1">
          <TrendingUp className="w-4 h-4 mr-1" />
          +2.5% from last week
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">USDT</span>
            <span className="font-medium">{showBalance ? "8,500.00" : "••••••"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">ETH</span>
            <span className="font-medium">{showBalance ? "2.45" : "••••••"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">BTC</span>
            <span className="font-medium">{showBalance ? "0.12" : "••••••"}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
