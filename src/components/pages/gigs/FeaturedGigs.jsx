import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Row, Col, Typography, Button, message, Grid } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import axios from "../../../api/axiosConfig";
import GigCard from './GigCard';

const { Title } = Typography;
const { useBreakpoint } = Grid;

const checkUserIsLoggedIn = () => !!localStorage.getItem("authToken");

const getAnonymousLikes = () => {
    try {
        const likes = localStorage.getItem("anonymousLikes");
        return likes ? new Set(JSON.parse(likes)) : new Set();
    } catch { return new Set(); }
};

const saveAnonymousLikes = (likesSet) => {
    try {
        localStorage.setItem("anonymousLikes", JSON.stringify(Array.from(likesSet)));
    } catch (e) { console.error("Could not save anonymous likes to localStorage:", e); }
};

const toSlug = (text) => (
    text?.toString().toLowerCase()
        .replace(/&/g, "-and-")
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "")
        .replace(/--+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "") || ""
);

const FeaturedGigs = () => {
    const [gigs, setGigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [freelancersData, setFreelancersData] = useState({});
    const [likedGigs, setLikedGigs] = useState(new Set());
    const navigate = useNavigate();
    const isLoggedIn = checkUserIsLoggedIn();
    const screens = useBreakpoint();

    const getColumns = useCallback(() => {
        if (screens.lg) return [6, 6, 6, 6]; // 4 cards on large screens
        if (screens.md) return [12, 12, 12, 12]; // 2 cards per row on medium
        return [24, 24, 24, 24]; // 1 card per row on mobile
    }, [screens]);

    // Fetch latest 4 gigs
    const fetchFeaturedGigs = useCallback(async () => {
        setLoading(true);
        try {
            const params = { sort: 'created_at_desc', limit: 4, page: 1 };
            const { data } = await axios.get("/public/gigs", { params });
            const fetchedGigs = data.data || [];
            setGigs(fetchedGigs);

            // Fetch freelancer data
            if (fetchedGigs.length > 0) {
                const uniqueFreelancerIds = [...new Set(fetchedGigs.map(gig => gig.user_id).filter(Boolean))];
                if (uniqueFreelancerIds.length > 0) {
                    const freelancersResponse = await axios.get("/public-freelancer-information", {
                        params: { ids: uniqueFreelancerIds.join(',') }
                    });
                    const freelancersList = freelancersResponse.data?.data || [];
                    const freelancersMap = {};
                    
                    freelancersList.forEach(freelancer => {
                        if (freelancer.user_id) {
                            freelancersMap[freelancer.user_id] = freelancer;
                        }
                    });
                    
                    setFreelancersData(freelancersMap);
                }
            }
        } catch (error) {
            console.error('Error fetching featured gigs:', error);
            message.error("Failed to load featured services.");
            setGigs([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFeaturedGigs();
    }, [fetchFeaturedGigs]);

    useEffect(() => {
        if (isLoggedIn) {
            const fetchUserLikes = async () => {
                try {
                    const { data } = await axios.get("/user/profile/liked-gigs");
                    if (data && Array.isArray(data.liked_ids)) {
                        setLikedGigs(new Set(data.liked_ids));
                    }
                } catch (error) {
                    console.error("Could not fetch user's liked services.", error);
                }
            };
            fetchUserLikes();
        } else {
            setLikedGigs(getAnonymousLikes());
        }
    }, [isLoggedIn]);

    const handleLikeToggle = async (e, gigId) => {
        e.stopPropagation();
        const newLikedGigs = new Set(likedGigs);
        const isCurrentlyLiked = newLikedGigs.has(gigId);
        
        isCurrentlyLiked ? newLikedGigs.delete(gigId) : newLikedGigs.add(gigId);
        setLikedGigs(newLikedGigs);

        if (isLoggedIn) {
            try {
                await axios.post(`/gigs/${gigId}/toggle-like`);
            } catch (error) {
                message.error("Failed to update favorites.");
                setLikedGigs(likedGigs);
            }
        } else {
            saveAnonymousLikes(newLikedGigs);
            message.success(isCurrentlyLiked ? "Removed from favorites" : "Saved to favorites!", 2);
        }
    };

    const handleGigClick = (gig) => {
        if (!gig?.id) return;
        axios.post(`/gigs/${gig.id}/increment-view`).catch(console.error);
        const categoryName = toSlug(gig.category?.name) || "general";
        const subcategoryName = toSlug(gig.subcategory?.name) || "service";
        navigate(`/gigs/${categoryName}/${subcategoryName}/${toSlug(gig.title)}-${gig.id}`);
    };

    return (
        <div style={{ 
            padding: screens.xs ? '16px 12px' : '32px 16px', 
            maxWidth: 1400, 
            margin: '0 auto', 
            width: '100%',
        }}>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col>
                    <Title level={2} style={{ 
                        margin: 0, 
                        fontSize: screens.xs ? '20px' : '28px',
                        fontWeight: 600 
                    }}>
                        Latest Services
                    </Title>
                </Col>
                <Col>
                    <Button 
                        type="text" 
                        icon={<ArrowRightOutlined />} 
                        onClick={() => navigate("/gigspage")} 
                        style={{ 
                            color: '#faad14', 
                            fontWeight: 600, 
                            fontSize: screens.xs ? '14px' : '16px',
                            padding: '4px 12px'
                        }}
                    >
                        View All
                    </Button>
                </Col>
            </Row>

            {/* REMOVED style={{ padding: screens.xs ? '0 2px' : '0 4px' }} to rely solely on main container padding and Row gutter */}
            <div>
                {loading ? (
                    <Row 
                        gutter={[4, 4]} // Kept gutter for subtle spacing
                        justify="start"
                        // REMOVED style={{ margin: 0 }} to allow Row's negative margin from gutter to work correctly
                    >
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Col 
                                key={index} 
                                xs={24} 
                                sm={12} 
                                md={12} 
                                lg={6}
                                style={{ 
                                    display: 'flex', 
                                    justifyContent: 'center',
                                    // REMOVED custom padding to ensure equal spacing via Ant Design gutter
                                }}
                            >
                                <GigCard isLoading={true} />
                            </Col>
                        ))}
                    </Row>
                ) : gigs.length === 0 ? (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: screens.xs ? '40px 10px' : '60px 20px', 
                        color: '#999' 
                    }}>
                        <Title level={4} style={{ color: '#999', fontSize: screens.xs ? '16px' : '20px' }}>
                            No featured services available.
                        </Title>
                    </div>
                ) : (
                    <Row 
                        // MODIFIED: Use a conditional gutter for better, equal mobile spacing
                        gutter={screens.xs ? [16, 16] : [8, 8]} 
                        justify="start"
                        // REMOVED style={{ margin: 0 }} to allow Row's negative margin from gutter to work correctly
                    >
                        {gigs.slice(0, 4).map((gig, index) => (
                            <Col 
                                key={gig.id} 
                                xs={getColumns()[index % 4]} 
                                style={{ 
                                    display: 'flex', 
                                    justifyContent: 'center',
                                    // REMOVED custom padding to ensure equal spacing via Ant Design gutter
                                }}
                            >
                                <GigCard
                                    gig={gig}
                                    freelancer={freelancersData[gig.user_id]}
                                    isLoading={false}
                                    isLiked={likedGigs.has(gig.id)}
                                    onLikeToggle={handleLikeToggle}
                                    onGigClick={handleGigClick}
                                    style={{
                                        width: '100%',
                                        maxWidth: screens.xs ? '100%' : '320px'
                                    }}
                                />
                            </Col>
                        ))}
                    </Row>
                )}
            </div>
        </div>
    );
};

export default FeaturedGigs;