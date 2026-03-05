import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Eye, Search, Clock, CheckSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPendingSales, getApprovedSales, approveSale, rejectSale } from '@/services/database';
import type { Sale } from '@/types';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

const SalesApproval: React.FC = () => {
  const [pendingSales, setPendingSales] = useState<Sale[]>([]);
  const [approvedSales, setApprovedSales] = useState<Sale[]>([]);
  const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  useEffect(() => {
    loadSales();
  }, []);

  useEffect(() => {
    const sales = activeTab === 'pending' ? pendingSales : approvedSales;
    
    if (searchQuery) {
      const filtered = sales.filter(
        (s) =>
          s.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.ambassadorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.customerName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredSales(filtered);
    } else {
      setFilteredSales(sales);
    }
  }, [searchQuery, activeTab, pendingSales, approvedSales]);

  const loadSales = () => {
    setPendingSales(getPendingSales());
    setApprovedSales(getApprovedSales());
  };

  const handleApprove = (saleId: string) => {
    const sale = approveSale(saleId);
    if (sale) {
      toast.success(`Sale approved! KES ${sale.commission} commission added.`);
      loadSales();
      setSelectedSale(null);
    }
  };

  const handleReject = () => {
    if (!selectedSale) return;
    
    const sale = rejectSale(selectedSale.id, rejectionReason);
    if (sale) {
      toast.success('Sale rejected');
      loadSales();
      setShowRejectDialog(false);
      setRejectionReason('');
      setSelectedSale(null);
    }
  };

  const openRejectDialog = (sale: Sale) => {
    setSelectedSale(sale);
    setShowRejectDialog(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
      case 'paid':
        return (
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-orange-100 text-orange-700">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-700">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales Approval</h1>
          <p className="text-gray-600">Review and approve ambassador sales</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-orange-600">{pendingSales.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Approved Today</p>
            <p className="text-2xl font-bold text-green-600">
              {approvedSales.filter(s => s.approvedAt && new Date(s.approvedAt).toDateString() === new Date().toDateString()).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Approved</p>
            <p className="text-2xl font-bold text-blue-600">{approvedSales.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Commission</p>
            <p className="text-2xl font-bold text-purple-600">
              KES {approvedSales.reduce((sum, s) => sum + s.commission, 0).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by product, ambassador, or customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pending">
            <Clock className="h-4 w-4 mr-2" />
            Pending ({pendingSales.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            <CheckSquare className="h-4 w-4 mr-2" />
            Approved ({approvedSales.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredSales.length === 0 ? (
            <div className="text-center py-12">
              <CheckSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No {activeTab} sales
              </h3>
              <p className="text-gray-500">
                {activeTab === 'pending'
                  ? 'All sales have been reviewed!'
                  : 'No approved sales yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSales.map((sale) => (
                <Card key={sale.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <CheckSquare className="h-6 w-6 text-gray-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{sale.productName}</h3>
                            {getStatusBadge(sale.status)}
                          </div>
                          <p className="text-sm text-gray-500">
                            Ambassador: <span className="font-medium">{sale.ambassadorName}</span> • {sale.referralCode}
                          </p>
                          <p className="text-sm text-gray-500">
                            Customer: <span className="font-medium">{sale.customerName}</span> • {sale.customerPhone}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">
                            Submitted: {new Date(sale.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end gap-2">
                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900">
                            KES {sale.amount.toLocaleString()}
                          </p>
                          <p className="text-sm text-green-600">
                            Commission: KES {sale.commission.toLocaleString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedSale(sale)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                          {sale.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                className="bg-green-500 hover:bg-green-600"
                                onClick={() => handleApprove(sale.id)}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => openRejectDialog(sale)}
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Sale Details Dialog */}
      <Dialog open={!!selectedSale && !showRejectDialog} onOpenChange={() => setSelectedSale(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Sale Details</DialogTitle>
            <DialogDescription>
              Submitted on {selectedSale && new Date(selectedSale.createdAt).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          {selectedSale && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Status</span>
                {getStatusBadge(selectedSale.status)}
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Product Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Product</span>
                    <span className="font-medium">{selectedSale.productName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Amount</span>
                    <span className="font-medium">KES {selectedSale.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Commission</span>
                    <span className="font-medium text-green-600">
                      KES {selectedSale.commission.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Ambassador</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Name</span>
                    <span className="font-medium">{selectedSale.ambassadorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Referral Code</span>
                    <span className="font-medium">{selectedSale.referralCode}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Customer</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Name</span>
                    <span className="font-medium">{selectedSale.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Phone</span>
                    <span className="font-medium">{selectedSale.customerPhone}</span>
                  </div>
                </div>
              </div>

              {selectedSale.screenshot && (
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Payment Proof</h4>
                  <img
                    src={selectedSale.screenshot}
                    alt="Payment proof"
                    className="w-full rounded-lg border"
                  />
                </div>
              )}

              {selectedSale.status === 'pending' && (
                <div className="flex gap-3 pt-4">
                  <Button
                    className="flex-1 bg-green-500 hover:bg-green-600"
                    onClick={() => handleApprove(selectedSale.id)}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve Sale
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => openRejectDialog(selectedSale)}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Sale</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this sale.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowRejectDialog(false);
                  setRejectionReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject Sale
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SalesApproval;
