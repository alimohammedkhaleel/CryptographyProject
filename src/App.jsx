import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { delay, motion, spring,useAnimation, useInView } from 'framer-motion';
import './App.css';
import MainFooter from "./MainFooter";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faTimes,
  faHouse,
  faShieldAlt,
  faNetworkWired,
  faGlobe,
  faBolt,
  faLock,
  faUnlock,
 
} from '@fortawesome/free-solid-svg-icons';
import logo from './assets/crypto.jpeg';


// Animation variants
const cardVariants = {
  offscreen: {
    y: 100,
    opacity: 0
  },
  onscreen: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      bounce: 0.4,
      duration: 1,
      delay: 7
    }
  }
};
const cardVariants2 = {
  offscreen: {
    x: 100,
    opacity: 0
  },
  onscreen: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring",
      bounce: 0.4,
      duration: 1,
      delay: 8
    }
  }
};


const parentanimate = {
  offscreen: {
    x: -100,
    opacity: 0
  },
  onscreen: {
    x: 0,
    opacity: 1,
    transition: {
      type: spring,
      bounce: 0.4,
      duration: 1,
      delay: 9
    }
  }
};


// دالة لتوليد بصمة SHA-1 للنص المدخل
const sha1 = async (message) => {
  // تحويل النص إلى تنسيق UTF-8
  const utf8 = new TextEncoder().encode(message);
  // توليد البصمة باستخدام Web Crypto API
  const hashBuffer = await crypto.subtle.digest('SHA-1', utf8);
  // تحويل النتيجة إلى مصفوفة بايتات
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  // تحويل البايتات إلى سلسلة نصية سداسية عشرية
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// توليد أعداد أولية باستخدام LCG (لأغراض توضيحية فقط - غير آمن)
const generatePrimesWithLCG = () => {
  // معلمات LCG (يمكن تغييرها)
  const a = 1664525n; // المضاعف 
  const c = 1013904223n;// الزيادة
  const m = 2n ** 32n; // المقياس 
  let seed = 123456789n; // بذرة أولية
  
  // دالة LCG
  const lcg = () => {
    seed = (a * seed + c) % m;
    return seed;
  };
  
  // توليد عدد أولي (بشكل مبسط)
  const generatePrime = () => {
    let candidate;
    do {
      candidate = lcg() % 1000n + 100n; // نطاق بين 100 و1100
    } while (!isPrime(candidate));
    return candidate;
  };
  
  return [generatePrime(), generatePrime()];
};

// اختبار أولية عدد (بشكل مبسط)
const isPrime = (num) => {
  if (num <= 1n) return false;
  if (num <= 3n) return true;
  
  if (num % 2n === 0n || num % 3n === 0n) return false;
  
  let i = 5n;
  while (i * i <= num) {
    if (num % i === 0n || num % (i + 2n) === 0n) {
      return false;
    }
    i += 6n;
  }
  return true;
};

// توليد مفاتيح RSA باستخدام LCG لتوليد الأعداد الأولية
const generateRSAKeys = () => {
  const [p, q] = generatePrimesWithLCG();
  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  const e = 65537n; // قيمة شائعة للأس العام
  
  const d = modInverse(e, phi);

  return {
    publicKey: { e, n },
    privateKey: { d, n }
  };
};

// باقي الدوال تبقى كما هي
const modInverse = (a, m) => {
  let [oldR, r] = [a, m];
  let [oldS, s] = [1n, 0n];

  while (r !== 0n) {
    const quotient = oldR / r;
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
  }

  return oldS < 0n ? oldS + m : oldS;
};

const rsaEncrypt = (message, publicKey) => {
  const { e, n } = publicKey;
  return Array.from(message)
    .map(c => BigInt(c.charCodeAt(0)) ** e % n)
    .join(' ');
};

const rsaDecrypt = (encrypted, privateKey) => {
  const { d, n } = privateKey;
  return encrypted.split(' ')
    .map(num => String.fromCharCode(Number(BigInt(num) ** d % n)))
    .join('');
};

// مثال على الاستخدام
const keys = generateRSAKeys();
console.log("public key", keys.publicKey);
console.log("private key", keys.privateKey);

const message = "hello";
const encrypted = rsaEncrypt(message, keys.publicKey);
console.log(" encrypted text:", encrypted);

const decrypted = rsaDecrypt(encrypted, keys.privateKey);
console.log("plain text", decrypted);
// محاكاة مبسطة لتشفير AES في وضع العداد (CTR)
const simulateAesCTR = (text, key, encrypt = true) => {
  let result = '';
  // تطبيق XOR بين كل حرف في النص والمفتاح (مع تكرار المفتاح إذا لزم الأمر)
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  // إذا كانت العملية تشفير، تحويل النتيجة إلى Base64
  return encrypt ? btoa(result) : result;
};

// فك تشفير النص المشفر باستخدام محاكاة AES-CTR
const ctrDecrypt = (encryptedBase64, key) => {
  try {
    // فك تشفير Base64 أولاً
    const decoded = atob(encryptedBase64);
    // ثم تطبيق عملية فك التشفير
    return simulateAesCTR(decoded, key, false);
  } catch (e) {
    // معالجة الخطأ إذا كان النص المدخل غير صالح
    return "Invalid Base64 input";
  }
};


function App() {
  // اختفاء الخلفية و ظهور خلفية جديدة
  const [animationStage, setAnimationStage] = useState('initial');
  const centerTextRef = useRef(null);
  const backgroundRef = useRef(null);
  const mainContentRef = useRef(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
  
    // 1. ظهور النص المركزي في البداية
    gsap.to(centerTextRef.current, {
      opacity: 1,
      scale: 1,
      duration: 1.5,
      ease: "power2.out",
      delay: 0.5
    });
  
    // 2. بعد 3 ثواني، تكبير النص ثم تغيير الخلفية
    setTimeout(() => {
      // تكبير النص
      gsap.to(centerTextRef.current, {
        scale: 1.15,
        duration: 1,
        ease: "power2.out",
        onComplete: () => {
          // اختفاء النص
          gsap.to(centerTextRef.current, {
            opacity: 0,
            duration: 0.8,
            ease: "power2.in",
            onComplete: () => {
              setAnimationStage('main-content');
            }
          });
        }
      });
  
      // تغيير الخلفية
      gsap.to(backgroundRef.current, {
        backgroundColor: "#ffffa8",
        duration: 1.5,
        ease: "power2.inOut"
      });
    }, 3000);
  
    // 3. ظهور المحتوى الرئيسي
    if (animationStage === 'main-content') {
      gsap.from(mainContentRef.current, {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: "power2.out",
        delay: 0.5
      });
    }
    
  }, [animationStage]);
  const sha1FormRef = useRef(null);
  const rsaFormRef = useRef(null);
  const ctrFormRef = useRef(null);

  // عناصر التحكم في الحركة
  const sha1Controls = useAnimation();
  const rsaControls = useAnimation();
  const ctrControls = useAnimation();

  // استخدام useInView لتتبع ظهور العناصر
  const sha1InView = useInView(sha1FormRef, { once: false });
  const rsaInView = useInView(rsaFormRef, { once: false });
  const ctrInView = useInView(ctrFormRef, { once: false });

  // تأثيرات الحركة للنماذج الرئيسية
  useEffect(() => {
    if (sha1InView) sha1Controls.start("visible");
    else sha1Controls.start("hidden");
  }, [sha1InView, sha1Controls]);

  useEffect(() => {
    if (rsaInView) rsaControls.start("visible");
    else rsaControls.start("hidden");
  }, [rsaInView, rsaControls]);

  useEffect(() => {
    if (ctrInView) ctrControls.start("visible");
    else ctrControls.start("hidden");
  }, [ctrInView, ctrControls]);

  // تعريف متغيرات الحركة للنماذج الرئيسية
  const formContainerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
    
    }
  };

  // تعريف متغيرات الحركة للعناصر الداخلية
  const formItemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1 }
    }
  };
  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    const mainContent = document.querySelector('.main-content'); // تحديد الحاوية القابلة للتمرير
  
    if (element && mainContent) {
      mainContent.scrollTo({
        top: element.offsetTop - mainContent.offsetTop, // حساب الموضع النسبي داخل الحاوية
        behavior: 'smooth',
      });
    }
  };
  // Desktop: true = sidebar visible/open, false = collapsed
  // Mobile: true = sidebar shown (overlay), false = hidden
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // SHA-1 State
  const [sha1Input, setSha1Input] = useState('');
  const [sha1Output, setSha1Output] = useState('');

  // RSA State
  const [rsaInput, setRsaInput] = useState('');
  const [rsaOutput, setRsaOutput] = useState('');
  const [rsaDecrypted, setRsaDecrypted] = useState('');
  const [rsaKeys, setRsaKeys] = useState(generateRSAKeys());

  // CTR State
  const [ctrInput, setCtrInput] = useState('');
  const [ctrKey, setCtrKey] = useState('secretkey123');
  const [ctrOutput, setCtrOutput] = useState('');
  const [ctrDecrypted, setCtrDecrypted] = useState('');

  // Form handlers
  const handleSha1Submit = async (e) => {
    e.preventDefault();
    const hash = await sha1(sha1Input);
    setSha1Output(hash);
  };

  const handleRsaSubmit = (e) => {
    e.preventDefault();
    const encrypted = rsaEncrypt(rsaInput, rsaKeys.publicKey);
    setRsaOutput(encrypted);
    setRsaDecrypted('');
  };

  const handleRsaDecrypt = (e) => {
    e.preventDefault();
    const decrypted = rsaDecrypt(rsaOutput, rsaKeys.privateKey);
    setRsaDecrypted(decrypted);
  };

  const handleCtrSubmit = (e) => {
    e.preventDefault();
    const encrypted = simulateAesCTR(ctrInput, ctrKey, true);
    setCtrOutput(encrypted);
    setCtrDecrypted('');
  };

  const handleCtrDecrypt = (e) => {
    e.preventDefault();
    const decrypted = ctrDecrypt(ctrOutput, ctrKey);
    setCtrDecrypted(decrypted);
  };

  const generateNewRsaKeys = () => {
    setRsaKeys(generateRSAKeys());
    setRsaOutput('');
    setRsaDecrypted('');
  };

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) {
        // On desktop, default to open
        setIsSidebarOpen(true);
      } else {
        // On mobile, always start hidden
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  const head1Ref = useRef(null);
  const head2Ref = useRef(null);
  const head3Ref = useRef(null);


  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
  
    // الانتظار حتى يتم تحميل DOM بالكامل
    const timer = setTimeout(() => {
      if (head1Ref.current && head2Ref.current && head3Ref.current) {
        gsap.fromTo([head1Ref.current, head3Ref.current],
          {
            opacity: 0,
            y: -100
          },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            delay:5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: head1Ref.current,
              start: "top 80%",
              toggleActions: "play none none none"
            }
          }
        );
  
        gsap.fromTo(head2Ref.current,
          { opacity: 0, y: -100 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            delay: 5.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: head2Ref.current,
              start: "top 80%",
              toggleActions: "play none none none"
            }
          }
        );
      }
    }, 200); // تأخير بسيط لضمان تحميل DOM
  
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
    
    <div className="container-1" ref={backgroundRef}>
      {/* النص المركزي */}
      {animationStage === 'initial' && (
        <div className="center-text-container">
          <h1 ref={centerTextRef} className="center-text">
            A website can't have aura
          </h1>
        </div>
      )}
      
       <div
       className='container' 
        ref={mainContentRef} 
        style={{ opacity: animationStage === 'main-content' ? 1 : 0 }}
      >
        
        <div className="main-header">
          <h2 className="head-1" ref={head1Ref}>
            crypto
          </h2>
          <h3 className="head-2" ref={head2Ref}>designed by ellol</h3>
          <h2 className="head-3" ref={head3Ref}> crypto</h2>
        </div>
        <div className="content-wrapper">
          <motion.div
            initial="offscreen"
            whileInView="onscreen"
            viewport={{ once: true, amount: 0.5 }}
            variants={parentanimate} className="parent">
            <div className="header">
              <img src={logo} alt="App Logo" className="logo" />
              <button className="toggle-btn" onClick={toggleSidebar}>
                <FontAwesomeIcon icon={isMobile && isSidebarOpen ? faTimes : faBars} />
              </button>
            </div>

            {/* Mobile overlay backdrop */}
            {isMobile && isSidebarOpen && (
              <div
                style={{
                  position: 'fixed', top: 0, left: 0,
                  width: '100%', height: '100%',
                  background: 'rgba(0,0,0,0.4)',
                  zIndex: 999
                }}
                onClick={toggleSidebar}
              />
            )}

            {/* Sidebar:
                Desktop: isSidebarOpen=true → no class (visible), isSidebarOpen=false → 'collapsed'
                Mobile:  isSidebarOpen=true → 'show',             isSidebarOpen=false → no class (hidden by default)
            */}
            <div
              className={`sidebar${
                isMobile
                  ? (isSidebarOpen ? ' show' : '')
                  : (isSidebarOpen ? '' : ' collapsed')
              }`}
              id="sidebar"
            >
              <button className="toggle-btn" onClick={toggleSidebar}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
              <a href="#about" onClick={(e) => handleNavClick(e, 'about')}>
                <FontAwesomeIcon icon={faHouse} />
                <span>About</span>
              </a>
              <a href="#sha-1" onClick={(e) => handleNavClick(e, 'sha-1')}>
                <FontAwesomeIcon icon={faShieldAlt} />
                <span>SHA-1</span>
              </a>
              <a href="#rsa" onClick={(e) => handleNavClick(e, 'rsa')}>
                <FontAwesomeIcon icon={faNetworkWired} />
                <span>RSA</span>
              </a>
              <a href="#ctr" onClick={(e) => handleNavClick(e, 'ctr')}>
                <FontAwesomeIcon icon={faBolt} />
                <span>CTR</span>
              </a>
            </div>

            <div className={`main-content${!isMobile && !isSidebarOpen ? ' collapsed' : ''}`}>
              <div className="about-section" id='about'>
                <h2>About Cryptography</h2>
                <p>Cryptocurrencies are digital assets that rely on blockchain technology to secure financial transactions and control the creation of new units.</p>
                <div className="about-features">
                  <div className="feature-card">
                    <h3><FontAwesomeIcon icon={faShieldAlt} />Security</h3>
                    <p>Cryptocurrencies use advanced encryption techniques to secure transactions and protect user identities.</p>
                  </div>

                  <div className="feature-card">
                    <h3><FontAwesomeIcon icon={faNetworkWired} />Decentralization</h3>
                    <p>Most cryptocurrencies are not subject to the control of any government or central financial institution.</p>
                  </div>

                  <div className="feature-card">
                    <h3><FontAwesomeIcon icon={faGlobe} />Global</h3>
                    <p>Cryptocurrencies can be used anywhere in the world without border restrictions.</p>
                  </div>


                </div>
              </div>

              {/* SHA-1 Form */}
              <motion.div
               id='sha-1'
        ref={sha1FormRef}
        initial="hidden"
        animate={sha1Controls}
        variants={formContainerVariants}
        className="crypto-form sha1-form"
       
      >
        <motion.h3 variants={formItemVariants}>
          <FontAwesomeIcon icon={faShieldAlt} /> SHA-1 Hash
        </motion.h3>
        
        <motion.form variants={formItemVariants} onSubmit={handleSha1Submit}>
          <motion.div className="form-group" variants={formItemVariants}>
            <label>Plain Text:</label>
            <textarea
              value={sha1Input}
              onChange={(e) => setSha1Input(e.target.value)}
              placeholder="Enter text to hash"
            />
          </motion.div>
          
          <motion.button 
            type="submit" 
            className="encrypt-btn"
            variants={formItemVariants}
          >
            Hash
          </motion.button>
          
          <motion.div 
            className="form-group output-group"
            variants={formItemVariants}
          >
            <label>SHA-1 Hash:</label>
            <div className="output">{sha1Output}</div>
          </motion.div>
        </motion.form>
      </motion.div>

      {/* RSA Form */}
      <motion.div
       id='rsa'
        ref={rsaFormRef}
        initial="hidden"
        animate={rsaControls}
        variants={formContainerVariants}
        className="crypto-form rsa-form"
       
      >
        <motion.h3 variants={formItemVariants}>
          <FontAwesomeIcon icon={faNetworkWired} /> RSA Encryption
        </motion.h3>
        
        <motion.form variants={formItemVariants} onSubmit={handleRsaSubmit}>
          <motion.div className="form-group" variants={formItemVariants}>
            <label>Plain Text:</label>
            <textarea
              value={rsaInput}
              onChange={(e) => setRsaInput(e.target.value)}
              placeholder="Enter text to encrypt"
            />
          </motion.div>
          
          <motion.div className="key-info" variants={formItemVariants}>
            <p>Public Key: e={rsaKeys.publicKey.e.toString()}, n={rsaKeys.publicKey.n.toString()}</p>
            <p>Private Key: d={rsaKeys.privateKey.d.toString()}, n={rsaKeys.privateKey.n.toString()}</p>
            <motion.button 
              type="button" 
              className="generate-key-btn" 
              onClick={generateNewRsaKeys}
              variants={formItemVariants}
            >
              Generate New Keys
            </motion.button>
          </motion.div>
          
          <motion.div className="button-group" variants={formItemVariants}>
            <button type="submit" className="encrypt-btn">
              <FontAwesomeIcon icon={faLock} /> Encrypt
            </button>
            {rsaOutput && (
              <button type="button" className="decrypt-btn" onClick={handleRsaDecrypt}>
                <FontAwesomeIcon icon={faUnlock} /> Decrypt
              </button>
            )}
          </motion.div>
          
          <motion.div className="form-group output-group" variants={formItemVariants}>
            <label>Encrypted Message:</label>
            <div className="output">{rsaOutput}</div>
          </motion.div>
          
          {rsaDecrypted && (
            <motion.div className="form-group output-group" variants={formItemVariants}>
              <label>Decrypted Message:</label>
              <div className="output decrypted">{rsaDecrypted}</div>
            </motion.div>
          )}
        </motion.form>
      </motion.div>

      {/* CTR Form */}
      <motion.div
      id='ctr'
        ref={ctrFormRef}
        initial="hidden"
        animate={ctrControls}
        variants={formContainerVariants}
        className="crypto-form ctr-form"
        
      >
        <motion.h3 variants={formItemVariants}>
          <FontAwesomeIcon icon={faBolt} /> CTR Mode Encryption
        </motion.h3>
        
        <motion.form variants={formItemVariants} onSubmit={handleCtrSubmit}>
          <motion.div className="form-group" variants={formItemVariants}>
            <label>Plain Text:</label>
            <textarea
              value={ctrInput}
              onChange={(e) => setCtrInput(e.target.value)}
              placeholder="Enter text to encrypt"
            />
          </motion.div>
          
          <motion.div className="form-group" variants={formItemVariants}>
            <label>Encryption Key:</label>
            <input
              type="text"
              value={ctrKey}
              onChange={(e) => setCtrKey(e.target.value)}
            />
          </motion.div>
          
          <motion.div className="button-group" variants={formItemVariants}>
            <button type="submit" className="encrypt-btn">
              <FontAwesomeIcon icon={faLock} /> Encrypt
            </button>
            {ctrOutput && (
              <button type="button" className="decrypt-btn" onClick={handleCtrDecrypt}>
                <FontAwesomeIcon icon={faUnlock} /> Decrypt
              </button>
            )}
          </motion.div>
          
          <motion.div className="form-group output-group" variants={formItemVariants}>
            <label>Encrypted Output (Base64):</label>
            <div className="output">{ctrOutput}</div>
          </motion.div>
          
          {ctrDecrypted && (
            <motion.div className="form-group output-group" variants={formItemVariants}>
              <label>Decrypted Message:</label>
              <div className="output decrypted">{ctrDecrypted}</div>
            </motion.div>
          )}
        </motion.form>
      </motion.div>

        </div>

        <div className="footer" >
          <span>c</span>
          <span>T</span>
          <span>r</span>
          <span>c</span>
          <span>r</span>
          <span>y</span>
          <span>p</span>
          <span>t</span>
          <span>o</span>
        </div>
      </motion.div>

      {/* Right Cards */}
      <div className="right-cards">
        <motion.div
          className="right-card rcard-1"
          initial="offscreen"
          whileInView="onscreen"
          viewport={{ once: true, amount: 0.5 }}
          variants={cardVariants}
        >
          <span>s</span>
          <span>h</span>
          <span>A</span>
          <span>-</span>
          <span>1</span>
        </motion.div>

        <motion.div
          className="right-card rcard-2"
          initial="offscreen"
          whileInView="onscreen"
          viewport={{ once: true, amount: 0.5 }}
          variants={cardVariants2}
          transition={{ delay: 0.2 }}
        >
          <span>R</span>
          <span>S</span>
          <span>A</span>
          <span>c</span>
          <span>r</span>
          <span>y</span>
          <span>t</span>
          <span>o</span>
        </motion.div>
      </div>
    </div >
      <MainFooter />
      </div >
      </div>

    </>
  );
}

export default App;