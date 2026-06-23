/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Button, Space, Typography, Row, Col, Select, Empty, Grid, Drawer, message
} from "antd";
import {
  SearchOutlined, StarFilled, ClockCircleOutlined, FilterOutlined, ThunderboltOutlined,
  ArrowRightOutlined, HeartOutlined, HeartFilled, TeamOutlined, BulbOutlined,
  SafetyCertificateOutlined, GlobalOutlined, TrophyOutlined, CrownOutlined,
  CodeOutlined, LineChartOutlined, EditOutlined, VideoCameraOutlined,
  CustomerServiceOutlined, MobileOutlined, BarChartOutlined, DollarOutlined,
  RobotOutlined, CameraOutlined, MedicineBoxOutlined, ReadOutlined,
  SoundOutlined, HomeOutlined, ReconciliationOutlined, ShopOutlined,
} from "@ant-design/icons";
import axios from "../../api/axiosConfig";
import debounce from "lodash.debounce";

// Import components
import CategoryGigNavbar from "./Category-GigNavbar";
import AezopNavbar from "./AezopNavbar";
import Footer from "./Footer";
import GigCard from "./gigs/GigCard";
import FiltersContent from "./gigs/FiltersContent";
import HeroSection from "./gigs/HeroSection";
import { FeaturedCategories } from "./gigs/CategorySections"; 
import CategoryGigCard from "./CategoryGigCard"; 
import { JoinCommunity } from './gigs/InfoSections';

const { Title, Text } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

// --- Helper Functions and Constants ---
const checkUserIsLoggedIn = () => !!localStorage.getItem("authToken");

const getAnonymousLikes = () => {
  try {
    const likes = localStorage.getItem("anonymousLikes");
    return likes ? new Set(JSON.parse(likes)) : new Set();
  } catch { 
    return new Set(); 
  }
};

const saveAnonymousLikes = (likesSet) => {
  try {
    localStorage.setItem("anonymousLikes", JSON.stringify(Array.from(likesSet)));
  } catch (e) {
    console.error("Could not save anonymous likes to localStorage:", e);
  }
};

const toSlug = (text) => (
  text?.toString().toLowerCase()
    .replace(/&/g, "-and-")
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "") || ""
);

// Constants
const categoryIcons = {
  "Graphics & Design": <EditOutlined />,
  "Digital Marketing": <LineChartOutlined />,
  "Writing & Translation": <ReadOutlined />,
  "Video & Animation": <VideoCameraOutlined />,
  "Music & Audio": <SoundOutlined />,
  "Programming & Tech": <CodeOutlined />,
  "Business": <BarChartOutlined />,
  "Finance": <DollarOutlined />,
  "AI Service": <RobotOutlined />,
  "Lifestyle": <ShopOutlined />,
  "Photography": <CameraOutlined />,
  "Consulting": <ReconciliationOutlined />,
  "Data Analysis": <BarChartOutlined />,
  "Voice Over": <CustomerServiceOutlined />,
  "Education": <ReadOutlined />,
  "Health & Fitness": <MedicineBoxOutlined />,
  "Legal": <ReconciliationOutlined />,
  "Real Estate": <HomeOutlined />,
};

const freelancerPackages = [
  { 
    id: 1, 
    type: 'freelancer', 
    name: 'Starter', 
    price: 0, 
    duration_days: 30, 
    features: { gigs: 1, proposals: 5, analytics: 'Basic' }, 
    popular: false, 
    bg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", 
    icon: <TrophyOutlined style={{ fontSize: 32, color: "#fff" }} />, 
    action: "Get Started Free" 
  },
  { 
    id: 2, 
    type: 'freelancer', 
    name: 'Professional', 
    price: 10, 
    duration_days: 30, 
    features: { gigs: 5, proposals: 50, 'priority listing': true }, 
    popular: true, 
    bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", 
    icon: <CrownOutlined style={{ fontSize: 32, color: "#fff" }} />, 
    action: "Subscribe Now" 
  },
  { 
    id: 3, 
    type: 'freelancer', 
    name: 'Business', 
    price: 25, 
    duration_days: 30, 
    features: { gigs: 'Unlimited', proposals: 'Unlimited', 'profile booster': true, analytics: 'Advanced' }, 
    popular: false, 
    bg: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", 
    icon: <CrownOutlined style={{ fontSize: 32, color: "#fff" }} />, 
    action: "Subscribe Now" 
  },
];

const featuredCategories = [
  { name: "Website Design", key: "website-design", imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80" },
  { name: "Video Editing", key: "video-editing", imageUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"},
  { name: "Social Media Management", key: "social-media", imageUrl: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1074&q=80" },
  { name: "Logo Design", key: "logo-design", imageUrl: "https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1076&q=80" },
  { name: "Digital Marketing", key: "marketing", imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80" },
  { name: "Content Creation", key: "content-creation", imageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80" },
  { name: "Business & Finance", key: "business-finance", imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80" },
];

const GigsPage = () => {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isLoggedIn = checkUserIsLoggedIn();

  const [messageApi, contextHolder] = message.useMessage();

  // State management
  const [gigs, setGigs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subcategoryFilter, setSubcategoryFilter] = useState("all");
  const [sortOption, setSortOption] = useState("created_at_desc");
  const [deliveryFilter, setDeliveryFilter] = useState("any");
  const [freelancersData, setFreelancersData] = useState({});
  const [likedGigs, setLikedGigs] = useState(new Set());
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  // UI Constants
  const sortOptions = [
    { value: "created_at_desc", label: "Newest" }, 
    { value: "rating_desc", label: "Top Rated" },
    { value: "price_asc", label: "Price: Low to High" }, 
    { value: "price_desc", label: "Price: High to Low" },
    { value: "delivery_time_asc", label: "Fast Delivery" },
  ];
  
  const deliveryOptions = [
    { value: "any", label: "Any Delivery Time" }, 
    { value: "1", label: "24 Hours Express" },
    { value: "3", label: "Up to 3 Days" }, 
    { value: "7", label: "Up to 7 Days" },
  ];

  // Fetch categories and subcategories
  useEffect(() => {
    const fetchCategoriesData = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          axios.get('/categories/root'),
          axios.get('/categories/sub'),
        ]);

        const processedSubCategories = subRes.data.map(sub => ({
          ...sub,
          parent_id: sub.parent_id ? parseInt(sub.parent_id) : null,
        }));

        const processedCategories = Array.isArray(catRes.data) ? catRes.data.map((cat) => ({ 
          ...cat, 
          parent_id: cat.parent_id ? Number(cat.parent_id) : null,
          icon: categoryIcons[cat.name] || <ShopOutlined /> 
        })) : [];

        setCategories(processedCategories || []);
        setSubCategories(processedSubCategories || []);
      } catch (error) {
        messageApi.error('Failed to load categories or subcategories.');
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategoriesData();
  }, [messageApi]);

  // Data Fetching Function
  const fetchGigsAndFreelancers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        ...(searchTerm && { search: searchTerm }),
        ...(sortOption && { sort: sortOption }),
        ...(deliveryFilter !== "any" && { delivery_time: deliveryFilter }),
        ...(categoryFilter !== "all" && { category_id: Number(categoryFilter) }),
        ...(subcategoryFilter !== "all" && { subcategory_id: Number(subcategoryFilter) }),
      };
      
      const { data } = await axios.get("/public/gigs", { params });
      const fetchedGigs = data.data || [];
      setGigs(fetchedGigs);

      if (fetchedGigs.length > 0) {
        const uniqueFreelancerIds = [...new Set(fetchedGigs.map((gig) => gig.user_id).filter(Boolean))];
        
        if (uniqueFreelancerIds.length > 0) {
          const freelancersResponse = await axios.get("/public-freelancer-information", { 
            params: { ids: uniqueFreelancerIds.join(',') } 
          });
          const freelancersList = freelancersResponse.data.data || [];
          
          const freelancersMap = freelancersList.reduce((acc, freelancer) => {
            acc[freelancer.user_id] = freelancer;
            return acc;
          }, {});

          setFreelancersData(freelancersMap);
        }
      } else {
        setFreelancersData({});
      }
    } catch (error) {
      messageApi.error("Failed to load services. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [searchTerm, sortOption, deliveryFilter, categoryFilter, subcategoryFilter, messageApi]);

  // Fetch triggers when search or filter states update
  useEffect(() => {
    if (!filterFavorites) {
      fetchGigsAndFreelancers();
    }
  }, [fetchGigsAndFreelancers, filterFavorites]);

  useEffect(() => {
    const fetchUserLikes = async () => {
      try {
        const { data } = await axios.get("/user/profile/liked-gigs");
        if (data && Array.isArray(data.liked_ids)) {
          setLikedGigs(new Set(data.liked_ids));
        }
      } catch (error) {
        console.error("Could not fetch user's liked services.", error);
      }
    };
    if (isLoggedIn) {
      fetchUserLikes();
    } else {
      setLikedGigs(getAnonymousLikes());
    }
  }, [isLoggedIn]);

  // Debounced search for typing
  const debouncedSearch = useCallback(
    debounce((value) => {
      setSearchTerm(value);
    }, 500),
    []
  );

  // Immediate search for form submission (onPressEnter or button click)
  const handleSearchSubmit = useCallback((value) => {
    debouncedSearch.cancel(); // Cancel any pending deferred execution
    setSearchTerm(value);
  }, [debouncedSearch]);

  // Ensure debounce cleanup on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleLikeToggle = async (e, gigId) => {
    e.stopPropagation();
    const newLikedGigs = new Set(likedGigs);
    const isCurrentlyLiked = newLikedGigs.has(gigId);
    isCurrentlyLiked ? newLikedGigs.delete(gigId) : newLikedGigs.add(gigId);
    setLikedGigs(newLikedGigs);

    if (isLoggedIn) {
      try {
        await axios.post(`/gigs/${gigId}/toggle-like`);
      } catch (error) {
        messageApi.error("Failed to update favorites.");
        setLikedGigs(likedGigs);
      }
    } else {
      saveAnonymousLikes(newLikedGigs);
      messageApi.success(
        isCurrentlyLiked ? "Removed from your favorites" : "Saved to your favorites!", 
        2
      );
    }
  };

  const handleGigClick = async (gig) => {
    try {
      await axios.post(`/gigs/${gig.id}/increment-view`);
    } catch (error) {
      console.error("Failed to increment view count:", error);
    }

    const categoryName = toSlug(gig.category?.name) || "general";
    const subcategoryName = toSlug(gig.subcategory?.name) || "service";
    navigate(`/gigs/${categoryName}/${subcategoryName}/${toSlug(gig.title)}-${gig.id}`);
  };

  const handlePromotionClick = (planType) => {
    navigate("/subscriptions", { state: { selectedPlan: planType } });
  };

  const handleHowItWorksClick = () => {
    setShowHowItWorks(true);
    if (screens.xs) setDrawerVisible(true);
  };

  const handleCategorySelect = (category) => {
    setCategoryFilter(Number(category.id));
    setSubcategoryFilter("all");
  };

  const handleSubCategorySelect = (subcategory) => {
    setCategoryFilter(Number(subcategory.parent_id));
    setSubcategoryFilter(Number(subcategory.id));
  };

  const handleViewAll = () => {
    setSearchTerm("");
    setCategoryFilter("all");
    setSubcategoryFilter("all");
    setSortOption("created_at_desc");
    setDeliveryFilter("any");
    setFilterFavorites(false);
  };

  const applyFilters = () => {
    fetchGigsAndFreelancers();
    setDrawerVisible(false);
  };

  const filteredGigs = filterFavorites ? gigs.filter((gig) => likedGigs.has(gig.id)) : gigs;
  const displayedGigs = filteredGigs.slice(0, 9);

  return (
    <div style={{ background: '#fafafaff', minHeight: '100vh' }}>
      {contextHolder}
      
      <AezopNavbar />
      <CategoryGigNavbar
        onCategorySelect={handleCategorySelect}
        onSubCategorySelect={handleSubCategorySelect}
        categories={categories}
        subCategories={subCategories}
      />
      
      {/* Search handlers passed to HeroSection */}
      <HeroSection
        searchTerm={searchTerm}
        onSearchChange={debouncedSearch}
        onSearchSubmit={handleSearchSubmit}
        onHowItWorksClick={handleHowItWorksClick}
      />

      <div className="p-4 md:p-8">
        <Row gutter={[24, 24]}>
          {/* Sidebar */}
          <Col xs={0} md={6} lg={5}>
            <div style={{ 
              borderRadius: 16, 
              boxShadow: "0 8px 24px rgba(0,0,0,0.06)", 
              position: "sticky", 
              top: 24, 
              background: "#fff" 
            }}>
              <FiltersContent
                categories={categories} 
                categoryFilter={categoryFilter} 
                deliveryFilter={deliveryFilter} 
                deliveryOptions={deliveryOptions}
                freelancerPackages={freelancerPackages} 
                onCategoryChange={setCategoryFilter} 
                onDeliveryChange={setDeliveryFilter}
                onApplyFilters={applyFilters} 
                onPromotionClick={handlePromotionClick} 
                showHowItWorks={showHowItWorks} 
                setShowHowItWorks={setShowHowItWorks}
                messageApi={messageApi}
              />
            </div>
          </Col>

          {/* Main content */}
          <Col xs={24} md={18} lg={19}>
            <Space direction="vertical" size="large" style={{ width: "100%" }}>
              <CategoryGigCard 
                categories={categories} 
                onCategorySelect={handleCategorySelect} 
                screens={screens} 
                categoryIcons={categoryIcons} 
              />
              
              <div>
                <Row justify="space-between" align="middle" gutter={[16, 16]} style={{ marginBottom: 20 }}>
                  <Col>
                    <Title level={3} style={{ margin: 0 }}>
                      {searchTerm ? `🔍 Search results for "${searchTerm}"` : "⭐ Featured Services"}
                    </Title>
                  </Col>
                  <Col>
                    <Space wrap>
                      {!screens.xs && <Text strong>Sort by:</Text>}
                      <Select value={sortOption} onChange={setSortOption} style={{ width: 150 }}>
                        {sortOptions.map((o) => (
                          <Option key={o.value} value={o.value}>
                            {o.label}
                          </Option>
                        ))}
                      </Select>
                      <Button 
                        type={filterFavorites ? "primary" : "default"} 
                        onClick={() => setFilterFavorites(p => !p)} 
                        icon={filterFavorites ? <HeartFilled /> : <HeartOutlined />} 
                        style={filterFavorites ? { 
                          background: "linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)", 
                          border: "none" 
                        } : {}} 
                      >
                        Favorites
                      </Button>
                      <Button 
                        type="text" 
                        icon={<ArrowRightOutlined />} 
                        style={{ color: "#faad14", fontWeight: 600 }} 
                        onClick={handleViewAll}
                      >
                        View All
                      </Button>
                    </Space>
                  </Col>
                  {screens.xs && (
                    <Col xs={24}>
                      <Button 
                        type="primary" 
                        icon={<FilterOutlined />} 
                        onClick={() => setDrawerVisible(true)} 
                        block 
                        size="large" 
                        style={{ 
                          borderRadius: 12, 
                          height: 52, 
                          fontWeight: 600, 
                          background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)', 
                          marginTop: 8 
                        }}
                      >
                        Filters & Sorting
                      </Button>
                    </Col>
                  )}
                </Row>
                
                {loading ? (
                  <Row gutter={[12, 12]}>
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Col key={i} xs={24} sm={12} md={8} lg={8}>
                        <GigCard isLoading={true} />
                      </Col>
                    ))}
                  </Row>
                ) : displayedGigs.length === 0 ? (
                  <Empty 
                    description={filterFavorites ? "No favorites yet." : "No services match your criteria."} 
                    style={{ padding: "60px 0" }} 
                  />
                ) : (
                  <Row gutter={[12, 12]}>
                    {displayedGigs.map((gig) => {
                      const freelancer = freelancersData[gig.user_id];
                      const isCardLoading = loading || !freelancer;
                      return (
                        <Col key={gig.id} xs={24} sm={12} md={6} lg={6}>
                          <GigCard 
                            gig={gig} 
                            freelancer={freelancer} 
                            isLoading={isCardLoading} 
                            isLiked={likedGigs.has(gig.id)} 
                            onLikeToggle={handleLikeToggle} 
                            onGigClick={handleGigClick} 
                          />
                        </Col>
                      );
                    })}
                  </Row>
                )}
              </div>
              
              <FeaturedCategories 
                categories={categories} 
                featuredCategories={featuredCategories} 
                onCategorySelect={(cat) => setCategoryFilter(Number(cat.id))} 
                onSearch={handleSearchSubmit} 
                screens={screens} 
              />
            </Space>
          </Col>
        </Row>
      </div>

      <Footer />

      {/* Mobile Drawer */}
      <Drawer 
        title={
          <Space>
            <FilterOutlined />
            <Text strong>Advanced Filters</Text>
          </Space>
        } 
        placement="right" 
        onClose={() => setDrawerVisible(false)} 
        open={drawerVisible} 
        width={screens.xs ? "90%" : 420}
      >
        <FiltersContent
          categories={categories} 
          categoryFilter={categoryFilter} 
          deliveryFilter={deliveryFilter} 
          deliveryOptions={deliveryOptions}
          freelancerPackages={freelancerPackages} 
          onCategoryChange={setCategoryFilter} 
          onDeliveryChange={setDeliveryFilter}
          onApplyFilters={applyFilters} 
          onPromotionClick={handlePromotionClick} 
          showHowItWorks={showHowItWorks} 
          setShowHowItWorks={setShowHowItWorks}
          messageApi={messageApi}
        />
      </Drawer>

      <style>{`
        @media (min-width: 768px) {
          .ant-drawer {
            z-index: 1000 !important;
          }
        }
        .category-gig-navbar {
          z-index: 1001 !important;
          position: sticky !important;
          top: 64px !important;
        }
        .ant-layout {
          background: transparent !important;
        }
      `}</style>
    </div>
  );
};

export default GigsPage;