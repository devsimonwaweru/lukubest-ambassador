/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Camera, Upload, X, CheckCircle, ShoppingBag, User, Phone, Banknote, Copy, Send 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { createSale, getProductNames, getProducts } from '@/services/database';
import { toast } from 'sonner';

const SubmitSale: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    productName: '',
    customerName: '',
    customerPhone: '',
    amount: '',
  });

  const productNames = getProductNames();
  const products = getProducts();

  const selectedProduct = products.find((p) => p.name === formData.productName);
  const estimatedCommission = selectedProduct && formData.amount
    ? Math.round(Number(formData.amount) * selectedProduct.commissionRate)
    : 0;

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopyCode = () => {
    if (user?.referralCode) {
      navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareCode = () => {
    if (user?.referralCode && formData.customerPhone) {
      const message = encodeURIComponent(
        `Hello ${formData.customerName || ''}, use my referral code ${user.referralCode} to get discounts and support our products!`
      );
      const phone = formData.customerPhone.startsWith('254')
        ? formData.customerPhone
        : `254${formData.customerPhone.replace(/^0/, '')}`;
      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    } else {
      toast.error('Please enter customer phone number to share referral code');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.productName || !formData.customerName || !formData.customerPhone || !formData.amount) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (Number(formData.amount) <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    setIsSubmitting(true);

    try {
      await createSale({
        userId: user!.id,
        productName: formData.productName,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        amount: Number(formData.amount),
        screenshot: previewImage || undefined,
      });

      toast.success('Sale submitted successfully! Awaiting approval.');
      navigate('/my-sales');
    } catch (error) {
      toast.error('Failed to submit sale. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Submit a Sale</h1>
        <p className="text-gray-600">Record a new sale to earn commission</p>
      </div>

      {/* Sale Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Sale Details</CardTitle>
          <CardDescription>
            Fill in the details of the sale you made
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Selection */}
            <div className="space-y-2">
              <Label htmlFor="product">
                <span className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4" />
                  Product *
                </span>
              </Label>
              <Select
                value={formData.productName}
                onValueChange={(value) => handleInputChange('productName', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a product" />
                </SelectTrigger>
                <SelectContent>
                  {productNames.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedProduct && (
                <p className="text-sm text-gray-500">
                  Commission rate: {(selectedProduct.commissionRate * 100).toFixed(0)}%
                </p>
              )}
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">
                  <span className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Customer Name *
                  </span>
                </Label>
                <Input
                  id="customerName"
                  placeholder="Enter customer name"
                  value={formData.customerName}
                  onChange={(e) => handleInputChange('customerName', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">
                  <span className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Customer Phone *
                  </span>
                </Label>
                <Input
                  id="customerPhone"
                  type="tel"
                  placeholder="254712345678"
                  value={formData.customerPhone}
                  onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                />
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">
                <span className="flex items-center gap-2">
                  <Banknote className="h-4 w-4" />
                  Amount Paid (KES) *
                </span>
              </Label>
              <Input
                id="amount"
                type="number"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                min="1"
              />
              {estimatedCommission > 0 && (
                <p className="text-sm text-green-600">
                  Estimated commission: KES {estimatedCommission.toLocaleString()}
                </p>
              )}
            </div>

            {/* Screenshot Upload */}
            <div className="space-y-2">
              <Label>
                <span className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Payment Screenshot (Optional)
                </span>
              </Label>
              
              {!previewImage ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors"
                >
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Click to upload M-Pesa screenshot</p>
                  <p className="text-xs text-gray-400 mt-1">Max file size: 5MB</p>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={previewImage}
                    alt="Payment proof"
                    className="w-full max-h-64 object-contain rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  Submitting...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Submit Sale
                </span>
              )}
            </Button>

            <p className="text-xs text-gray-500 text-center">
              * Required fields. Your sale will be reviewed by an admin before commission is added.
            </p>
          </form>
        </CardContent>
      </Card>

      {/* Referral Code Share */}
      {user?.referralCode && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="space-y-3">
            <h3 className="font-semibold text-yellow-900">Referral Code</h3>
            <div className="flex items-center gap-3">
              <span className="font-bold text-lg tracking-wider">{user.referralCode}</span>
              <Button size="sm" variant="outline" onClick={handleCopyCode}>
                {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="outline" onClick={handleShareCode}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-yellow-700">
              Copy or share this code with your customer to earn commissions faster.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Tips Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Tips for Success</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Always provide accurate customer information</li>
            <li>• Upload M-Pesa screenshots for faster approval</li>
            <li>• Share your referral code with potential customers</li>
            <li>• Use marketing materials to promote products</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubmitSale;