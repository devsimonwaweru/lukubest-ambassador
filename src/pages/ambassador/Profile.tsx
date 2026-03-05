/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { User, Phone, GraduationCap, BookOpen, Calendar, Copy, CheckCircle, Edit2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    university: user?.university || '',
    course: user?.course || '',
    yearOfStudy: user?.yearOfStudy || '',
  });

  // Sync form data if user changes (e.g., loaded async)
  useEffect(() => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      university: user?.university || '',
      course: user?.course || '',
      yearOfStudy: user?.yearOfStudy || '',
    });
  }, [user]);

  const handleCopyCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      const updated = await updateUser(formData);
      if (updated) {
        setIsEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to update profile.');
      }
    } catch (error) {
      toast.error('An error occurred while updating profile.');
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      university: user?.university || '',
      course: user?.course || '',
      yearOfStudy: user?.yearOfStudy || '',
    });
    setIsEditing(false);
  };

  // Detect if any changes were made
  const hasChanges =
    formData.name !== user?.name ||
    formData.university !== user?.university ||
    formData.course !== user?.course ||
    formData.yearOfStudy !== user?.yearOfStudy;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600">Manage your account information</p>
      </div>

      {/* Referral Code Card */}
      <Card className="bg-gradient-to-r from-orange-500 to-red-600 text-white border-0">
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-orange-100 text-sm mb-2">Your Referral Code</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl font-bold tracking-wider">{user?.referralCode}</span>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleCopyCode}
                className="bg-white/20 hover:bg-white/30 text-white border-0"
              >
                {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-orange-100 text-sm mt-2">
              Share this code with customers to earn commission
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Profile Information */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Personal Information</CardTitle>
          {!isEditing ? (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit2 className="h-4 w-4 mr-2" /> Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCancel}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={!hasChanges}
                className="bg-gradient-to-r from-orange-500 to-red-600"
              >
                <Save className="h-4 w-4 mr-2" /> Save
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" /> Full Name
              </span>
            </Label>
            {isEditing ? (
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            ) : (
              <p className="text-gray-900 font-medium">{user?.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> Phone Number
              </span>
            </Label>
            <Input value={formData.phone} disabled />
            <p className="text-xs text-gray-500">Phone number cannot be changed</p>
          </div>
        </CardContent>
      </Card>

      {/* Academic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Academic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>
              <span className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4" /> University
              </span>
            </Label>
            {isEditing ? (
              <Input
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
              />
            ) : (
              <p className="text-gray-900 font-medium">{user?.university}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              <span className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> Course
              </span>
            </Label>
            {isEditing ? (
              <Input
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
              />
            ) : (
              <p className="text-gray-900 font-medium">{user?.course}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Year of Study
              </span>
            </Label>
            {isEditing ? (
              <Input
                value={formData.yearOfStudy}
                onChange={(e) => setFormData({ ...formData, yearOfStudy: e.target.value })}
              />
            ) : (
              <p className="text-gray-900 font-medium">{user?.yearOfStudy}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Account Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Member Since</p>
              <p className="font-medium text-gray-900">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Account Status</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Current Balance</p>
              <p className="font-medium text-gray-900">
                KES {user?.balance?.toLocaleString() || 0}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500">Role</p>
              <p className="font-medium text-gray-900 capitalize">{user?.role}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;