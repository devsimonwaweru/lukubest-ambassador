/* eslint-disable react-hooks/set-state-in-effect */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Copy, 
  CheckCircle, 
  TrendingUp, 
  ShoppingBag, 
  Wallet, 
  Trophy,
  ArrowRight,
  Image,
  PlusCircle,
  Receipt
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { getSalesByUserId, getLeaderboard, getMaterials } from '@/services/database';
import type { Sale, LeaderboardEntry, Material } from '@/types';
import { toast } from 'sonner';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [sales, setSales] = useState<Sale[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [, setMaterials] = useState<Material[]>([]);
  const [userRank, setUserRank] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      const userSales = getSalesByUserId(user.id);
      setSales(userSales);
      
      const lb = getLeaderboard('daily');
      setLeaderboard(lb);
      
      const userEntry = lb.find((entry) => entry.userId === user.id);
      setUserRank(userEntry?.rank || null);
      
      const mats = getMaterials().slice(0, 3);
      setMaterials(mats);
    }
  }, [user]);

  const handleCopyCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const totalSales = sales.length;
  const approvedSales = sales.filter((s) => s.status === 'approved' || s.status === 'paid').length;
  const pendingSales = sales.filter((s) => s.status === 'pending').length;
  const totalEarnings = sales
    .filter((s) => s.status === 'approved' || s.status === 'paid')
    .reduce((sum, s) => sum + s.commission, 0);

  const quickActions = [
    { 
      label: 'Submit Sale', 
      icon: PlusCircle, 
      path: '/ambassador/submit',
      color: 'bg-blue-500',
      description: 'Record a new sale'
    },
    { 
      label: 'Materials', 
      icon: Image, 
      path: '/ambassador/materials',
      color: 'bg-purple-500',
      description: 'Download marketing assets'
    },
    { 
      label: 'My Sales', 
      icon: Receipt, 
      path: '/ambassador/mysales',
      color: 'bg-green-500',
      description: 'View your sales history'
    },
  ];

  return (
    <div className="space-y-6">

      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-gray-600">Here's your ambassador dashboard</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Your Rank:</span>
          <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
            {userRank ? `#${userRank}` : 'Not ranked yet'}
          </span>
        </div>
      </div>

      {/* Referral Code */}
      <Card className="bg-gradient-to-r from-orange-500 to-red-600 text-white border-0">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>
              <p className="text-orange-100 text-sm mb-1">
                Your Unique Referral Code
              </p>

              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold tracking-wider">
                  {user?.referralCode}
                </span>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleCopyCode}
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="text-right">
              <p className="text-orange-100 text-sm">Current Balance</p>
              <p className="text-3xl font-bold">
                KES {user?.balance?.toLocaleString() || 0}
              </p>
            </div>

          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <Card>
          <CardContent className="p-4 flex justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Sales</p>
              <p className="text-2xl font-bold">{totalSales}</p>
            </div>
            <ShoppingBag className="text-blue-500" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex justify-between">
            <div>
              <p className="text-sm text-gray-500">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {approvedSales}
              </p>
            </div>
            <CheckCircle className="text-green-500" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-orange-600">
                {pendingSales}
              </p>
            </div>
            <TrendingUp className="text-orange-500" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex justify-between">
            <div>
              <p className="text-sm text-gray-500">Earnings</p>
              <p className="text-2xl font-bold text-purple-600">
                KES {totalEarnings.toLocaleString()}
              </p>
            </div>
            <Wallet className="text-purple-500" />
          </CardContent>
        </Card>

      </div>

      {/* Quick Actions */}

      <div>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>

        <div className="grid sm:grid-cols-3 gap-4">

          {quickActions.map((action) => (
            <Link key={action.path} to={action.path}>

              <Card className="hover:shadow-lg cursor-pointer">

                <CardContent className="p-4 flex gap-4 items-center">

                  <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center`}>
                    <action.icon className="text-white" />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold">{action.label}</h3>
                    <p className="text-sm text-gray-500">
                      {action.description}
                    </p>
                  </div>

                  <ArrowRight className="text-gray-400" />

                </CardContent>

              </Card>

            </Link>
          ))}

        </div>
      </div>

      {/* Leaderboard */}

      <Card>

        <CardHeader className="flex justify-between items-center">
          <CardTitle className="flex gap-2 items-center">
            <Trophy className="text-yellow-500" />
            Today's Top Performers
          </CardTitle>

          <Link to="/ambassador/leaderboard" className="text-orange-600 text-sm">
            Full Rankings
          </Link>
        </CardHeader>

        <CardContent>

          {leaderboard.slice(0,5).map((entry)=>(
            <div key={entry.userId} className="flex justify-between p-3 bg-gray-50 rounded mb-2">

              <div>
                <p className="font-medium">
                  {entry.name}
                  {entry.userId===user?.id && " (You)"}
                </p>
                <p className="text-xs text-gray-500">{entry.referralCode}</p>
              </div>

              <div className="text-right">
                <p className="font-medium">
                  KES {entry.totalSales.toLocaleString()}
                </p>
              </div>

            </div>
          ))}

        </CardContent>

      </Card>

    </div>
  );
};

export default Dashboard;