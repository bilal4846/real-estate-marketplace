// src/pages/seller/SellerProfileSetup.tsx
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
import { Upload, Loader2, X, User } from 'lucide-react';

const SellerProfileSetup: React.FC = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    city: '',
    areas: [] as string[],
    currentArea: '',
    sellerType: 'individual',
    companyName: '',
    numProperties: '',
    preferredContact: 'phone',
    availability: '',
    bio: '',
    profilePhoto: '',
    gallery: [] as string[],
  });

  const cities = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'];
  const cityAreas: Record<string, string[]> = {
    Lahore: ['DHA Phase 1', 'DHA Phase 5', 'Bahria Town', 'Gulberg', 'Johar Town', 'Model Town'],
    Karachi: ['DHA Phase 5', 'DHA Phase 8', 'Clifton', 'Gulshan-e-Iqbal', 'Bahria Town', 'PECHS'],
    Islamabad: ['F-7', 'F-8', 'F-10', 'F-11', 'E-11', 'Bahria Town', 'DHA Phase 1'],
    Rawalpindi: ['Bahria Town', 'DHA', 'Saddar', 'Satellite Town'],
    Faisalabad: ['D Ground', 'Madina Town', 'People\'s Colony'],
    Multan: ['Multan Cantt', 'Viehari Road', 'Boson Town'],
  };

  // Pre-fill form when editing (important for edit mode)
  useEffect(() => {
    if (user?.role === 'seller') {
      setFormData({
        city: user.city || '',
        areas: user.areas || [],
        currentArea: '',
        sellerType: user.sellerInfo?.sellerType || 'individual',
        companyName: user.sellerInfo?.companyName || '',
        numProperties: user.sellerInfo?.numProperties?.toString() || '',
        preferredContact: user.sellerInfo?.preferredContact || 'phone',
        availability: user.sellerInfo?.availability || '',
        bio: user.bio || '',
        profilePhoto: user.profilePhoto || '',
        gallery: user.sellerInfo?.gallery || [],
      });
    }
  }, [user]);

  const addArea = () => {
    if (formData.currentArea && !formData.areas.includes(formData.currentArea)) {
      setFormData(prev => ({
        ...prev,
        areas: [...prev.areas, prev.currentArea],
        currentArea: ''
      }));
    }
  };

  const removeArea = (area: string) => {
    setFormData(prev => ({
      ...prev,
      areas: prev.areas.filter(a => a !== area)
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      toast({ title: 'Error', description: 'Please select an image', variant: 'destructive' });
      return;
    }

    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append('files', file);

    try {
      const res = await axios.post('http://localhost:5000/api/upload', uploadFormData);
      if (res.data.images?.[0]) {
        setFormData(prev => ({ ...prev, profilePhoto: res.data.images[0] }));
        toast({ title: 'Success', description: 'Photo uploaded!' });
      }
    } catch (error) {
      toast({ title: 'Upload Failed', description: 'Try again', variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (formData.gallery.length + files.length > 8) {
      toast({ title: "Limit reached", description: "Maximum 8 photos allowed", variant: "destructive" });
      return;
    }

    setUploading(true);
    const uploadFormData = new FormData();
    Array.from(files).forEach(file => uploadFormData.append('files', file));

    try {
      const res = await axios.post('http://localhost:5000/api/upload', uploadFormData);
      if (res.data.images) {
        setFormData(prev => ({
          ...prev,
          gallery: [...prev.gallery, ...res.data.images]
        }));
        toast({ title: "Success", description: `${files.length} photos uploaded!` });
      }
    } catch (error) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const getProgress = () => {
    let score = 0;
    if (formData.profilePhoto) score += 20;
    if (formData.bio.trim()) score += 20;
    if (formData.areas.length > 0) score += 20;
    if (formData.city) score += 10;
    if (formData.sellerType) score += 10; // Updated: Always add for type (even individual)
    if (formData.numProperties) score += 10;
    if (formData.preferredContact) score += 5;
    if (formData.availability.trim()) score += 5;
    if (formData.gallery.length > 0) score += 10;
    return Math.min(score, 100);
  };

  const handleSubmit = async () => {
    if (formData.areas.length === 0 || !formData.city) {
      toast({ title: 'Error', description: 'City aur kam se kam ek area select karo!', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token');

      const payload = {
        city: formData.city,
        areas: formData.areas,
        bio: formData.bio || '',
        profilePhoto: formData.profilePhoto || '',
        sellerType: formData.sellerType,
        companyName: formData.companyName || '',
        numProperties: formData.numProperties ? Number(formData.numProperties) : 0,
        preferredContact: formData.preferredContact,
        availability: formData.availability || '',
        gallery: formData.gallery,
      };

      await axios.put('http://localhost:5000/api/profile/seller', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Fresh user data
      const freshRes = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

     const freshBackendUser = freshRes.data;

     const mappedUser = {
      _id: freshBackendUser._id,
      id: freshBackendUser._id,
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

      toast({ title: 'Success!', description: 'Seller profile updated successfully!' });
      window.location.href = '/my-profile'; // Updated: Force reload like agent to ensure state sync
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Profile save nahi hua',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center pb-12">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <User className="w-12 h-12 text-white" />
            </div>
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Complete Seller Profile
            </CardTitle>
            <p className="text-xl text-muted-foreground mt-2 max-w-md mx-auto">
              Help buyers trust you and sell faster
            </p>
            <Progress value={getProgress()} className="mt-8 w-full h-2 bg-gradient-to-r from-blue-500 to-purple-600" />
            <p className="text-sm text-muted-foreground mt-2">{getProgress()}% Complete</p>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Profile Photo - Same as Agent */}
            <div>
              <Label className="text-lg font-semibold block mb-3">Profile Photo</Label>
              <label className="cursor-pointer block">
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" disabled={uploading} />
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-blue-400 transition-all group">
                  {uploading ? (
                    <div className="space-y-3">
                      <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500" />
                      <p className="text-lg font-medium">Uploading...</p>
                    </div>
                  ) : formData.profilePhoto ? (
                    <div className="space-y-3">
                      <img src={formData.profilePhoto} alt="Preview" className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-blue-200 shadow-lg" />
                      <p className="text-sm text-green-600 font-medium">Photo ready</p>
                    </div>
                  ) : (
                    <div className="space-y-3 group-hover:scale-105 transition-transform">
                      <Upload className="w-16 h-16 mx-auto text-gray-400 group-hover:text-blue-500" />
                      <p className="text-xl font-semibold text-gray-700">Click to upload</p>
                      <p className="text-sm text-muted-foreground">JPG, PNG</p>
                    </div>
                  )}
                </div>
              </label>
            </div>

            {/* Seller Type */}
            <div>
              <Label className="text-lg font-semibold">I am a <span className="text-red-500">*</span></Label>
              <Select value={formData.sellerType} onValueChange={(v) => setFormData(prev => ({ ...prev, sellerType: v }))}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual Owner</SelectItem>
                  <SelectItem value="builder">Builder / Developer</SelectItem>
                  <SelectItem value="investor">Investor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Company Name - Conditional */}
            {(formData.sellerType === 'builder' || formData.sellerType === 'investor') && (
              <div>
                <Label className="text-lg font-semibold">Company Name</Label>
                <Input
                  value={formData.companyName}
                  onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                  placeholder="e.g. ABC Builders"
                  className="h-12"
                />
              </div>
            )}

            {/* City + Areas - Same as Agent */}
            <div>
              <Label className="text-lg font-semibold">Property Locations <span className="text-red-500">*</span></Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Select value={formData.city} onValueChange={(value) => setFormData(prev => ({ ...prev, city: value, currentArea: '' }))}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
                  </SelectContent>
                </Select>

                <Select
                  value={formData.currentArea}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, currentArea: value }))}
                  disabled={!formData.city}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder={formData.city ? "Select area" : "First select city"} />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.city && cityAreas[formData.city]?.map(area => (
                      <SelectItem key={area} value={area}>{area}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button onClick={addArea} disabled={!formData.currentArea} className="h-12">
                  Add Area
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 mt-6">
                {formData.areas.map(area => (
                  <Badge key={area} variant="secondary" className="px-4 py-2">
                    {area}
                    <button onClick={() => removeArea(area)} className="ml-2">
                      <X className="w-4 h-4" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Num Properties */}
            <div>
              <Label className="text-lg font-semibold">Properties Owned/Listed</Label>
              <Input
                type="number"
                min="0"
                value={formData.numProperties}
                onChange={(e) => setFormData(prev => ({ ...prev, numProperties: e.target.value }))}
                placeholder="e.g. 5"
                className="h-12"
              />
            </div>

            {/* Contact & Availability */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-lg font-semibold">Preferred Contact</Label>
                <Select value={formData.preferredContact} onValueChange={(v) => setFormData(prev => ({ ...prev, preferredContact: v }))}>
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phone">Phone Call</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-lg font-semibold">Availability</Label>
                <Input
                  value={formData.availability}
                  onChange={(e) => setFormData(prev => ({ ...prev, availability: e.target.value }))}
                  placeholder="e.g. Weekdays 5-9 PM"
                  className="h-12"
                />
              </div>
            </div>

            {/* Gallery - Same as Agent */}
            <div>
              <Label className="text-lg font-semibold">Gallery (Optional – Max 8)</Label>
              <label className="cursor-pointer block mt-4">
                <input type="file" multiple accept="image/*" onChange={handleGalleryUpload} className="hidden" disabled={uploading} />
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-400 transition-all">
                  {uploading ? (
                    <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500" />
                  ) : (
                    <div className="space-y-3">
                      <Upload className="w-16 h-16 mx-auto text-gray-400" />
                      <p className="text-xl font-semibold">Click to upload multiple photos</p>
                      <p className="text-sm text-muted-foreground">{formData.gallery.length}/8 uploaded</p>
                    </div>
                  )}
                </div>
              </label>

              {formData.gallery.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  {formData.gallery.map((url, i) => (
                    <div key={i} className="relative group">
                      <img src={url} alt={`Gallery ${i+1}`} className="w-full h-40 object-cover rounded-lg shadow-md" />
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, gallery: prev.gallery.filter((_, idx) => idx !== i) }))}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bio */}
            <div>
              <Label className="text-lg font-semibold">About Your Properties / Reason for Selling</Label>
              <Textarea
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Brief description about your properties or reason for selling..."
                rows={5}
                className="mt-2 text-lg resize-vertical"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading || formData.areas.length === 0 || !formData.city}
              size="lg"
              className="w-full h-14 text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-xl"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 mr-2 animate-spin" />
              ) : (
                'Complete Profile & Go to Dashboard'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SellerProfileSetup;