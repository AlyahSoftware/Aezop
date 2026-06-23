import React, { useState } from 'react';
import { Modal, Tabs, List, Typography, Space } from 'antd';
import { CheckOutlined } from '@ant-design/icons';

const { TabPane } = Tabs;
const { Text } = Typography;

const languages = ['English', 'Amharic', 'Afaan Oromo', 'Tigregna', 'Português', 'Italiano', 'Nederlands'];
const currencies = [
    { code: 'USD', name: 'United States Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: '$' },
];

const PreferencesModal = ({ visible, onCancel }) => {
    const [selectedLanguage, setSelectedLanguage] = useState('English');
    const [selectedCurrency, setSelectedCurrency] = useState('USD');

    return (
        <Modal
            title="Select your preferences"
            open={visible}
            onCancel={onCancel}
            footer={null} // No OK/Cancel buttons
            destroyOnClose
        >
            <Tabs defaultActiveKey="1">
                <TabPane tab="Language" key="1">
                    <List
                        dataSource={languages}
                        renderItem={item => (
                            <List.Item
                                onClick={() => setSelectedLanguage(item)}
                                style={{ cursor: 'pointer', borderBottom: 'none', padding: '12px 0' }}
                            >
                                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                                    <Text>{item}</Text>
                                    {selectedLanguage === item && <CheckOutlined style={{ color: '#52c41a' }} />}
                                </Space>
                            </List.Item>
                        )}
                    />
                </TabPane>
                <TabPane tab="Currency" key="2">
                    <List
                        dataSource={currencies}
                        renderItem={item => (
                            <List.Item
                                onClick={() => setSelectedCurrency(item.code)}
                                style={{ cursor: 'pointer', borderBottom: 'none', padding: '12px 0' }}
                            >
                                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                                    <Text>{item.symbol} - {item.code}</Text>
                                    <Text type="secondary">{item.name}</Text>
                                    {selectedCurrency === item.code && <CheckOutlined style={{ color: '#52c41a' }} />}
                                </Space>
                            </List.Item>
                        )}
                    />
                </TabPane>
            </Tabs>
        </Modal>
    );
};

export default PreferencesModal;