// src/pages/Listings.tsx
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { Grid, List, SlidersHorizontal, Loader2, Users } from 'lucide-react'; // Users icon added
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SearchBar, { SearchFilters } from '@/components/SearchBar';
import PropertyCard from '@/components/PropertyCard';
import { useAuth } from '@/context/AuthContext';
import { Link } from 'react-router-dom'; // Link added for button

// Updated interface to match PropertyContext (videos required)
interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  type: 'house' | 'apartment' | 'commercial' | 'land';
  bedrooms?: number;
  bathrooms?: number;
  area: number;
  description: string;
  images: string[];
  videos: { url: string; thumbnail?: string }[]; // ← REQUIRED FIELD ADDED (permanent fix)
  featured: boolean;
  status: 'available' | 'pending' | 'sold';
  agentId: string;
  agentName: string;
  agentPhone: string;
  coordinates?: { lat: number; lng: number };
  createdAt?: string;
}

const Listings: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<SearchFilters>({
    location: searchParams.get('location') || '',
    type: searchParams.get('type') || 'all',
    minPrice: searchParams.get('minPrice') || 'no-min',
    maxPrice: searchParams.get('maxPrice') || 'no-max',
    bedrooms: searchParams.get('bedrooms') || 'any',
    bathrooms: searchParams.get('bathrooms') || 'any',
  });

  // FETCH ALL PROPERTIES
  useEffect(() => {
    const fetchAllProperties = async () => {
      setLoading(true);
      try {
        const response = await axios.get('http://localhost:5000/api/properties');
        const fetched = response.data.data.map((prop: any) => ({
          id: prop._id,
          title: prop.title,
          price: prop.price,
          location: prop.location,
          type: prop.type,
          bedrooms: prop.bedrooms,
          bathrooms: prop.bathrooms,
          area: prop.area,
          description: prop.description,
          images: prop.images,
          videos: prop.videos || [], // ← Safe default (empty array if missing)
          featured: prop.featured,
          status: prop.status,
          agentId: prop.agentId,
          agentName: prop.agentName,
          agentPhone: prop.agentPhone,
          coordinates: prop.coordinates,
          createdAt: prop.createdAt,
        }));
        setAllProperties(fetched);
        setError(null);
      } catch (err: any) {
        setError('Failed to load properties');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllProperties();
  }, []);

  // Filter + Sort
  const filteredProperties = useMemo(() => {
    let filtered = [...allProperties];

    if (filters.location) {
      filtered = filtered.filter(p =>
        p.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    if (filters.type && filters.type !== 'all') {
      filtered = filtered.filter(p => p.type === filters.type);
    }
    if (filters.minPrice && filters.minPrice !== 'no-min') {
      filtered = filtered.filter(p => p.price >= parseInt(filters.minPrice));
    }
    if (filters.maxPrice && filters.maxPrice !== 'no-max') {
      filtered = filtered.filter(p => p.price <= parseInt(filters.maxPrice));
    }
    if (filters.bedrooms && filters.bedrooms !== 'any') {
      filtered = filtered.filter(p => p.bedrooms && p.bedrooms >= parseInt(filters.bedrooms));
    }
    if (filters.bathrooms && filters.bathrooms !== 'any') {
      filtered = filtered.filter(p => p.bathrooms && p.bathrooms >= parseInt(filters.bathrooms));
    }

    // Sorting
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        break;
    }

    return filtered;
  }, [allProperties, filters, sortBy]);

  const handleSearch = async (newFilters: SearchFilters) => {
    setFilters(newFilters);

    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v && v !== 'all' && v !== 'no-min' && v !== 'no-max' && v !== 'any') {
        params.set(k, v);
      }
    });
    setSearchParams(params);

    if (user?.role === 'buyer') {
      try {
        const token = localStorage.getItem('token');
        let searchQuery = '';
        if (newFilters.location) searchQuery += `${newFilters.location} `;
        if (newFilters.bedrooms && newFilters.bedrooms !== 'any') searchQuery += `${newFilters.bedrooms} bed `;
        if (newFilters.type && newFilters.type !== 'all') searchQuery += `${newFilters.type} `;
        searchQuery = searchQuery.trim() || 'All Properties';

        await axios.post(
          'http://localhost:5000/api/buyer/save-search',
          { query: searchQuery, filters: newFilters },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (err) {
        console.log('Search history not saved (optional)');
      }
    }
  };

  const clearFilters = () => {
    const cleared: SearchFilters = {
      location: '',
      type: 'all',
      minPrice: 'no-min',
      maxPrice: 'no-max',
      bedrooms: 'any',
      bathrooms: 'any',
    };
    setFilters(cleared);
    setSearchParams({});
  };

  const hasActiveFilters = Object.values(filters).some(v =>
    v && v !== 'all' && v !== 'no-min' && v !== 'no-max' && v !== 'any'
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-lg">Loading properties...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl text-destructive mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Property Listings</h1>
            <p className="text-xl text-muted-foreground">
              Find your perfect property from our extensive collection
            </p>
          </div>
          <SearchBar onSearch={handleSearch} />
        </div>
      </div>

      {/* Results */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <p className="text-muted-foreground">{filteredProperties.length} properties found</p>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* NEW: Find Agents Button - Desktop */}
            <Link to="/find-agent" className="hidden md:block">
              <Button variant="default" size="sm">
                <Users className="w-4 h-4 mr-2" />
                Find Agents
              </Button>
            </Link>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 input-field">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center border rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="p-2"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="p-2"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* NEW: Find Agents Button - Mobile */}
        <div className="md:hidden mb-6">
          <Link to="/find-agent">
            <Button className="w-full" variant="default">
              <Users className="w-5 h-5 mr-2" />
              Find Expert Agents
            </Button>
          </Link>
        </div>

        {/* Properties Grid */}
        {filteredProperties.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-6'}>
            {filteredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} className={viewMode === 'list' ? 'flex-row' : ''} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <SlidersHorizontal className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your search criteria</p>
            <Button onClick={clearFilters} className="btn-primary">Clear All Filters</Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Listings;