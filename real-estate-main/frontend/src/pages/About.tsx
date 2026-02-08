import React from 'react';
import { Users, Award, Shield, Heart, Target, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const About: React.FC = () => {
  const values = [
    {
      icon: Shield,
      title: 'Trust & Transparency',
      description: 'We believe in honest, transparent dealings with every client and property transaction.',
    },
    {
      icon: Heart,
      title: 'Customer First',
      description: 'Your needs and satisfaction are at the center of everything we do.',
    },
    {
      icon: Target,
      title: 'Excellence',
      description: 'We strive for excellence in service, technology, and results.',
    },
    {
      icon: Globe,
      title: 'Innovation',
      description: 'Leveraging cutting-edge technology to revolutionize real estate.',
    },
  ];

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      description: '15+ years in real estate, former Goldman Sachs analyst.',
    },
    {
      name: 'Michael Chen',
      role: 'Head of Technology',
      description: 'Former Google engineer, expert in property tech solutions.',
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Sales',
      description: 'Top-performing agent with $100M+ in closed transactions.',
    },
    {
      name: 'David Thompson',
      role: 'Head of Marketing',
      description: 'Digital marketing expert with 10+ years experience.',
    },
  ];

  const stats = [
    { number: '10,000+', label: 'Properties Sold' },
    { number: '50,000+', label: 'Happy Customers' },
    { number: '500+', label: 'Expert Agents' },
    { number: '15+', label: 'Years Experience' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            About RealEstate
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-3xl mx-auto">
            We're revolutionizing the real estate industry with innovative technology 
            and exceptional service, making property transactions seamless for everyone.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">Our Mission</h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              To democratize real estate by providing cutting-edge technology, expert guidance, 
              and transparent processes that empower buyers, sellers, and agents to make 
              informed decisions and achieve their property goals with confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="space-y-2">
                <div className="text-4xl md:text-5xl font-bold text-primary">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Values</h2>
            <p className="text-xl text-muted-foreground">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="shadow-card text-center">
                <CardContent className="p-6">
                  <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                    <value.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-xl text-muted-foreground">
              The experts behind our success
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <Card key={index} className="shadow-card text-center">
                <CardContent className="p-6">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gradient-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {member.name.charAt(0)}
                  </div>
                  <h3 className="text-xl font-semibold mb-1">{member.name}</h3>
                  <p className="text-primary font-medium mb-3">{member.role}</p>
                  <p className="text-sm text-muted-foreground">{member.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Our Story</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-semibold mb-3">Founded in 2008</h3>
                  <p className="text-muted-foreground">
                    RealEstate was born from a simple idea: real estate should be accessible, 
                    transparent, and stress-free for everyone involved. Our founders, experienced 
                    real estate professionals, recognized the need for a platform that truly 
                    serves both buyers and sellers.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-2xl font-semibold mb-3">Growing Strong</h3>
                  <p className="text-muted-foreground">
                    Today, we've helped over 50,000 families find their perfect homes and 
                    assisted thousands of sellers in achieving their property goals. Our 
                    network of expert agents spans across 50+ cities, bringing local 
                    expertise with national reach.
                  </p>
                </div>

                <div>
                  <h3 className="text-2xl font-semibold mb-3">Looking Forward</h3>
                  <p className="text-muted-foreground">
                    We continue to innovate with AI-powered property matching, virtual tours, 
                    and streamlined transaction processes. Our commitment remains the same: 
                    making real estate simple, transparent, and successful for everyone.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <Card className="p-6 bg-primary/5 border-primary/20">
                  <div className="flex items-center mb-3">
                    <Award className="w-6 h-6 text-primary mr-3" />
                    <h4 className="font-semibold">Industry Recognition</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Winner of "Best Real Estate Platform 2023" and recognized as 
                    "Top Innovation in PropTech" by Real Estate Weekly.
                  </p>
                </Card>

                <Card className="p-6 bg-success/5 border-success/20">
                  <div className="flex items-center mb-3">
                    <Users className="w-6 h-6 text-success mr-3" />
                    <h4 className="font-semibold">Community Impact</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proud supporter of first-time homebuyers with our educational 
                    programs and down payment assistance initiatives.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your Real Estate Journey?
          </h2>
          <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
            Join thousands of satisfied customers who found their perfect properties with us
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Link to="/listings">
              <Button size="lg" variant="secondary" className="btn-secondary">
                Browse Properties
              </Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;