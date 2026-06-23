// src/components/HelpSupport.jsx
import React, { useState } from "react";
import { Modal, Button, ListGroup, Form, Row, Col, Alert } from "react-bootstrap";
import { Mail, Phone, MessageSquare, Clock, Send, X, HelpCircle } from "lucide-react";

const HelpSupport = ({ show, handleClose }) => {
  const [activeTab, setActiveTab] = useState("contact");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [showAlert, setShowAlert] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically handle form submission to your backend
    console.log("Form submitted:", formData);
    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 3000);
  };

  const faqItems = [
    {
      question: "How do I create an account?",
      answer: "Click on the 'Sign Up' button at the top right, fill in your details, and verify your email address."
    },
    {
      question: "What payment methods are accepted?",
      answer: "We currently support Telebirr and other local payment methods for Ethiopian users."
    },
    {
      question: "How do I withdraw my earnings?",
      answer: "Go to your dashboard, click on 'Withdraw Funds', and follow the instructions to connect your Telebirr account."
    },
    {
      question: "What are the service fees?",
      answer: "We charge a 10% service fee on completed projects. There are no hidden charges."
    }
  ];

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header
        style={{
          background: "linear-gradient(135deg, #1a3a6a 0%, #2c5282 100%)",
          color: "white",
          borderBottom: "none",
          padding: "1.2rem 1.5rem",
          position: "relative"
        }}
      >
        <Modal.Title style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <HelpCircle size={24} />
          <span style={{ fontWeight: "600" }}>Help & Support Center</span>
        </Modal.Title>
        <Button 
          variant="link" 
          onClick={handleClose}
          style={{ 
            color: "white", 
            position: "absolute", 
            right: "15px", 
            top: "15px",
            padding: "4px 8px"
          }}
        >
          <X size={20} />
        </Button>
      </Modal.Header>

      <Modal.Body style={{ padding: "0" }}>
        {/* Tab Navigation */}
        <div style={{ 
          display: "flex", 
          borderBottom: "1px solid #eaeaea",
          background: "#f8f9fa"
        }}>
          <button
            onClick={() => setActiveTab("contact")}
            style={{
              flex: 1,
              padding: "12px",
              background: activeTab === "contact" ? "white" : "transparent",
              border: "none",
              borderBottom: activeTab === "contact" ? "3px solid #1a3a6a" : "none",
              fontWeight: "500",
              color: activeTab === "contact" ? "#1a3a6a" : "#6c757d",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
          >
            Contact Support
          </button>
          <button
            onClick={() => setActiveTab("faq")}
            style={{
              flex: 1,
              padding: "12px",
              background: activeTab === "faq" ? "white" : "transparent",
              border: "none",
              borderBottom: activeTab === "faq" ? "3px solid #1a3a6a" : "none",
              fontWeight: "500",
              color: activeTab === "faq" ? "#1a3a6a" : "#6c757d",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
          >
            FAQ
          </button>
        </div>

        <div style={{ padding: "25px", maxHeight: "60vh", overflowY: "auto" }}>
          {activeTab === "contact" ? (
            <>
              {showAlert && (
                <Alert variant="success" style={{ borderRadius: "8px", fontSize: "0.9rem" }}>
                  Thank you for your message! We'll get back to you within 24 hours.
                </Alert>
              )}
              
              <p style={{ marginBottom: "20px", color: "#495057", fontSize: "0.95rem" }}>
                Have questions or need assistance? Our support team is here to help you.
                You can reach us directly or fill out the form below.
              </p>

              <Row className="mb-4">
                <Col md={6}>
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "15px",
                    padding: "12px",
                    background: "#f8f9fa",
                    borderRadius: "8px"
                  }}>
                    <Mail size={20} style={{ marginRight: "12px", color: "#1a3a6a" }} />
                    <div>
                      <strong style={{ display: "block", color: "#1a3a6a" }}>Email Support</strong>
                      <span style={{ fontSize: "0.9rem", color: "#6c757d" }}>support@aezop.com</span>
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    marginBottom: "15px",
                    padding: "12px",
                    background: "#f8f9fa",
                    borderRadius: "8px"
                  }}>
                    <Phone size={20} style={{ marginRight: "12px", color: "#1a3a6a" }} />
                    <div>
                      <strong style={{ display: "block", color: "#1a3a6a" }}>Phone Support</strong>
                      <span style={{ fontSize: "0.9rem", color: "#6c757d" }}>+251 918 174003</span>
                    </div>
                  </div>
                </Col>
              </Row>

              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                padding: "12px",
                background: "#fff4e6",
                borderRadius: "8px",
                marginBottom: "20px",
                borderLeft: "4px solid #ffa94d"
              }}>
                <Clock size={18} style={{ marginRight: "12px", color: "#ff8c00" }} />
                <span style={{ fontSize: "0.9rem", color: "#8a6600" }}>
                  Our support team is available Monday to Friday, 8:00 AM - 6:00 PM EAT
                </span>
              </div>

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label style={{ fontWeight: "500", fontSize: "0.9rem" }}>Full Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        style={{ borderRadius: "6px", padding: "10px" }}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label style={{ fontWeight: "500", fontSize: "0.9rem" }}>Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        style={{ borderRadius: "6px", padding: "10px" }}
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label style={{ fontWeight: "500", fontSize: "0.9rem" }}>Subject</Form.Label>
                  <Form.Control
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "6px", padding: "10px" }}
                  />
                </Form.Group>
                
                <Form.Group className="mb-4">
                  <Form.Label style={{ fontWeight: "500", fontSize: "0.9rem" }}>Message</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    style={{ borderRadius: "6px", padding: "10px" }}
                    placeholder="Please describe your issue or question in detail..."
                  />
                </Form.Group>
                
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    variant="secondary"
                    onClick={handleClose}
                    style={{
                      borderRadius: "6px",
                      padding: "8px 20px",
                      marginRight: "10px",
                      border: "none",
                      background: "#6c757d"
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    style={{
                      borderRadius: "6px",
                      padding: "8px 20px",
                      background: "linear-gradient(135deg, #1a3a6a 0%, #2c5282 100%)",
                      border: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    <Send size={16} />
                    Send Message
                  </Button>
                </div>
              </Form>
            </>
          ) : (
            <div>
              <h5 style={{ color: "#1a3a6a", marginBottom: "20px", fontWeight: "600" }}>
                Frequently Asked Questions
              </h5>
              
              <div style={{ border: "1px solid #eaeaea", borderRadius: "8px", overflow: "hidden" }}>
                {faqItems.map((item, index) => (
                  <div 
                    key={index} 
                    style={{ 
                      borderBottom: index < faqItems.length - 1 ? "1px solid #eaeaea" : "none",
                      background: "white"
                    }}
                  >
                    <div style={{ padding: "16px", cursor: "pointer" }}>
                      <div style={{ fontWeight: "600", color: "#1a3a6a", marginBottom: "8px" }}>
                        {item.question}
                      </div>
                      <div style={{ color: "#495057", fontSize: "0.9rem" }}>
                        {item.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div style={{ 
                marginTop: "20px", 
                padding: "15px", 
                background: "#e7f5ff", 
                borderRadius: "8px",
                borderLeft: "4px solid #4facfe"
              }}>
                <div style={{ fontWeight: "500", color: "#1a3a6a", marginBottom: "5px" }}>
                  Can't find what you're looking for?
                </div>
                <div style={{ color: "#495057", fontSize: "0.9rem" }}>
                  Contact our support team directly for personalized assistance.
                </div>
                <Button
                  variant="link"
                  onClick={() => setActiveTab("contact")}
                  style={{ 
                    padding: "0", 
                    marginTop: "8px", 
                    color: "#1a3a6a", 
                    textDecoration: "none",
                    fontWeight: "500",
                    fontSize: "0.9rem"
                  }}
                >
                  Contact Support →
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default HelpSupport;