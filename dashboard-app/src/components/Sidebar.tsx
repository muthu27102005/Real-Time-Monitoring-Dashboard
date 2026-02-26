import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar: React.FC = () => {
    return (
        <aside className="sidebar">
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
                <div style={{width:44,height:44,background:'#eef2ff',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',color:'#4338ca',fontWeight:700}}>TI</div>
                <div>
                    <div style={{fontWeight:700}}>Tn-Impact</div>
                    <div style={{fontSize:12,color:'var(--muted)'}}>Monitoring</div>
                </div>
            </div>
            <nav>
                <ul className="nav-list">
                    <li><Link to="/">📊 Overview</Link></li>
                    <li><Link to="/water">💧 Water</Link></li>
                    <li><Link to="/energy">⚡ Energy</Link></li>
                    <li><Link to="/settings">⚙️ Settings</Link></li>
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;