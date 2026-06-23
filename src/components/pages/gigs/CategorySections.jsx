import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Typography, Card, Button, message, Col, Row } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import debounce from 'lodash.debounce';

const { Title, Text } = Typography;
const { Meta } = Card;

// Helper function for category key matching
const toSlug = (text) =>
  text
    ?.toString()
    .toLowerCase()
    .replace(/&/g, '-and-')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '') || '';

// Fallback image URL
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?ixlib.rb-4.0.3&auto=format&fit=crop&w=1170&q=80';

// Restored CategoryGrid component
export const CategoryGrid = ({ categories, onCategorySelect, screens }) => (
  <div>
    <Title level={3} style={{ marginBottom: 20, color: '#262626' }}>
      🎯 Browse by Category
    </Title>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: screens.xs
          ? 'repeat(auto-fill, minmax(80px, 1fr))'
          : 'repeat(auto-fill, minmax(120px, 1fr))',
        gap: screens.xs ? 8 : 16,
        paddingBottom: 16
      }}
    >
      {categories.map((category) => (
        <div
          key={category.id}
          style={{
            borderRadius: 16,
            textAlign: 'center',
            border: 'none',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            transition: 'all 0.3s ease',
            minHeight: screens.xs ? 80 : 120,
            background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
            padding: screens.xs ? '8px' : '16px 12px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-8px)';
            e.currentTarget.style.boxShadow =
              '0 8px 25px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow =
              '0 4px 16px rgba(0,0,0,0.08)';
          }}
          onClick={() => onCategorySelect(category.id)}
        >
          <div
            style={{
              fontSize: screens.xs ? 24 : 36,
              marginBottom: screens.xs ? 4 : 8,
              transition: 'transform 0.3s ease',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
            }}
          >
            {React.cloneElement(category.icon, { style: { fontSize: screens.xs ? 24 : 36 }})}
          </div>
          <Text
            strong
            style={{
              fontSize: screens.xs ? 10 : 13,
              display: 'block',
              color: '#262626',
              lineHeight: 1.3
            }}
            // The ellipsis prop has been removed to allow text wrapping
          >
            {category.name}
          </Text>
        </div>
      ))}
    </div>
  </div>
);

// Modified FeaturedCategories component
export const FeaturedCategories = ({
  featuredCategories,
  categories,
  onCategorySelect,
  onSearch,
  screens
}) => {
  const scrollContainerRef = useRef(null);
  const [showScrollButtons, setShowScrollButtons] = useState({
    left: false,
    right: false
  });

  const checkScrollButtons = useCallback(() => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      setShowScrollButtons({
        left: scrollLeft > 0,
        right: scrollLeft < scrollWidth - clientWidth - 1
      });
    }
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      checkScrollButtons();
      const debouncedCheck = debounce(checkScrollButtons, 200);
      container.addEventListener('scroll', debouncedCheck);
      window.addEventListener('resize', debouncedCheck);
      return () => {
        container.removeEventListener('scroll', debouncedCheck);
        window.removeEventListener('resize', debouncedCheck);
      };
    }
  }, [checkScrollButtons, featuredCategories]);

  const handleCategoryScroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleCategoryClick = (category) => {
    const targetCategory = categories.find((c) =>
      toSlug(c.name).includes(category.key)
    );
    if (targetCategory) {
      onCategorySelect(targetCategory.id);
      message.info(`Filtering for ${targetCategory.name}`);
    } else {
      onSearch(category.name);
      message.info(`Searching for "${category.name}"`);
    }
  };

  return (
    <div
      style={{
        borderRadius: 16,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
        padding: screens.xs ? '20px' : '28px'
      }}
    >
      <Title level={3} style={{ marginBottom: 24, color: '#262626' }}>
          Featured Categories
      </Title>
      <div className="category-container" style={{ position: 'relative' }}>
        <style>
          {`
            .scroll-container::-webkit-scrollbar { display: none; }
            .scroll-container { -ms-overflow-style: none; scrollbar-width: none; }
            .scroll-button {
              position: absolute; top: 50%; transform: translateY(-50%); z-index: 10;
              background: rgba(255, 255, 255, 0.9) !important;
              border: none !important;
              box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
              opacity: 0;
              transition: opacity 0.3s ease-in-out;
            }
            .category-container:hover .scroll-button { opacity: 1; }
            .featured-category-card {
              border: 2px solid transparent;
              transition: all 0.3s ease;
            }
            .featured-category-card:hover {
              border: 2px solid #667eea;
              transform: translateY(-5px);
            }
          `}
        </style>
        {showScrollButtons.left && !screens.xs && (
          <Button
            className="scroll-button"
            shape="circle"
            icon={<LeftOutlined />}
            onClick={() => handleCategoryScroll('left')}
            style={{ left: -15 }}
          />
        )}
        <div
          ref={scrollContainerRef}
          className="scroll-container"
          style={{
            display: 'flex',
            overflowX: 'auto',
            gap: '16px',
            padding: '10px 0',
            scrollbarWidth: 'none'
          }}
        >
          {featuredCategories.map((cat) => (
            <Card
              key={cat.key}
              hoverable
              className="featured-category-card"
              style={{
                borderRadius: 12,
                boxShadow: '0 6px 20px rgba(0,0,0,0.07)',
                width: 220,
                flexShrink: 0,
                overflow: 'hidden'
              }}
              cover={
                <img
                  alt={cat.name}
                  src={cat.imageUrl || FALLBACK_IMAGE}
                  style={{
                    height: 150,
                    width: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease-in-out'
                  }}
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                />
              }
              bodyStyle={{ padding: '16px' }}
              onClick={() => handleCategoryClick(cat)}
            >
              <Meta
                title={<Text strong style={{ fontSize: 16, color: '#333' }}>{cat.name}</Text>}
              />
            </Card>
          ))}
        </div>
        {showScrollButtons.right && !screens.xs &&(
          <Button
            className="scroll-button"
            shape="circle"
            icon={<RightOutlined />}
            onClick={() => handleCategoryScroll('right')}
            style={{ right: -15 }}
          />
        )}
      </div>
    </div>
  );
};