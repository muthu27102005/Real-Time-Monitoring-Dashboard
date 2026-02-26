import React from 'react';

const Dashboard: React.FC = () => {
    return (
        <main className="main">
            <div className="container-cards">
                <div className="card">
                    <div className="title">Water Consumption</div>
                    <div className="value">245.3 L/min</div>
                </div>
                <div className="card">
                    <div className="title">Energy Consumption</div>
                    <div className="value">156.8 kW</div>
                </div>
                <div className="card">
                    <div className="title">Cooling Temp</div>
                    <div className="value">48.5 °C</div>
                </div>
                <div className="card">
                    <div className="title">System Pressure</div>
                    <div className="value">3.2 bar</div>
                </div>
            </div>

            <div className="card chart-card">
                <div className="title">System Overview (24h)</div>
                <div style={{height:240,background:'linear-gradient(90deg,#f8fafc,#ffffff)',borderRadius:8}} />
            </div>
        </main>
    );
};

export default Dashboard;