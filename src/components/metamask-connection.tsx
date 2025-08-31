"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Wallet, ExternalLink, AlertCircle, CheckCircle2, Copy } from "lucide-react"
import { useState } from "react"
import { useMetaMask } from "@/hooks/use-metamask"

export function MetaMaskConnection() {
  const { account, isConnecting, error, isInstalled, connect, disconnect } = useMetaMask()
  const [copied, setCopied] = useState(false)

  const copyAddress = () => {
    if (account?.address) {
      navigator.clipboard.writeText(account.address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const openMetaMaskDownload = () => {
    window.open("https://metamask.io/download/", "_blank")
  }

  if (!isInstalled) {
    return (
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-800">
            <Wallet className="w-5 h-5" />
            MetaMask Required
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-orange-700">
            MetaMask wallet is required to process payments. Please install MetaMask to continue.
          </p>
          <Button onClick={openMetaMaskDownload} className="w-full">
            <ExternalLink className="w-4 h-4 mr-2" />
            Install MetaMask
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!account) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Connect Wallet
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Connect your MetaMask wallet to send and receive payments securely.
          </p>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button onClick={connect} disabled={isConnecting} className="w-full">
            {isConnecting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Connecting...
              </div>
            ) : (
              <>
                <Wallet className="w-4 h-4 mr-2" />
                Connect MetaMask
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-secondary/20 bg-secondary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-secondary">
          <CheckCircle2 className="w-5 h-5" />
          Wallet Connected
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 bg-primary/10">
            <AvatarFallback className="text-primary font-medium">
              {account.address.slice(2, 4).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-sm">{formatAddress(account.address)}</p>
              <Button variant="ghost" size="sm" onClick={copyAddress} className="h-6 w-6 p-0">
                <Copy className="w-3 h-3" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{account.balance} ETH</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Network</span>
          <Badge variant="outline" className="text-xs">
            {account.networkName}
          </Badge>
        </div>

        {copied && <p className="text-xs text-secondary text-center">Address copied to clipboard!</p>}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2">
          <Button variant="outline" onClick={disconnect} className="flex-1 bg-transparent">
            Disconnect
          </Button>
          <Button
            variant="outline"
            onClick={() => window.open(`https://etherscan.io/address/${account.address}`, "_blank")}
            className="flex-1"
          >
            <ExternalLink className="w-4 h-4 mr-1" />
            View on Etherscan
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
