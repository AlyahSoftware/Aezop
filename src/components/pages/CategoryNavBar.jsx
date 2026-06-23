import React, { useState, useEffect, useRef } from 'react';
import { Dropdown, Spin, Button } from 'antd';
import { DownOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosConfig';
import { useCategoryGrouping } from '../../hooks/useCategoryGrouping';

const CategoryNavBar = () => {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [isSticky, setIsSticky] = useState(false);
  const [hoveredCategoryId, setHoveredCategoryId] = useState(null);
  const [startIndex, setStartIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);
  const [visibleMobileCount, setVisibleMobileCount] = useState(6);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  
  const navigate = useNavigate();
  const { groupSubCategories } = useCategoryGrouping();
  const containerRef = useRef(null);
  const contentRef = useRef(null);

  const VISIBLE_COUNT = 10; 
  const SCROLL_STEP = 2;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catRes, subRes] = await Promise.all([
          axios.get('/categories/root'),
          axios.get('/categories/sub'),
        ]);
        
        const processedSubCategories = subRes.data.map(sub => ({
          ...sub,
          parent_id: sub.parent_id ? parseInt(sub.parent_id, 10) : null
        }));
        
        setCategories(catRes.data || []);
        setSubCategories(processedSubCategories || []);
      } catch (error) {
        console.error("Failed to fetch categories or subcategories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const handleResizeAndScroll = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobileView(mobile);
      
      const isSmallLaptop = window.innerWidth > 768 && window.innerWidth <= 1100;
      setShowScrollButtons(isSmallLaptop && !isSticky);
      
      if (mobile) {
        setIsSticky(false);
      } else {
        setIsSticky(window.scrollY > 150);
      }
    };

    window.addEventListener('scroll', handleResizeAndScroll);
    window.addEventListener('resize', handleResizeAndScroll);
    handleResizeAndScroll();

    return () => {
      window.removeEventListener('scroll', handleResizeAndScroll);
      window.removeEventListener('resize', handleResizeAndScroll);
    };
  }, [isSticky]);

  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current && contentRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const contentWidth = contentRef.current.scrollWidth;
        setShowScrollButtons(contentWidth > containerWidth);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [categories, isSticky]);

  const getSubCategories = (categoryId) => {
    const id = typeof categoryId === 'string' ? parseInt(categoryId, 10) : categoryId;
    return subCategories.filter((sub) => sub && sub.parent_id === id);
  };

  const handleCategoryClick = (category) => {
    navigate(`/categories/${category.slug}`, { state: { category } });
  };

  const handleSubCategoryClick = (subcategory) => {
    navigate(`/subcategories/${subcategory.slug}`, { state: { subcategory } });
  };

  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -150, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 150, behavior: 'smooth' });
    }
  };

  const next = () => {
    if (startIndex + VISIBLE_COUNT < categories.length) {
      setStartIndex(startIndex + SCROLL_STEP);
    }
  };

  const prev = () => {
    if (startIndex - SCROLL_STEP >= 0) {
      setStartIndex(startIndex - SCROLL_STEP);
    }
  };
  
  const visibleCategories = isSticky
    ? categories.slice(startIndex, startIndex + VISIBLE_COUNT)
    : isMobileView
    ? categories.slice(0, visibleMobileCount)
    : categories;

  // Text-link styling with responsive fluid typography
  const renderCategoryLink = (category) => {
    const subs = getSubCategories(category.id);
    const hasSubcategories = subs && subs.length > 0;

    const baseLinkStyle = {
      padding: '0 2px',          
      height: '42px',             // Slightly taller to match larger text
      display: 'flex',
      alignItems: 'center',
      cursor: 'pointer',
      fontWeight: 500,            // Boosted slightly for better readability at scale
      
      // FLUID TYPOGRAPHY: min 13px, scales dynamically with 1.1% of viewport width, max 16px
      fontSize: 'clamp(13px, 1.1vw, 16px)', 
      
      color: hoveredCategoryId === category.id ? '#1890ff' : '#404145',
      whiteSpace: 'nowrap',       
      flexShrink: 0,              
      transition: 'color 0.15s ease, font-size 0.1s ease',
    };

    if (!hasSubcategories) {
        return (
            <div
                key={category.id}
                onClick={() => handleCategoryClick(category)}
                onMouseEnter={() => setHoveredCategoryId(category.id)}
                onMouseLeave={() => setHoveredCategoryId(null)}
                style={baseLinkStyle}
            >
                {category.name}
            </div>
        );
    }
    
    const groupedSubs = groupSubCategories(category, subs);
    const columnCount = Math.min(Object.keys(groupedSubs).length || 1, 4);
    const menuWidth = columnCount * 220;

    const menuOverlay = (
      <div style={{ backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', width: `${menuWidth}px`, border: '1px solid #f0f0f0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columnCount}, 1fr)`, gap: '20px' }}>
          {Object.values(groupedSubs).map((group, index) => (
            <div key={index}>
              <h4 style={{ fontWeight: '700', marginBottom: '10px', color: '#222325', fontSize: '16px' }}>{group.title}</h4>
              {group.items.map((sub) => (
                <div key={sub.id} onClick={(e) => { e.stopPropagation(); handleSubCategoryClick(sub); }} style={{ padding: '8px 0', cursor: 'pointer', color: '#62646a', fontSize: '14px' }}>
                  {sub.name}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );

    return (
      <Dropdown overlay={menuOverlay} trigger={['hover']} key={category.id} placement="bottomLeft">
        <div 
          onClick={() => handleCategoryClick(category)} 
          onMouseEnter={() => setHoveredCategoryId(category.id)} 
          onMouseLeave={() => setHoveredCategoryId(null)} 
          style={baseLinkStyle}
        >
          {category.name}
          <DownOutlined style={{ fontSize: '10px', marginLeft: 4, color: '#b5b6ba' }} />
        </div>
      </Dropdown>
    );
  };

  const renderCategoryCard = (category) => {
    return (
      <div
        key={category.id}
        onClick={() => handleCategoryClick(category)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '10px 6px',
          minWidth: '90px',
          justifyContent: 'center',
          fontWeight: 600,
          border: '1px solid #d9d9d9',
          borderRadius: '8px',
          background: '#fff',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        {category.icon_url && (
          <img src={category.icon_url} alt={category.name} style={{ width: 24, height: 24, marginBottom: 6 }} />
        )}
        <div style={{ textAlign: 'center', color: '#333', fontSize: 12 }}>{category.name}</div>
      </div>
    );
  };
  
  const remainingCount = categories.length - visibleMobileCount;

  return (
    <div
      style={{
        position: isSticky ? 'fixed' : 'static',
        top: isSticky ? '60px' : '0',
        left: 0,
        right: 0,
        background: '#ffffff',
        padding: '6px 0',          
        zIndex: 999,
        borderBottom: '1px solid #e4e5e7',
        boxShadow: isSticky ? '0 2px 8px rgba(0, 0, 0, 0.05)' : 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease',
      }}
    >
      {isSticky && categories.length > VISIBLE_COUNT && startIndex > 0 && (
        <LeftOutlined onClick={prev} style={{ fontSize: '14px', cursor: 'pointer', marginRight: 6 }} />
      )}

      {showScrollButtons && !isMobileView && (
        <Button 
          type="text" 
          icon={<LeftOutlined />} 
          onClick={scrollLeft}
          style={{ 
            background: 'rgba(255, 255, 255, 0.9)', 
            border: '1px solid #e4e5e7',
            borderRadius: '50%',
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
          }}
        />
      )}

      {loading ? (
        <Spin />
      ) : (
        <div style={{ 
          width: '92%', 
          maxWidth: '1400px', // Slightly expanded layout envelope to seamlessly blend with 16px typography bounds
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center' 
        }}>
          <div
            ref={containerRef}
            style={{
              display: 'flex',
              width: '100%',
              maxWidth: '100%',
              overflowX: 'auto',
              overflowY: 'hidden',
              scrollBehavior: 'smooth',
              scrollbarWidth: 'none',
              justifyContent: isMobileView ? 'center' : 'space-between', 
            }}
          >
            <div
              ref={contentRef}
              style={{
                display: 'flex',
                gap: isMobileView ? '8px' : '12px', // Kept tight gap to maximize desktop surface width availability
                flexWrap: isMobileView && !isSticky ? 'wrap' : 'nowrap',
                justifyContent: isMobileView && !isSticky ? 'center' : 'flex-start',
                width: isMobileView && !isSticky ? '100%' : 'auto',
              }}
            >
              {visibleCategories.map(category => 
                (isMobileView && !isSticky) 
                  ? renderCategoryCard(category) 
                  : renderCategoryLink(category)
              )}
            </div>
          </div>
          
          {isMobileView && !isSticky && remainingCount > 0 && (
            <div style={{ width: '100%', maxWidth: '280px', marginTop: '8px' }}>
              <Button block size="small" onClick={() => setVisibleMobileCount(categories.length)} icon={<DownOutlined />} type="text">
                View {remainingCount} more
              </Button>
            </div>
          )}
        </div>
      )}

      {showScrollButtons && !isMobileView && (
        <Button 
          type="text" 
          icon={<RightOutlined />} 
          onClick={scrollRight}
          style={{ 
            background: 'rgba(255, 255, 255, 0.9)', 
            border: '1px solid #e4e5e7',
            borderRadius: '50%',
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
          }}
        />
      )}

      {isSticky && categories.length > VISIBLE_COUNT && startIndex + VISIBLE_COUNT < categories.length && (
        <RightOutlined onClick={next} style={{ fontSize: '14px', cursor: 'pointer', marginLeft: 6 }} />
      )}
    </div>
  );
};

export default CategoryNavBar;