import React, { useEffect, useState } from 'react';
import { Card, Row, Col, DatePicker, Statistic, Spin, Empty, Segmented } from 'antd';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { EyeOutlined, UserOutlined, BarChartOutlined, CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function ViewAnalyticsPage() {
  const [timeRange, setTimeRange] = useState('month');
  const [dateRange, setDateRange] = useState([]);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [timeRange, dateRange]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Simulate API call
      setTimeout(() => {
        const mockData = generateMockData();
        setData(mockData.series);
        setSummary(mockData.summary);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading analytics:', error);
      setLoading(false);
    }
  };

  const generateMockData = () => {
    const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365;
    const series = [];
    
    for (let i = 0; i < days; i++) {
      series.push({
        date: dayjs().subtract(days - i - 1, 'day').format('MMM DD'),
        total_views: Math.floor(Math.random() * 1000) + 500,
        unique_users: Math.floor(Math.random() * 800) + 200,
      });
    }

    return {
      series,
      summary: {
        total_views: series.reduce((sum, item) => sum + item.total_views, 0),
        unique_users: series.reduce((sum, item) => sum + item.unique_users, 0),
        avg_per_day: Math.round(series.reduce((sum, item) => sum + item.total_views, 0) / days),
      }
    };
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="ant-tooltip-inner bg-white p-3 shadow-lg border rounded">
          <p className="font-semibold text-gray-800 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-semibold">{entry.value.toLocaleString()}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const timeRangeOptions = [
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Year', value: 'year' },
    { label: 'Custom', value: 'custom' },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Traffic Analytics</h1>
          <p className="text-gray-600">Monitor and analyze your website traffic performance</p>
        </div>

        {/* Controls */}
        <Card className="mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-semibold">Analytics Dashboard</h3>
              <p className="text-gray-600 text-sm">Track your website performance metrics</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Segmented
                options={timeRangeOptions}
                value={timeRange}
                onChange={setTimeRange}
                size="large"
              />
              {timeRange === 'custom' && (
                <RangePicker
                  size="large"
                  value={dateRange}
                  onChange={setDateRange}
                  format="YYYY-MM-DD"
                />
              )}
            </div>
          </div>
        </Card>

        {loading ? (
          <div className="flex justify-center items-center h-96">
            <Spin size="large" tip="Loading analytics data..." />
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={24} sm={8}>
                <Card className="shadow-sm hover:shadow-md transition-shadow">
                  <Statistic
                    title="Total Views"
                    value={summary.total_views || 0}
                    prefix={<EyeOutlined className="text-blue-500" />}
                    valueStyle={{ color: '#1890ff' }}
                    suffix={<span className="text-sm text-gray-500">views</span>}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card className="shadow-sm hover:shadow-md transition-shadow">
                  <Statistic
                    title="Unique Visitors"
                    value={summary.unique_users || 0}
                    prefix={<UserOutlined className="text-green-500" />}
                    valueStyle={{ color: '#52c41a' }}
                    suffix={<span className="text-sm text-gray-500">users</span>}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card className="shadow-sm hover:shadow-md transition-shadow">
                  <Statistic
                    title="Average Per Day"
                    value={summary.avg_per_day || 0}
                    prefix={<BarChartOutlined className="text-purple-500" />}
                    valueStyle={{ color: '#722ed1' }}
                    suffix={<span className="text-sm text-gray-500">views/day</span>}
                  />
                </Card>
              </Col>
            </Row>

            {/* Chart */}
            <Card 
              title={
                <div className="flex items-center gap-2">
                  <CalendarOutlined className="text-blue-500" />
                  <span>View Trends</span>
                </div>
              }
              className="shadow-sm"
            >
              {data.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#666"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="#666"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => value.toLocaleString()}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="total_views" 
                      stroke="#1890ff" 
                      strokeWidth={3}
                      dot={{ fill: '#1890ff', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: '#1890ff', strokeWidth: 2 }}
                      name="Total Views"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="unique_users" 
                      stroke="#52c41a" 
                      strokeWidth={3}
                      dot={{ fill: '#52c41a', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: '#52c41a', strokeWidth: 2 }}
                      name="Unique Users"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Empty 
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No data available for the selected time range"
                  className="py-12"
                />
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}