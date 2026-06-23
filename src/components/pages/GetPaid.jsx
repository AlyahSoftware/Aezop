import React, { useState, useEffect, useMemo, lazy, Suspense } from "react";
import {
    Modal,
    Button,
    Card,
    Form,
    InputNumber,
    message,
    Typography,
    Spin,
    Row,
    Col,
    Divider,
    Tabs,
    Input,
    Select,
    Radio,
    Grid 
} from "antd";
import {
    DollarOutlined,
    WalletOutlined,
    BankOutlined,
    LoadingOutlined,
    HistoryOutlined,
    CreditCardOutlined,
    MobileOutlined,
    ClockCircleOutlined,
    RightOutlined
} from "@ant-design/icons";
import azopCoin from '../../assets/Coin2.png';
import {
    fetchWithdrawals,
    fetchUser,
    fetchEscrowWallets,
    fetchFreelancerCoins,
    requestWithdrawal,
    fetchFreelancerProfile,
    fetchActivePaymentMethods,
    fetchParameters
} from '../../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const Table = lazy(() => import('antd/es/table'));

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { useBreakpoint } = Grid;

// --- HELPER COMPONENTS ---

const BlinkingText = ({ onClick, children, style }) => {
    const [isBlinking, setIsBlinking] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setIsBlinking(prev => !prev);
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const combinedStyle = {
        ...style,
        opacity: isBlinking ? 1 : 0.4,
        transition: 'opacity 0.5s ease-in-out',
        cursor: 'pointer',
    };

    return (
        <Text onClick={onClick} style={combinedStyle}>
            {children}
        </Text>
    );
};

const calculateProfileCompleteness = (profileData) => {
    if (!profileData) return 0;
    const fields = [
        { key: 'title', weight: 10 },
        { key: 'location', weight: 5 },
        { key: 'phone_number', weight: 5 },
        { key: 'availability', weight: 5 },
        { key: 'hourlyRate', weight: 10 },
        { key: 'about', weight: 15 },
        { key: 'skills', weight: 15, isArray: true },
        { key: 'portfolio', weight: 20, isArray: true },
        { key: 'experience', weight: 20, isArray: true },
        { key: 'paymentMethods', weight: 10, isArray: true },
        { key: 'nationalIdImageUrl', weight: 5 },
    ];
    let completenessScore = 0;
    fields.forEach((field) => {
        const value = profileData[field.key];
        if (field.isArray) {
            if (value && value.length > 0) completenessScore += field.weight;
        } else if (value) {
            completenessScore += field.weight;
        }
    });
    return Math.min(100, completenessScore);
};

const BalanceCard = React.memo(({ title, value, icon, color, subtitle, currency = "ETB", isAzp = false, coinImage }) => (
    <Card style={{
        minHeight: '180px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        overflow: 'hidden',
        background: isAzp ? '#03224dfd' : 'linear-gradient(135deg, #ffffff, #f9f9f9)',
        border: isAzp ? '1px solid #faad14' : '1px solid #e8e8e8',
        ':hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
        }
    }}
    bodyStyle={{ padding: '20px' }}
    >
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
            {icon}
            <Text strong style={{ fontSize: '16px', color: isAzp ? '#faad14' : 'inherit' }}>
                {title}
            </Text>
        </div>
        {isAzp ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img
                    src={coinImage}
                    alt="Aezop Coin"
                    style={{
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid #faad14',
                        boxShadow: '0 2px 8px rgba(169, 120, 22, 0.3)'
                    }}
                />
                <Title level={2} style={{ color: '#faad14', margin: '0 0 8px 0' }}>
                    {value.toLocaleString()}
                </Title>
            </div>
        ) : (
            <Title level={4} style={{ color, margin: '0 0 8px 0' }}>
                {currency} {value.toLocaleString()}
            </Title>
        )}
        <Text type="secondary" style={{ fontSize: '12px', color: isAzp ? '#faad14' : 'inherit' }}>
            {subtitle}
        </Text>
    </Card>
));

const WithdrawalTable = React.memo(({ data }) => {
    const columns = useMemo(() => [
        {
            title: "Date",
            dataIndex: "created_at",
            key: "date",
            render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
            sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
        },
        {
            title: "Amount",
            dataIndex: "amount",
            key: "amount",
            render: (amt, record) => <Text strong>{`${record.currency} ${amt.toLocaleString()}`}</Text>,
            sorter: (a, b) => a.amount - b.amount,
        },
        {
            title: "Method",
            dataIndex: "method",
            key: "method",
            render: (method) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {method.startsWith('Telebirr') && <MobileOutlined style={{ color: '#1890ff' }} />}
                    {method.startsWith('Bank Transfer') && <BankOutlined style={{ color: '#722ed1' }} />}
                    {method.startsWith('Stripe') && <CreditCardOutlined style={{ color: '#6772e5' }} />}
                    {method === 'Aezop Wallet' && (
                        <img
                            src={azopCoin}
                            alt="Aezop Coin"
                            style={{
                                width: 14,
                                height: 14,
                                borderRadius: '70%',
                                objectFit: 'cover',
                                border: '1px solid #faad14',
                            }}
                        />
                    )}
                    <span>{method}</span>
                </div>
            ),
            filters: [
                { text: 'Telebirr', value: 'Telebirr' },
                { text: 'Bank Transfer', value: 'Bank Transfer' },
                { text: 'Stripe', value: 'Stripe' },
                { text: 'Aezop Wallet', value: 'Aezop Wallet' },
            ],
            onFilter: (value, record) => record.method.startsWith(value),
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    backgroundColor: status === 'success' ? '#f6ffed' :
                        status === 'pending' ? '#fffbe6' :
                            status === 'approved' ? '#e6f7ff' :
                                status === 'rejected' ? '#fff1f0' : '#fff2f0',
                    color: status === 'success' ? '#52c41a' :
                        status === 'pending' ? '#faad14' :
                            status === 'approved' ? '#1890ff' :
                                status === 'rejected' ? '#ff4d4f' : '#ff4d4f',
                    border: `1px solid ${status === 'success' ? '#b7eb8f' : status === 'pending' ? '#ffe58f' : status === 'approved' ? '#91d5ff' : status === 'rejected' ? '#ffccc7' : '#ffccc7'}`
                }}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
            ),
            filters: [
                { text: 'Success', value: 'success' },
                { text: 'Pending', value: 'pending' },
                { text: 'Approved', value: 'approved' },
                { text: 'Rejected', value: 'rejected' },
                { text: 'Failed', value: 'failed' },
            ],
            onFilter: (value, record) => record.status === value,
        },
    ], []);

    return (
        <Suspense fallback={<Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />}>
            <Table
                dataSource={data}
                columns={columns}
                rowKey="id"
                pagination={{ pageSize: 5, simple: true }}
                scroll={{ x: 'max-content' }}
            />
        </Suspense>
    );
});

const EscrowTable = React.memo(({ data }) => {
    const columns = useMemo(() => [
        {
            title: "Job Title",
            dataIndex: "job_title",
            key: "job_title",
            render: (text) => <Text strong>{text}</Text>,
        },
        {
            title: "Commission Deduction(ETB)",
            dataIndex: "amount",
            key: "amount",
            render: (amt) => <Text>{`ETB ${amt.toLocaleString()}`}</Text>,
            sorter: (a, b) => a.amount - b.amount,
        },
        {
            title: "Credit Deduction (ETB)",
            dataIndex: "credit_deduction",
            key: "credit_deduction",
            render: (amt) => <Text type="danger">{`ETB ${amt.toLocaleString()}`}</Text>,
            sorter: (a, b) => a.credit_deduction - b.credit_deduction,
        },
        {
            title: "Available Balance (ETB)",
            dataIndex: "available_balance",
            key: "available_balance",
            render: (amt) => <Text strong type="success">{`ETB ${amt.toLocaleString()}`}</Text>,
            sorter: (a, b) => a.available_balance - b.available_balance,
        },
        {
            title: "Status",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    backgroundColor: status === 'held' ? '#fffbe6' :
                        status === 'released' ? '#f6ffed' : '#fff1f0',
                    color: status === 'held' ? '#faad14' :
                        status === 'released' ? '#52c41a' : '#ff4d4f',
                    border: `1px solid ${status === 'held' ? '#ffe58f' : status === 'released' ? '#b7eb8f' : '#ffccc7'}`
                }}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
            ),
            filters: [
                { text: 'Held', value: 'held' },
                { text: 'Released', value: 'released' },
                { text: 'Disputed', value: 'disputed' },
            ],
            onFilter: (value, record) => record.status === value,
        },
        {
            title: "Date",
            dataIndex: "created_at",
            key: "date",
            render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
            sorter: (a, b) => new Date(a.created_at) - new Date(b.created_at),
        },
    ], []);

    return (
        <Suspense fallback={<Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />}>
            <Table
                dataSource={data}
                columns={columns}
                rowKey="id"
                pagination={{ pageSize: 5, simple: true }}
                scroll={{ x: 'max-content' }}
            />
        </Suspense>
    );
});

const PaymentMethodFields = React.memo(({
    paymentMethod,
    profileDetails,
    selectedBankDetails,
    setSelectedBankDetails,
    paymentMethods
}) => {
    switch (paymentMethod) {
        case "telebirr":
            return (
                <Form.Item
                    label="Telebirr Number (Mobile Wallet)"
                >
                    <Input
                        prefix={<MobileOutlined />}
                        value={profileDetails.phone_number || 'Not set'}
                        disabled
                        size="large"
                    />
                    {!profileDetails.phone_number && (
                        <Text type="danger">
                            Please set your Telebirr number in <a href="/profile/settings">profile settings</a>.
                        </Text>
                    )}
                </Form.Item>
            );
        case "bank":
            return (
                <>
                    <Form.Item
                        name="bank_name"
                        label="Bank Name"
                        rules={[{ required: true, message: "Please select your bank" }]}
                    >
                        <Select
                            placeholder="Select your bank"
                            size="large"
                            onChange={(value) => {
                                const bankDetails = profileDetails.paymentMethods.find(pm => pm.name === value) || {};
                                setSelectedBankDetails(bankDetails);
                            }}
                        >
                            {paymentMethods
                                .filter(pm => pm.name !== 'Telebirr' && profileDetails.paymentMethods.some(profilePm => profilePm.name === pm.name))
                                .map(pm => (
                                    <Option key={pm.id} value={pm.name}>{pm.name}</Option>
                                ))}
                        </Select>
                    </Form.Item>
                    <Form.Item label="Account Number">
                        <Input
                            value={selectedBankDetails.bank_account_number || 'Select a bank first'}
                            disabled
                            size="large"
                        />
                    </Form.Item>
                    <Form.Item label="Account Holder Name">
                        <Input
                            value={selectedBankDetails.bank_account_holder_name || 'Select a bank first'}
                            disabled
                            size="large"
                        />
                        {profileDetails.paymentMethods.length === 0 && (
                            <Text type="danger">
                                Please add bank details in <a href="/profile/settings">profile settings</a>.
                            </Text>
                        )}
                    </Form.Item>
                </>
            );
        case "stripe":
            return (
                <Form.Item
                    name="stripe_account"
                    label="Stripe Account Email"
                    rules={[{ required: true, message: "Please enter your Stripe account email" }]}
                >
                    <Input
                        prefix={<CreditCardOutlined />}
                        placeholder="Enter your Stripe account email"
                        size="large"
                    />
                </Form.Item>
            );
        default:
            return null;
    }
});

const FreelancerWallet = () => {
    const [balances, setBalances] = useState({ escrow: 0, available: 0, aezopCoins: 0 });
    const [withdrawals, setWithdrawals] = useState([]);
    const [pendingAmount, setPendingAmount] = useState(0);
    const [escrowWallets, setEscrowWallets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [withdrawLoading, setWithdrawLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("etb");
    const [error, setError] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState("telebirr");
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [profileDetails, setProfileDetails] = useState({ phone_number: null, paymentMethods: [] });
    const [selectedBankDetails, setSelectedBankDetails] = useState({});
    const [minimumCashWithdraw, setMinimumCashWithdraw] = useState(0);
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const location = useLocation();
    const [messageApi, contextHolder] = message.useMessage();
    const screens = useBreakpoint();

    const profileCompleteness = useMemo(() => calculateProfileCompleteness(profileDetails), [profileDetails]);
    const availableBalance = useMemo(() => balances.available - pendingAmount, [balances.available, pendingAmount]);

    useEffect(() => {
        let isMounted = true;

        const fetchUserData = async (retry = false) => {
            if (!isMounted) return;

            setLoading(true);
            setError(null);
            try {
                const data = await fetchUser();
                const userData = data && data.user ? data.user : data;

                if (!isMounted) return;

                if (userData && userData.name && userData.email && userData.role?.name === 'aezop-freelance') {
                    const [
                        withdrawalResponse,
                        escrowResponse,
                        coinsResponse,
                        profileData,
                        activePaymentMethods,
                        parametersResponse
                    ] = await Promise.allSettled([
                        fetchWithdrawals(),
                        fetchEscrowWallets(),
                        fetchFreelancerCoins(userData.id),
                        fetchFreelancerProfile(userData.id),
                        fetchActivePaymentMethods(),
                        fetchParameters()
                    ]);

                    if (!isMounted) return;

                    const walletData = withdrawalResponse.status === 'fulfilled' ? withdrawalResponse.value : { available_balance: 0, data: [] };
                    const newWithdrawals = (walletData.data || []).map(item => ({
                        id: item.id,
                        created_at: item.created_at,
                        amount: item.withdrawal_amount || 0,
                        status: item.status || 'pending',
                        currency: item.payment_method === 'aezop_wallet' ? 'AZP' : 'ETB',
                        method: item.payment_method === 'telebirr' ? `Telebirr (${item.telebirr_number || 'N/A'})` :
                            item.payment_method === 'bank' ? `Bank Transfer (${item.bank_name || 'N/A'})` :
                                item.payment_method === 'stripe' ? `Stripe (${item.stripe_account || 'N/A'})` : 'Aezop Wallet',
                    }));
                    setWithdrawals(newWithdrawals);

                    const pending = newWithdrawals
                        .filter(item => item.status === 'pending' || item.status === 'approved')
                        .reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
                    setPendingAmount(pending);

                    const escrowBalance = escrowResponse.status === 'fulfilled' ? parseFloat(escrowResponse.value?.total_balance || 0) : 0;
                    const escrowData = escrowResponse.status === 'fulfilled' ? (escrowResponse.value?.data || []) : [];
                    setEscrowWallets(escrowData.map(item => ({
                        id: item.id,
                        job_title: item.job_title,
                        amount: item.amount,
                        credit_deduction: item.credit_deduction,
                        available_balance: item.available_balance,
                        status: item.status,
                        created_at: item.created_at,
                    })));

                    const aezopCoins = coinsResponse.status === 'fulfilled' ? parseInt(coinsResponse.value?.totalCoins || 0) : 0;
                    const profile = profileData.status === 'fulfilled' ? profileData.value : { phone_number: null, paymentMethods: [] };
                    setProfileDetails(profile);

                    setPaymentMethods(activePaymentMethods.status === 'fulfilled' ? activePaymentMethods.value : []);
                    setMinimumCashWithdraw(parametersResponse.status === 'fulfilled' ? parseFloat(parametersResponse.value?.data?.minimum_cash_withdraw || 0) : 0);

                    setBalances({
                        escrow: escrowBalance,
                        available: parseFloat(walletData.available_balance || 0),
                        aezopCoins: aezopCoins
                    });
                } else {
                    setError('Unauthorized: Only freelancers can view their wallet');
                    navigate('/');
                }
            } catch (error) {
                if (!isMounted) return;
                setError(error.response?.data?.message || 'Failed to fetch wallet data');
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchUserData();

        return () => {
            isMounted = false;
        };

    }, [navigate, location.pathname]);


    const handleWithdraw = async (values) => {
        setWithdrawLoading(true);
        try {
            const isAezop = activeTab === "azp";
            const currency = isAezop ? "AZP" : "ETB";
            const selectedPaymentMethod = isAezop ? "aezop_wallet" : paymentMethod;

            const requestData = {
                amount: values.amount,
                payment_method: selectedPaymentMethod,
                bank_name: selectedPaymentMethod === 'bank' ? values.bank_name : undefined,
                stripe_account: selectedPaymentMethod === 'stripe' ? values.stripe_account : undefined,
            };

            await requestWithdrawal(requestData);
            messageApi.success(`Successfully requested ${currency} ${values.amount} withdrawal`);
            setModalOpen(false);
            form.resetFields();
            setSelectedBankDetails({});

            const [withdrawalResponse, coinsResponse] = await Promise.all([
                fetchWithdrawals(),
                isAezop ? fetchFreelancerCoins(profileDetails.id) : Promise.resolve(null)
            ]);

            const newWithdrawals = withdrawalResponse.data.map(item => ({
                id: item.id,
                created_at: item.created_at,
                amount: item.withdrawal_amount || 0,
                status: item.status || 'pending',
                currency: item.payment_method === 'aezop_wallet' ? 'AZP' : 'ETB',
                method: item.payment_method === 'telebirr' ? `Telebirr (${item.telebirr_number || 'N/A'})` :
                    item.payment_method === 'bank' ? `Bank Transfer (${item.bank_name || 'N/A'})` :
                        item.payment_method === 'stripe' ? `Stripe (${item.stripe_account || 'N/A'})` : 'Aezop Wallet',
            }));
            setWithdrawals(newWithdrawals);

            const pending = newWithdrawals
                .filter(item => item.status === 'pending' || item.status === 'approved')
                .reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
            setPendingAmount(pending);

            setBalances(prev => ({
                ...prev,
                available: parseFloat(withdrawalResponse.available_balance || 0),
                aezopCoins: coinsResponse ? parseInt(coinsResponse.totalCoins || 0) : prev.aezopCoins
            }));

        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error processing withdrawal';
            messageApi.error(errorMessage);
        } finally {
            setWithdrawLoading(false);
        }
    };


    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <Spin indicator={<LoadingOutlined style={{ fontSize: 32 }} spin />} />
            </div>
        );
    }

    const pageStyle = {
        padding: screens.md ? '24px' : '12px'
    };

    return (
        <div style={pageStyle}>
            {contextHolder}
            <div style={{ marginBottom: '24px' }}>
                <Row justify="space-between" align="middle" gutter={[16, 16]}>
                    <Col>
                        <Title level={screens.md ? 3 : 4} style={{ margin: 0 }}>
                            Aezop Wallet: Earnings & Withdrawals
                        </Title>
                        <Text type="secondary">Manage your available balance and payment history</Text>
                    </Col>
                    <Col>
                        {profileCompleteness < 100 && (
                            <BlinkingText
                                onClick={() => navigate('/aezop-freelancer/profile')} 
                                style={{
                                    color: '#ff4d4f',
                                    fontWeight: 600,
                                    fontSize: screens.md ? '16px' : '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                Complete your profile ({profileCompleteness}%) <RightOutlined />
                            </BlinkingText>
                        )}
                    </Col>
                </Row>
            </div>

            {error && (
                <Card style={{ marginBottom: 16, border: '1px solid #ff4d4f' }}>
                    <Text type="danger">{error}</Text>
                    <Button type="link" onClick={() => navigate('/')}>Go to Login</Button>
                </Card>
            )}

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                    <BalanceCard
                        title="Escrow Balance"
                        value={balances.escrow}
                        icon={<WalletOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '12px' }} />}
                        color="#1890ff"
                        subtitle="Funds from pending transactions"
                    />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <BalanceCard
                        title="Available Balance"
                        value={availableBalance}
                        icon={<DollarOutlined style={{ fontSize: '24px', color: '#52c41a', marginRight: '12px' }} />}
                        color="#52c41a"
                        subtitle={
                            <>
                                Funds ready for withdrawal
                                {minimumCashWithdraw > 0 && (
                                    <div>Minimum balance required: ETB {minimumCashWithdraw.toLocaleString()}</div>
                                )}
                            </>
                        }
                    />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <BalanceCard
                        title="Pending Withdraw"
                        value={pendingAmount}
                        icon={<ClockCircleOutlined style={{ fontSize: '24px', color: '#faad14', marginRight: '12px' }} />}
                        color="#faad14"
                        subtitle="Funds awaiting approval or processing"
                    />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <BalanceCard
                        title="Aezop Coins"
                        value={balances.aezopCoins}
                        icon={<img src={azopCoin} alt="Aezop Coin" style={{ width: '24px', height: '24px', marginRight: '12px' }} />}
                        color="#faad14"
                        subtitle="Your valuable Aezop tokens!"
                        isAzp={true}
                        coinImage={azopCoin}
                    />
                </Col>
            </Row>

            <Button
                type="primary"
                size="large"
                block
                icon={<BankOutlined />}
                onClick={() => setModalOpen(true)}
                disabled={availableBalance <= minimumCashWithdraw && balances.aezopCoins <= 0}
                style={{ borderRadius: '8px', height: '48px', fontSize: '16px', marginBottom: 24 }}
            >
                Get Paid
            </Button>

            <Row gutter={[16, 24]}>
                <Col xs={24}>
                    <Card
                        title={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <HistoryOutlined style={{ marginRight: '8px' }} />
                                <Text strong>Withdrawal History</Text>
                            </div>
                        }
                        style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}
                        bodyStyle={{ padding: screens.md ? 24 : 0 }}
                    >
                        <WithdrawalTable data={withdrawals} />
                    </Card>
                </Col>
                <Col xs={24}>
                    <Card
                        title={
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <WalletOutlined style={{ marginRight: '8px' }} />
                                <Text strong>Escrow Wallet Details</Text>
                            </div>
                        }
                        style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}
                        bodyStyle={{ padding: screens.md ? 24 : 0 }}
                    >
                        <EscrowTable data={escrowWallets} />
                    </Card>
                </Col>
            </Row>

            <Modal
                title="Withdraw Funds"
                open={modalOpen}
                onCancel={() => {
                    form.resetFields();
                    setModalOpen(false);
                    setSelectedBankDetails({});
                }}
                footer={null}
                destroyOnClose
                centered
                width={screens.md ? 600 : 'auto'}
                style={{ padding: screens.xs ? '0 10px' : '0' }}
            >
                <Tabs activeKey={activeTab} onChange={setActiveTab}>
                    <TabPane tab="Withdraw ETB" key="etb">
                        <Form form={form} layout="vertical" onFinish={handleWithdraw}>
                            <Form.Item
                                name="amount"
                                label="Amount to Withdraw (ETB)"
                                rules={[
                                    { required: true, message: "Please enter withdrawal amount" },
                                    {
                                        validator: (_, value) => {
                                            if (!value || value <= 0) return Promise.reject(new Error("Amount must be greater than 0"));
                                            if (value > availableBalance) return Promise.reject(new Error("Amount exceeds available balance"));
                                            if (availableBalance - value < minimumCashWithdraw) return Promise.reject(new Error(`Balance cannot drop below ETB ${minimumCashWithdraw}`));
                                            return Promise.resolve();
                                        }
                                    }
                                ]}
                            >
                                <InputNumber
                                    min={0.01}
                                    max={availableBalance}
                                    style={{ width: "100%" }}
                                    placeholder={`Max: ETB ${availableBalance.toLocaleString()}`}
                                    formatter={value => `ETB ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/ETB\s?|(,*)/g, '')}
                                    size="large"
                                    precision={2}
                                />
                            </Form.Item>

                            <Form.Item label="Payment Method" name="payment_method" initialValue="telebirr">
                                <Radio.Group
                                    onChange={(e) => {
                                        setPaymentMethod(e.target.value);
                                        setSelectedBankDetails({});
                                    }}
                                    value={paymentMethod}
                                    buttonStyle="solid"
                                    style={{ width: '100%', display: 'flex' }}
                                >
                                    <Radio.Button value="telebirr" style={{ flex: 1, textAlign: 'center' }}><MobileOutlined /> Telebirr</Radio.Button>
                                    <Radio.Button value="bank" style={{ flex: 1, textAlign: 'center' }}><BankOutlined /> Bank</Radio.Button>
                                    <Radio.Button value="stripe" style={{ flex: 1, textAlign: 'center' }}><CreditCardOutlined /> Stripe</Radio.Button>
                                </Radio.Group>
                            </Form.Item>

                            <PaymentMethodFields
                                paymentMethod={paymentMethod}
                                profileDetails={profileDetails}
                                selectedBankDetails={selectedBankDetails}
                                setSelectedBankDetails={setSelectedBankDetails}
                                paymentMethods={paymentMethods}
                            />

                            <Form.Item>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={withdrawLoading}
                                    block
                                    size="large"
                                    disabled={availableBalance <= minimumCashWithdraw ||
                                        (paymentMethod === 'telebirr' && !profileDetails.phone_number) ||
                                        (paymentMethod === 'bank' && !profileDetails.paymentMethods.some(pm => pm.name !== 'Telebirr'))}
                                    style={{ borderRadius: '8px', height: '48px', fontSize: '16px' }}
                                >
                                    Confirm Withdrawal
                                </Button>
                            </Form.Item>
                        </Form>
                    </TabPane>
                    <TabPane tab="Withdraw AZP" key="azp">
                        <Form form={form} layout="vertical" onFinish={handleWithdraw}>
                            <Form.Item
                                name="amount"
                                label="Amount to Withdraw (AZP)"
                                rules={[
                                    { required: true, message: "Please enter withdrawal amount" },
                                    {
                                        validator: (_, value) => {
                                            if (!value || value <= 0) return Promise.reject(new Error("Amount must be greater than 0"));
                                            if (value > balances.aezopCoins) return Promise.reject(new Error("Amount exceeds Aezop Coin balance"));
                                            return Promise.resolve();
                                        }
                                    }
                                ]}
                            >
                                <InputNumber
                                    min={1}
                                    max={balances.aezopCoins}
                                    style={{ width: "100%" }}
                                    placeholder={`Max: AZP ${balances.aezopCoins.toLocaleString()}`}
                                    formatter={value => `AZP ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/AZP\s?|(,*)/g, '')}
                                    size="large"
                                />
                            </Form.Item>
                            <Form.Item>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={withdrawLoading}
                                    block
                                    size="large"
                                    disabled={balances.aezopCoins <= 0}
                                    style={{ borderRadius: '8px', height: '48px', fontSize: '16px' }}
                                >
                                    Confirm Aezop Withdrawal
                                </Button>
                            </Form.Item>
                        </Form>
                    </TabPane>
                </Tabs>
            </Modal>
        </div>
    );
};

export default FreelancerWallet;
