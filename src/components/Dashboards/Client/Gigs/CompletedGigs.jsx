import React, { useEffect, useState } from 'react';
import { Card, List, Typography } from 'antd';


const { Title } = Typography;

const CompletedGigs = () => {
    const [completedGigs, setCompletedGigs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCompletedGigs = async () => {
            try {
                // eslint-disable-next-line no-undef
                const data = await fetchCompletedGigs(); // Fetch completed gigs
                setCompletedGigs(data);
            } catch (error) {
                console.error('Failed to fetch completed gigs:', error);
            } finally {
                setLoading(false);
            }
        };

        loadCompletedGigs();
    }, []);

    return (
        <div style={{ padding: '20px' }}>
            <Title level={2}>Completed Gigs</Title>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <List
                    grid={{ gutter: 16, column: 4 }}
                    dataSource={completedGigs}
                    renderItem={gig => (
                        <List.Item>
                            <Card title={gig.title} bordered={false}>
                                <p>{gig.description}</p>
                                <p>Status: {gig.status}</p>
                                <p>Completion Date: {new Date(gig.completionDate).toLocaleDateString()}</p>
                            </Card>
                        </List.Item>
                    )}
                />
            )}
        </div>
    );
};

export default CompletedGigs;