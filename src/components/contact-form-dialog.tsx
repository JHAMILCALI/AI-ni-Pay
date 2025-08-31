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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { X, Plus, AlertCircle } from "lucide-react"
import { useState, useEffect } from "react"
import { WalletAddressDatabase, type WalletContact } from "@/lib/wallet-address-database"

interface ContactFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  contact: WalletContact | null
  onSave: () => void
}

export function ContactFormDialog({ open, onOpenChange, contact, onSave }: ContactFormDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    nickname: "",
    walletAddress: "",
    network: "ethereum",
    email: "",
    phone: "",
    notes: "",
    tags: [] as string[],
    isFavorite: false,
    isVerified: false,
  })
  const [newTag, setNewTag] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const database = WalletAddressDatabase.getInstance()

  useEffect(() => {
    if (open) {
      if (contact) {
        setFormData({
          name: contact.name,
          nickname: contact.nickname || "",
          walletAddress: contact.walletAddress,
          network: contact.network,
          email: contact.email || "",
          phone: contact.phone || "",
          notes: contact.notes || "",
          tags: [...contact.tags],
          isFavorite: contact.isFavorite,
          isVerified: contact.isVerified,
        })
      } else {
        setFormData({
          name: "",
          nickname: "",
          walletAddress: "",
          network: "ethereum",
          email: "",
          phone: "",
          notes: "",
          tags: [],
          isFavorite: false,
          isVerified: false,
        })
      }
      setError(null)
    }
  }, [open, contact])

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, newTag.trim()] }))
      setNewTag("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((tag) => tag !== tagToRemove) }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Validate required fields
      if (!formData.name.trim()) {
        throw new Error("Name is required")
      }
      if (!formData.walletAddress.trim()) {
        throw new Error("Wallet address is required")
      }

      if (contact) {
        // Update existing contact
        database.updateContact(contact.id, {
          name: formData.name.trim(),
          nickname: formData.nickname.trim() || undefined,
          walletAddress: formData.walletAddress.trim(),
          network: formData.network as any,
          email: formData.email.trim() || undefined,
          phone: formData.phone.trim() || undefined,
          notes: formData.notes.trim() || undefined,
          tags: formData.tags,
          isFavorite: formData.isFavorite,
          isVerified: formData.isVerified,
        })
      } else {
        // Add new contact
        database.addContact({
          name: formData.name.trim(),
          nickname: formData.nickname.trim() || undefined,
          walletAddress: formData.walletAddress.trim(),
          network: formData.network as any,
          email: formData.email.trim() || undefined,
          phone: formData.phone.trim() || undefined,
          notes: formData.notes.trim() || undefined,
          tags: formData.tags,
          isFavorite: formData.isFavorite,
          isVerified: formData.isVerified,
        })
      }

      onSave()
    } catch (error: any) {
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contact ? "Edit Contact" : "Add New Contact"}</DialogTitle>
          <DialogDescription>
            {contact ? "Update contact information" : "Add a new wallet contact to your address book"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="John Doe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nickname">Nickname</Label>
              <Input
                id="nickname"
                value={formData.nickname}
                onChange={(e) => handleInputChange("nickname", e.target.value)}
                placeholder="john"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="walletAddress">Wallet Address *</Label>
            <Input
              id="walletAddress"
              value={formData.walletAddress}
              onChange={(e) => handleInputChange("walletAddress", e.target.value)}
              placeholder="0x..."
              className="font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="network">Network</Label>
            <Select value={formData.network} onValueChange={(value) => handleInputChange("network", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ethereum">Ethereum</SelectItem>
                <SelectItem value="polygon">Polygon</SelectItem>
                <SelectItem value="arbitrum">Arbitrum</SelectItem>
                <SelectItem value="optimism">Optimism</SelectItem>
                <SelectItem value="bsc">BSC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="john@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+1234567890"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              placeholder="Additional notes about this contact..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add tag..."
                onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
              />
              <Button type="button" variant="outline" onClick={handleAddTag}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-1">
              {formData.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 h-auto p-0 text-xs"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch
                id="favorite"
                checked={formData.isFavorite}
                onCheckedChange={(checked) => handleInputChange("isFavorite", checked)}
              />
              <Label htmlFor="favorite">Mark as favorite</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="verified"
                checked={formData.isVerified}
                onCheckedChange={(checked) => handleInputChange("isVerified", checked)}
              />
              <Label htmlFor="verified">Verified contact</Label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading} className="bg-transparent">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Saving...
              </div>
            ) : (
              "Save Contact"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
