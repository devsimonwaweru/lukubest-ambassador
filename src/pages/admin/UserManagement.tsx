import React, { useState, useEffect } from 'react';
import { Users, Search, User, Shield, GraduationCap, Phone, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getUsers, getSalesByUserId } from '@/services/database';
import type { User as UserType, Sale } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface UserWithStats extends UserType {
  totalSales: number;
  totalEarnings: number;
  approvedSales: number;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserWithStats[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [userSales, setUserSales] = useState<Sale[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    let filtered = users;

    if (activeTab !== 'all') {
      filtered = filtered.filter((u) => u.role === activeTab);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (u) =>
          u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.referralCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.phone.includes(searchQuery) ||
          u.course.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [searchQuery, activeTab, users]);

  const loadUsers = () => {
    const allUsers = getUsers();
    const usersWithStats: UserWithStats[] = allUsers.map((user) => {
      const sales = getSalesByUserId(user.id);
      const approvedSales = sales.filter((s) => s.status === 'approved' || s.status === 'paid');
      const totalEarnings = approvedSales.reduce((sum, s) => sum + s.commission, 0);

      return {
        ...user,
        totalSales: sales.length,
        totalEarnings,
        approvedSales: approvedSales.length,
      };
    });

    setUsers(usersWithStats);
    setFilteredUsers(usersWithStats);
  };

  const handleViewUser = (user: UserWithStats) => {
    setSelectedUser(user);
    const sales = getSalesByUserId(user.id);
    setUserSales(sales);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return (
          <Badge className="bg-purple-100 text-purple-700">
            <Shield className="h-3 w-3 mr-1" />
            Admin
          </Badge>
        );
      case 'ambassador':
        return (
          <Badge className="bg-blue-100 text-blue-700">
            <User className="h-3 w-3 mr-1" />
            Ambassador
          </Badge>
        );
      default:
        return <Badge>{role}</Badge>;
    }
  };

  const totalAmbassadors = users.filter((u) => u.role === 'ambassador').length;
  const totalAdmins = users.filter((u) => u.role === 'admin').length;
  const totalEarnings = users.reduce((sum, u) => sum + u.totalEarnings, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-600">Manage ambassadors and administrators</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Ambassadors</p>
                <p className="text-2xl font-bold text-blue-600">{totalAmbassadors}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Admins</p>
                <p className="text-2xl font-bold text-purple-600">{totalAdmins}</p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Shield className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Paid Out</p>
                <p className="text-2xl font-bold text-green-600">
                  KES {(totalEarnings / 1000).toFixed(0)}k
                </p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Wallet className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search by name, referral code, phone, or course..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All ({users.length})</TabsTrigger>
          <TabsTrigger value="ambassador">Ambassadors ({totalAmbassadors})</TabsTrigger>
          <TabsTrigger value="admin">Admins ({totalAdmins})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
              <p className="text-gray-500">Try adjusting your search</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <Card key={user.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-lg">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{user.name}</h3>
                            {getRoleBadge(user.role)}
                          </div>
                          <p className="text-sm text-gray-500">
                            {user.referralCode} • {user.phone}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                            <GraduationCap className="h-4 w-4" />
                            {user.course} • {user.yearOfStudy}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="text-right">
                          <div className="flex items-center gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Sales</p>
                              <p className="font-semibold text-gray-900">{user.totalSales}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Earnings</p>
                              <p className="font-semibold text-green-600">
                                KES {user.totalEarnings.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewUser(user)}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* User Details Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Member since {selectedUser?.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : '-'}
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedUser.name}</h3>
                  <p className="text-gray-500">{selectedUser.referralCode}</p>
                  {getRoleBadge(selectedUser.role)}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Contact Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span>{selectedUser.phone}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Academic Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">University</span>
                    <span>{selectedUser.university}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Course</span>
                    <span>{selectedUser.course}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Year</span>
                    <span>{selectedUser.yearOfStudy}</span>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-2">Performance</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-gray-900">{selectedUser.totalSales}</p>
                    <p className="text-xs text-gray-500">Total Sales</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600">{selectedUser.approvedSales}</p>
                    <p className="text-xs text-gray-500">Approved</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      KES {selectedUser.totalEarnings.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">Earnings</p>
                  </div>
                </div>
              </div>

              {userSales.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Recent Sales</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {userSales.slice(0, 5).map((sale) => (
                      <div key={sale.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <div>
                          <p className="text-sm font-medium">{sale.productName}</p>
                          <p className="text-xs text-gray-500">{new Date(sale.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">KES {sale.amount.toLocaleString()}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            sale.status === 'approved' || sale.status === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : sale.status === 'pending'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {sale.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagement;
