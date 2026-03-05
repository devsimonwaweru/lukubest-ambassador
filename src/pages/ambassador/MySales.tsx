/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Receipt,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  Plus,
  Eye,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useAuth } from "@/hooks/useAuth";
import { getSalesByUserId } from "@/services/database";
import { toast } from "sonner";

import type { Sale } from "@/types";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MySales: React.FC = () => {
  const { user } = useAuth();

  const [sales, setSales] = useState<Sale[]>([]);
  const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);

  /* ---------------------------- */
  /* LOAD USER SALES */
  /* ---------------------------- */

  useEffect(() => {
    const loadSales = async () => {
      if (!user) return;

      try {
        setLoading(true);

        const userSales = await getSalesByUserId(user.id);

        setSales(userSales || []);
        setFilteredSales(userSales || []);
      } catch (error) {
        toast.error("Failed to load sales");
      } finally {
        setLoading(false);
      }
    };

    loadSales();
  }, [user]);

  /* ---------------------------- */
  /* FILTER SALES */
  /* ---------------------------- */

  useEffect(() => {
    let filtered = [...sales];

    if (searchQuery) {
      filtered = filtered.filter(
        (s) =>
          s.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.customerName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeTab !== "all") {
      filtered = filtered.filter((s) => s.status === activeTab);
    }

    setFilteredSales(filtered);
  }, [searchQuery, activeTab, sales]);

  /* ---------------------------- */
  /* STATUS BADGE */
  /* ---------------------------- */

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
      case "paid":
        return (
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="h-3 w-3 mr-1" />
            {status === "paid" ? "Paid" : "Approved"}
          </Badge>
        );

      case "pending":
        return (
          <Badge className="bg-orange-100 text-orange-700">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );

      case "rejected":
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

  /* ---------------------------- */

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
      case "paid":
        return <CheckCircle className="h-5 w-5 text-green-500" />;

      case "pending":
        return <Clock className="h-5 w-5 text-orange-500" />;

      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;

      default:
        return <Receipt className="h-5 w-5 text-gray-500" />;
    }
  };

  /* ---------------------------- */
  /* SALES STATS */
  /* ---------------------------- */

  const stats = {
    total: sales.length,

    approved: sales.filter(
      (s) => s.status === "approved" || s.status === "paid"
    ).length,

    pending: sales.filter((s) => s.status === "pending").length,

    rejected: sales.filter((s) => s.status === "rejected").length,

    totalEarnings: sales
      .filter((s) => s.status === "approved" || s.status === "paid")
      .reduce((sum, s) => sum + s.commission, 0),
  };

  /* ---------------------------- */

  if (loading) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Loading sales...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">My Sales</h1>
          <p className="text-gray-600">
            Track your sales and commissions
          </p>
        </div>

        <Link to="/submit-sale">
          <Button className="bg-gradient-to-r from-orange-500 to-red-600">
            <Plus className="h-4 w-4 mr-2" />
            Submit New Sale
          </Button>
        </Link>

      </div>

      {/* STATS */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Sales</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Approved</p>
            <p className="text-2xl font-bold text-green-600">
              {stats.approved}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-orange-600">
              {stats.pending}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Earnings</p>
            <p className="text-2xl font-bold text-purple-600">
              KES {stats.totalEarnings.toLocaleString()}
            </p>
          </CardContent>
        </Card>

      </div>

      {/* SEARCH */}

      <div className="relative">

        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

        <Input
          placeholder="Search by product or customer name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />

      </div>

      {/* TABS */}

      <Tabs value={activeTab} onValueChange={setActiveTab}>

        <TabsList className="grid grid-cols-4 w-full">

          <TabsTrigger value="all">
            All ({stats.total})
          </TabsTrigger>

          <TabsTrigger value="pending">
            Pending ({stats.pending})
          </TabsTrigger>

          <TabsTrigger value="approved">
            Approved ({stats.approved})
          </TabsTrigger>

          <TabsTrigger value="rejected">
            Rejected ({stats.rejected})
          </TabsTrigger>

        </TabsList>

        <TabsContent value={activeTab} className="mt-6">

          {filteredSales.length === 0 ? (
            <div className="text-center py-12">

              <Receipt className="h-16 w-16 text-gray-300 mx-auto mb-4" />

              <h3 className="text-lg font-medium mb-2">
                No sales found
              </h3>

              <p className="text-gray-500 mb-4">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Submit your first sale"}
              </p>

              <Link to="/submit-sale">
                <Button className="bg-gradient-to-r from-orange-500 to-red-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Submit Sale
                </Button>
              </Link>

            </div>
          ) : (
            <div className="space-y-3">

              {filteredSales.map((sale) => (

                <Card
                  key={sale.id}
                  className="cursor-pointer hover:shadow-md"
                  onClick={() => setSelectedSale(sale)}
                >

                  <CardContent className="p-4">

                    <div className="flex items-center gap-4">

                      <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                        {getStatusIcon(sale.status)}
                      </div>

                      <div className="flex-1">

                        <div className="flex justify-between">

                          <h3 className="font-semibold">
                            {sale.productName}
                          </h3>

                          {getStatusBadge(sale.status)}

                        </div>

                        <p className="text-sm text-gray-500">
                          {sale.customerName}
                        </p>

                        <div className="flex gap-3 mt-1 text-sm">

                          <span className="font-medium">
                            KES {sale.amount.toLocaleString()}
                          </span>

                          <span className="text-green-600">
                            +KES {sale.commission.toLocaleString()}
                          </span>

                          <span className="text-gray-500">
                            {new Date(
                              sale.createdAt
                            ).toLocaleDateString()}
                          </span>

                        </div>

                      </div>

                      <Eye className="h-5 w-5 text-gray-400" />

                    </div>

                  </CardContent>

                </Card>

              ))}

            </div>
          )}

        </TabsContent>
      </Tabs>

      {/* SALE DETAILS */}

      <Dialog
        open={!!selectedSale}
        onOpenChange={() => setSelectedSale(null)}
      >

        <DialogContent className="max-w-md">

          <DialogHeader>

            <DialogTitle>Sale Details</DialogTitle>

            <DialogDescription>
              {selectedSale &&
                new Date(selectedSale.createdAt).toLocaleString()}
            </DialogDescription>

          </DialogHeader>

          {selectedSale && (

            <div className="space-y-4">

              <div className="flex justify-between">
                <span>Status</span>
                {getStatusBadge(selectedSale.status)}
              </div>

              <div className="border-t pt-4">

                <div className="flex justify-between text-sm">
                  <span>Product</span>
                  <span>{selectedSale.productName}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span>Amount</span>
                  <span>
                    KES {selectedSale.amount.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span>Commission</span>
                  <span className="text-green-600">
                    KES {selectedSale.commission.toLocaleString()}
                  </span>
                </div>

              </div>

              {selectedSale.screenshot && (
                <img
                  src={selectedSale.screenshot}
                  alt="payment proof"
                  className="rounded-lg border"
                />
              )}

            </div>

          )}

        </DialogContent>

      </Dialog>

    </div>
  );
};

export default MySales;