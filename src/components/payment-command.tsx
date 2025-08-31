"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Mic, Send, Sparkles, AlertCircle, CheckCircle2, MicOff } from "lucide-react"
import { useState, useEffect } from "react"
import { parseNaturalLanguageCommand, generateSuggestions, type ParsedPayment } from "@/lib/natural-language-parser"
import { PaymentConfirmationDialog } from "./payment-confirmation-dialog"

export function PaymentCommand() {
  const [command, setCommand] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [parsedPayment, setParsedPayment] = useState<ParsedPayment | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)

  useEffect(() => {
    if (command.trim()) {
      const parsed = parseNaturalLanguageCommand(command)
      setParsedPayment(parsed)
    } else {
      setParsedPayment(null)
    }

    setSuggestions(generateSuggestions(command))
  }, [command])

  const handleVoiceCommand = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Speech recognition not supported in this browser")
      return
    }

    if (isListening) {
      setIsListening(false)
      return
    }

    const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = "en-US"

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setCommand(transcript)
      setIsListening(false)
    }

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error)
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }

  const handleSendCommand = async () => {
    if (!command.trim() || !parsedPayment?.isValid) return
    setShowConfirmation(true)
  }

  const handleConfirmPayment = async () => {
    setShowConfirmation(false)
    setIsProcessing(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      console.log("Payment confirmed, proceeding to MetaMask:", parsedPayment)
      setCommand("")
      setParsedPayment(null)
    } catch (error) {
      console.error("Error processing payment:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCancelPayment = () => {
    setShowConfirmation(false)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setCommand(suggestion)
  }

  return (
    <>
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="w-5 h-5 text-primary" />
            Natural Language Payment
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Type or speak your payment command naturally, like "Pay José 10 USDT"
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="e.g., Send 50 USDT to Maria for dinner"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendCommand()}
              className="flex-1 text-base"
              disabled={isProcessing}
            />
            <Button
              variant={isListening ? "default" : "outline"}
              size="icon"
              onClick={handleVoiceCommand}
              className={isListening ? "bg-secondary hover:bg-secondary/90" : ""}
              disabled={isProcessing}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>
            <Button
              onClick={handleSendCommand}
              disabled={!command.trim() || !parsedPayment?.isValid || isProcessing}
              className="min-w-[44px]"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>

          {parsedPayment && (
            <div className="space-y-2">
              {parsedPayment.isValid ? (
                <Alert className="border-secondary/50 bg-secondary/10">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  <AlertDescription className="text-secondary">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>Ready to send</span>
                      <Badge variant="secondary" className="text-xs">
                        {parsedPayment.amount} {parsedPayment.currency}
                      </Badge>
                      <span>to</span>
                      <Badge variant="outline" className="text-xs">
                        {parsedPayment.recipient}
                      </Badge>
                      {parsedPayment.note && (
                        <>
                          <span>for</span>
                          <Badge variant="outline" className="text-xs">
                            {parsedPayment.note}
                          </Badge>
                        </>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive" className="border-destructive/50">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-1">
                      {parsedPayment.errors.map((error, index) => (
                        <div key={index} className="text-sm">
                          {error}
                        </div>
                      ))}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Quick examples:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, 3).map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="text-xs h-7"
                  disabled={isProcessing}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>

          {isListening && (
            <div className="flex items-center justify-center py-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  <div className="w-2 h-6 bg-secondary rounded-full animate-pulse"></div>
                  <div className="w-2 h-4 bg-secondary rounded-full animate-pulse delay-100"></div>
                  <div className="w-2 h-8 bg-secondary rounded-full animate-pulse delay-200"></div>
                  <div className="w-2 h-3 bg-secondary rounded-full animate-pulse delay-300"></div>
                  <div className="w-2 h-6 bg-secondary rounded-full animate-pulse delay-400"></div>
                </div>
                <span className="text-sm font-medium text-secondary">Listening for your command...</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <PaymentConfirmationDialog
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        payment={parsedPayment}
        onConfirm={handleConfirmPayment}
        onCancel={handleCancelPayment}
      />
    </>
  )
}
