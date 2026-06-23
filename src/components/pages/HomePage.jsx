import React from 'react'; 
import AezopNavbar from './AezopNavbar';
import HeroSection from './HeroSection';
import CategoryNavBar from './CategoryNavBar';
import FeaturedGigs from "./gigs/FeaturedGigs";
import Footer from './Footer.jsx';
import AITalentMatching from './AITalentMatching';
import FAQ from './FAQ';
import FinalCTA from './FinalCTA';
import FeaturesSection from './FeaturesSection';
import HowItWorksSection from './HowItWorksSection';
import TopJobsSection from './TopJobsSection';
import CallToActionSection from './CallToActionSection';

import PostGigCTASection from './PostGigCTASection';
import TestimonialsSection from './TestimonialsSection';
import ManagedServiceCTASection from './ManagedServiceCTASection';
import AezopStatistics from './AezopStatistics';
const HomePage = () => (
  <>
    {/* Navigation */}
    <AezopNavbar />

    <div className="px-6 md:px-12 lg:px-20 max-w-7xl mx-auto">
      {/* Hero Section */}
      <HeroSection />
      <CategoryNavBar />
      
<AezopStatistics/>


 <FeaturesSection />

 <AITalentMatching />
      {/* How It Works Section */}
      <HowItWorksSection />

    <FAQ/>
     

      <PostGigCTASection />

      {/* Top Jobs Section: Show popular job opportunities */}
      <TopJobsSection />

      {/* Call-to-Action Section */}
      {/* <CallToActionSection /> */}

      {/* Testimonials Section: Build trust */}
      {/* <TestimonialsSection /> */}

  <ManagedServiceCTASection/>
  
      <FeaturedGigs />

      <FinalCTA />
    </div>

  <Footer />
  </>
);

export default HomePage;
