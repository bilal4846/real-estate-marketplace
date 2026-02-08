import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { PropertyProvider } from "@/context/PropertyContext";
import Layout from "@/components/layout/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";

import 'leaflet/dist/leaflet.css';
// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Listings from "./pages/Listings";
import PropertyDetails from "./pages/PropertyDetails";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import AddProperty from "./components/Addings/AddProperty.tsx";
import MyProperties from "./pages/MyProperties";
import EditProperty from "./components/Addings/EditProperty.tsx";

import Analytics from "./pages/SellerDashboard/Analytics";
import SavedProperties from "./pages/buyerDashboard/SavedProperties.tsx";
import MarketInsightsPage from "./pages/buyerDashboard/MarketInsightsPage.tsx";
import FindAgentPage from "./pages/AgentsList.tsx";
import TasksPage from "./pages/Agent Dashboard/Tasks/TaskPage";
import ClientsPage from "./pages/Agent Dashboard/Clients/ClientsPage";
import ViewingsPage from "./pages/Agent Dashboard/ViewingsPage";
import MarketReportsPage from "./pages/Agent Dashboard/MarketReportsPage";
import ReviewsPage from "./pages/Agent Dashboard/ReviewsPage";
// import Viewings from "./pages/SellerDashboard/Viewings";

// NEW: Profile Setup Pages (har role ke liye)
import BuyerProfileSetup from "./pages/buyerDashboard/ProfileSetup.tsx";
import SellerProfileSetup from "./pages/SellerDashboard/ProfileSetup";
import AgentProfileSetup from "./pages/Agent Dashboard/ProfileSetup";
import MyProfile from "./pages/Agent Dashboard/AgentProfileView.tsx.tsx";
import MyProfileRouter from "./pages/MyProfilePage.tsx";
import AgentPublicProfile from "./pages/AgentPublicProfile.tsx";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <PropertyProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Layout><Home /></Layout>} />
              <Route path="/listings" element={<Layout><Listings /></Layout>} />
              <Route path="/property/:id" element={<Layout><PropertyDetails /></Layout>} />
              <Route path="/about" element={<Layout><About /></Layout>} />
              <Route path="/contact" element={<Layout><Contact /></Layout>} />

              {/* Auth routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout><Dashboard /></Layout>
                </ProtectedRoute>
              } />
              <Route path="/add-property" element={
                <ProtectedRoute>
                  <Layout><AddProperty /></Layout>
                </ProtectedRoute>
              } />
              <Route path="/edit-property/:id" element={
                <ProtectedRoute>
                  <Layout><EditProperty /></Layout>
                </ProtectedRoute>
              } />
              <Route path="/my-properties" element={
                <ProtectedRoute>
                  <Layout><MyProperties /></Layout>
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute>
                  <Layout><Analytics /></Layout>
                </ProtectedRoute>
              } />
              {/* buyer dashbaord protected routes */}
 <Route path="/saved" element={
                <ProtectedRoute>
                  <Layout><SavedProperties /></Layout>
                </ProtectedRoute>
              } />

<Route path="/market-insights" element={
                <ProtectedRoute>
                  <Layout><MarketInsightsPage /></Layout>
                </ProtectedRoute>
              } />

              <Route path="/find-agent" element={
            
                  <Layout><FindAgentPage /></Layout>
              
              } />

{/* Agent /Task */}
  <Route path="/agent/tasks" element={
                <ProtectedRoute>
                  <Layout><TasksPage /></Layout>
                </ProtectedRoute>
              } />
              
              {/* Agent/ Client */}
  <Route path="/agent/clients" element={
                <ProtectedRoute>
                  <Layout><ClientsPage /></Layout>
                </ProtectedRoute>
              } />

{/* Agent Viewings */}
  <Route path="/agent/viewings" element={
                <ProtectedRoute>
                  <Layout><ViewingsPage /></Layout>
                </ProtectedRoute>
              } />
{/* Agent Marekt Reports */}
<Route path="/agent/market-reports" element={
                <ProtectedRoute>
                  <Layout><MarketReportsPage /></Layout>
                </ProtectedRoute>
              } />


              {/* Agent Reviews */}
              <Route path="/agent/reviews" element={
                <ProtectedRoute>
                  <Layout><ReviewsPage /></Layout>
                </ProtectedRoute>
              } />
              {/*agent public profile  */}


              {/* <Route path="/viewings" element={
                <ProtectedRoute>
                  <Layout><Viewings /></Layout>
                </ProtectedRoute>
              } /> */}

              {/* NEW: Profile Setup Routes (har role ke liye protected) */}
              <Route path="/buyer/profile-setup" element={
                <ProtectedRoute>
                  <BuyerProfileSetup />
                </ProtectedRoute>
              } />
              <Route path="/seller/profile-setup" element={
                <ProtectedRoute>
                  <SellerProfileSetup />
                </ProtectedRoute>
              } />
              <Route path="/agent/profile-setup" element={
                <ProtectedRoute>
                  <AgentProfileSetup />
                </ProtectedRoute>
              } />

<Route 
  path="/my-profile" 
  element={
    <ProtectedRoute>
      <Layout>
        <MyProfileRouter />
      </Layout>
    </ProtectedRoute>
  } 
/>


<Route path="/agent-public-profile/:id" element={<Layout><AgentPublicProfile /></Layout>} />
              {/* Catch-all route */}
              <Route path="*" element={<Layout><NotFound /></Layout>} />
            </Routes>
          </BrowserRouter>
        </PropertyProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;