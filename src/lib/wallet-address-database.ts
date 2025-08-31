export interface WalletContact {
  id: string
  name: string
  nickname?: string
  walletAddress: string
  network: "ethereum" | "polygon" | "arbitrum" | "optimism" | "bsc"
  avatar?: string
  email?: string
  phone?: string
  notes?: string
  tags: string[]
  isFavorite: boolean
  isVerified: boolean
  dateAdded: Date
  lastUsed?: Date
  transactionCount: number
}

export interface ContactFilter {
  searchQuery?: string
  network?: string
  tags?: string[]
  isFavorite?: boolean
  isVerified?: boolean
}

export interface ContactImportResult {
  success: boolean
  imported: number
  skipped: number
  errors: string[]
}

// Mock wallet contacts database
const mockContacts: WalletContact[] = [
  {
    id: "contact_001",
    name: "José Martinez",
    nickname: "josé",
    walletAddress: "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
    network: "ethereum",
    avatar: "/jose-avatar.png",
    email: "jose@example.com",
    phone: "+1234567890",
    notes: "Business partner",
    tags: ["business", "frequent"],
    isFavorite: true,
    isVerified: true,
    dateAdded: new Date("2024-01-15"),
    lastUsed: new Date("2024-01-20"),
    transactionCount: 15,
  },
  {
    id: "contact_002",
    name: "Sarah Chen",
    nickname: "sarah",
    walletAddress: "0x8ba1f109551bD432803012645Hac136c22C57B",
    network: "ethereum",
    avatar: "/sarah-avatar.png",
    email: "sarah@example.com",
    tags: ["friend", "crypto"],
    isFavorite: true,
    isVerified: true,
    dateAdded: new Date("2024-01-10"),
    lastUsed: new Date("2024-01-18"),
    transactionCount: 8,
  },
  {
    id: "contact_003",
    name: "Mom",
    nickname: "mom",
    walletAddress: "0x1234567890abcdef1234567890abcdef12345678",
    network: "ethereum",
    avatar: "/diverse-mom-avatars.png",
    phone: "+9876543210",
    notes: "Family - monthly allowance",
    tags: ["family"],
    isFavorite: true,
    isVerified: false,
    dateAdded: new Date("2024-01-05"),
    lastUsed: new Date("2024-01-19"),
    transactionCount: 12,
  },
  {
    id: "contact_004",
    name: "John Smith",
    nickname: "john",
    walletAddress: "0xabcdef1234567890abcdef1234567890abcdef12",
    network: "polygon",
    email: "john@example.com",
    tags: ["colleague"],
    isFavorite: false,
    isVerified: true,
    dateAdded: new Date("2024-01-12"),
    transactionCount: 3,
  },
  {
    id: "contact_005",
    name: "Maria Rodriguez",
    nickname: "maria",
    walletAddress: "0x9876543210fedcba9876543210fedcba98765432",
    network: "ethereum",
    email: "maria@example.com",
    tags: ["freelancer", "work"],
    isFavorite: false,
    isVerified: true,
    dateAdded: new Date("2024-01-08"),
    lastUsed: new Date("2024-01-16"),
    transactionCount: 5,
  },
]

export class WalletAddressDatabase {
  private static instance: WalletAddressDatabase
  private contacts: WalletContact[] = [...mockContacts]

  static getInstance(): WalletAddressDatabase {
    if (!WalletAddressDatabase.instance) {
      WalletAddressDatabase.instance = new WalletAddressDatabase()
    }
    return WalletAddressDatabase.instance
  }

  getAllContacts(filter?: ContactFilter): WalletContact[] {
    let filtered = [...this.contacts]

    if (filter) {
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase()
        filtered = filtered.filter(
          (contact) =>
            contact.name.toLowerCase().includes(query) ||
            contact.nickname?.toLowerCase().includes(query) ||
            contact.email?.toLowerCase().includes(query) ||
            contact.walletAddress.toLowerCase().includes(query) ||
            contact.tags.some((tag) => tag.toLowerCase().includes(query)),
        )
      }

      if (filter.network) {
        filtered = filtered.filter((contact) => contact.network === filter.network)
      }

      if (filter.tags && filter.tags.length > 0) {
        filtered = filtered.filter((contact) => filter.tags!.some((tag) => contact.tags.includes(tag)))
      }

      if (filter.isFavorite !== undefined) {
        filtered = filtered.filter((contact) => contact.isFavorite === filter.isFavorite)
      }

      if (filter.isVerified !== undefined) {
        filtered = filtered.filter((contact) => contact.isVerified === filter.isVerified)
      }
    }

    return filtered.sort((a, b) => {
      // Sort by favorites first, then by last used, then by name
      if (a.isFavorite && !b.isFavorite) return -1
      if (!a.isFavorite && b.isFavorite) return 1

      if (a.lastUsed && b.lastUsed) {
        return b.lastUsed.getTime() - a.lastUsed.getTime()
      }
      if (a.lastUsed && !b.lastUsed) return -1
      if (!a.lastUsed && b.lastUsed) return 1

      return a.name.localeCompare(b.name)
    })
  }

  getContactById(id: string): WalletContact | undefined {
    return this.contacts.find((contact) => contact.id === id)
  }

  findContactByName(name: string): WalletContact | undefined {
    const normalizedName = name.toLowerCase().trim()
    return this.contacts.find(
      (contact) =>
        contact.name.toLowerCase() === normalizedName ||
        contact.nickname?.toLowerCase() === normalizedName ||
        contact.name.toLowerCase().includes(normalizedName),
    )
  }

  findContactByAddress(address: string): WalletContact | undefined {
    return this.contacts.find((contact) => contact.walletAddress.toLowerCase() === address.toLowerCase())
  }

  addContact(contactData: Omit<WalletContact, "id" | "dateAdded" | "transactionCount">): WalletContact {
    const newContact: WalletContact = {
      ...contactData,
      id: this.generateContactId(),
      dateAdded: new Date(),
      transactionCount: 0,
    }

    // Validate wallet address
    if (!this.isValidWalletAddress(newContact.walletAddress)) {
      throw new Error("Invalid wallet address format")
    }

    // Check for duplicates
    const existingContact = this.findContactByAddress(newContact.walletAddress)
    if (existingContact) {
      throw new Error(`Contact with this wallet address already exists: ${existingContact.name}`)
    }

    this.contacts.push(newContact)
    return newContact
  }

  updateContact(id: string, updates: Partial<WalletContact>): WalletContact {
    const contactIndex = this.contacts.findIndex((contact) => contact.id === id)
    if (contactIndex === -1) {
      throw new Error("Contact not found")
    }

    // If updating wallet address, validate it
    if (updates.walletAddress && !this.isValidWalletAddress(updates.walletAddress)) {
      throw new Error("Invalid wallet address format")
    }

    // Check for address conflicts if updating address
    if (updates.walletAddress) {
      const existingContact = this.findContactByAddress(updates.walletAddress)
      if (existingContact && existingContact.id !== id) {
        throw new Error(`Contact with this wallet address already exists: ${existingContact.name}`)
      }
    }

    this.contacts[contactIndex] = { ...this.contacts[contactIndex], ...updates }
    return this.contacts[contactIndex]
  }

  deleteContact(id: string): boolean {
    const contactIndex = this.contacts.findIndex((contact) => contact.id === id)
    if (contactIndex === -1) {
      return false
    }

    this.contacts.splice(contactIndex, 1)
    return true
  }

  toggleFavorite(id: string): boolean {
    const contact = this.getContactById(id)
    if (!contact) return false

    contact.isFavorite = !contact.isFavorite
    return true
  }

  incrementTransactionCount(id: string): void {
    const contact = this.getContactById(id)
    if (contact) {
      contact.transactionCount++
      contact.lastUsed = new Date()
    }
  }

  getAllTags(): string[] {
    const allTags = this.contacts.flatMap((contact) => contact.tags)
    return [...new Set(allTags)].sort()
  }

  getNetworks(): string[] {
    const networks = this.contacts.map((contact) => contact.network)
    return [...new Set(networks)].sort()
  }

  exportContacts(format: "json" | "csv" = "json"): string {
    if (format === "csv") {
      const headers = [
        "Name",
        "Nickname",
        "Wallet Address",
        "Network",
        "Email",
        "Phone",
        "Notes",
        "Tags",
        "Is Favorite",
        "Is Verified",
      ]
      const rows = this.contacts.map((contact) => [
        contact.name,
        contact.nickname || "",
        contact.walletAddress,
        contact.network,
        contact.email || "",
        contact.phone || "",
        contact.notes || "",
        contact.tags.join(";"),
        contact.isFavorite.toString(),
        contact.isVerified.toString(),
      ])

      return [headers, ...rows].map((row) => row.join(",")).join("\n")
    }

    return JSON.stringify(this.contacts, null, 2)
  }

  importContacts(data: string, format: "json" | "csv" = "json"): ContactImportResult {
    const result: ContactImportResult = {
      success: false,
      imported: 0,
      skipped: 0,
      errors: [],
    }

    try {
      let contactsToImport: Partial<WalletContact>[] = []

      if (format === "json") {
        contactsToImport = JSON.parse(data)
      } else {
        // Parse CSV
        const lines = data.split("\n")
        const headers = lines[0].split(",")
        contactsToImport = lines.slice(1).map((line) => {
          const values = line.split(",")
          return {
            name: values[0],
            nickname: values[1] || undefined,
            walletAddress: values[2],
            network: values[3] as any,
            email: values[4] || undefined,
            phone: values[5] || undefined,
            notes: values[6] || undefined,
            tags: values[7] ? values[7].split(";") : [],
            isFavorite: values[8] === "true",
            isVerified: values[9] === "true",
          }
        })
      }

      for (const contactData of contactsToImport) {
        try {
          if (!contactData.name || !contactData.walletAddress) {
            result.errors.push("Missing required fields: name and walletAddress")
            result.skipped++
            continue
          }

          // Check if contact already exists
          if (this.findContactByAddress(contactData.walletAddress!)) {
            result.skipped++
            continue
          }

          this.addContact({
            name: contactData.name,
            nickname: contactData.nickname,
            walletAddress: contactData.walletAddress,
            network: contactData.network || "ethereum",
            email: contactData.email,
            phone: contactData.phone,
            notes: contactData.notes,
            tags: contactData.tags || [],
            isFavorite: contactData.isFavorite || false,
            isVerified: contactData.isVerified || false,
          })

          result.imported++
        } catch (error: any) {
          result.errors.push(`Error importing ${contactData.name}: ${error.message}`)
          result.skipped++
        }
      }

      result.success = result.imported > 0
    } catch (error: any) {
      result.errors.push(`Import failed: ${error.message}`)
    }

    return result
  }

  private isValidWalletAddress(address: string): boolean {
    // Basic Ethereum address validation
    const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/
    return ethAddressRegex.test(address)
  }

  private generateContactId(): string {
    return `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}
