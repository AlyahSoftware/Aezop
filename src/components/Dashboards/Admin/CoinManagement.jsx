/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { 
  Table, Spin, Alert, Button, Card, Typography, Row, Col, 
  Statistic, Divider, Space, Tag, Badge, DatePicker, Tabs, Progress
} from 'antd';
import { 
  ArrowUpOutlined, ArrowDownOutlined, 
  ReloadOutlined, DollarOutlined, 
  UserOutlined, TeamOutlined, FireOutlined,
  RiseOutlined, FallOutlined, LineChartOutlined,
  BarChartOutlined, PieChartOutlined
} from '@ant-design/icons';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, registerables } from 'chart.js';
import { fetchCoinAnalysis } from '../../../services/api';

ChartJS.register(...registerables);

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

const CoinManagement = () => {
  const [coinData, setCoinData] = useState({ totalCoins: 0, transactions: [], metrics: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState([]);
  const [activeChartTab, setActiveChartTab] = useState('line');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const coinResponse = await fetchCoinAnalysis();
        setCoinData({
          totalCoins: coinResponse.totalCoins || 0,
          transactions: coinResponse.transactions || [],
          metrics: coinResponse.metrics || {},
        });
      } catch (err) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [dateRange]);

  const prepareChartData = () => {
    const transactions = coinData.transactions || [];
    const filteredTransactions = dateRange.length === 2 
      ? transactions.filter(t => {
          const date = new Date(t.created_at);
          return date >= dateRange[0] && date <= dateRange[1];
        })
      : transactions;

    const dailyData = filteredTransactions.reduce((acc, t) => {
      const date = new Date(t.created_at).toLocaleDateString();
      if (!acc[date]) acc[date] = { earned: 0, spent: 0 };
      if (t.reason === 'Job Application Deduction') acc[date].spent += t.amount;
      else acc[date].earned += t.amount;
      return acc;
    }, {});

    const typeData = filteredTransactions.reduce((acc, t) => {
      if (!acc[t.reason]) acc[t.reason] = 0;
      acc[t.reason] += Math.abs(t.amount);
      return acc;
    }, {});

    const totalEarned = filteredTransactions.filter(t => t.reason !== 'Job Application Deduction')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalSpent = filteredTransactions.filter(t => t.reason === 'Job Application Deduction')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      lineBarData: {
        labels: Object.keys(dailyData),
        datasets: [
          {
            label: 'Coins Earned',
            data: Object.values(dailyData).map(d => d.earned),
            backgroundColor: 'rgba(75,192,192,0.2)',
            borderColor: 'rgba(75,192,192,1)',
            tension: 0.1,
          },
          {
            label: 'Coins Spent',
            data: Object.values(dailyData).map(d => d.spent),
            backgroundColor: 'rgba(255,99,132,0.2)',
            borderColor: 'rgba(255,99,132,1)',
            tension: 0.1,
          }
        ]
      },
      pieData: {
        labels: Object.keys(typeData),
        datasets: [{
          data: Object.values(typeData),
          backgroundColor: [
            'rgba(255,99,132,0.7)',
            'rgba(54,162,235,0.7)',
            'rgba(255,206,86,0.7)',
            'rgba(75,192,192,0.7)',
            'rgba(153,102,255,0.7)',
          ],
          borderWidth: 1,
        }]
      },
      burnEarnedPie: {
        labels: ['Earned', 'Burned'],
        datasets: [{
          data: [totalEarned, totalSpent],
          backgroundColor: ['#52c41a', '#ff4d4f'],
          borderWidth: 1,
        }]
      }
    };
  };

  const chartData = prepareChartData();

  const columns = [
    {
      title: 'Transaction ID',
      dataIndex: 'id',
      key: 'id',
      render: id => <Text strong>#{id}</Text>,
      sorter: (a,b) => a.id - b.id
    },
    {
      title: 'User',
      dataIndex: 'user_name',
      key: 'user_name',
      render: (name, record) => (
        <Space>
          <UserOutlined />
          <div>
            <div>{name}</div>
            <Text type="secondary" style={{fontSize:12}}>ID: {record.user_id}</Text>
          </div>
        </Space>
      ),
      sorter: (a,b)=>a.user_name.localeCompare(b.user_name)
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount, record) => (
        <div style={{ display:'flex', alignItems:'center' }}>
          {record.reason==='Job Application Deduction' ? 
            <><FallOutlined style={{color:'#ff4d4f', marginRight:4}} /><Text strong type="danger">-{amount}</Text></> :
            <><RiseOutlined style={{color:'#52c41a', marginRight:4}} /><Text strong type="success">+{amount}</Text></>
          }
          <DollarOutlined style={{ marginLeft:4, color:'#faad14'}} />
        </div>
      ),
      sorter: (a,b)=>a.amount-b.amount
    },
    {
      title:'Type',
      dataIndex:'reason',
      key:'reason',
      render: reason => {
        let color = reason.includes('Reward') ? 'green' : reason.includes('Deduction') ? 'red' : 'blue';
        return <Tag color={color}>{reason}</Tag>
      }
    },
    {
      title:'Date',
      dataIndex:'created_at',
      key:'created_at',
      render: date => (
        <div>
          <div>{new Date(date).toLocaleDateString()}</div>
          <Text type="secondary" style={{fontSize:12}}>{new Date(date).toLocaleTimeString()}</Text>
        </div>
      ),
      sorter: (a,b)=>new Date(a.created_at)-new Date(b.created_at)
    }
  ];

  const metrics = coinData.metrics;
  const totalTransactions = coinData.transactions.length;
  const coinsBurned = metrics.total_coins_burned || 0;
  const coinsEarned = metrics.total_coins_earned || 0;
  const netCoins = (coinsEarned - coinsBurned);
  const profitability = coinsEarned>0 ? (coinsBurned/coinsEarned*100).toFixed(2) : 0;

  return (
    <div className="container mx-auto p-4" style={{ maxWidth:'1600px' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <Title level={2}><DollarOutlined /> Coin Management Dashboard</Title>
        <Space>
          <RangePicker 
            onChange={dates=>setDateRange(dates)}
            disabledDate={current=>current && current>new Date()}
          />
          <Button icon={<ReloadOutlined />} onClick={()=>window.location.reload()} loading={loading}>Refresh</Button>
        </Space>
      </div>

      {loading && <Spin size="large" tip="Loading coin data..." className="w-full text-center py-12" />}
      {error && <Alert message="Error" description={error} type="error" showIcon closable className="mb-6" />}

      {/* Summary Cards */}
      {!loading && !error && (
        <>
          <Row gutter={[16,16]} className="mb-6">
            <Col xs={24} sm={12} md={6}><Card><Statistic title="Stored Balance" value={metrics.total_aezop_coins || 0} precision={2} prefix={<DollarOutlined />} suffix="coins" /></Card></Col>
            <Col xs={24} sm={12} md={6}><Card><Statistic title="Total Earned" value={coinsEarned} precision={2} prefix={<RiseOutlined />} suffix="coins" /></Card></Col>
            <Col xs={24} sm={12} md={6}><Card><Statistic title="Total Burned" value={coinsBurned} precision={2} prefix={<FallOutlined />} suffix="coins" /></Card></Col>
            <Col xs={24} sm={12} md={6}><Card><Statistic title="Net Coins" value={netCoins} precision={2} prefix={<DollarOutlined />} suffix="coins" /></Card></Col>
          </Row>

          {/* Profitability Progress */}
          <Card title="System Profitability">
            <Progress percent={profitability} status="active" format={percent => `${percent}% Coins Burned`} />
          </Card>

          {/* Charts */}
          {coinData.transactions.length>0 && (
            <Card title={<Space><LineChartOutlined /> Transaction Analytics</Space>} className="my-6">
              <Tabs activeKey={activeChartTab} onChange={setActiveChartTab}>
                <TabPane tab={<span><LineChartOutlined /> Trends</span>} key="line">
                  <div style={{height:'300px'}}><Line data={chartData.lineBarData} options={{ responsive:true, maintainAspectRatio:false }} /></div>
                </TabPane>
                <TabPane tab={<span><BarChartOutlined /> Volume</span>} key="bar">
                  <div style={{height:'300px'}}><Bar data={chartData.lineBarData} options={{ responsive:true, maintainAspectRatio:false }} /></div>
                </TabPane>
                <TabPane tab={<span><PieChartOutlined /> Distribution</span>} key="pie">
                  <div style={{height:'300px'}}><Pie data={chartData.pieData} options={{ responsive:true, maintainAspectRatio:false }} /></div>
                </TabPane>
                <TabPane tab={<span><FireOutlined /> Burn vs Earned</span>} key="burn">
                  <div style={{height:'300px'}}><Pie data={chartData.burnEarnedPie} options={{ responsive:true, maintainAspectRatio:false }} /></div>
                </TabPane>
              </Tabs>
            </Card>
          )}

          {/* Transaction Table */}
          <Card title={<Space><DollarOutlined /> Transaction History <Tag color="blue">{totalTransactions} transactions</Tag></Space>}>
            <Table
              columns={columns}
              dataSource={coinData.transactions}
              rowKey="id"
              pagination={{ pageSize:10, showSizeChanger:true, showTotal: total => `Total ${total} transactions` }}
              scroll={{x:true}}
              loading={loading}
              expandable={{
                expandedRowRender: record => (
                  <div style={{padding:'10px 20px'}}>
                    <p><strong>User Role:</strong> {record.role_name}</p>
                    <p><strong>Reason:</strong> {record.reason}</p>
                    <p><strong>Transaction Type:</strong> {record.reason==='Job Application Deduction' ? 'Spent' : 'Earned'}</p>
                    <p><strong>Created At:</strong> {new Date(record.created_at).toLocaleString()}</p>
                    <p><strong>Updated At:</strong> {new Date(record.updated_at).toLocaleString()}</p>
                  </div>
                )
              }}
            />
          </Card>
        </>
      )}
    </div>
  );
};

export default CoinManagement;
