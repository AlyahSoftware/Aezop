/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Spin,
  Alert,
  Typography,
  DatePicker,
  Table,
  Tag,
  Space
} from 'antd';
import {
  DollarCircleOutlined,
  UserOutlined,
  ShoppingCartOutlined,
  FileTextOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  PercentageOutlined,
  WalletOutlined,
  GiftOutlined,
  CrownOutlined,
  FireOutlined, // Added for "Coins Burned"
} from '@ant-design/icons';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, registerables } from 'chart.js';
import moment from 'moment';

// Import the necessary functions and the configured axios instance
import axios from '../../../api/axiosConfig';
// Correctly import the API functions, including the new one for fetching coin analysis
import { fetchUsers, fetchUser, fetchAllJobsForAdmin, fetchCoinAnalysis } from '../../../services/api';

// Register Chart.js components
ChartJS.register(...registerables);

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

/**
 * A reusable, colored component for displaying key performance indicators.
 */
const StatCard = ({ title, value, icon, loading, trend, color = '#1890ff' }) => (
  <Card style={{ borderTop: `4px solid ${color}` }}>
    <Spin spinning={loading}>
      <Statistic
        title={title}
        value={value}
        prefix={icon ? React.cloneElement(icon, { style: { color } }) : null}
        valueStyle={{
          color: trend > 0 ? '#3f8600' : trend < 0 ? '#cf1322' : '#333',
          fontSize: '2rem'
        }}
      />
      {trend !== undefined && (
        <Space style={{ marginTop: 8 }}>
          {trend > 0 ? <ArrowUpOutlined style={{ color: '#3f8600' }} /> : <ArrowDownOutlined style={{ color: '#cf1322' }} />}
          <Text type={trend > 0 ? 'success' : 'danger'}>{Math.abs(trend)}%</Text>
          <Text type="secondary">vs last period</Text>
        </Space>
      )}
    </Spin>
  </Card>
);

// Generic options for Line and Bar charts
const chartOptions = {
    maintainAspectRatio: false,
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
    },
    interaction: {
        intersect: false,
        mode: 'index',
    },
};

/**
 * The main Admin Dashboard component.
 */
const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [chartsData, setChartsData] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState([moment().subtract(30, 'days'), moment()]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Step 1: Authorize the session.
      await fetchUser();

      // Step 2: Fetch all necessary data in parallel, including coin analysis.
      const [usersResponse, ordersResponse, jobsResponse, coinResponse] = await Promise.all([
        fetchUsers({ page: 1, per_page: 1 }), // Just get the total count
        axios.get('/admin/orders', { params: { pageSize: 100 } }),
        fetchAllJobsForAdmin(1, 100),
        fetchCoinAnalysis() // Fetch coin data
      ]);

      console.log('Users API Response:', usersResponse); // Debug log
      console.log('Orders API Response:', ordersResponse); // Debug log
      console.log('Jobs API Response:', jobsResponse); // Debug log
      console.log('Coin Analysis API Response:', coinResponse); // Debug log for coin data

      // --- Process KPI Card Counts ---
      // FIX: Handle different possible response structures
      let totalUsersCount = 0;
      
      // Check different possible response structures from fetchUsers
      if (usersResponse && typeof usersResponse === 'object') {
        if (usersResponse.total !== undefined) {
          totalUsersCount = usersResponse.total;
        } else if (Array.isArray(usersResponse.data) && usersResponse.data.total !== undefined) {
          totalUsersCount = usersResponse.data.total;
        } else if (Array.isArray(usersResponse)) {
          totalUsersCount = usersResponse.length;
        } else if (usersResponse.data && Array.isArray(usersResponse.data)) {
          totalUsersCount = usersResponse.data.length;
        }
      }

      // Handle orders response
      let totalGigsCount = 0;
      let recentOrders = [];
      if (ordersResponse && ordersResponse.data) {
        if (ordersResponse.data.total !== undefined) {
          totalGigsCount = ordersResponse.data.total;
          recentOrders = ordersResponse.data.data || [];
        } else if (Array.isArray(ordersResponse.data)) {
          totalGigsCount = ordersResponse.data.length;
          recentOrders = ordersResponse.data;
        }
      }

      // Handle jobs response  
      let totalJobsCount = 0;
      let allJobs = [];
      if (jobsResponse) {
        if (jobsResponse.total !== undefined) {
          totalJobsCount = jobsResponse.total;
          allJobs = jobsResponse.data || [];
        } else if (Array.isArray(jobsResponse)) {
          totalJobsCount = jobsResponse.length;
          allJobs = jobsResponse;
        } else if (jobsResponse.data && Array.isArray(jobsResponse.data)) {
          totalJobsCount = jobsResponse.data.length;
          allJobs = jobsResponse.data;
        }
      }

      // Handle coin analysis response
      const coinsEarnedValue = coinResponse?.metrics?.total_coins_earned || 0;
      const coinsBurnedValue = coinResponse?.metrics?.total_coins_burned || 0;

      console.log('Processed counts:', { totalUsersCount, totalGigsCount, totalJobsCount, coinsEarnedValue, coinsBurnedValue }); // Debug log

      // --- Process Data for "Platform Activity Over Time" (Line Chart) ---
      const activityLabels = Array.from({ length: 30 }, (_, i) => moment().subtract(29 - i, 'days').format('MMM D'));
      const gigActivityData = Array(30).fill(0);
      recentOrders.forEach(order => {
        const orderDate = order.purchase_date || order.created_at || order.date;
        if (orderDate) {
          const dayIndex = 29 - moment().diff(moment(orderDate), 'days');
          if (dayIndex >= 0 && dayIndex < 30) {
            gigActivityData[dayIndex]++;
          }
        }
      });

      // Dynamically calculate job activity based on creation date
      const jobActivityData = Array(30).fill(0);
      allJobs.forEach(job => {
        const jobDate = job.created_at || job.date;
        if (jobDate) {
          const dayIndex = 29 - moment().diff(moment(jobDate), 'days');
          if (dayIndex >= 0 && dayIndex < 30) {
            jobActivityData[dayIndex]++;
          }
        }
      });

      // --- Process Data for "Overall Status Breakdown" (Doughnut Chart) ---
      const gigStatusCounts = { completed: 0, active: 0, pending: 0, cancelled: 0 };
      recentOrders.forEach(order => {
        const status = order.status;
        if (['in-progress', 'delivered', 'accepted', 'disputed'].includes(status)) {
          gigStatusCounts.active++;
        } else if (Object.prototype.hasOwnProperty.call(gigStatusCounts, status)) {
          gigStatusCounts[status]++;
        }
      });

      // Dynamically calculate job statuses from the fetched data
      const jobStatuses = allJobs.reduce((acc, job) => {
        let currentStatus = job.status;
        if (job.status === 'deactivated') currentStatus = 'cancelled';
        if (job.status === 'in-progress') currentStatus = 'active';

        if (Object.prototype.hasOwnProperty.call(acc, currentStatus)) {
          acc[currentStatus]++;
        }
        return acc;
      }, { completed: 0, active: 0, pending: 0, cancelled: 0 });

      // --- Process Data for "Recent Platform Activity" (Table) ---
      const recentGigs = recentOrders.slice(0, 3).map(order => ({
        id: `g-${order.id}`,
        type: 'Gig',
        title: order.gig?.title || order.title || 'N/A',
        user: order.user?.name || 'Unknown Client',
        amount: order.price || order.amount,
        status: order.status,
      }));

      const recentJobs = allJobs
        .sort((a, b) => moment(b.created_at || b.date).diff(moment(a.created_at || a.date)))
        .slice(0, 3)
        .map(job => ({
          id: `j-${job.id}`,
          type: 'Job',
          title: job.title || 'N/A',
          user: job.client?.name || 'Unknown Client',
          amount: job.budget || job.amount,
          status: job.status,
        }));

      const combinedRecentActivity = [...recentGigs, ...recentJobs];

      // --- Set All State ---
      setStats({
        totalUsers: { value: totalUsersCount },
        totalOrders: { value: totalGigsCount },
        totalJobs: { value: totalJobsCount },
        totalRevenue: { value: 125430, trend: 5.4 },
        platformCommission: { value: 12543, trend: 6.1 },
        coinsEarned: { value: coinsEarnedValue, trend: 2.3 },
        coinsBurned: { value: coinsBurnedValue, trend: -5.1 }, // Example negative trend
        activeSubscriptions: { value: 250, trend: -1.0 },
      });

      setChartsData({
        activityOverTime: {
          labels: activityLabels,
          datasets: [
            { label: 'Gigs Purchased', data: gigActivityData, borderColor: '#1890ff', backgroundColor: 'rgba(24, 144, 255, 0.1)', fill: true, tension: 0.4 },
            { label: 'Jobs Posted', data: jobActivityData, borderColor: '#52c41a', backgroundColor: 'rgba(82, 196, 26, 0.1)', fill: true, tension: 0.4 }
          ]
        },
        unifiedStatusDistribution: {
          labels: ['Completed', 'Active / In-Progress', 'Pending', 'Cancelled'],
          datasets: [{
            label: 'Total Activities',
            data: [
              gigStatusCounts.completed + jobStatuses.completed,
              gigStatusCounts.active + jobStatuses.active,
              gigStatusCounts.pending + jobStatuses.pending,
              gigStatusCounts.cancelled + jobStatuses.cancelled,
            ],
            backgroundColor: ['#52c41a', '#1890ff', '#faad14', '#f5222d'],
            borderColor: '#fff',
            borderWidth: 2,
            breakdownData: {
              gigs: [gigStatusCounts.completed, gigStatusCounts.active, gigStatusCounts.pending, gigStatusCounts.cancelled],
              jobs: [jobStatuses.completed, jobStatuses.active, jobStatuses.pending, jobStatuses.cancelled],
            }
          }]
        },
        categoryPerformance: {
          labels: ['Development', 'Design', 'Marketing', 'Writing', 'Video'],
          datasets: [
            { label: 'Gig Revenue (ETB)', data: [45000, 32000, 25000, 18000, 15000], backgroundColor: '#1890ff' },
            { label: 'Job Budgets (ETB)', data: [55000, 28000, 22000, 16000, 12000], backgroundColor: '#52c41a' }
          ]
        },
      });

      setRecentActivity(combinedRecentActivity);

    } catch (err) {
      console.error("Dashboard fetch error:", err);
      if (err.response) {
        console.error("Error response data:", err.response.data);
        console.error("Error status:", err.response.status);
      }
      setError('Failed to load dashboard data. Please check permissions and network status.');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const statusChartOptions = {
    maintainAspectRatio: false,
    responsive: true,
    cutout: '60%',
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const dataIndex = context.dataIndex;
            const breakdown = context.dataset.breakdownData;
            const gigCount = breakdown.gigs[dataIndex] || 0;
            const jobCount = breakdown.jobs[dataIndex] || 0;
            return [`Gigs: ${gigCount}`, `Jobs: ${jobCount}`];
          },
          footer: (tooltipItems) => {
            let sum = 0;
            tooltipItems.forEach(tooltipItem => {
              sum += tooltipItem.parsed;
            });
            return `Total: ${sum}`;
          }
        }
      }
    }
  };

  const recentActivityColumns = [
    { title: 'Type', dataIndex: 'type', key: 'type', render: (type) => <Tag color={type === 'Gig' ? 'blue' : 'green'}>{type.toUpperCase()}</Tag> },
    { title: 'Title', dataIndex: 'title', key: 'title', ellipsis: true },
    { title: 'User', dataIndex: 'user', key: 'user' },
    { title: 'Amount (ETB)', dataIndex: 'amount', key: 'amount', render: (amount) => amount ? `~${parseFloat(amount).toFixed(2)}` : 'N/A'},
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => { 
      const colorMap = { 
        completed: 'green', 
        'in-progress': 'blue', 
        pending: 'gold', 
        cancelled: 'red', 
        active: 'cyan', 
        accepted: 'lime', 
        delivered: 'cyan', 
        disputed: 'orange', 
        deactivated: 'red' 
      }; 
      return <Tag color={colorMap[s] || 'default'}>{s?.toUpperCase()}</Tag>; 
    } },
  ];

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <div style={{ padding: '24px' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
        <Col><Title level={2} style={{ margin: 0 }}>Admin Dashboard</Title><Text type="secondary">Overview of your marketplace analytics.</Text></Col>
        <Col><Space><RangePicker value={dateRange} onChange={setDateRange} /></Space></Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}><StatCard loading={loading} color="#fa541c" title="Total Revenue (ETB)" value={stats.totalRevenue?.value} icon={<DollarCircleOutlined />} trend={stats.totalRevenue?.trend} /></Col>
        <Col xs={24} sm={12} lg={6}><StatCard loading={loading} color="#1890ff" title="Total Users" value={stats.totalUsers?.value} icon={<UserOutlined />} /></Col>
        <Col xs={24} sm={12} lg={6}><StatCard loading={loading} color="#722ed1" title="Gig Orders" value={stats.totalOrders?.value} icon={<ShoppingCartOutlined />} /></Col>
        <Col xs={24} sm={12} lg={6}><StatCard loading={loading} color="#52c41a" title="Jobs Posted" value={stats.totalJobs?.value} icon={<FileTextOutlined />} /></Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} md={12} lg={6}><StatCard loading={loading} color="#13c2c2" title="Platform Commission (ETB)" value={stats.platformCommission?.value} icon={<PercentageOutlined />} trend={stats.platformCommission?.trend} /></Col>
        <Col xs={24} md={12} lg={6}><StatCard loading={loading} color="#faad14" title="Coins Earned" value={stats.coinsEarned?.value} icon={<GiftOutlined />} trend={stats.coinsEarned?.trend} /></Col>
        <Col xs={24} md={12} lg={6}><StatCard loading={loading} color="#f5222d" title="Coins Burned" value={stats.coinsBurned?.value} icon={<FireOutlined />} trend={stats.coinsBurned?.trend} /></Col>
        <Col xs={24} md={12} lg={6}><StatCard loading={loading} color="#2f54eb" title="Active Subscriptions" value={stats.activeSubscriptions?.value} icon={<CrownOutlined />} trend={stats.activeSubscriptions?.trend} /></Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} lg={16}>
          <Card title="Platform Activity Over Time">
            <Spin spinning={loading}><div style={{ height: '350px' }}>{chartsData.activityOverTime && <Line data={chartsData.activityOverTime} options={chartOptions} />}</div></Spin>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Overall Status Breakdown">
             <Spin spinning={loading}><div style={{ height: '350px' }}>{chartsData.unifiedStatusDistribution && <Doughnut data={chartsData.unifiedStatusDistribution} options={statusChartOptions} />}</div></Spin>
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
           <Card title="Revenue & Budgets by Top Categories">
            <Spin spinning={loading}><div style={{ height: '300px' }}>{chartsData.categoryPerformance && <Bar data={chartsData.categoryPerformance} options={{...chartOptions, indexAxis: 'y'}} />}</div></Spin>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Recent Platform Activity">
             <Table loading={loading} columns={recentActivityColumns} dataSource={recentActivity} rowKey="id" pagination={false} size="small"/>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;