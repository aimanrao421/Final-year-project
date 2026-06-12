import { useEffect } from "react";
import { Link } from "react-router-dom";

const css = `
  .footer {
    margin-top: 30px;
    border-top: 1px solid #eee;
    background: #0f0f0f;
    color: #fff;
    font-family: 'Poppins', sans-serif;
  }
  .footer-inner {
    max-width: 1100px;
    margin: 0 auto;
    padding: 30px 16px;
    display: grid;
    grid-template-columns: 1.5fr 1fr 1fr;
    gap: 30px;
  }
  .footer h3, .footer h4 { margin: 0 0 15px; color: #f97316; }
  .footer .muted { opacity: .75; font-size: 14px; margin-bottom: 8px; display: block; }
  .footer-links { display: grid; gap: 10px; }
  .footer a { color: #fff; text-decoration: none; opacity: .85; transition: 0.3s; }
  .footer a:hover { opacity: 1; color: #f97316; }
  .footer-bottom {
    border-top: 1px solid rgba(255,255,255,.1);
    text-align: center;
    padding: 15px 16px;
    opacity: .7;
    font-size: 13px;
  }
  @media (max-width: 820px) {
    .footer-inner { grid-template-columns: 1fr; text-align: center; }
  }
`;

function injectStyleOnce(id: string, cssText: string) {
  if (document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  style.innerHTML = cssText;
  document.head.appendChild(style);
}

const Footer = () => {
  useEffect(() => {
    injectStyleOnce("paris-footer-css", css);
  }, []);

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <h3>Parisa Salon</h3>
          <p className="muted" style={{ marginBottom: "20px" }}>
            Salon at your doorstep. Professional beauty services with trusted staff.
          </p>
          <div className="muted" style={{ marginBottom: "10px" }}>
            <strong>Phone:</strong> 032086704437
          </div>
          <div className="muted">
            <strong>Email:</strong> aimanrao421@gmail.com
          </div>
        </div>

        <div>
          <h4>Quick Links</h4>
          <div className="footer-links">
            <Link to="/services">All Services</Link>
            <Link to="/offers">Latest Offers</Link>
            <Link to="/products">Beauty Products</Link>
            <Link to="/contact">Contact Support</Link>
          </div>
        </div>

        <div>
          <h4>Popular Services</h4>
          <div className="footer-links">
            <span className="muted">Facial</span>
            <span className="muted">Makeup</span>
            <span className="muted">Hair Styling</span>
            <span className="muted">Nails</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Parisa Salon. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
