// src/components/MainFooter.js
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEnvelope, 
  faPhone, 
  faMapMarkerAlt,
  faClock,
  faLock,
  faCode
} from '@fortawesome/free-solid-svg-icons';
import { motion } from 'framer-motion';
import './MainFooter.css';
const handleNavClick = (e, sectionId) => {
  e.preventDefault();
  
  // التمرير إلى أعلى الصفحة ككل أولاً
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });

  // إذا كان هناك sectionId معين، ننتظر قليلاً ثم ننتقل إليه
  if (sectionId) {
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        // التمرير إلى العنصر المطلوب في الصفحة ككل
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }, 300); // تأخير بسيط لضمان اكتمال التمرير الأول
  }
};
const MainFooter = () => {
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        when: "beforeChildren"
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  return (
    <motion.footer 
      className="main-footer"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={containerVariants}
    >
      <div className="footer-wave">
        {['c', 'r', 'y', 'p', 't', 'o'].map((letter, index) => (
          <motion.span 
            key={index}
            variants={itemVariants}
            animate={{
              y: [0, -15, 0],
              transition: {
                duration: 3,
                repeat: Infinity,
                delay: index * 0.1
              }
            }}
          >
            {letter}
          </motion.span>
        ))}
      </div>

      <div className="footer-content">
        <motion.div className="footer-section" variants={itemVariants}>
          <h3>Contact Us</h3>
          <div className="contact-item">
            <FontAwesomeIcon icon={faEnvelope} />
            <span>alimohamedkhaleelabd@gmail.com</span>
          </div>
          <div className="contact-item">
            <FontAwesomeIcon icon={faPhone} />
            <span>+0201121360605</span>
          </div>
          <div className="contact-item">
            <FontAwesomeIcon icon={faMapMarkerAlt} />
            <span>Suez , Egypt</span>
          </div>
        </motion.div>

        <motion.div className="footer-section" variants={itemVariants}>
          <h3>Quick Links</h3>
          <a href="#about" onClick={(e) => handleNavClick(e, 'about')}>About</a>
          <a href="#sha-1" onClick={(e) => handleNavClick(e, 'sha-1')}>SHA-1</a>
          <a href="#rsa" onClick={(e) => handleNavClick(e, 'rsa')}>RSA</a>
          <a href="#ctr" onClick={(e) => handleNavClick(e, 'ctr')}>CTR</a>
        </motion.div>

        <motion.div className="footer-section" variants={itemVariants}>
          <h3>Security</h3>
          <div className="security-info">
            <FontAwesomeIcon icon={faLock} />
            <p>All cryptographic operations are performed client-side for maximum security.</p>
          </div>
        </motion.div>
      </div>

      <motion.div 
        className="footer-bottom"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
      >
        <p>
          <FontAwesomeIcon icon={faCode} /> Designed by ellol &copy; {new Date().getFullYear()}
        </p>
      </motion.div>
    </motion.footer>
  );
};

export default MainFooter;