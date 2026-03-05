import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, Users, Wallet, TrendingUp, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getUsers, getApprovedSales } from '@/services/database';
import type { User } from '@/types';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface PayoutEntry {
  userId: string;
  name: string;
  phone: string;
  referralCode: string;
  pendingCommission: number;
  totalApproved: number;
}

const Payouts: React.FC = () => {
  const [ambassadors, setAmbassadors] = useState<User[]>([]);
  const [payouts, setPayouts] = useState<PayoutEntry[]>([]);
  const [filteredPayouts, setFilteredPayouts] = useState<PayoutEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPayout, setSelectedPayout] = useState<PayoutEntry | null>(null);
  const [showPayDialog, setShowPayDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = payouts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.referralCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.phone.includes(searchQuery)
      );
      setFilteredPayouts(filtered);
    } else {
      setFilteredPayouts(payouts);
    }
  }, [searchQuery, payouts]);

  const loadData = () => {
    const users = getUsers();
    const ambassadorList = users.filter((u) => u.role === 'ambassador');
    setAmbassadors(ambassadorList);

    const approvedSales = getApprovedSales();

    const payoutData: PayoutEntry[] = ambassadorList.map((ambassador) => {
      const userSales = approvedSales.filter((s) => s.userId === ambassador.id && s.status !== 'paid');
      const pendingCommission = userSales.reduce((sum, s) => sum + s.commission, 0);
      
      return {
        userId: ambassador.id,
        name: ambassador.name,
        phone: ambassador.phone,
        referralCode: ambassador.referralCode,
        pendingCommission,
        totalApproved: userSales.length,
      };
    });

    setPayouts(payoutData);
    setFilteredPayouts(payoutData);
  };

  const handlePay = async () => {
    if (!selectedPayout) return;

    setIsProcessing(true);

    // Simulate M-Pesa payment delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // In a real app, you would:
    // 1. Call M-Pesa API to send money
    // 2. Update sales status to 'paid'
    // 3. Record the payout

    // For demo, we'll just reset the balance and mark sales as paid
    // const sales = getApprovedSales().filter(
    //   (s) => s.userId === selectedPayout.userId && s.status !== 'paid'
    // );

    // Reset balance to 0 (simulating payout)
    // In a real app, you'd track this properly
    
    toast.success(`KES ${selectedPayout.pendingCommission.toLocaleString()} paid to ${selectedPayout.name}`);
    
    setIsProcessing(false);
    setShowPayDialog(false);
    setSelectedPayout(null);
    loadData();
  };

  const handlePayAll = async () => {
    const totalPayout = payouts.reduce((sum, p) => sum + p.pendingCommission, 0);
    const eligiblePayouts = payouts.filter((p) => p.pendingCommission > 0);

    if (eligiblePayouts.length === 0) {
      toast.error('No pending payouts');
      return;
    }

    setIsProcessing(true);

    // Simulate batch payment
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast.success(`Paid KES ${totalPayout.toLocaleString()} to ${eligiblePayouts.length} ambassadors`);
    
    setIsProcessing(false);
    loadData();
  };

  const totalPending = payouts.reduce((sum, p) => sum + p.pendingCommission, 0);
  const totalAmbassadorsWithPayouts = payouts.filter((p) => p.pendingCommission > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
          <p className="text-gray-600">Manage ambassador commission payments</p>
        </div>
        {totalPending > 0 && (
          <Button
            className="bg-green-500 hover:bg-green-600"
            onClick={handlePayAll}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                Processing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Pay All (KES {totalPending.toLocaleString()})
              </span>
            )}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pending</p>
                <p className="text-2xl font-bold text-orange-600">KES {totalPending.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Wallet className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">To Pay</p>
                <p className="text-2xl font-bold text-green-600">{totalAmbassadorsWithPayouts}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Ambassadors</p>
                <p className="text-2xl font-bold text-blue-600">{ambassadors.length}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg. Payout</p>
                <p className="text-2xl font-bold text-purple-600">
                  KES {totalAmbassadorsWithPayouts > 0 
                    ? Math.round(totalPending / totalAmbassadorsWithPayouts).toLocaleString() 
                    : 0}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by name, referral code, or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Payouts List */}
      <Card>
        <CardContent className="p-0">
          {filteredPayouts.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No payouts</h3>
              <p className="text-gray-500">No pending commissions to pay</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredPayouts.map((payout) => (
                <div
                  key={payout.userId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold">
                        {payout.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{payout.name}</h3>
                      <p className="text-sm text-gray-500">{payout.referralCode}</p>
                      <p className="text-sm text-gray-400">{payout.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">
                        KES {payout.pendingCommission.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {payout.totalApproved} approved sales
                      </p>
                    </div>
                    {payout.pendingCommission > 0 ? (
                      <Button
                        size="sm"
                        className="bg-green-500 hover:bg-green-600"
                        onClick={() => {
                          setSelectedPayout(payout);
                          setShowPayDialog(true);
                        }}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Pay
                      </Button>
                    ) : (
                      <Badge className="bg-green-100 text-green-700">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Paid
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pay Dialog */}
      <Dialog open={showPayDialog} onOpenChange={setShowPayDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              You are about to pay commission to this ambassador via M-Pesa.
            </DialogDescription>
          </DialogHeader>
          {selectedPayout && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-500">Ambassador</span>
                  <span className="font-medium">{selectedPayout.name}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-500">Phone</span>
                  <span className="font-medium">{selectedPayout.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-bold text-green-600">
                    KES {selectedPayout.pendingCommission.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> This will simulate an M-Pesa payment. In production, 
                  this would trigger an actual M-Pesa STK push to the ambassador's phone.
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPayDialog(false)}>
              Cancel
            </Button>
            <Button
              className="bg-green-500 hover:bg-green-600"
              onClick={handlePay}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  Processing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Confirm Payment
                </span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Payouts;
