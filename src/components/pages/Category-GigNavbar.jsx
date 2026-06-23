import React, { useState, useEffect } from 'react';
import { Dropdown, Menu, Spin, Grid } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosConfig';
import { useCategoryGrouping } from '../../hooks/useCategoryGrouping';

const { useBreakpoint } = Grid;

const CategoryGigNavbar = ({ onCategorySelect }) => {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCategoryId, setHoveredCategoryId] = useState(null);
  const screens = useBreakpoint();
  const navigate = useNavigate();
  const { groupSubCategories } = useCategoryGrouping();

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
          parent_id: sub.parent_id ? parseInt(sub.parent_id) : null,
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

  const handleCategoryClick = (category) => {
    if (onCategorySelect) onCategorySelect(category);
    navigate(`/categories/${category.slug}`, { state: { category } });
  };

  const handleSubCategoryClick = (subcategory, parentCategory) => {
    navigate(`/subcategories/${subcategory.slug}`, {
      state: { subcategory, parent_id: parentCategory.id },
    });
  };

  const getSubCategories = (categoryId) => {
    const id = typeof categoryId === 'string' ? parseInt(categoryId) : categoryId;
    return subCategories.filter((sub) => sub && sub.parent_id === id);
  };

  const renderDesktopCategoryItem = (category) => {
    const subs = getSubCategories(category.id);
    if (!subs || subs.length === 0) {
      return (
        <div
          key={category.id}
          onClick={() => handleCategoryClick(category)}
          onMouseEnter={() => setHoveredCategoryId(category.id)}
          onMouseLeave={() => setHoveredCategoryId(null)}
          style={{
            padding: '0 12px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            fontWeight: 400,
            borderBottom:
              hoveredCategoryId === category.id
                ? '4px solid #1890ff'
                : '2px solid transparent',
            transition: 'border-bottom 0.3s ease',
            whiteSpace: 'nowrap',
            color: hoveredCategoryId === category.id ? '#1890ff' : '#333',
          }}
        >
          {category.name}
        </div>
      );
    }

    const groupedSubs = groupSubCategories(category, subs);
    const columnCount = Math.min(Object.keys(groupedSubs).length || 1, 4);
    const menuWidth = columnCount * 220;

    const menu = (
      <div
        style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          width: `${menuWidth}px`,
          border: '1px solid #f0f0f0',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columnCount}, 1fr)`,
            gap: '20px',
          }}
        >
          {Object.values(groupedSubs).map((group, index) => (
            <div key={index}>
              <h4
                style={{
                  fontWeight: '700',
                  marginBottom: '10px',
                  color: '#222325',
                  fontSize: '16px',
                  whiteSpace: 'nowrap',
                }}
              >
                {group.title}
              </h4>
              {group.items.map((sub) => (
                <div
                  key={sub.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubCategoryClick(sub, category);
                  }}
                  style={{
                    padding: '8px 0',
                    cursor: 'pointer',
                    color: '#62646a',
                    fontSize: '14px',
                  }}
                >
                  {sub.name}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );

    return (
      <Dropdown
        overlay={menu}
        trigger={['hover']}
        key={category.id}
        placement="bottomLeft"
        overlayStyle={{
          marginLeft: '-12px',
        }}
      >
        <div
          onClick={() => handleCategoryClick(category)}
          onMouseEnter={() => setHoveredCategoryId(category.id)}
          onMouseLeave={() => setHoveredCategoryId(null)}
          style={{
            padding: '0 12px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            fontWeight: 400,
            borderBottom:
              hoveredCategoryId === category.id
                ? '4px solid #1890ff'
                : '2px solid transparent',
            transition: 'border-bottom 0.3s ease',
            whiteSpace: 'nowrap',
            color: hoveredCategoryId === category.id ? '#1890ff' : '#333',
          }}
        >
          {category.name}
          <DownOutlined style={{ fontSize: '12px', marginLeft: 4 }} />
        </div>
      </Dropdown>
    );
  };

  const renderDesktopView = () => (
    <div style={{ maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: '100%',
          overflowX: 'auto',
        }}
      >
        {loading ? <Spin /> : categories.map(renderDesktopCategoryItem)}
      </div>
    </div>
  );

  return (
    <div
      style={{
        background: '#edf4f9ff',
        padding: '0 24px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: screens.xs ? 'center' : 'center',
        minHeight: '60px',
      }}
    >
      {/* Hide navbar completely on mobile */}
      {!screens.xs && (
        <div style={{ width: '100%' }}>{renderDesktopView()}</div>
      )}
    </div>
  );
};

export default CategoryGigNavbar;
