// src/pages/SellerDashboard/SellerProfileView.tsx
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
  Briefcase,
  Calendar,
  Star,
  User as UserIcon,
  Globe,
  Users,
  Image as ImageIcon,
  Clock,
  Building,
  Home,
  Key,
  UserCheck,
  MessageSquare,
  Contact,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';

const SellerProfileView: React.FC = () => {
  const { user, setUser } = useAuth();
  const [phone, setPhone] = useState(user?.phone || '');
  const [activeTab, setActiveTab] = useState<'profile' | 'account'>('profile');

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const getProfileSetupLink = () => {
    switch (user.role) {
      case 'buyer':
        return '/buyer/profile-setup';
      case 'seller':
        return '/seller/profile-setup';
      case 'agent':
        return '/agent/profile-setup';
      default:
        return '/dashboard';
    }
  };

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

      setUser({ ...user, ...res.data });
      localStorage.setItem('user', JSON.stringify({ ...user, ...res.data }));

      toast({ title: 'Success', description: 'Account updated successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Failed to update',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const refreshProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        // Add headers explicitly (though defaults are set, safe hai)
        const res = await axios.get('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const freshBackendUser = res.data;

        // IMPORTANT FIX: Properly map backend data to User interface (jaise AuthContext mein hota hai)
        const mappedUser = {
          _id: freshBackendUser._id,
          id: freshBackendUser._id, // Yeh line add karo – id set karo
          name: freshBackendUser.name || 'Unknown',
          email: freshBackendUser.email || '',
          role: freshBackendUser.role || 'buyer',
          avatar: freshBackendUser.avatar || freshBackendUser.profilePhoto || '',
          profilePhoto: freshBackendUser.profilePhoto || '',
          phone: freshBackendUser.phone || '',
          savedProperties: freshBackendUser.savedProperties || [],

          city: freshBackendUser.city || '',
          areas: freshBackendUser.areas || [],
          bio: freshBackendUser.bio || '',
          age: freshBackendUser.age || 0,
          profileCompleted: freshBackendUser.profileCompleted ?? false,
          completionPercentage: freshBackendUser.completionPercentage || 0,

          agentInfo: freshBackendUser.agentInfo || {
            yearsExperience: 0,
            specialties: [],
            serviceLocations: [],
            companyName: '',
            languages: [],
            totalDealsClosed: 0,
            officeAddress: '',
            responseTime: 'Within 24 hours',
            gallery: [],
          },
          sellerInfo: freshBackendUser.sellerInfo || {},
          buyerInfo: freshBackendUser.buyerInfo || {},
        };

        setUser(mappedUser);
        localStorage.setItem('user', JSON.stringify(mappedUser));
      } catch (err) {
        console.error('Profile refresh error:', err);
        toast({
          title: 'Error',
          description: 'Failed to refresh profile',
          variant: 'destructive',
        });
      }
    };

    refreshProfile();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-5 min-h-screen">

        {/* SIDEBAR - Same as Agent */}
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

        {/* MAIN */}
        <main className="lg:col-span-4 p-8 space-y-8">

          {/* HEADER - Same as Agent */}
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
                  {user.age > 0 && <Badge variant="secondary">{user.age} years</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <>
              {/* CONTACT - Same as Agent */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex gap-4">
                    <Mail />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p>{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Phone />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p>+92 {user.phone || 'Not provided'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* PROFESSIONAL PROFILE - Seller Specific */}
              {user.role === 'seller' && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle>Professional Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-8">

                    {user.bio && <p className="italic text-muted-foreground">“{user.bio}”</p>}

                    {(user.city || user.areas?.length > 0) && (
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <MapPin /> Property Locations
                        </h4>
                        {user.city && <p className="font-medium">{user.city}</p>}
                        <div className="flex flex-wrap gap-2 mt-2">
                          {user.areas?.map((a: string) => (
                            <Badge key={a} variant="secondary">{a}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {user.sellerInfo?.sellerType && (
                        <div className="p-4 border rounded-lg text-center">
                          <UserIcon className="mx-auto mb-2" />
                          <p className="font-semibold capitalize">{user.sellerInfo.sellerType}</p>
                          <p className="text-sm text-muted-foreground">Seller Type</p>
                        </div>
                      )}
                      {user.sellerInfo?.companyName && (
                        <div className="p-4 border rounded-lg text-center">
                          <Building className="mx-auto mb-2" />
                          <p className="font-semibold">{user.sellerInfo.companyName}</p>
                        </div>
                      )}
                      {user.sellerInfo?.numProperties > 0 && (
                        <div className="p-4 border rounded-lg text-center">
                          <Home className="mx-auto mb-2" />
                          <p className="text-2xl font-bold">{user.sellerInfo.numProperties}</p>
                          <p className="text-sm text-muted-foreground">Properties Listed</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {user.sellerInfo?.preferredContact && (
                        <div className="flex items-center gap-3">
                          <Contact />
                          <span>Preferred Contact: {user.sellerInfo.preferredContact}</span>
                        </div>
                      )}
                      {user.sellerInfo?.availability && (
                        <div className="flex items-center gap-3">
                          <Clock />
                          <span>Availability: {user.sellerInfo.availability}</span>
                        </div>
                      )}
                    </div>

                    {user.sellerInfo?.gallery?.length > 0 && (
                      <div>
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                          <ImageIcon className="w-5 h-5" /> Gallery
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {user.sellerInfo.gallery.map((img: string, i: number) => (
                            <img
                              key={i}
                              src={img}
                              className="rounded-lg h-40 object-cover"
                            />
                          ))}
                        </div>
                      </div>
                    )}

                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* ACCOUNT TAB - Same as Agent */}
          {activeTab === 'account' && (
            <Card className="shadow-card max-w-2xl">
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label>Full Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <div>
  <Label>Phone Number</Label>
  <Input 
    type="tel" 
    placeholder="+923001234567" 
    value={phone || user?.phone || ''} 
    onChange={(e) => setPhone(e.target.value)} 
  />
  <p className="text-xs text-muted-foreground mt-1">
    Recommended for verification and faster communication
  </p>
</div>
                  <Label>Password</Label>
                  <Input
                    type="password"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <Input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-2"
                  />
                  <Input
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <Button onClick={handleUpdateAccount} disabled={loading} className="w-full">
                  {loading ? 'Updating...' : 'Save Changes'}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* FOOTER - Same as Agent */}
          <div className="flex gap-4">
            <Link to={getProfileSetupLink()}>
              <Button>
                <Edit className="mr-2" /> Edit Professional Profile
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline">
                <Home className="mr-2" /> Dashboard
              </Button>
            </Link>
          </div>

        </main>
      </div>
    </div>
  );
};

export default SellerProfileView;