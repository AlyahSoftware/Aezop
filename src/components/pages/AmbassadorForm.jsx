import React, { useState } from 'react';
import './AmbassadorForm.css';
// Adjust this import path to where your api.js file is located
import { submitAmbassadorApplication } from '../../services/api';

const AmbassadorForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    university: '',
    departmentYear: '',
    phoneNumber: '',
    email: '',
    motivation: '',
    influence: '',
    socialMedia: '',
    clubs: '',
    eventExperience: '',
    availability: '',
    introduction: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showRecruitment, setShowRecruitment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // New loading state

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.university.trim()) newErrors.university = 'University is required';
    if (!formData.departmentYear.trim()) newErrors.departmentYear = 'Department/Year is required';
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.motivation.trim()) newErrors.motivation = 'This field is required';
    if (!formData.influence.trim()) newErrors.influence = 'This field is required';
    if (!formData.availability.trim()) newErrors.availability = 'Availability is required';
    if (!formData.introduction.trim()) newErrors.introduction = 'Introduction is required';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (formData.phoneNumber && !phoneRegex.test(formData.phoneNumber.replace(/\D/g, ''))) {
      newErrors.phoneNumber = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        // Call the backend API
        await submitAmbassadorApplication(formData);
        
        console.log('Form submitted successfully:', formData);
        setIsSubmitted(true);
        
        // Reset form data
        setFormData({
          fullName: '',
          university: '',
          departmentYear: '',
          phoneNumber: '',
          email: '',
          motivation: '',
          influence: '',
          socialMedia: '',
          clubs: '',
          eventExperience: '',
          availability: '',
          introduction: ''
        });
      } catch (error) {
        console.error("Submission failed:", error);
        // Note: Error messages (toasts) are handled inside api.js
        
        // Optional: If backend returns field-specific validation errors, 
        // you could map them to setErrors(error.response.data.errors) here.
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const RecruitmentModal = () => (
    <div className="modal-overlay" onClick={() => setShowRecruitment(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={() => setShowRecruitment(false)}>
          ×
        </button>
        
        <div className="recruitment-header">
          <div className="recruitment-icon">🎯</div>
          <h2>Become an Aezop University Ambassador</h2>
        </div>

        <div className="recruitment-body">
          <div className="message-section">
            <p className="greeting">Dear student,</p>
            <p>
              Aezop is selecting passionate, influential, and smart students to join our 
              University Ambassador Program, representing Aezop inside your campus.
            </p>
          </div>

          <div className="roles-section">
            <h3>🎭 Your Role Will Include:</h3>
            <div className="roles-grid">
              <div className="role-card">
                <div className="role-icon">📢</div>
                <span>Promoting the freelance ecosystem</span>
              </div>
              <div className="role-card">
                <div className="role-icon">👥</div>
                <span>Helping students join Aezop</span>
              </div>
              <div className="role-card">
                <div className="role-icon">🎪</div>
                <span>Organizing campus activities</span>
              </div>
              <div className="role-card">
                <div className="role-icon">⭐</div>
                <span>Official Aezop representative</span>
              </div>
            </div>
          </div>

          <div className="benefits-section">
            <h3>💫 Benefits You'll Receive:</h3>
            <div className="benefits-grid">
              <div className="benefit-item">
                <span className="benefit-icon">💰</span>
                <div>
                  <strong>Monthly Commissions</strong>
                  <p>Earn while you learn</p>
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-icon">📜</span>
                <div>
                  <strong>Certificates</strong>
                  <p>Official recognition</p>
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-icon">💼</span>
                <div>
                  <strong>Internships</strong>
                  <p>Professional experience</p>
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-icon">🚀</span>
                <div>
                  <strong>Leadership Experience</strong>
                  <p>Develop key skills</p>
                </div>
              </div>
              <div className="benefit-item">
                <span className="benefit-icon">🎓</span>
                <div>
                  <strong>Exclusive Training</strong>
                  <p>Personal development</p>
                </div>
              </div>
            </div>
          </div>

          <div className="cta-section">
            <div className="qualification-box">
              <p>🎯 <strong>If you're:</strong></p>
              <ul>
                <li>✅ Active and social on campus</li>
                <li>✅ Passionate about growth</li>
                <li>✅ Looking to make an impact</li>
              </ul>
            </div>
            
            <div className="apply-now">
              <p>Don't miss this opportunity to grow with us!</p>
              <button 
                className="apply-button-large"
                onClick={() => setShowRecruitment(false)}
              >
                🚀 Apply Now
              </button>
            </div>
          </div>

          <div className="signature">
            <p>Best regards,</p>
            <p><strong>The Aezop Team</strong></p>
          </div>
        </div>
      </div>
    </div>
  );

  if (isSubmitted) {
    return (
      <div className="success-container">
        <div className="success-card">
          <div className="success-animation">🎉</div>
          <h2>Application Submitted Successfully!</h2>
          <p>Thank you for your interest in becoming an Aezop Ambassador. Our team will review your application and contact you shortly.</p>
          <div className="success-actions">
            <button onClick={() => setIsSubmitted(false)} className="secondary-button">
              Submit Another Application
            </button>
            <button onClick={() => setShowRecruitment(true)} className="primary-button">
              View Program Details
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="ambassador-form-container">
        {/* Header Section */}
        <div className="hero-section">
          <div className="hero-content">
            <div className="badge">🎯 AMBASSADOR PROGRAM</div>
            <h1>Become an Aezop Campus Ambassador</h1>
            <p>Join our mission to empower students through freelance opportunities while developing your leadership skills and building your professional network.</p>
            
            <div className="hero-actions">
              <button 
                className="cta-button-secondary"
                onClick={() => setShowRecruitment(true)}
              >
                📋 View Program Details
              </button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-card">🚀 Leadership</div>
            <div className="floating-card">💼 Experience</div>
            <div className="floating-card">💰 Earnings</div>
            <div className="floating-card">📚 Growth</div>
          </div>
        </div>

        {/* Application Form */}
        <div className="form-card">
          <div className="form-header-section">
            <h2>Ambassador Application Form</h2>
            <p>Complete the form below to start your journey with Aezop</p>
          </div>

          <form onSubmit={handleSubmit} className="ambassador-form">
            {/* Personal Information */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-icon">👤</div>
                <h3>Personal Information</h3>
              </div>
              
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="fullName">
                    Full Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={errors.fullName ? 'error' : ''}
                    placeholder="Enter your full name"
                    disabled={isSubmitting}
                  />
                  {errors.fullName && <span className="error-message">{errors.fullName}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="university">
                    University <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="university"
                    name="university"
                    value={formData.university}
                    onChange={handleChange}
                    className={errors.university ? 'error' : ''}
                    placeholder="Your university name"
                    disabled={isSubmitting}
                  />
                  {errors.university && <span className="error-message">{errors.university}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="departmentYear">
                    Department / Year <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="departmentYear"
                    name="departmentYear"
                    value={formData.departmentYear}
                    onChange={handleChange}
                    className={errors.departmentYear ? 'error' : ''}
                    placeholder="e.g., Computer Science, 2nd Year"
                    disabled={isSubmitting}
                  />
                  {errors.departmentYear && <span className="error-message">{errors.departmentYear}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phoneNumber">
                    Phone Number <span className="required">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className={errors.phoneNumber ? 'error' : ''}
                    placeholder="+1 (555) 123-4567"
                    disabled={isSubmitting}
                  />
                  {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="email">
                    Email Address <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? 'error' : ''}
                    placeholder="your.email@university.edu"
                    disabled={isSubmitting}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
              </div>
            </div>

            {/* Application Questions */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-icon">💭</div>
                <h3>Application Questions</h3>
              </div>

              <div className="form-group">
                <label htmlFor="motivation">
                  Why do you want to be an Aezop Ambassador? <span className="required">*</span>
                </label>
                <textarea
                  id="motivation"
                  name="motivation"
                  value={formData.motivation}
                  onChange={handleChange}
                  className={errors.motivation ? 'error' : ''}
                  placeholder="Share your motivation and why you're the perfect candidate for this role..."
                  rows="4"
                  disabled={isSubmitting}
                />
                {errors.motivation && <span className="error-message">{errors.motivation}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="influence">
                  What makes you influential on campus? <span className="required">*</span>
                </label>
                <textarea
                  id="influence"
                  name="influence"
                  value={formData.influence}
                  onChange={handleChange}
                  className={errors.influence ? 'error' : ''}
                  placeholder="Describe your campus presence, networks, leadership roles, or social influence..."
                  rows="4"
                  disabled={isSubmitting}
                />
                {errors.influence && <span className="error-message">{errors.influence}</span>}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="socialMedia">Social Media Links</label>
                  <input
                    type="text"
                    id="socialMedia"
                    name="socialMedia"
                    value={formData.socialMedia}
                    onChange={handleChange}
                    placeholder="Instagram, LinkedIn, etc."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="clubs">Campus Clubs & Organizations</label>
                  <input
                    type="text"
                    id="clubs"
                    name="clubs"
                    value={formData.clubs}
                    onChange={handleChange}
                    placeholder="List any clubs you're part of"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="eventExperience">Event Organization Experience</label>
                  <input
                    type="text"
                    id="eventExperience"
                    name="eventExperience"
                    value={formData.eventExperience}
                    onChange={handleChange}
                    placeholder="Describe your event experience"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="availability">
                    Weekly Availability <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="availability"
                    name="availability"
                    value={formData.availability}
                    onChange={handleChange}
                    className={errors.availability ? 'error' : ''}
                    placeholder="e.g., 10-15 hours per week"
                    disabled={isSubmitting}
                  />
                  {errors.availability && <span className="error-message">{errors.availability}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="introduction">
                  Personal Introduction <span className="required">*</span>
                </label>
                <textarea
                  id="introduction"
                  name="introduction"
                  value={formData.introduction}
                  onChange={handleChange}
                  className={errors.introduction ? 'error' : ''}
                  placeholder="Tell us about yourself, your passions, achievements, and what drives you..."
                  rows="5"
                  disabled={isSubmitting}
                />
                {errors.introduction && <span className="error-message">{errors.introduction}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="submit-button" 
                disabled={isSubmitting}
                style={{ opacity: isSubmitting ? 0.7 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
              >
                {isSubmitting ? '⏳ Submitting...' : '🚀 Submit Application'}
              </button>
              <p className="form-note">
                By submitting this form, you agree to our terms and consent to being contacted about the ambassador program.
              </p>
            </div>
          </form>
        </div>
      </div>

      {showRecruitment && <RecruitmentModal />}
    </>
  );
};

export default AmbassadorForm;