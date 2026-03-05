 
import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Image,
  PlusCircle,
  Receipt,
  Trophy,
  User,
  LogOut,
  Copy,
  Send,
  CheckCircle
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const AmbassadorLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [copied, setCopied] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
  };

  const handleCopyCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      toast.success("Referral code copied!");

      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareCode = () => {
    if (user?.referralCode) {
      const message = encodeURIComponent(
        `Join Lukubest using my referral code ${user.referralCode}`
      );

      window.open(`https://wa.me/?text=${message}`, "_blank");
    }
  };

  const navItems = [
    { path: "/ambassador", label: "Dashboard", icon: LayoutDashboard },
    { path: "/ambassador/materials", label: "Materials", icon: Image },
    { path: "/ambassador/submit", label: "Submit Sale", icon: PlusCircle },
    { path: "/ambassador/mysales", label: "My Sales", icon: Receipt },
    { path: "/ambassador/leaderboard", label: "Leaderboard", icon: Trophy },
    { path: "/ambassador/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* HEADER */}
      <header className="bg-white shadow-sm sticky top-0 z-50">

        <div className="max-w-7xl mx-auto px-4">

          <div className="flex justify-between items-center h-16">

            {/* LOGO */}
            <div className="flex items-center gap-2">

              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold">L</span>
              </div>

              <div>
                <h1 className="font-bold text-lg">Lukubest</h1>
                <p className="text-xs text-gray-500">Ambassador</p>
              </div>

            </div>

            {/* DESKTOP NAV */}
            <nav className="hidden md:flex gap-2">

              {navItems.map((item) => (

                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/ambassador"}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg text-sm ${
                      isActive
                        ? "bg-orange-100 text-orange-700"
                        : "text-gray-600 hover:bg-gray-100"
                    }`
                  }
                >

                  {item.label}

                </NavLink>

              ))}

            </nav>

            {/* USER */}
            <div className="flex items-center gap-2">

              <div className="hidden md:flex flex-col text-right">

                <p className="text-sm font-medium">{user?.name}</p>

                <div className="flex items-center gap-1">

                  <span className="text-xs">{user?.referralCode}</span>

                  <Button size="icon" variant="ghost" onClick={handleCopyCode}>
                    {copied ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>

                  <Button size="icon" variant="ghost" onClick={handleShareCode}>
                    <Send className="h-4 w-4 text-green-600" />
                  </Button>

                </div>

                <p className="text-xs text-orange-600">
                  KES {user?.balance?.toLocaleString()}
                </p>

              </div>

              <Button
                variant="ghost"
                size="icon"
                className="text-red-600"
                onClick={handleLogout}
              >
                <LogOut className="h-5 w-5" />
              </Button>

            </div>

          </div>

        </div>

      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">

        <div className="max-w-7xl mx-auto p-6">

          <Outlet />

        </div>

      </main>

    </div>
  );
};

export default AmbassadorLayout;