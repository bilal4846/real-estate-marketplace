// src/pages/Agent Dashboard/ProfileSetup.tsx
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
import { X, Upload, Loader2, User } from 'lucide-react';

const AgentProfileSetup = () => {
  const { user,setUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isVerifying, setIsVerifying] = useState(false);

  // Form state - PHONE HATA DIYA
  const [formData, setFormData] = useState({
    city: '',
    areas: [] as string[],
    currentArea: '',
    yearsExperience: '',
    specialties: [] as string[],
    specialtyInput: '',
    bio: '',
    profilePhoto: '',
    companyName: '',
    languages: [] as string[],
    selectedLanguage: '',
    totalDealsClosed: '',
    officeAddress: '',
    responseTime: 'Within 24 hours',
    gallery: [] as string[],
    phone: '',
  });

  // Dynamic locations - Pakistan cities (expandable)
  const cities = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'];
  const cityAreas: Record<string, string[]> = {
    Lahore: ['DHA Phase 1', 'DHA Phase 5', 'Bahria Town', 'Gulberg', 'Johar Town', 'Model Town'],
    Karachi: ['DHA Phase 5', 'DHA Phase 8', 'Clifton', 'Gulshan-e-Iqbal', 'Bahria Town', 'PECHS'],
    Islamabad: ['F-7', 'F-8', 'F-10', 'F-11', 'E-11', 'Bahria Town', 'DHA Phase 1'],
    Rawalpindi: ['Bahria Town', 'DHA', 'Saddar', 'Satellite Town'],
    Faisalabad: ['D Ground', 'Madina Town', 'People\'s Colony'],
    Multan: ['Multan Cantt', 'Viehari Road', 'Boson Town'],
  };

  // Photo upload from GALLERY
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
      const res = await axios.post('http://localhost:5000/api/upload', uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (res.data.images && res.data.images[0]) {
        setFormData(prev => ({ ...prev, profilePhoto: res.data.images[0] }));
        toast({ title: 'Success', description: 'Photo uploaded!' });
      }
    } catch (error) {
      toast({ title: 'Upload Failed', description: 'Please try again', variant: 'destructive' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };


  // NEW: Phone validation function
  const validatePhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 0) return ''; // empty allowed (optional)
    if (digits.length !== 10) {
      return 'Phone number must be exactly 10 digits (e.g. 3001234567)';
    }
    return ''; // valid
  };

  // Add area
  const addArea = () => {
    if (formData.currentArea && !formData.areas.includes(formData.currentArea)) {
      setFormData(prev => ({
        ...prev,
        areas: [...prev.areas, prev.currentArea],
        currentArea: ''
      }));
    }
  };

  // Remove area
  const removeArea = (areaToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      areas: prev.areas.filter(area => area !== areaToRemove)
    }));
  };

  // Specialties
  const addSpecialty = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && formData.specialtyInput.trim()) {
      e.preventDefault();
      const newSpec = formData.specialtyInput.trim();
      if (!formData.specialties.includes(newSpec)) {
        setFormData(prev => ({
          ...prev,
          specialties: [...prev.specialties, newSpec],
          specialtyInput: ''
        }));
      }
    }
  };

  const removeSpecialty = (specToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(spec => spec !== specToRemove)
    }));
  };

 // Progress — phone add kiya
  const getProgress = () => {
    let score = 0;
    if (formData.areas.length > 0) score += 20;
    if (formData.specialties.length > 0) score += 20;
    if (formData.bio.trim()) score += 15;
    if (formData.profilePhoto) score += 15;
    if (formData.yearsExperience) score += 10;
    if (formData.phone && !validatePhone(formData.phone)) score += 10; // phone valid hone pe +10
    if (formData.companyName.trim()) score += 10;
    return Math.min(score, 100);
  };

  // Submit - phone payload se hata diya
  const handleSubmit = async () => {
    const phoneError = validatePhone(formData.phone);
    if (phoneError) {
      setErrors(prev => ({ ...prev, phone: phoneError }));
      toast({ title: 'Error', description: phoneError, variant: 'destructive' });
      return;
    }
    
    if (formData.areas.length === 0) {
      toast({ title: 'Error', description: 'Kam se kam ek area add karo!', variant: 'destructive' });
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({ title: 'Error', description: 'Login session expired', variant: 'destructive' });
        setLoading(false);
        return;
      }

      const payload = {
        city: formData.city || '',
        areas: formData.areas,
        profilePhoto: formData.profilePhoto || '',
        bio: formData.bio || '',
        yearsExperience: formData.yearsExperience ? Number(formData.yearsExperience) : 0,
        specialties: formData.specialties,
        serviceLocations: formData.areas,

        companyName: formData.companyName || '',
        languages: formData.languages,
        totalDealsClosed: formData.totalDealsClosed ? Number(formData.totalDealsClosed) : 0,
        officeAddress: formData.officeAddress || '',
        responseTime: formData.responseTime || 'Within 24 hours',
        gallery: formData.gallery,
        phone: formData.phone ? formData.phone.replace(/\D/g, '') : undefined, // clean digits only
      };

      await axios.put('http://localhost:5000/api/profile/update-profile/agent', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const freshResponse = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const freshBackendUser = freshResponse.data;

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

      toast({
        title: 'Success!',
        description: 'Agent profile successfully updated!',
      });

      window.location.href = '/my-profile';

    } catch (err: any) {
      console.error('Profile save error:', err);
      toast({
        title: 'Error',
        description: err.response?.data?.msg || 'Profile save nahi hua, try again',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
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

  useEffect(() => {
  if (user?.role === 'agent') {
    setFormData({
      city: user.city || '',
      areas: user.areas || [],
      currentArea: '',
      yearsExperience: user.agentInfo?.yearsExperience?.toString() || '',
      specialties: user.agentInfo?.specialties || [],
      specialtyInput: '',
      bio: user.bio || '',
      profilePhoto: user.profilePhoto || '',
      companyName: user.agentInfo?.companyName || '',
      languages: user.agentInfo?.languages || [],
      selectedLanguage: '',
      totalDealsClosed: user.agentInfo?.totalDealsClosed?.toString() || '',
      officeAddress: user.agentInfo?.officeAddress || '',
      responseTime: user.agentInfo?.responseTime || 'Within 24 hours',
      gallery: user.agentInfo?.gallery || [],
      phone: user.phone || '',
    });
  }
}, [user]);
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center pb-12">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <User className="w-12 h-12 text-white" />
            </div>
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Complete Agent Profile
            </CardTitle>
            <p className="text-xl text-muted-foreground mt-2 max-w-md mx-auto">
              Add your details to appear in buyer searches and get more leads
            </p>
            <Progress value={getProgress()} className="mt-8 w-full h-2 bg-gradient-to-r from-blue-500 to-purple-600" />
            <p className="text-sm text-muted-foreground mt-2">{getProgress()}% Complete</p>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Profile Photo */}
            <div>
              <Label className="text-lg font-semibold block mb-3">Profile Photo</Label>
              <label className="cursor-pointer block">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-blue-400 transition-all duration-200 group">
                  {uploading ? (
                    <div className="space-y-3">
                      <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500" />
                      <p className="text-lg font-medium">Uploading...</p>
                    </div>
                  ) : formData.profilePhoto ? (
                    <div className="space-y-3">
                      <img
                        src={formData.profilePhoto}
                        alt="Profile preview"
                        className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-blue-200 shadow-lg"
                      />
                      <p className="text-sm text-green-600 font-medium">Photo ready</p>
                    </div>
                  ) : (
                    <div className="space-y-3 group-hover:scale-105 transition-transform">
                      <Upload className="w-16 h-16 mx-auto text-gray-400 group-hover:text-blue-500" />
                      <div>
                        <p className="text-xl font-semibold text-gray-700">Click to choose from gallery</p>
                        <p className="text-sm text-muted-foreground">JPG, PNG (max 5MB)</p>
                      </div>
                    </div>
                  )}
                </div>
              </label>
            </div>

            <div>
              <Label className="text-lg font-semibold">Company / Agency Name</Label>
              <Input
                value={formData.companyName}
                onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                placeholder="e.g. Al-Rehman Properties, Self Employed"
                className="mt-2 h-12 text-lg"
              />
            </div>

           {/* NEW: Phone Number Field */}
            <div>
              <Label className="text-lg font-semibold">Phone Number (for contact)</Label>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-lg font-medium text-muted-foreground">+92</span>
                <Input
                  value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, ''); // only digits
                    setFormData(prev => ({ ...prev, phone: value }));
                    const err = validatePhone(value);
                    setErrors(prev => err ? { ...prev, phone: err } : { ...prev, phone: undefined });
                  }}
                  placeholder="3001234567"
                  maxLength={10}
                  className="flex-1 h-12 text-lg"
                />
              </div>
              {errors.phone && (
                <p className="text-sm text-red-500 mt-1">{errors.phone}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Enter 10-digit mobile number (without leading 0 or +92)
              </p>
            </div>

            <div>
              <Label className="text-lg font-semibold">Languages Spoken</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <Select value={formData.selectedLanguage} onValueChange={(v) => setFormData(prev => ({ ...prev, selectedLanguage: v }))}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Urdu">Urdu</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Punjabi">Punjabi</SelectItem>
                    <SelectItem value="Sindhi">Sindhi</SelectItem>
                    <SelectItem value="Pashto">Pashto</SelectItem>
                    <SelectItem value="Saraiki">Saraiki</SelectItem>
                    <SelectItem value="Balochi">Balochi</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={() => {
                  if (formData.selectedLanguage && !formData.languages.includes(formData.selectedLanguage)) {
                    setFormData(prev => ({
                      ...prev,
                      languages: [...prev.languages, prev.selectedLanguage],
                      selectedLanguage: ''
                    }));
                  }
                }} className="h-12">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                {formData.languages.map(lang => (
                  <Badge key={lang} variant="secondary" className="px-4 py-2">
                    {lang}
                    <button onClick={() => setFormData(prev => ({ ...prev, languages: prev.languages.filter(l => l !== lang) }))} className="ml-2">
                      <X className="w-4 h-4" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Baqi sab same hai... (City + Areas, Experience, Specialties, Total Deals, Office Address, Response Time, Gallery, Bio, Submit) */}
            {/* ... poora code same rakha hai jaise pehle tha sirf phone wala section delete kiya ... */}
            {/* City + Areas */}
            <div>
              <Label className="text-lg font-semibold">Service Areas <span className="text-red-500">*</span></Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Select value={formData.city} onValueChange={(value) => setFormData(prev => ({ ...prev, city: value }))}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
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

                <Button
                  onClick={addArea}
                  disabled={!formData.currentArea || !formData.city}
                  className="h-12 mt-1 md:mt-0"
                >
                  Add Area
                </Button>
              </div>

              {/* Selected Areas */}
              <div className="flex flex-wrap gap-2 mt-6">
                {formData.areas.map(area => (
                  <Badge key={area} variant="secondary" className="px-4 py-2 text-sm">
                    {area}
                    <button
                      onClick={() => removeArea(area)}
                      className="ml-2 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div>
              <Label className="text-lg font-semibold">Years of Experience</Label>
              <Input
                type="number"
                min="0"
                max="50"
                value={formData.yearsExperience}
                onChange={(e) => setFormData(prev => ({ ...prev, yearsExperience: e.target.value }))}
                placeholder="5"
                className="mt-2 h-12 text-lg"
              />
            </div>

            {/* Specialties */}
            <div>
              <Label className="text-lg font-semibold">Specialties (Press Enter to add)</Label>
              <Input
                value={formData.specialtyInput}
                onChange={(e) => setFormData(prev => ({ ...prev, specialtyInput: e.target.value }))}
                onKeyDown={addSpecialty}
                placeholder="Luxury Homes, Commercial, Investment..."
                className="mt-2 h-12 text-lg"
              />
              <div className="flex flex-wrap gap-2 mt-4">
                {formData.specialties.map(spec => (
                  <Badge key={spec} variant="outline" className="px-4 py-2 text-sm">
                    {spec}
                    <button onClick={() => removeSpecialty(spec)} className="ml-2">
                      <X className="w-4 h-4" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
<div>
  <Label className="text-lg font-semibold">Total Deals Closed</Label>
  <Input
    type="number"
    min="0"
    value={formData.totalDealsClosed}
    onChange={(e) => setFormData(prev => ({ ...prev, totalDealsClosed: e.target.value }))}
    placeholder="e.g. 150"
    className="mt-2 h-12 text-lg"
  />
</div>

{/* Office Address */}
<div>
  <Label className="text-lg font-semibold">Office Address</Label>
  <Textarea
    value={formData.officeAddress}
    onChange={(e) => setFormData(prev => ({ ...prev, officeAddress: e.target.value }))}
    placeholder="Full office address (optional)"
    rows={3}
    className="mt-2"
  />
</div>

{/* Response Time */}
<div>
  <Label className="text-lg font-semibold">Typical Response Time</Label>
  <Select value={formData.responseTime} onValueChange={(v) => setFormData(prev => ({ ...prev, responseTime: v }))}>
    <SelectTrigger className="h-12 mt-2">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="Within 1 hour">Within 1 hour ⚡</SelectItem>
      <SelectItem value="Within 6 hours">Within 6 hours</SelectItem>
      <SelectItem value="Within 24 hours">Within 24 hours</SelectItem>
      <SelectItem value="Within 48 hours">Within 48 hours</SelectItem>
    </SelectContent>
  </Select>
</div>

{/* Gallery Upload */}
<div>
  <Label className="text-lg font-semibold">Gallery (Office, Past Deals, Team – Max 8)</Label>
  <label className="cursor-pointer block mt-4">
    <input
      type="file"
      accept="image/*"
      multiple
      onChange={handleGalleryUpload}
      className="hidden"
      disabled={uploading || formData.gallery.length >= 8}
    />
    <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-400 transition-all">
      {uploading ? (
        <div className="space-y-3">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-blue-500" />
          <p>Uploading gallery...</p>
        </div>
      ) : (
        <div className="space-y-3">
          <Upload className="w-16 h-16 mx-auto text-gray-400" />
          <p className="text-xl font-semibold">Click to upload multiple photos</p>
          <p className="text-sm text-muted-foreground">{formData.gallery.length}/8 uploaded</p>
        </div>
      )}
    </div>
  </label>

  {/* Preview Grid */}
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
              <Label className="text-lg font-semibold">Professional Bio</Label>
              <Textarea
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="15+ years helping families find their dream homes in DHA Lahore. Specializing in luxury properties..."
                rows={5}
                className="mt-2 text-lg resize-vertical"
              />
            </div>
            {/* Submit button last mein same */}
            <Button
              onClick={handleSubmit}
              disabled={loading || formData.areas.length === 0 || !!errors.phone}
              size="lg"
              className="w-full h-14 text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-xl"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 mr-2 animate-spin" />
              ) :user.profileCompleted ? 'Update Profile' : 'Complete Profile & Go to Dashboard'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AgentProfileSetup;