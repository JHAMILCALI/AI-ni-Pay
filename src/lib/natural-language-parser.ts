export interface ParsedPayment {
  recipient: string
  amount: number
  currency: string
  note?: string
  isValid: boolean
  errors: string[]
}

export interface Contact {
  name: string
  address: string
  nickname?: string
}

import { WalletAddressDatabase } from "./wallet-address-database"

const supportedCurrencies = ["USDT", "ETH", "BTC", "USDC", "DAI"]

export function parseNaturalLanguageCommand(command: string): ParsedPayment {
  const errors: string[] = []
  let recipient = ""
  let amount = 0
  let currency = ""
  let note = ""

  // Clean and normalize the command
  const normalizedCommand = command.toLowerCase().trim()

  // Extract amount and currency using regex patterns
  const amountPatterns = [
    /(\d+(?:\.\d+)?)\s*(usdt|eth|btc|usdc|dai)/i,
    /(usdt|eth|btc|usdc|dai)\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*dollars?\s*(?:worth\s*of\s*)?(usdt|usdc)/i,
  ]

  let amountMatch = null
  for (const pattern of amountPatterns) {
    amountMatch = normalizedCommand.match(pattern)
    if (amountMatch) break
  }

  if (amountMatch) {
    if (amountMatch[1] && !isNaN(Number(amountMatch[1]))) {
      amount = Number(amountMatch[1])
      currency = amountMatch[2]?.toUpperCase() || ""
    } else if (amountMatch[2] && !isNaN(Number(amountMatch[2]))) {
      amount = Number(amountMatch[2])
      currency = amountMatch[1]?.toUpperCase() || ""
    }
  }

  // Extract recipient using various patterns
  const recipientPatterns = [
    /(?:pay|send|transfer|give)\s+(?:to\s+)?([a-zA-Z\s]+?)(?:\s+\d|\s+for|\s*$)/i,
    /(?:pay|send|transfer|give)\s+([a-zA-Z\s]+?)\s+\d/i,
    /to\s+([a-zA-Z\s]+?)(?:\s+for|\s*$)/i,
  ]

  for (const pattern of recipientPatterns) {
    const recipientMatch = normalizedCommand.match(pattern)
    if (recipientMatch && recipientMatch[1]) {
      recipient = recipientMatch[1].trim()
      break
    }
  }

  // Extract note/memo
  const notePatterns = [
    /for\s+(.+?)(?:\s+\d|\s*$)/i,
    /memo[:\s]+(.+?)(?:\s+\d|\s*$)/i,
    /note[:\s]+(.+?)(?:\s+\d|\s*$)/i,
  ]

  for (const pattern of notePatterns) {
    const noteMatch = normalizedCommand.match(pattern)
    if (noteMatch && noteMatch[1]) {
      note = noteMatch[1].trim()
      break
    }
  }

  // Validate and resolve recipient
  if (!recipient) {
    errors.push("Could not identify recipient. Try: 'Pay John 10 USDT'")
  } else {
    const database = WalletAddressDatabase.getInstance()
    const contact = database.findContactByName(recipient)

    if (contact) {
      recipient = contact.name // Use full name
    } else {
      errors.push(`Contact '${recipient}' not found. Add them to your contacts first.`)
    }
  }

  // Validate amount
  if (!amount || amount <= 0) {
    errors.push("Could not identify valid amount. Try: 'Send 25 USDT to Sarah'")
  }

  // Validate currency
  if (!currency || !supportedCurrencies.includes(currency)) {
    errors.push(`Currency '${currency}' not supported. Use: ${supportedCurrencies.join(", ")}`)
  }

  return {
    recipient,
    amount,
    currency,
    note,
    isValid: errors.length === 0,
    errors,
  }
}

export function generateSuggestions(partialCommand: string): string[] {
  const database = WalletAddressDatabase.getInstance()
  const contacts = database.getAllContacts()

  const baseSuggestions = contacts.slice(0, 5).map((contact) => {
    const currencies = ["USDT", "ETH", "USDC"]
    const amounts = ["10", "25", "50", "0.1", "100"]
    const randomCurrency = currencies[Math.floor(Math.random() * currencies.length)]
    const randomAmount = amounts[Math.floor(Math.random() * amounts.length)]

    return `Pay ${contact.nickname || contact.name} ${randomAmount} ${randomCurrency}`
  })

  if (!partialCommand.trim()) return baseSuggestions

  // Filter suggestions based on partial input
  return baseSuggestions.filter((suggestion) => suggestion.toLowerCase().includes(partialCommand.toLowerCase()))
}
