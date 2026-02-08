// src/pages/MyProfile.tsx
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
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';

const AgentProfileView: React.FC = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'account'>('profile');

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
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

// ← Optional: Phone validation (simple Pakistani format)
    if (phone && !/^\d{10,12}$/.test(phone.replace(/\D/g, ''))) {
      return toast({
        title: 'Invalid Phone',
        description: 'Please enter a valid 10-12 digit phone number',
        variant: 'destructive',
      });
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

      setUser({ ...user, ...res.data, phone: res.data.phone || phone });
      localStorage.setItem('user', JSON.stringify({ ...user, ...res.data,phone: res.data.phone || phone }));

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

    const res = await axios.get('http://localhost:5000/api/auth/me');
    setUser(res.data);
    localStorage.setItem('user', JSON.stringify(res.data));
  };

  refreshProfile();
}, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="grid grid-cols-1 lg:grid-cols-5 min-h-screen">

        {/* SIDEBAR */}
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

          {/* HEADER */}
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
              {/* CONTACT */}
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

              {/* PROFESSIONAL PROFILE */}
              {user.role === 'agent' && (
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle>Professional Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-8">

                    {user.bio && <p className="italic text-muted-foreground">“{user.bio}”</p>}

                    {(user.city || user.areas?.length > 0) && (
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <MapPin /> Service Areas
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
                      {user.agentInfo?.companyName && (
                        <div className="p-4 border rounded-lg text-center">
                          <Building className="mx-auto mb-2" />
                          <p className="font-semibold">{user.agentInfo.companyName}</p>
                        </div>
                      )}
                      {user.agentInfo?.totalDealsClosed > 0 && (
                        <div className="p-4 border rounded-lg text-center">
                          <Users className="mx-auto mb-2" />
                          <p className="text-2xl font-bold">{user.agentInfo.totalDealsClosed}</p>
                          <p className="text-sm text-muted-foreground">Deals Closed</p>
                        </div>
                      )}
                      {user.agentInfo?.yearsExperience > 0 && (
                        <div className="p-4 border rounded-lg text-center">
                          <Calendar className="mx-auto mb-2" />
                          <p className="text-2xl font-bold">
                            {user.agentInfo.yearsExperience}+
                          </p>
                          <p className="text-sm text-muted-foreground">Years Experience</p>
                        </div>
                      )}
                    </div>

                    {user.agentInfo?.languages?.length > 0 && (
                      <div>
                        <h4 className="font-semibold flex items-center gap-2 mb-2">
                          <Globe /> Languages
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {user.agentInfo.languages.map((l: string) => (
                            <Badge key={l}>{l}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {user.agentInfo?.responseTime && (
                      <div className="flex items-center gap-3">
                        <Clock />
                        <span>Response Time: {user.agentInfo.responseTime}</span>
                      </div>
                    )}

                    {user.agentInfo?.officeAddress && (
                      <div>
                        <h4 className="font-semibold">Office Address</h4>
                        <p className="text-muted-foreground">{user.agentInfo.officeAddress}</p>
                      </div>
                    )}

                    {user.agentInfo?.gallery?.length > 0 && (
                      <div>
                        <h4 className="font-semibold flex items-center gap-2 mb-3">
                         <ImageIcon className="w-5 h-5" />Gallery
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {user.agentInfo.gallery.map((img: string, i: number) => (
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

          {/* ACCOUNT TAB */}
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
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-medium">+92</span>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} // sirf digits allow
              placeholder="3001234567"
              maxLength={10}
              className="flex-1"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Enter 10-digit number (without 0 or +92)
          </p>
        </div>

        <div></div>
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

          {/* FOOTER */}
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

export default AgentProfileView;
