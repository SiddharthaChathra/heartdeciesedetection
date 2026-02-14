import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto'; // Required for Chart.js
import axios from 'axios';

const PredictionPage = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { prediction, remedies, confidence } = state.result;
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const fetchHistory = async () => {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/history', { headers: { Authorization: token } });
            setHistory(res.data);
        };
        fetchHistory();
    }, []);

    // Graph Data
    const chartData = {
        labels: history.map((_, i) => `Checkup ${i + 1}`),
        datasets: [
            {
                label: 'Cholesterol Levels',
                data: history.map(h => h.cholesterol),
                borderColor: '#06b6d4',
                tension: 0.4
            },
            {
                label: 'Max Heart Rate',
                data: history.map(h => h.maxHR),
                borderColor: '#f43f5e',
                tension: 0.4
            }
        ]
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="min-h-screen bg-slate-900 p-6"
        >
             <button onClick={() => navigate(-1)} className="mb-4 px-4 py-2 bg-slate-700 rounded">← Back</button>
             
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
                {/* Result Section */}
                <div className={`p-8 rounded-2xl border-2 ${prediction === 1 ? 'border-red-500 bg-red-900/20' : 'border-green-500 bg-green-900/20'}`}>
                    <h1 className="text-4xl font-bold mb-2">
                        {prediction === 1 ? "⚠️ High Risk Detected" : "✅ Heart Health Normal"}
                    </h1>
                    <p className="text-xl text-gray-300">Confidence: {(confidence * 100).toFixed(1)}%</p>
                    
                    <div className="mt-8">
                        <h3 className="text-2xl font-semibold mb-4 text-cyan-300">Suggested Precautions</h3>
                        <ul className="space-y-2">
                            {remedies.map((r, i) => (
                                <li key={i} className="flex items-center gap-2">
                                    <span className="text-cyan-500">➤</span> {r}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Graph Section */}
                <div className="bg-slate-800 p-6 rounded-2xl shadow-xl">
                    <h3 className="text-xl font-bold mb-4 text-gray-300">Health History Improvement</h3>
                    {history.length > 0 ? <Line data={chartData} /> : <p>No previous history found.</p>}
                </div>
             </div>
        </motion.div>
    );
};
export default PredictionPage;