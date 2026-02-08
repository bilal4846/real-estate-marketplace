// src/pages/buyer/BuyerProfileSetup.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Upload, Loader2, X, User, Edit } from 'lucide-react';

const BuyerProfileSetup: React.FC = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    city: '',
    currentArea: '',
    areas: [] as string[],
    budgetMin: '',
    budgetMax: '',
    propertyTypes: [] as string[],
    bedrooms: '',
    bathrooms: '',
    purpose: '',
    buyerType: 'first-time',
    timeline: '',
    financing: 'cash',
    preferredContact: 'phone',
    bio: '',
    profilePhoto: '',
  });

  const cities = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta'];
  
  const cityAreas: Record<string, string[]> = {
    Karachi: ['DHA', 'Clifton', 'Gulshan-e-Iqbal', 'Bahria Town Karachi', 'Scheme 33', 'North Nazimabad', 'Malir', 'Korangi', 'PECHS', 'Gulistan-e-Johar'],
    Lahore: ['DHA Lahore', 'Bahria Town Lahore', 'Gulberg', 'Johar Town', 'Model Town', 'Garden Town'],
    Islamabad: ['F-6', 'F-7', 'F-8', 'F-10', 'F-11', 'E-11', 'Bahria Town', 'DHA Islamabad'],
    Rawalpindi: ['Bahria Town', 'DHA Rawalpindi', 'Saddar', 'Satellite Town'],
    Faisalabad: ['D Ground', 'People\'s Colony', 'Madina Town'],
    Multan: ['Boson Town', 'Cantt', 'Gulgasht'],
    Peshawar: ['Hayatabad', 'University Town', 'DHA Peshawar'],
    Quetta: ['Cantt', 'Satellite Town', 'Jinnah Town'],
  };

  // Pre-fill if editing
  useEffect(() => {
    if (user?.role === 'buyer' && user.buyerInfo) {
      setFormData({
        city: user.city || '',
        currentArea: '',
        areas: user.areas || [],
        budgetMin: user.buyerInfo.budgetMin?.toString() || '',
        budgetMax: user.buyerInfo.budgetMax?.toString() || '',
        propertyTypes: user.buyerInfo.propertyTypes || [],
        bedrooms: user.buyerInfo.bedrooms?.toString() || '',
        bathrooms: user.buyerInfo.bathrooms?.toString() || '',
        purpose: user.buyerInfo.purpose || '',
        buyerType: user.buyerInfo.buyerType || 'first-time',
        timeline: user.buyerInfo.timeline || '',
        financing: user.buyerInfo.financing || 'cash',
        preferredContact: user.buyerInfo.preferredContact || 'phone',
        bio: user.bio || '',
        profilePhoto: user.profilePhoto || '',
      });
    }
  }, [user]);

  const addArea = () => {
    if (formData.currentArea && !formData.areas.includes(formData.currentArea)) {
      setFormData(prev => ({ ...prev, areas: [...prev.areas, formData.currentArea], currentArea: '' }));
    }
  };

  const removeArea = (area: string) => {
    setFormData(prev => ({ ...prev, areas: prev.areas.filter(a => a !== area) }));
  };

  const togglePropertyType = (type: string) => {
    setFormData(prev => ({
      ...prev,
      propertyTypes: prev.propertyTypes.includes(type)
        ? prev.propertyTypes.filter(t => t !== type)
        : [...prev.propertyTypes, type]
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('files', file);

    try {
      const res = await axios.post('http://localhost:5000/api/upload', uploadFormData);
      if (res.data.images?.[0]) {
        setFormData(prev => ({ ...prev, profilePhoto: res.data.images[0] }));
        toast({ title: 'Success', description: 'Profile photo uploaded!' });
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Upload failed', variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const getProgress = () => {
    let score = 0;
    if (formData.profilePhoto) score += 15;
    if (formData.bio.trim()) score += 10;
    if (formData.city) score += 10;
    if (formData.areas.length > 0) score += 15;
    if (formData.budgetMin && formData.budgetMax) score += 20;
    if (formData.propertyTypes.length > 0) score += 15;
    if (formData.bedrooms) score += 5;
    if (formData.purpose) score += 5;
    if (formData.timeline) score += 5;
    return Math.min(score, 100);
  };

  const handleSubmit = async () => {
    if (!formData.city || formData.areas.length === 0 || !formData.budgetMin || !formData.budgetMax) {
      toast({ title: 'Error', description: 'City, areas, aur budget range zaroori hain!', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        city: formData.city,
        areas: formData.areas,
        bio: formData.bio.trim(),
        profilePhoto: formData.profilePhoto,
        buyerType: formData.buyerType,
        purpose: formData.purpose,
        budgetMin: Number(formData.budgetMin),
        budgetMax: Number(formData.budgetMax),
        propertyTypes: formData.propertyTypes,
        bedrooms: formData.bedrooms ? Number(formData.bedrooms) : 0,
        bathrooms: formData.bathrooms ? Number(formData.bathrooms) : 0,
        timeline: formData.timeline,
        financing: formData.financing,
        preferredContact: formData.preferredContact,
      };

      await axios.put('http://localhost:5000/api/profile/buyer', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Refresh user data
      const freshRes = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const freshUser = freshRes.data;
      setUser(freshUser);
      localStorage.setItem('user', JSON.stringify(freshUser));

      toast({ title: 'Success!', description: 'Buyer profile updated successfully!' });
      navigate('/my-profile');
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.msg || 'Failed to save profile', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center pb-12">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <User className="w-12 h-12 text-white" />
            </div>
            <CardTitle className="text-4xl font-bold">Complete Your Buyer Profile</CardTitle>
            <p className="text-xl text-muted-foreground mt-2">Agents will contact you faster with better matches</p>
            <Progress value={getProgress()} className="mt-8 h-3" />
            <p className="text-sm text-muted-foreground mt-2">{getProgress()}% Complete</p>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Profile Photo */}
            <div>
              <Label className="text-lg font-semibold">Profile Photo (Optional)</Label>
              <label className="cursor-pointer block mt-4">
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" disabled={uploading} />
                <div className="border-2 border-dashed rounded-2xl p-12 text-center hover:border-blue-400 transition">
                  {uploading ? (
                    <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500" />
                  ) : formData.profilePhoto ? (
                    <div>
                      <img src={formData.profilePhoto} alt="Profile" className="w-32 h-32 rounded-full mx-auto object-cover shadow-lg" />
                      <p className="text-sm text-green-600 mt-3">Photo uploaded</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Upload className="w-16 h-16 mx-auto text-gray-400" />
                      <p className="text-xl font-semibold">Click to upload</p>
                      <p className="text-sm text-muted-foreground">JPG, PNG</p>
                    </div>
                  )}
                </div>
              </label>
            </div>

            {/* Locations */}
            <div>
              <Label className="text-lg font-semibold">Preferred Locations <span className="text-red-500">*</span></Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Select value={formData.city} onValueChange={(v) => setFormData(prev => ({ ...prev, city: v, currentArea: '' }))}>
                  <SelectTrigger><SelectValue placeholder="Select City" /></SelectTrigger>
                  <SelectContent>{cities.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>

                <Select value={formData.currentArea} onValueChange={(v) => setFormData(prev => ({ ...prev, currentArea: v }))} disabled={!formData.city}>
                  <SelectTrigger><SelectValue placeholder="Select Area" /></SelectTrigger>
                  <SelectContent>
                    {formData.city && cityAreas[formData.city]?.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Button onClick={addArea} disabled={!formData.currentArea} className="h-12">Add Area</Button>
              </div>

              <div className="flex flex-wrap gap-2 mt-6">
                {formData.areas.map(area => (
                  <Badge key={area} variant="secondary" className="px-4 py-2 text-base">
                    {area}
                    <X className="w-4 h-4 ml-2 cursor-pointer" onClick={() => removeArea(area)} />
                  </Badge>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label>Minimum Budget (PKR) <span className="text-red-500">*</span></Label>
                <Input type="number" value={formData.budgetMin} onChange={e => setFormData(prev => ({ ...prev, budgetMin: e.target.value }))} placeholder="e.g. 50,00,000" />
              </div>
              <div>
                <Label>Maximum Budget (PKR) <span className="text-red-500">*</span></Label>
                <Input type="number" value={formData.budgetMax} onChange={e => setFormData(prev => ({ ...prev, budgetMax: e.target.value }))} placeholder="e.g. 1,50,00,000" />
              </div>
            </div>

            {/* Property Types */}
            <div>
              <Label className="text-lg font-semibold">Preferred Property Types</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                {['House', 'Apartment', 'Plot', 'Commercial', 'Farm House', 'Penthouse'].map(type => (
                  <Button
                    key={type}
                    variant={formData.propertyTypes.includes(type) ? 'default' : 'outline'}
                    onClick={() => togglePropertyType(type)}
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            {/* Other Preferences */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label>Bedrooms</Label>
                <Select value={formData.bedrooms} onValueChange={v => setFormData(prev => ({ ...prev, bedrooms: v }))}>
                  <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    {['1', '2', '3', '4', '5+'].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Purpose of Purchase</Label>
                <Select value={formData.purpose} onValueChange={v => setFormData(prev => ({ ...prev, purpose: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="own">Personal Use</SelectItem>
                    <SelectItem value="investment">Investment</SelectItem>
                    <SelectItem value="rental">Rental Income</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label>Buying Timeline</Label>
                <Select value={formData.timeline} onValueChange={v => setFormData(prev => ({ ...prev, timeline: v }))}>
                  <SelectTrigger><SelectValue placeholder="When?" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Within 1 month</SelectItem>
                    <SelectItem value="3months">Within 3 months</SelectItem>
                    <SelectItem value="6months">Within 6 months</SelectItem>
                    <SelectItem value="1year">Within 1 year</SelectItem>
                    <SelectItem value="flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Financing Method</Label>
                <Select value={formData.financing} onValueChange={v => setFormData(prev => ({ ...prev, financing: v }))}>
                  <SelectTrigger><SelectValue placeholder="How?" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Full Cash</SelectItem>
                    <SelectItem value="loan">Bank Loan</SelectItem>
                    <SelectItem value="installment">Installment Plan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Preferred Contact Method</Label>
              <Select value={formData.preferredContact} onValueChange={v => setFormData(prev => ({ ...prev, preferredContact: v }))}>
                <SelectTrigger><SelectValue placeholder="How to contact?" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Phone Call</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Additional Requirements / Bio</Label>
              <Textarea
                value={formData.bio}
                onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="e.g. Must be near school, park facing, west open, corner plot, etc."
                rows={5}
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              size="lg"
              className="w-full h-14 text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600"
            >
              {loading ? <Loader2 className="w-6 h-6 mr-2 animate-spin" /> : 'Save Profile & Start Searching'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BuyerProfileSetup;