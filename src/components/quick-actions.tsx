import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QrCode, Users, History, Shield } from "lucide-react"
import Link from "next/link"

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
          <QrCode className="w-4 h-4 mr-2" />
          Scan QR Code
        </Button>

        <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
          <Users className="w-4 h-4 mr-2" />
          Manage Contacts
        </Button>

        <Link href="/transactions">
          <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
            <History className="w-4 h-4 mr-2" />
            Transaction History
          </Button>
        </Link>

        <Button variant="outline" className="w-full justify-start bg-transparent" size="sm">
          <Shield className="w-4 h-4 mr-2" />
          Security Settings
        </Button>
      </CardContent>
    </Card>
  )
}
