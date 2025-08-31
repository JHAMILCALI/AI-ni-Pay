"use client"

import type React from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, CheckCircle2, AlertCircle, Info } from "lucide-react"
import { useState } from "react"
import { WalletAddressDatabase, type ContactImportResult } from "@/lib/wallet-address-database"

interface ContactImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImportComplete: () => void
}

export function ContactImportDialog({ open, onOpenChange, onImportComplete }: ContactImportDialogProps) {
  const [importData, setImportData] = useState("")
  const [format, setFormat] = useState<"json" | "csv">("json")
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<ContactImportResult | null>(null)

  const database = WalletAddressDatabase.getInstance()

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setImportData(content)
      }
      reader.readAsText(file)
    }
  }

  const handleImport = async () => {
    if (!importData.trim()) return

    setIsImporting(true)
    setImportResult(null)

    try {
      const result = database.importContacts(importData, format)
      setImportResult(result)

      if (result.success) {
        onImportComplete()
      }
    } catch (error: any) {
      setImportResult({
        success: false,
        imported: 0,
        skipped: 0,
        errors: [error.message],
      })
    } finally {
      setIsImporting(false)
    }
  }

  const handleClose = () => {
    setImportData("")
    setImportResult(null)
    onOpenChange(false)
  }

  const csvExample = `Name,Nickname,Wallet Address,Network,Email,Phone,Notes,Tags,Is Favorite,Is Verified
John Doe,john,0x742d35Cc6634C0532925a3b8D4C9db96590c6C87,ethereum,john@example.com,+1234567890,Business partner,business;frequent,true,true
Jane Smith,jane,0x8ba1f109551bD432803012645Hac136c22C57B,polygon,jane@example.com,,Friend,friend,false,true`

  const jsonExample = `[
  {
    "name": "John Doe",
    "nickname": "john",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
    "network": "ethereum",
    "email": "john@example.com",
    "phone": "+1234567890",
    "notes": "Business partner",
    "tags": ["business", "frequent"],
    "isFavorite": true,
    "isVerified": true
  }
]`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Import Contacts
          </DialogTitle>
          <DialogDescription>Import wallet contacts from JSON or CSV format</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Tabs value={format} onValueChange={(value) => setFormat(value as "json" | "csv")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="json">JSON Format</TabsTrigger>
              <TabsTrigger value="csv">CSV Format</TabsTrigger>
            </TabsList>

            <TabsContent value="json" className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Import contacts in JSON format. Each contact should have at least a name and walletAddress.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <label className="text-sm font-medium">JSON Data</label>
                <Textarea
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  placeholder="Paste your JSON data here..."
                  rows={8}
                  className="font-mono text-sm"
                />
              </div>

              <details className="space-y-2">
                <summary className="text-sm font-medium cursor-pointer">Example JSON Format</summary>
                <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">{jsonExample}</pre>
              </details>
            </TabsContent>

            <TabsContent value="csv" className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Import contacts in CSV format. First row should contain headers. Tags should be separated by
                  semicolons.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <label className="text-sm font-medium">CSV Data</label>
                <Textarea
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  placeholder="Paste your CSV data here..."
                  rows={8}
                  className="font-mono text-sm"
                />
              </div>

              <details className="space-y-2">
                <summary className="text-sm font-medium cursor-pointer">Example CSV Format</summary>
                <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">{csvExample}</pre>
              </details>
            </TabsContent>
          </Tabs>

          <div className="space-y-2">
            <label className="text-sm font-medium">Or upload a file</label>
            <input
              type="file"
              accept={format === "json" ? ".json" : ".csv"}
              onChange={handleFileUpload}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>

          {isImporting && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">Importing contacts...</span>
              </div>
              <Progress value={50} />
            </div>
          )}

          {importResult && (
            <Alert variant={importResult.success ? "default" : "destructive"}>
              {importResult.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <AlertDescription>
                <div className="space-y-2">
                  <div>
                    <strong>Import Results:</strong>
                  </div>
                  <div className="text-sm">
                    • {importResult.imported} contacts imported successfully
                    <br />• {importResult.skipped} contacts skipped (duplicates or invalid)
                    <br />
                    {importResult.errors.length > 0 && (
                      <>
                        • {importResult.errors.length} errors occurred
                        <br />
                      </>
                    )}
                  </div>
                  {importResult.errors.length > 0 && (
                    <details className="mt-2">
                      <summary className="text-sm font-medium cursor-pointer">View Errors</summary>
                      <div className="mt-1 text-xs space-y-1">
                        {importResult.errors.map((error, index) => (
                          <div key={index}>• {error}</div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} className="bg-transparent">
            {importResult ? "Close" : "Cancel"}
          </Button>
          {!importResult && (
            <Button onClick={handleImport} disabled={!importData.trim() || isImporting}>
              {isImporting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Importing...
                </div>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-1" />
                  Import Contacts
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
