import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Users, Shield, ArrowRight, Home as HomeIcon, Building, Store, TreePine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import SearchBar, { SearchFilters } from '@/components/SearchBar';
import PropertyCard from '@/components/PropertyCard';
import { useProperty } from '@/context/PropertyContext';
import { useNavigate } from 'react-router-dom';

// Import hero image
import heroProperty from '@/assets/hero-property.jpg';

const Home: React.FC = () => {
  const { properties } = useProperty();
  const navigate = useNavigate();
  
  const featuredProperties = properties.filter(p => p.featured).slice(0, 3);

  const handleSearch = (filters: SearchFilters) => {
    const searchParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) searchParams.set(key, value);
    });
    navigate(`/listings?${searchParams.toString()}`);
  };

  const categories = [
    {
      icon: HomeIcon,
      title: 'Houses',
      description: 'Single family homes',
      color: 'bg-primary/10 text-primary',
    },
    {
      icon: Building,
      title: 'Apartments',
      description: 'Modern living spaces',
      color: 'bg-secondary-accent/10 text-secondary-accent',
    },
    {
      icon: Store,
      title: 'Commercial',
      description: 'Business properties',
      color: 'bg-warning/10 text-warning',
    },
    {
      icon: TreePine,
      title: 'Land',
      description: 'Development opportunities',
      color: 'bg-success/10 text-success',
    },
  ];

  const stats = [
    { number: '10K+', label: 'Properties Listed' },
    { number: '5K+', label: 'Happy Customers' },
    { number: '200+', label: 'Expert Agents' },
    { number: '50+', label: 'Cities Covered' },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Home Buyer',
      content: 'Amazing service! Found my dream home in just two weeks. The team was professional and helpful.',
      rating: 5,
    },
    {
      name: 'Michael Chen',
      role: 'Property Investor',
      content: 'Great platform for investment properties. The search filters and agent network are excellent.',
      rating: 5,
    },
    {
      name: 'Emily Rodriguez',
      role: 'First-time Buyer',
      content: 'As a first-time buyer, I felt supported throughout the entire process. Highly recommended!',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroProperty})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in">
            Find Your
            <span className="block gradient-text">Dream Home</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto animate-slide-up">
            Discover the perfect property with our comprehensive real estate marketplace
          </p>
          
          <div className="max-w-4xl mx-auto animate-scale-in">
            <SearchBar onSearch={handleSearch} />
          </div>

{/* NEW: Find Agents Button in Hero */}
          <div className="mt-8">
            <Link to="/find-agent">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
                <Users className="w-5 h-5 mr-2" />
                Find Expert Agents
              </Button>
            </Link>
          </div>
      
 </div>
      </section>

       

      {/* Categories Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Browse by Category</h2>
            <p className="text-xl text-muted-foreground">
              Find properties that match your lifestyle
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.title}
                to={`/listings?type=${category.title.toLowerCase()}`}
                className="group"
              >
                <Card className="property-card text-center p-6 hover:shadow-elevated">
                  <CardContent className="space-y-4">
                    <div className={`w-16 h-16 mx-auto rounded-full ${category.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <category.icon className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{category.title}</h3>
                      <p className="text-muted-foreground">{category.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Properties</h2>
              <p className="text-xl text-muted-foreground">
                Hand-picked properties for you
              </p>
            </div>
            <Link to="/listings">
              <Button variant="outline" className="hidden md:flex items-center">
                View All Properties
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          <div className="text-center mt-8 md:hidden">
            <Link to="/listings">
              <Button className="btn-primary">
                View All Properties
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="space-y-2">
                <div className="text-3xl md:text-4xl font-bold">{stat.number}</div>
                <div className="text-primary-foreground/80">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Clients Say</h2>
            <p className="text-xl text-muted-foreground">
              Real stories from satisfied customers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="shadow-card">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4 italic">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Perfect Property?
          </h2>
          <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
            Join thousands of satisfied customers who found their dream homes with us
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Link to="/listings">
              <Button size="lg" variant="secondary" className="btn-secondary">
                Browse Properties
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                Get Started Today
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;