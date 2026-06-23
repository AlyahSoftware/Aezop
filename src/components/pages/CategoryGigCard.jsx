import React, { useState, useEffect, useRef } from 'react';
import { Spin, Button } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosConfig';
import { useCategoryGrouping } from '../../hooks/useCategoryGrouping'; 

// Define common styles/constants outside the component
const CARD_GAP = 16;
const MAX_CONTAINER_WIDTH = 1400;
const DESKTOP_CARD_MAX_WIDTH = 188; // Increased max width for desktop card

const CategoryGigCard = ({ onCategorySelect }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCategoryId, setHoveredCategoryId] = useState(null);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);

  const navigate = useNavigate();
  const { groupSubCategories } = useCategoryGrouping();
  const scrollContainerRef = useRef(null);

  // --- Data Fetching & Resize Effect ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catRes] = await Promise.all([
          axios.get('/categories/root'),
          axios.get('/categories/sub'),
        ]);
        setCategories(catRes.data || []);
      } catch (error) {
        console.error("Failed to fetch categories or subcategories:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Resize handler
    const handleResize = () => setIsMobileView(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Scroll Handlers ---
  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollAmount = isMobileView ? 200 : 300;
    container.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    });
  };

  // --- Handlers ---
  const handleCategoryClick = (category) => {
    if (onCategorySelect) onCategorySelect(category);
    navigate(`/categories/${category.slug}`, { state: { category } });
  };

  // --- Render Function (Card View Only) ---
  const renderCategoryCard = (category) => {
    const cardWidthStyle = {
      flex: '0 0 auto',
      width: isMobileView ? 130 : DESKTOP_CARD_MAX_WIDTH,
      marginRight: `${CARD_GAP}px`,
    };

    const style = {
      ...cardWidthStyle,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '16px 12px',
      minHeight: '140px',
      justifyContent: 'center',
      fontWeight: 600,
      border: '1px solid #d9d9d9',
      borderRadius: '10px',
      background:
        hoveredCategoryId === category.id
          ? 'radial-gradient(circle, #e0f2ff 30%, #ffffff 80%)'
          : '#fff',
      boxShadow:
        hoveredCategoryId === category.id
          ? '0 6px 18px rgba(0,0,0,0.2)'
          : '0 4px 12px rgba(0,0,0,0.1)',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      textDecoration: 'none',
      boxSizing: 'border-box',
    };

    return (
      <div
        key={category.id}
        onClick={() => handleCategoryClick(category)}
        onMouseEnter={() => setHoveredCategoryId(category.id)}
        onMouseLeave={() => setHoveredCategoryId(null)}
        style={style}
        role="button"
        tabIndex={0}
      >
        {category.icon_url && (
          <img
            src={category.icon_url}
            alt={category.name}
            style={{ width: 28, height: 28, objectFit: 'contain', marginBottom: 8 }}
          />
        )}
        <div
          style={{
            textAlign: 'center',
            color: '#333',
            fontSize: isMobileView ? 13 : 15,
            wordBreak: 'break-word',
          }}
        >
          {category.name}
        </div>
      </div>
    );
  };

  // --- Main Render (Single Row with Scroll Buttons) ---
  if (loading) {
    return <Spin style={{ display: 'block', margin: '50px auto' }} />;
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: `${MAX_CONTAINER_WIDTH}px`,
        margin: '0 auto',
        padding: '24px 16px',
      }}
    >
      {/* Scroll container */}
      <div
        ref={scrollContainerRef}
        style={{
          display: 'flex',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          scrollBehavior: 'smooth',
        }}
      >
        <style>
          {`
            div::-webkit-scrollbar {
              display: none;
            }
          `}
        </style>
        {categories.map(renderCategoryCard)}
      </div>

      {/* Navigation buttons */}
      <Button
        shape="circle"
        icon={<LeftOutlined />}
        onClick={() => scroll('prev')}
        style={{
          position: 'absolute',
          left: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 10,
          background: '#fff',
          boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
        }}
      />
      <Button
        shape="circle"
        icon={<RightOutlined />}
        onClick={() => scroll('next')}
        style={{
          position: 'absolute',
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 10,
          background: '#fff',
          boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
        }}
      />
    </div>
  );
};

export default CategoryGigCard;
