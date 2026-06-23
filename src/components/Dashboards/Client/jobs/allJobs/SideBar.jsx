import React from 'react';
import PromotionalCarousel from './PromotionalCarousel';
import HowItWorks from './HowItWorks';
import ProTips from './ProTips';
import WhyChooseAezop from './WhyChooseAezop';
import JobFilter from './JobFilter';
const Sidebar = ({showFilter, onFilterChange}) => {
  return (
    <div className="sticky top-4 space-y-6">
     {showFilter ? (
        <JobFilter onFilterChange={onFilterChange} />
      ) : (
        <PromotionalCarousel />
      )}
      <HowItWorks />
      <ProTips />
      <WhyChooseAezop />
    </div>
  );
};

export default Sidebar;