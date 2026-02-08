// src/pages/buyer/BuyerProfileView.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Edit,
  Mail,
  Phone,
  MapPin,
  DollarSign,
  Home,
  Clock,
  CreditCard,
  User as UserIcon,
  Key,
  UserCheck,
  Building,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';

const BuyerProfileView: React.FC = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'account'>('profile');

  // Account tab states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== 'buyer') return null;

  const buyerInfo = user.buyerInfo || {};

  // Refresh user on mount (same as seller)
  useEffect(() => {
    const refreshProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await axios.get('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
      } catch (err) {
        console.error('Failed to refresh user');
      }
    };

    refreshProfile();
  }, [setUser]);

  const getProfileSetupLink = () => '/buyer/profile-setup';

  // Same account update logic as seller
  const handleUpdateAccount = async () => {
    if (!name.trim()) {
      return toast({ title: 'Error', description: 'Name is required', variant: 'destructive' });
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const userId = user._id || user.id;

      const updateData: any = { name };
      if (email !== user.email) updateData.email = email;
      if (phone !== user.phone) updateData.phone = phone;

      if (newPassword) {
        if (newPassword !== confirmPassword) {
          toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
          setLoading(false);
          return;
        }
        updateData.password = newPassword;
      }

      const res = await axios.put(
        `http://localhost:5000/api/auth/${userId}`,
        updateData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedUser = { ...user, ...res.data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      toast({ title: 'Success', description: 'Account updated successfully!' });

      // Reset password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to update account',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-5 min-h-screen">

        {/* SIDEBAR - Exact same as Seller */}
        <aside className="lg:col-span-1 border-r">
          <Card className="h-full rounded-none shadow-none">
            <CardHeader>
              <CardTitle>Account Menu</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Button
                variant={activeTab === 'profile' ? 'default' : 'ghost'}
                className="w-full justify-start rounded-none px-6 py-5"
                onClick={() => setActiveTab('profile')}
              >
                <UserCheck className="w-5 h-5 mr-3" />
                My Profile
              </Button>
              <Button
                variant={activeTab === 'account' ? 'default' : 'ghost'}
                className="w-full justify-start rounded-none px-6 py-5"
                onClick={() => setActiveTab('account')}
              >
                <Key className="w-5 h-5 mr-3" />
                Account Settings
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* MAIN CONTENT */}
        <main className="lg:col-span-4 p-8 space-y-8">

          {/* HEADER - Same as Seller */}
          <Card className="shadow-card">
            <CardContent className="p-6 flex items-center gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user.profilePhoto || user.avatar} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-3xl">
                  {user.name?.[0]?.toUpperCase() || <UserIcon />}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold">{user.name}</h1>
                <div className="flex gap-2 mt-2">
                  <Badge>{user.role.toUpperCase()}</Badge>
                  {buyerInfo.buyerType && (
                    <Badge variant="secondary">
                      {buyerInfo.buyerType.replace('-', ' ').charAt(0).toUpperCase() + buyerInfo.buyerType.slice(1).replace('-', ' ')}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <>
              {/* Contact Info */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex gap-4">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Phone className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">+92 {user.phone || 'Not provided'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Buyer Specific Profile */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Buying Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">

                  {user.bio && (
                    <p className="italic text-muted-foreground text-lg">“{user.bio}”</p>
                  )}

                  {(user.city || user.areas?.length > 0) && (
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <MapPin className="w-5 h-5" /> Preferred Locations
                      </h4>
                      {user.city && <p className="font-medium text-lg">{user.city}</p>}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {user.areas?.map((area: string) => (
                          <Badge key={area} variant="secondary" className="px-4 py-2">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {(buyerInfo.budgetMin || buyerInfo.budgetMax) && (
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <DollarSign className="w-5 h-5" /> Budget Range
                      </h4>
                      <p className="text-2xl font-bold text-green-600">
                        PKR {buyerInfo.budgetMin?.toLocaleString()} — {buyerInfo.budgetMax?.toLocaleString()}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {buyerInfo.propertyTypes?.length > 0 && (
                      <div className="p-4 border rounded-lg">
                        <Home className="w-8 h-8 mx-auto mb-3 text-blue-500" />
                        <p className="text-center font-semibold">Property Types</p>
                        <div className="flex flex-wrap gap-2 justify-center mt-2">
                          {buyerInfo.propertyTypes.map((type: string) => (
                            <Badge key={type} variant="outline">{type}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {buyerInfo.bedrooms > 0 && (
                      <div className="p-4 border rounded-lg text-center">
                        <Building className="w-8 h-8 mx-auto mb-3 text-purple-500" />
                        <p className="text-2xl font-bold">{buyerInfo.bedrooms}+</p>
                        <p className="text-sm text-muted-foreground">Bedrooms</p>
                      </div>
                    )}

                    {buyerInfo.purpose && (
                      <div className="p-4 border rounded-lg text-center">
                        <UserIcon className="w-8 h-8 mx-auto mb-3 text-indigo-500" />
                        <p className="font-semibold capitalize">
                          {buyerInfo.purpose === 'own' ? 'Personal Use' : buyerInfo.purpose === 'investment' ? 'Investment' : 'Rental Income'}
                        </p>
                        <p className="text-sm text-muted-foreground">Purpose</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {buyerInfo.timeline && (
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5" />
                        <div>
                          <p className="text-sm text-muted-foreground">Buying Timeline</p>
                          <p className="font-medium capitalize">{buyerInfo.timeline.replace('months', ' Months')}</p>
                        </div>
                      </div>
                    )}
                    {buyerInfo.financing && (
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5" />
                        <div>
                          <p className="text-sm text-muted-foreground">Financing</p>
                          <p className="font-medium capitalize">{buyerInfo.financing}</p>
                        </div>
                      </div>
                    )}
                    {buyerInfo.preferredContact && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5" />
                        <div>
                          <p className="text-sm text-muted-foreground">Preferred Contact</p>
                          <p className="font-medium capitalize">{buyerInfo.preferredContact}</p>
                        </div>
                      </div>
                    )}
                  </div>

                </CardContent>
              </Card>
            </>
          )}

          {/* ACCOUNT TAB - Identical to Seller */}
          {activeTab === 'account' && (
            <Card className="shadow-card max-w-2xl">
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label>Full Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </div>

                <div>
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
                </div>

                <div>
                  <Label>Phone Number</Label>
                  <Input
                    type="tel"
                    placeholder="+923001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Recommended for faster communication with agents
                  </p>
                </div>

                <div className="space-y-3">
                  <Label>Change Password (Optional)</Label>
                  <Input
                    type="password"
                    placeholder="Current password (required to change)"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <Button onClick={handleUpdateAccount} disabled={loading} className="w-full">
                  {loading ? 'Updating...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* FOOTER BUTTONS */}
          <div className="flex gap-4 flex-wrap">
            <Link to={getProfileSetupLink()}>
              <Button size="lg">
                <Edit className="w-5 h-5 mr-2" />
                Edit Buying Preferences
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline">
                <Home className="w-5 h-5 mr-2" />
                Dashboard
              </Button>
            </Link>
          </div>

        </main>
      </div>
    </div>
  );
};

export default BuyerProfileView;