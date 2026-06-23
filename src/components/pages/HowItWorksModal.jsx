import React from 'react';
import { Modal, Tabs, Collapse, Typography, Avatar, Flex } from 'antd';
import {
    SearchOutlined,
    FormOutlined,
    CheckCircleOutlined,
    SafetyCertificateOutlined,
    UsergroupAddOutlined,
    SolutionOutlined,
    DollarCircleOutlined,
    RocketOutlined
} from '@ant-design/icons';

const { TabPane } = Tabs;
const { Panel } = Collapse;
const { Title, Paragraph } = Typography;

// --- Data for the Steps (with unique keys for Collapse) ---

const clientSteps = [
    {
        key: '1',
        icon: <UsergroupAddOutlined />,
        title: 'Post a Gig',
        description: 'Describe your project, timeline, and budget. The more detail you provide, the better the proposals you\'ll receive.',
    },
    {
        key: '2',
        icon: <SolutionOutlined />,
        title: 'Select a Seller',
        description: 'Review profiles, portfolios, and feedback. Use our tools to interview top candidates and choose the perfect fit.',
    },
    {
        key: '3',
        icon: <RocketOutlined />,
        title: 'Collaborate Seamlessly',
        description: 'Our platform makes it easy to communicate, share files, and track progress from kick-off to completion.',
    },
    {
        key: '4',
        icon: <DollarCircleOutlined />,
        title: 'Pay Securely',
        description: 'Your funds are held securely until you approve the work. Pay with confidence for a job well done.',
    },
];

const freelancerSteps = [
    {
        key: '1',
        icon: <SearchOutlined />,
        title: 'Find Your Job',
        description: 'Search for projects that match your skills. Our advanced filters help you find the perfect opportunity.',
    },
    {
        key: '2',
        icon: <FormOutlined />,
        title: 'Craft Your Proposal',
        description: 'Write a compelling proposal that showcases your expertise and explains how you\'ll deliver exceptional results.',
    },
    {
        key: '3',
        icon: <CheckCircleOutlined />,
        title: 'Get Hired',
        description: 'Collaborate with the client, meet your milestones, and deliver high-quality work to build your reputation.',
    },
    {
        key: '4',
        icon: <SafetyCertificateOutlined />,
        title: 'Work Securely',
        description: 'Rely on our Payment Protection. We ensure you get paid for all the work you successfully complete.',
    },
];


// --- The Animated and Compact Component ---

const HowItWorksModal = ({ visible, onClose, initialView }) => {
    const defaultActiveKey = initialView === 'jobs' ? 'freelancers' : 'clients';

    // Renders the full interactive list for a given tab
    const renderContent = (steps) => (
        <div style={{ padding: '16px 0' }}>
            <Collapse
                accordion // Ensures only one panel can be open at a time, saving space
                bordered={false} // Removes container border
                ghost // Makes panel headers transparent for a seamless look
                defaultActiveKey={['1']} // Opens the first step by default to guide the user
                expandIconPosition="end" // Moves the arrow to the right for a modern feel
            >
                {steps.map(step => (
                    <Panel
                        key={step.key}
                        // The custom header is the key to the card-like appearance
                        header={
                            <Flex align="center" gap="middle">
                                <Avatar
                                    size="large"
                                    style={{
                                        backgroundColor: '#e6f7ff',
                                        color: '#1890ff',
                                    }}
                                    icon={step.icon}
                                />
                                <Title level={5} style={{ margin: 0 }}>{step.title}</Title>
                            </Flex>
                        }
                        // The content of the panel
                    >
                        <Paragraph type="secondary" style={{ margin: 0, paddingLeft: '56px' }}>
                            {step.description}
                        </Paragraph>
                    </Panel>
                ))}
            </Collapse>
        </div>
    );

    return (
        <Modal
            title={<Title level={3} style={{ margin: 0, textAlign: 'center' }}>How It Works</Title>}
            visible={visible}
            onCancel={onClose}
            footer={null}
            centered
            width={520}
            bodyStyle={{ padding: '0 24px 24px' }}
        >
            <Tabs defaultActiveKey={defaultActiveKey} centered size="large">
                <TabPane tab="For Gigs" key="clients">
                    {renderContent(clientSteps)}
                </TabPane>
                <TabPane tab="For Jobs" key="freelancers">
                    {renderContent(freelancerSteps)}
                </TabPane>
            </Tabs>
        </Modal>
    );
};

export default HowItWorksModal;