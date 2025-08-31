export interface MetaMaskAccount {
  address: string
  balance: string
  chainId: string
  networkName: string
}

export interface MetaMaskError {
  code: number
  message: string
}

export class MetaMaskService {
  private static instance: MetaMaskService
  private ethereum: any

  constructor() {
    if (typeof window !== "undefined") {
      this.ethereum = (window as any).ethereum
    }
  }

  static getInstance(): MetaMaskService {
    if (!MetaMaskService.instance) {
      MetaMaskService.instance = new MetaMaskService()
    }
    return MetaMaskService.instance
  }

  isMetaMaskInstalled(): boolean {
    return typeof this.ethereum !== "undefined" && this.ethereum.isMetaMask
  }

  async connectWallet(): Promise<MetaMaskAccount> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error("MetaMask is not installed. Please install MetaMask to continue.")
    }

    try {
      const accounts = await this.ethereum.request({
        method: "eth_requestAccounts",
      })

      if (accounts.length === 0) {
        throw new Error("No accounts found. Please unlock MetaMask and try again.")
      }

      const account = accounts[0]
      const balance = await this.getBalance(account)
      const chainId = await this.ethereum.request({ method: "eth_chainId" })
      const networkName = this.getNetworkName(chainId)

      return {
        address: account,
        balance,
        chainId,
        networkName,
      }
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("Connection rejected by user")
      }
      throw new Error(`Failed to connect to MetaMask: ${error.message}`)
    }
  }

  async getBalance(address: string): Promise<string> {
    try {
      const balance = await this.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      })
      // Convert from wei to ETH
      return (Number.parseInt(balance, 16) / Math.pow(10, 18)).toFixed(4)
    } catch (error) {
      return "0.0000"
    }
  }

  async switchNetwork(chainId: string): Promise<void> {
    try {
      await this.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId }],
      })
    } catch (error: any) {
      if (error.code === 4902) {
        // Network not added to MetaMask
        throw new Error("Network not found in MetaMask. Please add it manually.")
      }
      throw new Error(`Failed to switch network: ${error.message}`)
    }
  }

  async sendTransaction(to: string, value: string, data?: string): Promise<string> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error("MetaMask is not installed")
    }

    try {
      const accounts = await this.ethereum.request({ method: "eth_accounts" })
      if (accounts.length === 0) {
        throw new Error("No connected accounts found")
      }

      const transactionParameters = {
        to,
        from: accounts[0],
        value: this.toHex(value),
        data: data || "0x",
      }

      const txHash = await this.ethereum.request({
        method: "eth_sendTransaction",
        params: [transactionParameters],
      })

      return txHash
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("Transaction rejected by user")
      }
      throw new Error(`Transaction failed: ${error.message}`)
    }
  }

  async signMessage(message: string): Promise<string> {
    try {
      const accounts = await this.ethereum.request({ method: "eth_accounts" })
      if (accounts.length === 0) {
        throw new Error("No connected accounts found")
      }

      const signature = await this.ethereum.request({
        method: "personal_sign",
        params: [message, accounts[0]],
      })

      return signature
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("Message signing rejected by user")
      }
      throw new Error(`Failed to sign message: ${error.message}`)
    }
  }

  getNetworkName(chainId: string): string {
    const networks: { [key: string]: string } = {
      "0x1": "Ethereum Mainnet",
      "0x3": "Ropsten Testnet",
      "0x4": "Rinkeby Testnet",
      "0x5": "Goerli Testnet",
      "0x89": "Polygon Mainnet",
      "0x13881": "Polygon Mumbai",
      "0xa": "Optimism",
      "0xa4b1": "Arbitrum One",
    }
    return networks[chainId] || `Unknown Network (${chainId})`
  }

  private toHex(value: string): string {
    return "0x" + (Number.parseFloat(value) * Math.pow(10, 18)).toString(16)
  }

  onAccountsChanged(callback: (accounts: string[]) => void): void {
    if (this.ethereum) {
      this.ethereum.on("accountsChanged", callback)
    }
  }

  onChainChanged(callback: (chainId: string) => void): void {
    if (this.ethereum) {
      this.ethereum.on("chainChanged", callback)
    }
  }

  removeAllListeners(): void {
    if (this.ethereum) {
      this.ethereum.removeAllListeners("accountsChanged")
      this.ethereum.removeAllListeners("chainChanged")
    }
  }
}
