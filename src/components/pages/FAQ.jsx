import React from "react";
import { Collapse, Typography, Space, Divider } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";

const { Title, Paragraph } = Typography;
const { Panel } = Collapse;

const FAQ = () => {
  const faqs = [
    {
      question: "What is Aezop?",
      answer:
        "Aezop is a trusted freelance marketplace that connects businesses with verified freelancers across Africa and the world.",
    },
    {
      question: "How does Aezop protect payments?",
      answer:
        "Aezop uses an escrow system that securely holds project funds until agreed milestones are completed and approved.",
    },
    {
      question: "Are freelancers verified?",
      answer:
        "Yes. Freelancers can complete identity verification, profile verification, and skills verification to build trust with clients.",
    },
    {
      question: "Are clients verified?",
      answer:
        "Yes. Aezop supports client verification to create a safer and more reliable marketplace for freelancers.",
    },
    {
      question: "What happens if there is a dispute?",
      answer:
        "Our dispute resolution system helps resolve conflicts fairly and transparently between clients and freelancers.",
    },
    {
      question: "Can I hire freelancers internationally?",
      answer:
        "Absolutely. Aezop enables businesses to hire talent from Africa and around the world.",
    },
    {
      question: "How does AI-Powered Talent Matching work?",
      answer:
        "Aezop intelligently recommends freelancers based on project requirements, verified skills, experience, availability, and performance history.",
    },
    {
      question: "How much does it cost to join Aezop?",
      answer:
        "Creating an account is free. Service fees may apply when projects are completed or payments are processed.",
    },
  ];

  return (
    <div style={{ padding: "80px 24px", background: "#f8fafc" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <Space direction="vertical" size="middle">
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "#eef2ff",
                borderRadius: 40,
                padding: "4px 16px",
              }}
            >
              <QuestionCircleOutlined style={{ color: "#3b82f6", fontSize: 16 }} />
              <span style={{ color: "#3b82f6", fontWeight: 500, fontSize: 14 }}>
                Got Questions?
              </span>
            </div>
            <Title level={1} style={{ margin: 0, fontSize: 42, fontWeight: 700 }}>
              Frequently Asked Questions
            </Title>
            <Divider
              style={{
                width: 80,
                minWidth: 80,
                margin: "8px auto 0",
                borderColor: "#3b82f6",
                borderWidth: 3,
              }}
            />
            <Paragraph
              style={{
                fontSize: 18,
                maxWidth: 700,
                margin: "16px auto 0",
                color: "#475569",
              }}
            >
              Everything you need to know about hiring, freelancing, payments,
              verification, and security on Aezop.
            </Paragraph>
          </Space>
        </div>

        {/* FAQ Accordion */}
        <Collapse
          accordion
          defaultActiveKey={["0"]}
          bordered={false}
          expandIconPosition="end"
          style={{
            background: "transparent",
          }}
          expandIcon={({ isActive }) => (
            <span
              style={{
                fontSize: 18,
                transition: "transform 0.2s",
                transform: isActive ? "rotate(180deg)" : "rotate(0deg)",
              }}
            >
              ▼
            </span>
          )}
        >
          {faqs.map((faq, idx) => (
            <Panel
              key={idx}
              header={
                <span style={{ fontWeight: 600, fontSize: 16, color: "#1e293b" }}>
                  {faq.question}
                </span>
              }
              style={{
                marginBottom: 16,
                background: "white",
                borderRadius: 16,
                border: "1px solid #e2e8f0",
                overflow: "hidden",
              }}
            >
              <Paragraph style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>
                {faq.answer}
              </Paragraph>
            </Panel>
          ))}
        </Collapse>
      </div>
    </div>
  );
};

export default FAQ;