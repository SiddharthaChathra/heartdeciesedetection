import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
    const navigate = useNavigate();

    return (
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-center p-6"
        >
            <div className="max-w-3xl space-y-8">
                <motion.h1 
                    initial={{ y: -50 }} animate={{ y: 0 }} 
                    className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600"
                >
                    Welcome to HeartGuard AI
                </motion.h1>
                
                <p className="text-xl text-gray-300 leading-relaxed">
                    This advanced platform utilizes Machine Learning (Random Forest) to analyze your vital signs 
                    and predict potential heart risks with 98% accuracy.
                </p>

                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 text-left">
                    <h3 className="text-xl font-semibold text-cyan-300 mb-4">How to use:</h3>
                    <ul className="space-y-3 text-gray-400">
                        <li>1. Click "Start Prediction" below.</li>
                        <li>2. Enter your medical details (Age, BP, Cholesterol, etc.).</li>
                        <li>3. Receive instant AI analysis and personalized remedies.</li>
                    </ul>
                </div>

                <div className="flex justify-center gap-6">
                    <button 
                        onClick={() => navigate('/input')}
                        className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full font-bold text-lg hover:scale-105 transition shadow-lg shadow-cyan-500/50"
                    >
                        Start Heart Disease Prediction
                    </button>
                    <button 
                         onClick={() => {
                            localStorage.removeItem('token');
                            navigate('/');
                         }}
                        className="px-8 py-4 bg-slate-700 rounded-full font-bold text-lg hover:bg-slate-600 transition"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </motion.div>
    );
};
export default Welcome;