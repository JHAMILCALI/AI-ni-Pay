"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, Clock, ArrowRight, AlertTriangle, CheckCircle2, Wallet } from "lucide-react"
import { useState, useEffect } from "react"
import { useMetaMask } from "@/hooks/use-metamask"
import { IdentityVerificationDialog } from "./identity-verification-dialog"
import type { ParsedPayment } from "@/lib/natural-language-parser"

interface PaymentConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment: ParsedPayment | null
  onConfirm: () => void
  onCancel: () => void
}

interface TransactionFees {
  networkFee: number
  serviceFee: number
  total: number
  currency: string
}

export function PaymentConfirmationDialog({
  open,
  onOpenChange,
  payment,
  onConfirm,
  onCancel,
}: PaymentConfirmationDialogProps) {
  const [validationComplete, setValidationComplete] = useState(false)
  const [fees, setFees] = useState<TransactionFees | null>(null)
  const [isProcessingTransaction, setIsProcessingTransaction] = useState(false)
  const [showIdentityVerification, setShowIdentityVerification] = useState(false)

  const { account, connect, sendTransaction, error: metaMaskError } = useMetaMask()

  // Calculate transaction fees based on currency
  useEffect(() => {
    if (payment && payment.isValid) {
      const calculateFees = () => {
        let networkFee = 0
        let serviceFee = 0

        switch (payment.currency) {
          case "ETH":
            networkFee = 0.002 // ETH gas fee
            serviceFee = 0.001 // Service fee
            break
          case "USDT":
          case "USDC":
            networkFee = 2.5 // USDT/USDC network fee
            serviceFee = 1.0 // Service fee
            break
          case "BTC":
            networkFee = 0.0001 // BTC network fee
            serviceFee = 0.00005 // Service fee
            break
          default:
            networkFee = 1.0
            serviceFee = 0.5
        }

        setFees({
          networkFee,
          serviceFee,
          total: networkFee + serviceFee,
          currency: payment.currency,
        })
      }

      calculateFees()
    }
  }, [payment])

  useEffect(() => {
    if (open && payment?.isValid) {
      setValidationComplete(false)
      // Start identity verification process
      setTimeout(() => {
        setShowIdentityVerification(true)
      }, 500)
    }
  }, [open, payment])

  const handleIdentityVerificationComplete = (success: boolean) => {
    setShowIdentityVerification(false)
    setValidationComplete(success)
  }

  const handleConfirm = async () => {
    if (!validationComplete) return

    if (!account) {
      // If not connected, try to connect first
      await connect()
      return
    }

    setIsProcessingTransaction(true)

    try {
      // In a real app, you would resolve the recipient address from the database
      const recipientAddress = "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87" // Mock address

      // Convert amount to wei (for ETH) or appropriate units
      const value = payment!.amount.toString()

      // Send transaction through MetaMask
      const txHash = await sendTransaction(recipientAddress, value)

      console.log("Transaction sent:", txHash)

      // Call the original onConfirm to handle success
      onConfirm()
    } catch (error) {
      console.error("Transaction failed:", error)
      // Error is handled by the useMetaMask hook
    } finally {
      setIsProcessingTransaction(false)
    }
  }

  const handleCancel = () => {
    setValidationComplete(false)
    setIsProcessingTransaction(false)
    setShowIdentityVerification(false)
    onCancel()
  }

  if (!payment || !payment.isValid) return null

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Confirm Payment
            </DialogTitle>
            <DialogDescription>Review your payment details and confirm the transaction</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Alert
              className={`${!validationComplete ? "border-yellow-500/50 bg-yellow-50" : "border-secondary/50 bg-secondary/10"}`}
            >
              <div className="flex items-center gap-2">
                {!validationComplete ? (
                  <>
                    <div className="w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm font-medium text-yellow-700">Identity verification required</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-secondary" />
                    <span className="text-sm font-medium text-secondary">Identity verified successfully</span>
                  </>
                )}
              </div>
            </Alert>

            {/* MetaMask Connection Status */}
            {!account && (
              <Alert className="border-orange-500/50 bg-orange-50">
                <Wallet className="h-4 w-4 text-orange-600" />
                <AlertDescription className="text-orange-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">MetaMask wallet required</span>
                    <Button variant="outline" size="sm" onClick={connect} className="ml-2 bg-transparent">
                      Connect
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {account && (
              <Alert className="border-secondary/50 bg-secondary/10">
                <CheckCircle2 className="h-4 w-4 text-secondary" />
                <AlertDescription className="text-secondary">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Wallet connected: {account.address.slice(0, 6)}...{account.address.slice(-4)}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {account.networkName}
                    </Badge>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {metaMaskError && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{metaMaskError}</AlertDescription>
              </Alert>
            )}

            {/* Payment Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">From</span>
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs">You</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">Your Wallet</span>
                </div>
              </div>

              <div className="flex items-center justify-center py-2">
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">To</span>
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback className="text-xs">
                      {payment.recipient
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{payment.recipient}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Amount</span>
                  <div className="text-right">
                    <div className="font-medium">
                      {payment.amount} {payment.currency}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ≈ $
                      {(
                        payment.amount * (payment.currency === "ETH" ? 2000 : payment.currency === "BTC" ? 45000 : 1)
                      ).toLocaleString()}
                    </div>
                  </div>
                </div>

                {payment.note && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Note</span>
                    <Badge variant="outline" className="text-xs">
                      {payment.note}
                    </Badge>
                  </div>
                )}

                {fees && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Network Fee</span>
                      <span className="text-sm">
                        {fees.networkFee} {fees.currency}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Service Fee</span>
                      <span className="text-sm">
                        {fees.serviceFee} {fees.currency}
                      </span>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between font-medium">
                      <span className="text-sm">Total Cost</span>
                      <span className="text-sm">
                        {(payment.amount + fees.total).toFixed(6)} {fees.currency}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Security Notice */}
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription className="text-xs">
                This transaction will be processed on the blockchain and cannot be reversed. Please verify all details
                carefully.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="flex-1 bg-transparent"
              disabled={isProcessingTransaction}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!validationComplete || isProcessingTransaction}
              className="flex-1"
            >
              {isProcessingTransaction ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Processing...
                </div>
              ) : !account ? (
                "Connect Wallet"
              ) : !validationComplete ? (
                "Verify Identity"
              ) : (
                "Confirm Payment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <IdentityVerificationDialog
        open={showIdentityVerification}
        onOpenChange={setShowIdentityVerification}
        payment={payment}
        onVerificationComplete={handleIdentityVerificationComplete}
      />
    </>
  )
}
