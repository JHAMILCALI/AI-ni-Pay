"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Shield,
  Fingerprint,
  Smartphone,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Camera,
} from "lucide-react"
import { useState, useEffect } from "react"
import { useIdentityVerification } from "@/hooks/use-identity-verification"
import type { ParsedPayment } from "@/lib/natural-language-parser"

interface IdentityVerificationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment: ParsedPayment | null
  onVerificationComplete: (success: boolean) => void
}

export function IdentityVerificationDialog({
  open,
  onOpenChange,
  payment,
  onVerificationComplete,
}: IdentityVerificationDialogProps) {
  const [selectedMethod, setSelectedMethod] = useState<"biometric" | "sms" | "document">("biometric")
  const [smsCode, setSmsCode] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("+966501234567")
  const [smsVerificationId, setSmsVerificationId] = useState<string | null>(null)
  const [verificationStep, setVerificationStep] = useState<"method" | "processing" | "result">("method")

  const {
    verificationResult,
    isVerifying,
    error,
    performBiometricVerification,
    sendSMSVerification,
    verifySMSCode,
    performDocumentVerification,
    reset,
  } = useIdentityVerification()

  useEffect(() => {
    if (open) {
      reset()
      setVerificationStep("method")
      setSmsCode("")
      setSmsVerificationId(null)
    }
  }, [open, reset])

  const handleVerification = async () => {
    if (!payment) return

    setVerificationStep("processing")

    try {
      let success = false
      let confidence = 0

      switch (selectedMethod) {
        case "biometric":
          const biometricResult = await performBiometricVerification()
          success = biometricResult.success
          confidence = biometricResult.confidence
          break

        case "sms":
          if (!smsVerificationId) {
            // First step: send SMS
            const smsResult = await sendSMSVerification(phoneNumber)
            if (smsResult.success) {
              setSmsVerificationId(smsResult.verificationId)
              setVerificationStep("method") // Stay on method selection for code input
              return
            }
          } else {
            // Second step: verify code
            const codeResult = await verifySMSCode(smsVerificationId, smsCode)
            success = codeResult.success
            confidence = codeResult.confidence
          }
          break

        case "document":
          const docResult = await performDocumentVerification("national_id", "mock_document_data")
          success = docResult.success
          confidence = docResult.confidence
          break
      }

      setVerificationStep("result")

      // Auto-close and notify parent after showing result
      setTimeout(() => {
        onVerificationComplete(success && confidence >= 70)
        onOpenChange(false)
      }, 2000)
    } catch (error) {
      setVerificationStep("result")
    }
  }

  const getVerificationIcon = (method: string) => {
    switch (method) {
      case "biometric":
        return <Fingerprint className="w-5 h-5" />
      case "sms":
        return <Smartphone className="w-5 h-5" />
      case "document":
        return <FileText className="w-5 h-5" />
      default:
        return <Shield className="w-5 h-5" />
    }
  }

  const getResultIcon = () => {
    if (!verificationResult) return <Clock className="w-8 h-8 text-yellow-500" />

    switch (verificationResult.status) {
      case "verified":
        return <CheckCircle2 className="w-8 h-8 text-green-500" />
      case "failed":
        return <XCircle className="w-8 h-8 text-red-500" />
      case "pending":
        return <AlertTriangle className="w-8 h-8 text-yellow-500" />
      default:
        return <Clock className="w-8 h-8 text-gray-500" />
    }
  }

  const getResultMessage = () => {
    if (!verificationResult) return "Processing verification..."

    switch (verificationResult.status) {
      case "verified":
        return `Identity verified successfully with ${verificationResult.confidence}% confidence`
      case "failed":
        return verificationResult.failureReason || "Identity verification failed"
      case "pending":
        return "Additional verification may be required"
      default:
        return "Verification status unknown"
    }
  }

  if (!payment) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Identity Verification
          </DialogTitle>
          <DialogDescription>
            Secure your {payment.amount} {payment.currency} payment to {payment.recipient}
          </DialogDescription>
        </DialogHeader>

        {verificationStep === "method" && (
          <div className="space-y-4">
            <Tabs value={selectedMethod} onValueChange={(value) => setSelectedMethod(value as any)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="biometric" className="flex items-center gap-1">
                  <Fingerprint className="w-4 h-4" />
                  Biometric
                </TabsTrigger>
                <TabsTrigger value="sms" className="flex items-center gap-1">
                  <Smartphone className="w-4 h-4" />
                  SMS
                </TabsTrigger>
                <TabsTrigger value="document" className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  Document
                </TabsTrigger>
              </TabsList>

              <TabsContent value="biometric" className="space-y-4">
                <Alert>
                  <Fingerprint className="h-4 w-4" />
                  <AlertDescription>
                    Use your device's biometric sensor (fingerprint, face recognition, or voice) to verify your
                    identity.
                  </AlertDescription>
                </Alert>
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Fingerprint className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">Touch your fingerprint sensor or look at the camera</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="sms" className="space-y-4">
                {!smsVerificationId ? (
                  <>
                    <Alert>
                      <Smartphone className="h-4 w-4" />
                      <AlertDescription>
                        We'll send a verification code to your registered phone number.
                      </AlertDescription>
                    </Alert>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Phone Number</label>
                      <Input
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+966501234567"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <Alert>
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <AlertDescription>
                        Verification code sent to {phoneNumber}. Enter the 6-digit code below.
                      </AlertDescription>
                    </Alert>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Verification Code</label>
                      <Input
                        value={smsCode}
                        onChange={(e) => setSmsCode(e.target.value)}
                        placeholder="123456"
                        maxLength={6}
                      />
                      <p className="text-xs text-muted-foreground">
                        For demo purposes, use code: <strong>123456</strong>
                      </p>
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="document" className="space-y-4">
                <Alert>
                  <FileText className="h-4 w-4" />
                  <AlertDescription>
                    Verify your identity using your National ID, passport, or driver's license.
                  </AlertDescription>
                </Alert>
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Camera className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">Take a photo of your ID document</p>
                    <Button variant="outline" className="mt-4 bg-transparent">
                      <Camera className="w-4 h-4 mr-2" />
                      Capture Document
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button
                onClick={handleVerification}
                disabled={
                  isVerifying ||
                  (selectedMethod === "sms" && smsVerificationId && smsCode.length !== 6) ||
                  (selectedMethod === "sms" && !smsVerificationId && !phoneNumber)
                }
                className="flex-1"
              >
                {isVerifying ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    {selectedMethod === "sms" && !smsVerificationId ? "Sending..." : "Verifying..."}
                  </div>
                ) : (
                  <>
                    {getVerificationIcon(selectedMethod)}
                    {selectedMethod === "sms" && !smsVerificationId ? "Send Code" : "Verify Identity"}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {verificationStep === "processing" && (
          <div className="space-y-4">
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
              <h3 className="font-medium mb-2">Verifying Identity</h3>
              <p className="text-sm text-muted-foreground">Please wait while we verify your identity with SAMA...</p>
              <Progress value={75} className="mt-4" />
            </div>
          </div>
        )}

        {verificationStep === "result" && (
          <div className="space-y-4">
            <div className="text-center py-8">
              <div className="mb-4">{getResultIcon()}</div>
              <h3 className="font-medium mb-2">
                {verificationResult?.status === "verified" ? "Verification Successful" : "Verification Failed"}
              </h3>
              <p className="text-sm text-muted-foreground">{getResultMessage()}</p>

              {verificationResult && (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span>Confidence Level</span>
                    <Badge variant={verificationResult.confidence >= 80 ? "default" : "secondary"}>
                      {verificationResult.confidence}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Risk Score</span>
                    <Badge variant={verificationResult.riskScore <= 30 ? "default" : "destructive"}>
                      {verificationResult.riskScore}%
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
