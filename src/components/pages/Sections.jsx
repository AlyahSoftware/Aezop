import React from 'react'
import { Link } from 'react-router-dom'
import { Row,Col,Card,Button } from 'antd'
const Sections = () => {
  return (
      <div style={{margin:'24px'}}>
          <section
      className="py-5 text-white text-center"
      style={{
        background: "linear-gradient(135deg, #007bff, #b4923a)",
        borderRadius: "0", // Remove rounding for full-width
        padding: "60px 20px", // Add balanced padding for all devices
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h2 className="cta-title display-4 fw-bold mb-3">Ready to Get Started?</h2>
        <p className="cta-subtitle fs-5 mb-4">
          Join thousands of satisfied clients and freelancers. Let us help you achieve your goals today!
        </p>
        <div className="d-flex justify-content-center gap-3">
          {/* Button to join as freelancer */}
          <Link to="/signup">
            <Button
              variant="warning"
              size="lg"
              className="px-5 py-3 shadow"
              style={{ borderRadius: "30px", fontWeight: "bold" }}
            >
              Join as Today
            </Button>
          </Link>
          
         
        </div>
      </div>
    </section>
    </div>
  )
}

export default Sections