import React, { useEffect, useState } from 'react';
import { Card, Button, List, Typography } from 'antd';


const { Title } = Typography;

const OrderGigs = () => {
    const [gigs, setGigs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadGigs = async () => {
            try {
                // eslint-disable-next-line no-undef
                const data = await fetchGigs(); // Assuming this fetches the gigs data
                setGigs(data);
            } catch (error) {
                console.error('Failed to fetch gigs:', error);
            } finally {
                setLoading(false);
            }
        };

        loadGigs();
    }, []);

    const handleOrder = (gigId) => {
        // Logic to handle the ordering of the gig
        console.log(`Order placed for gig ID: ${gigId}`);
    };

    return (
        <div style={{ padding: '20px' }}>
            <Title level={2}>Order Gigs</Title>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <List
                    grid={{ gutter: 16, column: 4 }}
                    dataSource={gigs}
                    renderItem={gig => (
                        <List.Item>
                            <Card title={gig.title} bordered={false}>
                                <p>{gig.description}</p>
                                <Button 
                                    type="primary" 
                                    onClick={() => handleOrder(gig.id)}
                                >
                                    Order Now
                                </Button>
                            </Card>
                        </List.Item>
                    )}
                />
            )}
        </div>
    );
};

export default OrderGigs;