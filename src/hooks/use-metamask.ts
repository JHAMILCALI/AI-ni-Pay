"use client"

import { useState, useEffect, useCallback } from "react"
import { MetaMaskService, type MetaMaskAccount } from "@/lib/metamask"

export function useMetaMask() {
  const [account, setAccount] = useState<MetaMaskAccount | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)

  const metaMask = MetaMaskService.getInstance()

  useEffect(() => {
    setIsInstalled(metaMask.isMetaMaskInstalled())

    // Check if already connected
    const checkConnection = async () => {
      if (metaMask.isMetaMaskInstalled()) {
        try {
          const accounts = await (window as any).ethereum.request({ method: "eth_accounts" })
          if (accounts.length > 0) {
            const balance = await metaMask.getBalance(accounts[0])
            const chainId = await (window as any).ethereum.request({ method: "eth_chainId" })
            const networkName = metaMask.getNetworkName(chainId)

            setAccount({
              address: accounts[0],
              balance,
              chainId,
              networkName,
            })
          }
        } catch (error) {
          console.error("Error checking connection:", error)
        }
      }
    }

    checkConnection()

    // Set up event listeners
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setAccount(null)
      } else {
        // Refresh account info
        checkConnection()
      }
    }

    const handleChainChanged = () => {
      // Refresh account info when chain changes
      checkConnection()
    }

    metaMask.onAccountsChanged(handleAccountsChanged)
    metaMask.onChainChanged(handleChainChanged)

    return () => {
      metaMask.removeAllListeners()
    }
  }, [])

  const connect = useCallback(async () => {
    if (!isInstalled) {
      setError("MetaMask is not installed. Please install MetaMask to continue.")
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      const accountInfo = await metaMask.connectWallet()
      setAccount(accountInfo)
    } catch (error: any) {
      setError(error.message)
    } finally {
      setIsConnecting(false)
    }
  }, [isInstalled])

  const disconnect = useCallback(() => {
    setAccount(null)
    setError(null)
  }, [])

  const switchNetwork = useCallback(async (chainId: string) => {
    try {
      await metaMask.switchNetwork(chainId)
    } catch (error: any) {
      setError(error.message)
    }
  }, [])

  const sendTransaction = useCallback(async (to: string, value: string, data?: string) => {
    try {
      setError(null)
      return await metaMask.sendTransaction(to, value, data)
    } catch (error: any) {
      setError(error.message)
      throw error
    }
  }, [])

  const signMessage = useCallback(async (message: string) => {
    try {
      setError(null)
      return await metaMask.signMessage(message)
    } catch (error: any) {
      setError(error.message)
      throw error
    }
  }, [])

  return {
    account,
    isConnecting,
    error,
    isInstalled,
    connect,
    disconnect,
    switchNetwork,
    sendTransaction,
    signMessage,
  }
}
