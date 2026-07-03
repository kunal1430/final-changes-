import { useState } from "react";

import TopHeader from "../components/TopHeader";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Button from "../components/Button";
import { submitContactForm } from "../api/formSubmissionApi";

import { cellphoneBigIcon, mailIcon } from "../assets/icons";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [formMessage, setFormMessage] = useState({
    type: "", 
    text: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [statusMessage, setStatusMessage] = useState({
    type: "",
    text: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      formName: "Contact Form",
      submittedBy: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      message: formData.message.trim(),
      status: "new",
    };

    if (
      !payload.submittedBy ||
      !payload.email ||
      !payload.phone ||
      !payload.message
    ) {
      setFormMessage({
        type: "error",
        text: "Please fill all fields before sending.",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setFormMessage({
        type: "",
        text: "",
      });

      await submitContactForm(payload);

      setFormMessage({
        type: "success",
        text: "Message sent successfully. We will contact you within 24 hours.",
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
    } catch (error) {
      setFormMessage({
        type: "error",
        text: error.message || "Unable to send message. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="contact-page">
      <TopHeader />
      <Header activePath="/contact" />

      <section className="contact-content">
        <div className="contact-breadcrumb">
          <a href="/" className="contact-breadcrumb__link">
            Home
          </a>
          <span className="contact-breadcrumb__separator">/</span>
          <span className="contact-breadcrumb__current">Contact</span>
        </div>

        <div className="contact-layout">
          <aside className="contact-info-card">
            <div className="contact-info-block">
              <div className="contact-info-heading">
                <span className="contact-info-icon">
                  <img
                    src={cellphoneBigIcon}
                    alt="Phone"
                    className="contact-info-icon__image"
                  />
                </span>

                <h2 className="contact-info-title">Call To Us</h2>
              </div>

              <p className="contact-info-text">
                We are available 24/7, 7 days a week.
              </p>

              <a href="tel:+8801611112222" className="contact-info-link">
                Phone: +8801611112222
              </a>
            </div>

            <div className="contact-info-divider" />

            <div className="contact-info-block">
              <div className="contact-info-heading">
                <span className="contact-info-icon">
                  <img
                    src={mailIcon}
                    alt="Mail"
                    className="contact-info-icon__image"
                  />
                </span>

                <h2 className="contact-info-title">Write To US</h2>
              </div>

              <p className="contact-info-text">
                Fill out our form and we will contact you within 24 hours.
              </p>

              <a
                href="mailto:customer@exclusive.com"
                className="contact-info-link"
              >
                Emails: customer@exclusive.com
              </a>

              <a
                href="mailto:support@exclusive.com"
                className="contact-info-link"
              >
                Emails: support@exclusive.com
              </a>
            </div>
          </aside>

          <section className="contact-form-card">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-row">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="contact-input"
                  placeholder="Your Name *"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="contact-input"
                  placeholder="Your Email *"
                />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="contact-input"
                  placeholder="Your Phone *"
                />
              </div>

              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="contact-textarea"
                placeholder="Your Message"
              />

              <div className="contact-form-message-area">
                {statusMessage.text && (
                  <p
                    className={`contact-form-message contact-form-message--${statusMessage.type}`}
                  >
                    {statusMessage.text}
                  </p>
                )}
              </div>

              <div className="contact-form-actions">
                {formMessage.text && (
                  <p className={`contact-form__message contact-form__message--${formMessage.type}`}>
                    {formMessage.text}
                  </p>
                )}
                <Button 
                  type="submit" 
                  variant="primary" 
                  size="md"
                  className="contact-form__button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Contact;