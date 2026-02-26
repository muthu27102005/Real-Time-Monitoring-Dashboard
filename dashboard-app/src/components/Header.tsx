import React from 'react';
import { Link } from 'react-router-dom';

const Header: React.FC = () => {
    return (
        <div className="app-header">
            <div className="brand">Tn-Impact</div>
            <div className="header-search">
                <input aria-label="Search" placeholder="Search metrics, devices..." style={{padding:'8px 12px',borderRadius:10,border:'1px solid rgba(15,23,42,0.06)'}} />
            </div>
            <div className="header-nav">
                <Link to="/" className="btn">Home</Link>
                <Link to="/settings" className="btn">Settings</Link>
                <button className="btn primary">Sign in</button>
            </div>
        </div>
    );
};

export default Header;