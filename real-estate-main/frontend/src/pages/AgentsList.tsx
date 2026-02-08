// src/pages/FindAgentPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { MessageCircle, Phone, Star, MapPin, Search, Loader2, Users, Globe, Calendar, Building, Clock, Briefcase } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

interface Agent {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  areas?: string[];
  rating?: number;
  profilePhoto?: string;
  bio?: string;
  agentInfo: {
    yearsExperience?: number;
    specialties?: string[];
    totalDealsClosed?: number;
    companyName?: string;
    languages?: string[];
    officeAddress?: string;
    responseTime?: string;
    gallery?: string[];
  };
}

interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalAgents: number;
  hasNext: boolean;
  hasPrev: boolean;
}

const FindAgentPage = () => {
  const { user } = useAuth();
  const [allAgents, setAllAgents] = useState<Agent[]>([]);
  const [filteredAgents, setFilteredAgents] = useState<Agent[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  const [nameFilter, setNameFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [minExperience, setMinExperience] = useState('none');
  const [minRating, setMinRating] = useState('any');

  const debounceName = useRef<NodeJS.Timeout | null>(null);
  const debounceCity = useRef<NodeJS.Timeout | null>(null);
  const debounceArea = useRef<NodeJS.Timeout | null>(null);
const navigate = useNavigate();
  useEffect(() => {
    const fetchAllAgents = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/buyer/agents?limit=1000', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        const fetchedAgents = res.data.data || [];
        setAllAgents(fetchedAgents);
        setFilteredAgents(fetchedAgents);
        updatePagination(fetchedAgents.length);
      } catch (err: any) {
        toast({
          title: 'Error',
          description: err.response?.data?.msg || 'Failed to load agents',
          variant: 'destructive',
        });
        setAllAgents([]);
        setFilteredAgents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllAgents();
  }, [user]);

  const applyFilters = () => {
    let filtered = [...allAgents];

    if (nameFilter.trim()) {
      const query = nameFilter.toLowerCase();
      filtered = filtered.filter(agent => agent.name.toLowerCase().includes(query));
    }

    if (cityFilter.trim()) {
      const query = cityFilter.toLowerCase();
      filtered = filtered.filter(agent => agent.city?.toLowerCase().includes(query));
    }

    if (areaFilter.trim()) {
      const query = areaFilter.toLowerCase();
      filtered = filtered.filter(agent => agent.areas?.some(a => a.toLowerCase().includes(query)));
    }

    if (minExperience !== 'none') {
      const minExp = Number(minExperience);
      filtered = filtered.filter(agent => (agent.agentInfo.yearsExperience || 0) >= minExp);
    }

    if (minRating !== 'any') {
      const minRat = Number(minRating);
      filtered = filtered.filter(agent => (agent.rating || 0) >= minRat);
    }

    setFilteredAgents(filtered);
    updatePagination(filtered.length);
    setCurrentPage(1);
  };

  const updatePagination = (total: number) => {
    setPagination({
      currentPage: 1,
      totalPages: Math.ceil(total / pageSize),
      totalAgents: total,
      hasNext: 1 * pageSize < total,
      hasPrev: false,
    });
  };

  const handleDebouncedChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    if (debounceName.current) clearTimeout(debounceName.current);
    debounceName.current = setTimeout(applyFilters, 500);
  };

  const handleDropdownChange = () => {
    applyFilters();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      applyFilters();
    }
  };

  const paginatedAgents = filteredAgents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleMessageAgent = async (agentId: string, agentName: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to send a message to this agent.",
        variant: "default",
      });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/inquiries',
        { agentId, message: `Hi ${agentName}, I'm interested in your services. Can we connect?` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: 'Success', description: 'Message sent!' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to send message', variant: 'destructive' });
    }
  };

  const handleCallAgent = (phone?: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to call this agent.",
        variant: "default",
      });
      return;
    }

    if (phone) {
      window.location.href = `tel:${phone}`;
    } else {
      toast({
        title: "No Phone Number",
        description: "This agent has not provided a phone number.",
        variant: "default",
      });
    }
  };

  const renderStars = (rating: number = 4.5) => {
    const rounded = Math.round(rating);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={`w-4 h-4 ${i <= rounded ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-xl">Loading agents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Find Your Perfect Agent
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Search and filter agents based on your preferences
          </p>
        </div>

        <Card className="mb-10 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" /> Advanced Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              <div className="relative">
                <Input
                  placeholder="Agent Name"
                  value={nameFilter}
                  onChange={(e) => handleDebouncedChange(setNameFilter, e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="pl-4"
                />
              </div>

              <div className="relative">
                <Input
                  placeholder="City (e.g. Lahore)"
                  value={cityFilter}
                  onChange={(e) => handleDebouncedChange(setCityFilter, e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="pl-4"
                />
              </div>

              <div className="relative">
                <Input
                  placeholder="Area (e.g. DHA)"
                  value={areaFilter}
                  onChange={(e) => handleDebouncedChange(setAreaFilter, e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="pl-4"
                />
              </div>

              <Select value={minExperience} onValueChange={(v) => { setMinExperience(v); handleDropdownChange(); }}>
                <SelectTrigger><SelectValue placeholder="Min Experience" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Any Experience</SelectItem>
                  <SelectItem value="1">1+ Years</SelectItem>
                  <SelectItem value="3">3+ Years</SelectItem>
                  <SelectItem value="5">5+ Years</SelectItem>
                  <SelectItem value="10">10+ Years</SelectItem>
                </SelectContent>
              </Select>

              <Select value={minRating} onValueChange={(v) => { setMinRating(v); handleDropdownChange(); }}>
                <SelectTrigger><SelectValue placeholder="Min Rating" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Rating</SelectItem>
                  <SelectItem value="4">4.0+ Stars</SelectItem>
                  <SelectItem value="4.5">4.5+ Stars</SelectItem>
                  <SelectItem value="4.8">4.8+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={applyFilters} className="w-full md:w-auto ">
              Apply Filters
            </Button>

            <div className="mt-4 text-sm text-muted-foreground">
              Showing {filteredAgents.length} agents
            </div>
          </CardContent>
        </Card>

        {filteredAgents.length === 0 ? (
          <Card className="py-20 text-center">
            <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-xl text-muted-foreground">No agents found</p>
            <p className="text-muted-foreground mt-2">Try adjusting your filters</p>
          </Card>
        ) : (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-10">
          {paginatedAgents.map((agent) => (
            <Card 
              key={agent._id} 
              className="hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 flex flex-col cursor-pointer min-h-[480px]" // ← Fixed height
              onClick={() => navigate(`/agent-public-profile/${agent._id}`)} // ← Pura card clickable
            >
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="w-20 h-20 ring-4 ring-blue-100">
                    <AvatarImage src={agent.profilePhoto} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xl">
                      {agent.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'AG'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-xl">{agent.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStars(agent.rating || 4.5)}
                      <span className="font-medium">{(agent.rating || 4.5).toFixed(1)}</span>
                    </div>
                    {agent.agentInfo.companyName && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <Building className="w-4 h-4" /> {agent.agentInfo.companyName}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 flex-1">
                {agent.bio && (
                  <p className="text-sm italic text-muted-foreground line-clamp-2">{agent.bio}</p> // ← Short rakha
                )}

                {(agent.city || agent.areas?.length) && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-5 h-5" />
                    <span className="line-clamp-1">{agent.city} {agent.areas?.join(', ') || ''}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{agent.agentInfo.yearsExperience || 0}+ Years Exp</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    <span>{agent.agentInfo.totalDealsClosed || 0} Deals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{agent.agentInfo.responseTime || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    <span>{agent.agentInfo.languages?.join(', ') || 'English'}</span>
                  </div>
                </div>

                {agent.agentInfo.specialties?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {agent.agentInfo.specialties.slice(0, 3).map((spec, i) => ( // ← Sirf 3 dikhao
                      <Badge key={i} variant="outline">{spec}</Badge>
                    ))}
                    {agent.agentInfo.specialties.length > 3 && (
                      <Badge variant="outline">+{agent.agentInfo.specialties.length - 3}</Badge>
                    )}
                  </div>
                )}

                {/* Gallery remove kar diya */}

                {/* Office address short */}
                {agent.agentInfo.officeAddress && (
                  <p className="text-sm text-muted-foreground line-clamp-1">
                    Office: {agent.agentInfo.officeAddress}
                  </p>
                )}
              </CardContent>

              <CardContent className="pt-0">
                <div className="text-center">
                  <Button variant="link" className="text-blue-600">
                    View Profile →
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

            {pagination && pagination.totalPages > 1 && (
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => pagination.hasPrev && setCurrentPage(prev => prev - 1)}
                      className={!pagination.hasPrev ? 'pointer-events-none opacity-50' : ''}
                    />
                  </PaginationItem>

                  {Array.from({ length: pagination.totalPages }, (_, i) => (
                    <PaginationItem key={i}>
                      <PaginationLink
                        onClick={() => setCurrentPage(i + 1)}
                        isActive={currentPage === i + 1}
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() => pagination.hasNext && setCurrentPage(prev => prev + 1)}
                      className={!pagination.hasNext ? 'pointer-events-none opacity-50' : ''}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FindAgentPage;