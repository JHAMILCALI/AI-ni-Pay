import { DashboardHeader } from "@/components/dashboard-header"
import { WalletBalance } from "@/components/wallet-balance"
import { QuickActions } from "@/components/quick-actions"
import { RecentTransactions } from "@/components/recent-transactions"
import { PaymentCommand } from "@/components/payment-command"
import { MetaMaskConnection } from "@/components/metamask-connection"
import { ContactManagement } from "@/components/contact-management"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-accent to-secondary/20">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <DashboardHeader />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
          {/* Main payment interface */}
          <div className="lg:col-span-2 space-y-6">
            <PaymentCommand />
            <RecentTransactions />
            <ContactManagement />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <MetaMaskConnection />
            <WalletBalance />
            <QuickActions />
          </div>
        </div>
      </div>
    </div>
  )
}
