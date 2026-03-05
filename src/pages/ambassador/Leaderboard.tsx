/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { Trophy, Medal, Crown, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { getLeaderboard } from "@/services/database";
import type { LeaderboardEntry } from "@/types";
import { useNavigate } from "react-router-dom";

const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }

    const loadLeaderboard = async () => {
      setLoading(true);

      const lb = await getLeaderboard(period);

      setLeaderboard(lb);

      const entry = lb.find((e) => e.userId === user.id);

      if (entry) {
        setUserRank(entry);
      } else {
        setUserRank(null);
      }

      setLoading(false);
    };

    loadLeaderboard();
  }, [period, user]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Medal className="h-6 w-6 text-orange-400" />;
      default:
        return <span className="text-lg font-bold text-gray-500">#{rank}</span>;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="text-center">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-500" />
          Leaderboard
        </h1>
        <p className="text-gray-600">Top performing ambassadors</p>
      </div>

      {/* USER RANK */}
      {userRank && (
        <Card className="bg-gradient-to-r from-orange-500 to-red-600 text-white border-0">
          <CardContent className="p-6 flex justify-between items-center">

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold">#{userRank.rank}</span>
              </div>

              <div>
                <p className="text-sm text-orange-100">Your Rank</p>
                <p className="text-xl font-bold">{user?.name}</p>
                <p className="text-sm">{user?.referralCode}</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-3xl font-bold">
                KES {userRank.totalSales.toLocaleString()}
              </p>
              <p className="text-sm text-orange-100">Sales</p>
              <p className="text-lg">
                KES {userRank.totalCommission.toLocaleString()} earned
              </p>
            </div>

          </CardContent>
        </Card>
      )}

      {/* PERIOD TABS */}
      <Tabs value={period} onValueChange={(v) => setPeriod(v as any)}>
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="daily">Today</TabsTrigger>
          <TabsTrigger value="weekly">Week</TabsTrigger>
          <TabsTrigger value="monthly">Month</TabsTrigger>
        </TabsList>

        <TabsContent value={period} className="mt-6">

          {/* PODIUM */}
          {leaderboard.length >= 3 && (
            <div className="flex justify-center items-end gap-4 mb-8">

              {/* SECOND */}
              <div className="text-center">
                <Medal className="mx-auto h-8 w-8 text-gray-400" />
                <p>{leaderboard[1]?.name}</p>
                <p className="text-sm text-gray-500">
                  KES {leaderboard[1]?.totalSales.toLocaleString()}
                </p>
                <div className="h-20 w-20 bg-gray-200 flex items-center justify-center rounded-t-lg mt-2">
                  2
                </div>
              </div>

              {/* FIRST */}
              <div className="text-center">
                <Crown className="mx-auto h-10 w-10 text-yellow-500" />
                <p>{leaderboard[0]?.name}</p>
                <p className="text-sm text-gray-500">
                  KES {leaderboard[0]?.totalSales.toLocaleString()}
                </p>
                <div className="h-28 w-24 bg-yellow-100 flex items-center justify-center rounded-t-lg mt-2">
                  1
                </div>
              </div>

              {/* THIRD */}
              <div className="text-center">
                <Medal className="mx-auto h-8 w-8 text-orange-400" />
                <p>{leaderboard[2]?.name}</p>
                <p className="text-sm text-gray-500">
                  KES {leaderboard[2]?.totalSales.toLocaleString()}
                </p>
                <div className="h-16 w-20 bg-orange-100 flex items-center justify-center rounded-t-lg mt-2">
                  3
                </div>
              </div>

            </div>
          )}

          {/* FULL LIST */}
          <Card>
            <CardContent className="p-0">

              {leaderboard.length === 0 ? (
                <div className="text-center py-12">
                  <Trophy className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                  <p>No rankings yet</p>
                </div>
              ) : (
                <div className="divide-y">

                  {leaderboard.map((entry) => (
                    <div
                      key={entry.userId}
                      className={`flex items-center gap-4 p-4 ${
                        entry.userId === user?.id ? "bg-orange-50" : ""
                      }`}
                    >

                      <div className="w-12 flex justify-center">
                        {getRankIcon(entry.rank)}
                      </div>

                      <div className="flex-1">
                        <p className="font-semibold">{entry.name}</p>
                        <p className="text-sm text-gray-500">
                          {entry.referralCode}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold">
                          KES {entry.totalSales.toLocaleString()}
                        </p>
                        <p className="text-green-600 text-sm">
                          +KES {entry.totalCommission.toLocaleString()}
                        </p>
                      </div>

                    </div>
                  ))}

                </div>
              )}

            </CardContent>
          </Card>

          {/* TIPS */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4 flex gap-3">

              <Star className="text-blue-600" />

              <div>
                <h3 className="font-semibold text-blue-900">
                  How to climb the leaderboard
                </h3>

                <ul className="text-sm text-blue-800 mt-2 space-y-1">
                  <li>• Share your referral code</li>
                  <li>• Promote products on WhatsApp</li>
                  <li>• Submit every sale immediately</li>
                  <li>• Follow up customers</li>
                </ul>
              </div>

            </CardContent>
          </Card>

        </TabsContent>
      </Tabs>

    </div>
  );
};

export default Leaderboard;