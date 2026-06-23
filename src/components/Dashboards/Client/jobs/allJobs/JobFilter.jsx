import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, Select, InputNumber, Button, Space, Typography, Spin, message } from 'antd';
import { FilterOutlined } from '@ant-design/icons';
import { debounce } from 'lodash';
import axios from '../../../../../api/axiosConfig.js';
import { fetchJobFilterOptions, fetchSkills } from '../../../../../services/api';

const { Title, Text } = Typography;
const { Option } = Select;

const JobFilter = ({ onFilterChange }) => {
  // --- Filter States ---
  const [freelancerLevel, setFreelancerLevel] = useState(null);
  const [budgetMin, setBudgetMin] = useState(null);
  const [budgetMax, setBudgetMax] = useState(null);
  const [skills, setSkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // --- Data States (Options) ---
  const [availableSkills, setAvailableSkills] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [availableLevels, setAvailableLevels] = useState([]);

  const [loading, setLoading] = useState({ data: false, filters: false });

  // --- Fetch Data on Mount ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(prev => ({ ...prev, data: true }));
      try {
        // 1. Fetch Skills
        try {
          const skillsRes = await fetchSkills();
          setAvailableSkills(skillsRes.data || []);
        } catch (error) {
          console.error('Failed to load skills:', error);
        }

        // 2. Fetch Categories
        try {
          const catRes = await axios.get('/categories/root');
          setAvailableCategories(catRes.data || []);
        } catch (error) {
          console.error('Failed to load categories:', error);
        }

        // 3. Fetch Dynamic Locations & Levels
        try {
          const optionsData = await fetchJobFilterOptions();
          if (optionsData) {
            setAvailableLevels(optionsData.levels || []);
            setAvailableLocations(optionsData.locations || []);
          }
        } catch (error) {
          console.error('Failed to load filter options:', error);
        }

      } catch (error) {
        console.error('General fetch error:', error);
      } finally {
        setLoading(prev => ({ ...prev, data: false }));
      }
    };

    fetchData();
  }, []);

  // --- Construct Current Filters Object ---
  const currentFilters = useMemo(() => ({
    freelancerLevel,
    budgetMin,
    budgetMax,
    skills,
    category: selectedCategory,
    location: selectedLocation,
  }), [freelancerLevel, budgetMin, budgetMax, skills, selectedCategory, selectedLocation]);

  // --- Debounce Filter Logic (Automatic) ---
  const debouncedFilterChange = useCallback(
    debounce((filters) => {
      // Validation inside debounce to prevent bad auto-requests
      if (filters.budgetMin && filters.budgetMax && filters.budgetMin > filters.budgetMax) {
        return;
      }
      setLoading(prev => ({ ...prev, filters: false }));
      onFilterChange(filters);
    }, 1000), // Wait 1 second before auto-applying
    [onFilterChange]
  );

  // --- Effect: Trigger Auto-Filter on Change ---
  useEffect(() => {
    // 1. Start loading spinner indicator (optional)
    // setLoading(prev => ({ ...prev, filters: true }));
    
    // 2. Trigger the debounced function
    debouncedFilterChange(currentFilters);

    // 3. Cleanup: Cancel debounce if user types again or unmounts
    return () => {
      debouncedFilterChange.cancel();
    };
  }, [currentFilters, debouncedFilterChange]);

  // --- Handle Manual "Apply Filters" Click ---
  const handleApplyFilters = () => {
    // 1. Validation
    if (budgetMin && budgetMax && budgetMin > budgetMax) {
      message.error('Minimum budget cannot exceed maximum budget.');
      return;
    }

    // 2. Cancel any pending auto-filter timer so we don't call API twice
    debouncedFilterChange.cancel();

    // 3. Force immediate update
    setLoading(prev => ({ ...prev, filters: true }));
    onFilterChange(currentFilters);
    
    // Fake spinner timeout for better UX feedback since API is fast
    setTimeout(() => setLoading(prev => ({ ...prev, filters: false })), 500);
  };

  // --- Handle Reset ---
  const handleResetFilters = () => {
    setFreelancerLevel(null);
    setBudgetMin(null);
    setBudgetMax(null);
    setSkills([]);
    setSelectedCategory(null);
    setSelectedLocation(null);
    // The useEffect will pick up these changes and auto-reset after 1s.
    // If you want instant reset, uncomment the next line:
    // onFilterChange({ freelancerLevel: null, budgetMin: null, ... });
  };

  return (
    <Card
      title={
        <Space>
          <FilterOutlined />
          <Title level={4} style={{ margin: 0 }}>Filter Jobs</Title>
        </Space>
      }
      style={{
        borderRadius: '16px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
        background: '#f7f9fc',
        margin: '12px',
        marginLeft: '0px',
      }}
      bodyStyle={{ padding: '24px' }}
    >
      <style>
        {`
          .filter-card .ant-select-selector,
          .filter-card .ant-input-number {
            border-radius: 8px;
            background: #ffffff;
            border: 1px solid #d9d9d9;
          }
          .filter-card .ant-select-selector:hover,
          .filter-card .ant-input-number:hover {
            border-color: #4682b4;
          }
          .filter-card .ant-btn {
            border-radius: 8px;
            height: 40px;
            font-weight: 500;
          }
        `}
      </style>

      <Spin spinning={loading.filters}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }} className="filter-card">
          
          {/* 1. Freelancer Level */}
          <div>
            <Text strong>Freelancer Level</Text>
            <Select
              value={freelancerLevel}
              onChange={setFreelancerLevel}
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="Select level"
              allowClear
              loading={loading.data}
            >
              {availableLevels.length > 0 ? (
                availableLevels.map((level) => (
                  <Option key={level} value={level}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Option>
                ))
              ) : (
                <>
                  <Option value="beginner">Beginner</Option>
                  <Option value="intermediate">Intermediate</Option>
                  <Option value="expert">Expert</Option>
                </>
              )}
            </Select>
          </div>

          {/* 2. Categories */}
          <div>
            <Text strong>Categories</Text>
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="Select category"
              allowClear
              showSearch
              loading={loading.data}
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {availableCategories.map((cat) => (
                <Option key={cat.id} value={cat.name}>{cat.name}</Option>
              ))}
            </Select>
          </div>

          {/* 3. Location */}
          <div>
            <Text strong>Location</Text>
            <Select
              value={selectedLocation}
              onChange={setSelectedLocation}
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="Select client location"
              allowClear
              showSearch
              loading={loading.data}
              optionLabelProp="label"
            >
              {availableLocations.map((loc, index) => {
                const displayLabel = `${loc.city || 'Remote'}, ${loc.country || 'Global'}`;
                return (
                  <Option 
                    key={index} 
                    value={displayLabel} 
                    label={displayLabel}
                  >
                    {displayLabel}
                  </Option>
                );
              })}
            </Select>
          </div>

          {/* 4. Budget Range */}
          <div>
            <Text strong>Budget Range</Text>
            <Space style={{ marginTop: '8px', width: '100%' }}>
              <InputNumber
                value={budgetMin}
                onChange={setBudgetMin}
                placeholder="Min"
                min={0}
                style={{ width: '48%' }}
              />
              <InputNumber
                value={budgetMax}
                onChange={setBudgetMax}
                placeholder="Max"
                min={budgetMin || 0}
                style={{ width: '48%' }}
              />
            </Space>
          </div>

          {/* 5. Skills */}
          <div>
            <Text strong>Skills</Text>
            <Select
              mode="multiple"
              value={skills}
              onChange={setSkills}
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="e.g., React, Node.js"
              allowClear
              loading={loading.data}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {availableSkills.map((skill) => (
                <Option key={skill.id} value={skill.name}>{skill.name}</Option>
              ))}
            </Select>
          </div>

          {/* Buttons - KEPT AS REQUESTED */}
          <Space style={{ marginTop: '16px' }}>
            <Button type="primary" onClick={handleApplyFilters} loading={loading.filters}>
              Apply Filters
            </Button>
            <Button type="default" onClick={handleResetFilters} disabled={loading.filters}>
              Reset
            </Button>
          </Space>
        </Space>
      </Spin>
    </Card>
  );
};

export default JobFilter;