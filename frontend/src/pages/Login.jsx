import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', mobile: '', email: '', password: '', confirmPassword: ''
    });
    const [showSuccess, setShowSuccess] = useState(false); // Pop-up state
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Frontend Password Check
        if (!isLogin && formData.password !== formData.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        const endpoint = isLogin ? '/api/login' : '/api/register';
        const url = "http://localhost:5000" + endpoint;

        try {
            const res = await axios.post(url, formData);
            
            if (isLogin) {
                localStorage.setItem('token', res.data.token);
                navigate('/welcome');
            } else {
                // Show Success Popup
                setShowSuccess(true);
                // Switch to login after 2 seconds
                setTimeout(() => {
                    setShowSuccess(false);
                    setIsLogin(true);
                }, 2500);
            }
        } catch (err) {
            alert(err.response ? err.response.data : "Connection Error");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 relative">
            
            {/* Success Popup */}
            <AnimatePresence>
                {showSuccess && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                    >
                        <div className="bg-white p-8 rounded-2xl shadow-2xl text-center">
                            <div className="text-6xl mb-4">🎉</div>
                            <h2 className="text-2xl font-bold text-slate-800">Account Created!</h2>
                            <p className="text-gray-500">Redirecting to login...</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div 
                layout
                className="relative z-10 p-8 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-[450px]"
            >
                <h2 className="text-3xl font-bold mb-6 text-center text-cyan-400">CardioAI</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div className="grid grid-cols-2 gap-4">
                            <input name="firstName" placeholder="First Name" onChange={handleChange} required className="input-style" />
                            <input name="lastName" placeholder="Last Name" onChange={handleChange} required className="input-style" />
                        </div>
                    )}
                    
                    {!isLogin && (
                        <input name="mobile" placeholder="Mobile Number" type="tel" onChange={handleChange} required className="input-style" />
                    )}

                    <input name="email" placeholder="Email" type="email" onChange={handleChange} required className="input-style" />
                    <input name="password" placeholder="Password" type="password" onChange={handleChange} required className="input-style" />
                    
                    {!isLogin && (
                        <input name="confirmPassword" placeholder="Confirm Password" type="password" onChange={handleChange} required className="input-style" />
                    )}

                    <button type="submit" className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold transition transform hover:scale-105">
                        {isLogin ? 'Sign In' : 'Register'}
                    </button>
                </form>

                <p className="mt-4 text-center cursor-pointer text-gray-400 hover:text-white" onClick={() => setIsLogin(!isLogin)}>
                    {isLogin ? "New here? Create Account" : "Already have an account? Login"}
                </p>
            </motion.div>

            {/* Helper CSS for inputs */}
            <style>{`
                .input-style {
                    width: 100%;
                    padding: 12px;
                    background: #0f172a;
                    color: white;
                    border: 1px solid #334155;
                    border-radius: 8px;
                    outline: none;
                }
                .input-style:focus {
                    border-color: #06b6d4;
                    box-shadow: 0 0 0 2px rgba(6,182,212,0.2);
                }
            `}</style>
        </div>
    );
};
export default Login;