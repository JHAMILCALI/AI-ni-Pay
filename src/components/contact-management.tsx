"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Search,
  Plus,
  Star,
  StarOff,
  Edit,
  Trash2,
  Download,
  Upload,
  Users,
  Shield,
  ShieldCheck,
  Copy,
  ExternalLink,
} from "lucide-react"
import { useState, useEffect } from "react"
import { WalletAddressDatabase, type WalletContact, type ContactFilter } from "@/lib/wallet-address-database"
import { ContactFormDialog } from "./contact-form-dialog"
import { ContactImportDialog } from "./contact-import-dialog"

export function ContactManagement() {
  const [contacts, setContacts] = useState<WalletContact[]>([])
  const [selectedContact, setSelectedContact] = useState<WalletContact | null>(null)
  const [showContactForm, setShowContactForm] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)
  const [filter, setFilter] = useState<ContactFilter>({})
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  const database = WalletAddressDatabase.getInstance()

  useEffect(() => {
    const updatedFilter = { ...filter, searchQuery: searchQuery || undefined }

    // Apply tab-specific filters
    if (activeTab === "favorites") {
      updatedFilter.isFavorite = true
    } else if (activeTab === "verified") {
      updatedFilter.isVerified = true
    }

    setContacts(database.getAllContacts(updatedFilter))
  }, [filter, searchQuery, activeTab])

  const handleAddContact = () => {
    setSelectedContact(null)
    setShowContactForm(true)
  }

  const handleEditContact = (contact: WalletContact) => {
    setSelectedContact(contact)
    setShowContactForm(true)
  }

  const handleDeleteContact = (contact: WalletContact) => {
    if (confirm(`Are you sure you want to delete ${contact.name}?`)) {
      database.deleteContact(contact.id)
      setContacts(database.getAllContacts(filter))
    }
  }

  const handleToggleFavorite = (contact: WalletContact) => {
    database.toggleFavorite(contact.id)
    setContacts(database.getAllContacts(filter))
  }

  const handleContactSaved = () => {
    setContacts(database.getAllContacts(filter))
    setShowContactForm(false)
  }

  const handleExport = (format: "json" | "csv") => {
    const data = database.exportContacts(format)
    const blob = new Blob([data], { type: format === "csv" ? "text/csv" : "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `wallet-contacts.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address)
  }

  const openInExplorer = (address: string, network: string) => {
    const explorers = {
      ethereum: "https://etherscan.io/address/",
      polygon: "https://polygonscan.com/address/",
      arbitrum: "https://arbiscan.io/address/",
      optimism: "https://optimistic.etherscan.io/address/",
      bsc: "https://bscscan.com/address/",
    }
    const explorerUrl = explorers[network as keyof typeof explorers] || explorers.ethereum
    window.open(`${explorerUrl}${address}`, "_blank")
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const getNetworkColor = (network: string) => {
    const colors = {
      ethereum: "bg-blue-100 text-blue-800",
      polygon: "bg-purple-100 text-purple-800",
      arbitrum: "bg-cyan-100 text-cyan-800",
      optimism: "bg-red-100 text-red-800",
      bsc: "bg-yellow-100 text-yellow-800",
    }
    return colors[network as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  const getTabCounts = () => {
    const allContacts = database.getAllContacts()
    return {
      all: allContacts.length,
      favorites: allContacts.filter((c) => c.isFavorite).length,
      verified: allContacts.filter((c) => c.isVerified).length,
    }
  }

  const tabCounts = getTabCounts()

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Wallet Contacts
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowImportDialog(true)}>
                <Upload className="w-4 h-4 mr-1" />
                Import
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExport("csv")}>
                <Download className="w-4 h-4 mr-1" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExport("json")}>
                <Download className="w-4 h-4 mr-1" />
                Export JSON
              </Button>
              <Button onClick={handleAddContact}>
                <Plus className="w-4 h-4 mr-1" />
                Add Contact
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select
              value={filter.network || "all"}
              onValueChange={(value) => setFilter({ ...filter, network: value === "all" ? undefined : value })}
            >
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Network" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Networks</SelectItem>
                <SelectItem value="ethereum">Ethereum</SelectItem>
                <SelectItem value="polygon">Polygon</SelectItem>
                <SelectItem value="arbitrum">Arbitrum</SelectItem>
                <SelectItem value="optimism">Optimism</SelectItem>
                <SelectItem value="bsc">BSC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all" className="flex items-center gap-1">
                All ({tabCounts.all})
              </TabsTrigger>
              <TabsTrigger value="favorites" className="flex items-center gap-1">
                <Star className="w-3 h-3" />
                Favorites ({tabCounts.favorites})
              </TabsTrigger>
              <TabsTrigger value="verified" className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Verified ({tabCounts.verified})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {/* Contact List */}
              <div className="space-y-2">
                {contacts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchQuery ? "No contacts found matching your search" : "No contacts found"}
                  </div>
                ) : (
                  contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={contact.avatar || "/public/file.svg"} />
                        <AvatarFallback>
                          {contact.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-sm truncate">{contact.name}</h3>
                          {contact.nickname && (
                            <Badge variant="outline" className="text-xs">
                              @{contact.nickname}
                            </Badge>
                          )}
                          {contact.isFavorite && <Star className="w-3 h-3 text-yellow-500 fill-current" />}
                          {contact.isVerified ? (
                            <ShieldCheck className="w-3 h-3 text-green-500" />
                          ) : (
                            <Shield className="w-3 h-3 text-gray-400" />
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                          <span className="font-mono">{formatAddress(contact.walletAddress)}</span>
                          <Badge className={`text-xs ${getNetworkColor(contact.network)}`}>{contact.network}</Badge>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {contact.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {contact.transactionCount > 0 && <span>{contact.transactionCount} transactions</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyAddress(contact.walletAddress)}
                          className="h-8 w-8 p-0"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openInExplorer(contact.walletAddress, contact.network)}
                          className="h-8 w-8 p-0"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleFavorite(contact)}
                          className="h-8 w-8 p-0"
                        >
                          {contact.isFavorite ? <StarOff className="w-3 h-3" /> : <Star className="w-3 h-3" />}
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditContact(contact)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteContact(contact)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <ContactFormDialog
        open={showContactForm}
        onOpenChange={setShowContactForm}
        contact={selectedContact}
        onSave={handleContactSaved}
      />

      <ContactImportDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onImportComplete={() => setContacts(database.getAllContacts(filter))}
      />
    </>
  )
}
