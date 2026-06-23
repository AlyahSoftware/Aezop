import React from "react";
import { motion } from "framer-motion";
import { Card, Avatar, Typography, Button } from "antd";
import {
  StarFilled,
  LeftOutlined,
  RightOutlined,
  UserOutlined,
} from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;

const testimonials = [
  {
    name: "Muluwork Alemu",
    role: "Software Engineer",
    text: "Aezop connected me with international clients and boosted my freelance career. Truly life-changing!",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
    rating: 5,
  },
  {
    name: "Henok Bekele",
    role: "Marketing Specialist",
    text: "We found talented freelancers in days. The process was smooth, secure, and professional.",
    image: "https://randomuser.me/api/portraits/men/31.jpg",
    rating: 4,
  },
  {
    name: "Selamawit Tadesse",
    role: "UI/UX Designer",
    text: "Aezop makes collaboration easy. I got quality projects that match my skills perfectly.",
    image: "https://randomuser.me/api/portraits/women/45.jpg",
    rating: 5,
  },
  {
    name: "Samuel Mekonnen",
    role: "Business Consultant",
    text: "The platform is intuitive, and the freelancers deliver outstanding results every time.",
    image: "https://randomuser.me/api/portraits/men/47.jpg",
    rating: 5,
  },
  {
    name: "Rahel Abebe",
    role: "Content Creator",
    text: "I’ve worked on exciting projects with reliable clients through Aezop. Highly recommend it.",
    image: "https://randomuser.me/api/portraits/women/64.jpg",
    rating: 4,
  },
  {
    name: "Abel Yared",
    role: "Startup Founder",
    text: "Aezop gave us access to exceptional freelance talent, saving us both time and money.",
    image: "https://randomuser.me/api/portraits/men/29.jpg",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  const scrollContainerRef = React.useRef(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -400, behavior: "smooth" });
      setActiveIndex((prev) => Math.max(0, prev - 1));
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 400, behavior: "smooth" });
      setActiveIndex((prev) => Math.min(testimonials.length - 1, prev + 1));
    }
  };

  const scrollToIndex = (index) => {
    if (scrollContainerRef.current) {
      const cardWidth = 380 + 24;
      scrollContainerRef.current.scrollTo({
        left: index * cardWidth,
        behavior: "smooth",
      });
      setActiveIndex(index);
    }
  };

  return (
    <section
      style={{
        padding: "80px 0",
        background: "linear-gradient(135deg, #f5f7fa 0%, #edf2f7 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 24px",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <Text
            style={{
              color: "#1890ff",
              fontWeight: 600,
              letterSpacing: "1.5px",
              fontSize: "14px",
              textTransform: "uppercase",
              marginBottom: "12px",
              display: "block",
            }}
          >
            Testimonials
          </Text>
          <Title
            level={2}
            style={{
              color: "#1f2d3d",
              marginBottom: "16px",
              fontSize: "36px",
            }}
          >
            Trusted by Ethiopian Professionals
          </Title>
          <Paragraph
            style={{
              color: "#6b7280",
              fontSize: "16px",
              maxWidth: "600px",
              margin: "0 auto",
            }}
          >
            Hear from freelancers and businesses in Ethiopia who trust Aezop for
            their projects.
          </Paragraph>
        </div>

        {/* Carousel Container */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Left Button */}
          <Button
            onClick={scrollLeft}
            shape="circle"
            icon={<LeftOutlined />}
            style={{
              position: "absolute",
              left: "-20px",
              zIndex: 5,
              top: "50%",
              transform: "translateY(-50%)",
              backgroundColor: "#fff",
              boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
              border: "none",
              width: 48,
              height: 48,
            }}
          />

          {/* Scrollable Cards */}
          <div
            ref={scrollContainerRef}
            style={{
              display: "flex",
              gap: "24px",
              overflowX: "auto",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              padding: "16px 8px",
              scrollBehavior: "smooth",
              scrollSnapType: "x mandatory",
            }}
          >
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                style={{
                  flex: "0 0 auto",
                  width: "380px",
                  scrollSnapAlign: "start",
                }}
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card
                  style={{
                    borderRadius: "16px",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
                    border: "none",
                    background: "#fff",
                    height: "100%",
                  }}
                  bodyStyle={{
                    padding: "24px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                  hoverable
                >
                  <div>
                    {/* Rating */}
                    <div style={{ marginBottom: "16px" }}>
                      {[...Array(5)].map((_, i) => (
                        <StarFilled
                          key={i}
                          style={{
                            color:
                              i < testimonial.rating ? "#ffc107" : "#e2e8f0",
                            fontSize: "16px",
                            marginRight: "4px",
                          }}
                        />
                      ))}
                    </div>

                    <Paragraph
                      style={{
                        color: "#4a5568",
                        fontSize: "16px",
                        lineHeight: 1.6,
                        marginBottom: "24px",
                      }}
                    >
                      "{testimonial.text}"
                    </Paragraph>

                    <div style={{ display: "flex", alignItems: "center" }}>
                      <Avatar
                        src={testimonial.image}
                        size={56}
                        icon={<UserOutlined />}
                        style={{ border: "3px solid #f0f5ff" }}
                      />
                      <div style={{ marginLeft: "16px" }}>
                        <Text strong style={{ fontSize: "16px" }}>
                          {testimonial.name}
                        </Text>
                        <Text
                          type="secondary"
                          style={{ display: "block", fontSize: "14px" }}
                        >
                          {testimonial.role}
                        </Text>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Right Button */}
          <Button
            onClick={scrollRight}
            shape="circle"
            icon={<RightOutlined />}
            style={{
              position: "absolute",
              right: "-20px",
              zIndex: 5,
              top: "50%",
              transform: "translateY(-50%)",
              backgroundColor: "#fff",
              boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
              border: "none",
              width: 48,
              height: 48,
            }}
          />
        </div>

        {/* Dots */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "40px",
            gap: "8px",
          }}
        >
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollToIndex(index)}
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                border: "none",
                backgroundColor:
                  index === activeIndex ? "#1890ff" : "#e2e8f0",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
