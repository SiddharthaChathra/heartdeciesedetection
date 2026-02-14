import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// --- Updated Info Data (Detailed Medical Context) ---
const infoData = {
    Age: "The patient's age in years.",
    Sex: "The biological sex of the patient. (M = Male, F = Female)",
    ChestPainType: "• TA (Typical Angina): Classic heart-related pain.\n• ATA (Atypical Angina): Suspicious but not classic.\n• NAP (Non-Anginal Pain): Likely muscle/stomach issues.\n• ASY (Asymptomatic): No pain (Serious 'silent' indicator).",
    RestingBP: "Resting blood pressure (mm Hg).\n• Ideal: ~120/80.\n• Hypertension: >130-140.",
    Cholesterol: "Serum cholesterol (mg/dl).\nHigher levels are a significant risk factor.",
    FastingBS: "Is fasting blood sugar > 120 mg/dl?\n• 1 (True): Suggests Diabetes.\n• 0 (False): Normal.",
    RestingECG: "• Normal: Healthy pattern.\n• ST: ST-T wave abnormality (minor issues).\n• LVH: Left Ventricular Hypertrophy (thickening of heart muscle).",
    MaxHR: "Highest heart rate during exercise (bpm).\nLower max rates can indicate heart weakness.",
    ExerciseAngina: "Did chest pain occur during exercise?\n• Yes: Strong indicator of heart issues.\n• No: No pain.",
    Oldpeak: "ST depression induced by exercise relative to rest.\nHigher values (e.g., 2.0+) mean the heart is struggling for oxygen.",
    ST_Slope: "• Up: Healthy response.\n• Flat: Ischemia (Lack of blood flow).\n• Down: Sign of severe heart disease."
};

// --- Reusable Component (Kept OUTSIDE to fix focus bug) ---
const InputGroup = ({ label, name, value, onChange, activeInfo, setActiveInfo, type = "number", options = null, rangeText = "" }) => (
    <div className="flex flex-col relative">
        <div className="flex justify-between items-center mb-1">
            <label className="text-gray-300 font-medium">
                {label} <span className="text-gray-500 text-xs">{rangeText}</span>
            </label>
            
            {/* Info Icon */}
            <div 
                className="relative cursor-pointer text-cyan-400 hover:text-cyan-300"
                onMouseEnter={() => setActiveInfo(name)}
                onMouseLeave={() => setActiveInfo(null)}
            >
                ⓘ
                {/* Tooltip (Widened to w-96 for longer text) */}
                <AnimatePresence>
                    {activeInfo === name && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="absolute right-0 bottom-6 w-96 p-4 bg-slate-700 text-white text-xs leading-relaxed rounded-xl shadow-xl border border-slate-600 z-50 pointer-events-none whitespace-pre-wrap"
                        >
                            {infoData[name]}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>

        {options ? (
            // Dropdown Select
            <select 
                name={name} 
                value={value} 
                onChange={onChange}
                className="p-3 bg-slate-900 border border-slate-700 rounded-lg focus:border-cyan-500 outline-none text-white appearance-none"
            >
                {options.map(opt => (
                    <option key={opt.val} value={opt.val}>{opt.label}</option>
                ))}
            </select>
        ) : (
            // Text Input (No Arrows)
            <input 
                type={type} 
                name={name} 
                value={value} 
                onChange={onChange}
                className="p-3 bg-slate-900 border border-slate-700 rounded-lg focus:border-cyan-500 outline-none text-white no-arrow"
            />
        )}
    </div>
);

// --- Main Page Component ---
const InputPage = () => {
    const navigate = useNavigate();
    
    // State stores STRINGS for Dropdowns, Numbers for others
    const [formData, setFormData] = useState({
        Age: '', 
        Sex: 'M', 
        ChestPainType: 'ASY', 
        RestingBP: '', 
        Cholesterol: '', 
        FastingBS: '0', 
        RestingECG: 'Normal', 
        MaxHR: '', 
        ExerciseAngina: 'N', 
        Oldpeak: '', 
        ST_Slope: 'Flat'
    });

    const [activeInfo, setActiveInfo] = useState(null); 

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handlePredict = async () => {
        // Validation: Ensure required fields are not empty
        const required = ['Age', 'RestingBP', 'Cholesterol', 'MaxHR', 'Oldpeak'];
        for (let field of required) {
            if (formData[field] === '') {
                alert(`Please enter a value for ${field}`);
                return;
            }
        }

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5000/api/predict', 
                { features: formData }, 
                { headers: { Authorization: token } }
            );
            navigate('/predict', { state: { result: res.data } });
        } catch (err) { 
            console.error(err);
            alert("Prediction Failed. Check inputs.");
        }
    };

    return (
        <motion.div 
            initial={{ x: '100vw' }} animate={{ x: 0 }} exit={{ x: '-100vw' }} transition={{ type: 'spring', stiffness: 50 }}
            className="min-h-screen bg-slate-900 p-8 pb-20"
        >
            <style>{`
                /* Hide Number Arrows */
                .no-arrow::-webkit-outer-spin-button,
                .no-arrow::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
                .no-arrow {
                    -moz-appearance: textfield;
                }
            `}</style>

            <button onClick={() => navigate(-1)} className="mb-6 px-4 py-2 bg-slate-700 rounded hover:bg-slate-600 text-white">← Back</button>
            
            <div className="max-w-4xl mx-auto bg-slate-800 p-8 rounded-2xl shadow-2xl border border-cyan-500/30">
                <h2 className="text-3xl font-bold text-cyan-400 mb-8 text-center">Patient Vitals</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* 1. Age */}
                    <InputGroup 
                        name="Age" label="Age" 
                        value={formData.Age} onChange={handleChange} 
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                    />
                    
                    {/* 2. Sex */}
                    <InputGroup 
                        name="Sex" label="Sex" 
                        value={formData.Sex} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                        options={[
                            { val: 'M', label: 'Male' },
                            { val: 'F', label: 'Female' }
                        ]} 
                    />

                    {/* 3. Chest Pain */}
                    <InputGroup 
                        name="ChestPainType" label="Chest Pain Type" 
                        value={formData.ChestPainType} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                        options={[
                            { val: 'TA', label: 'Typical Angina' },
                            { val: 'ATA', label: 'Atypical Angina' },
                            { val: 'NAP', label: 'Non-Anginal Pain' },
                            { val: 'ASY', label: 'Asymptomatic' }
                        ]} 
                    />

                    {/* 4. Resting BP */}
                    <InputGroup 
                        name="RestingBP" label="Resting BP" rangeText="(90-200)"
                        value={formData.RestingBP} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                    />

                    {/* 5. Cholesterol */}
                    <InputGroup 
                        name="Cholesterol" label="Cholesterol" rangeText="(100-600)"
                        value={formData.Cholesterol} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                    />

                    {/* 6. Fasting BS */}
                    <InputGroup 
                        name="FastingBS" label="Fasting Blood Sugar" 
                        value={formData.FastingBS} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                        options={[
                            { val: '0', label: 'Normal (<= 120 mg/dl)' },
                            { val: '1', label: 'High (> 120 mg/dl)' }
                        ]} 
                    />

                    {/* 7. Resting ECG */}
                    <InputGroup 
                        name="RestingECG" label="Resting ECG" 
                        value={formData.RestingECG} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                        options={[
                            { val: 'Normal', label: 'Normal' },
                            { val: 'ST', label: 'ST-T Wave Abnormality' },
                            { val: 'LVH', label: 'Left Ventricular Hypertrophy' }
                        ]} 
                    />

                    {/* 8. Max HR */}
                    <InputGroup 
                        name="MaxHR" label="Max Heart Rate" rangeText="(60-202)"
                        value={formData.MaxHR} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                    />

                    {/* 9. Exercise Angina */}
                    <InputGroup 
                        name="ExerciseAngina" label="Exercise Induced Angina" 
                        value={formData.ExerciseAngina} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                        options={[
                            { val: 'Y', label: 'Yes' },
                            { val: 'N', label: 'No' }
                        ]} 
                    />

                    {/* 10. Oldpeak */}
                    <InputGroup 
                        name="Oldpeak" label="Oldpeak" type="number" rangeText="(0-6.2)"
                        value={formData.Oldpeak} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                    />

                    {/* 11. ST Slope */}
                    <InputGroup 
                        name="ST_Slope" label="ST Slope" 
                        value={formData.ST_Slope} onChange={handleChange}
                        activeInfo={activeInfo} setActiveInfo={setActiveInfo}
                        options={[
                            { val: 'Up', label: 'Up' },
                            { val: 'Flat', label: 'Flat' },
                            { val: 'Down', label: 'Down' }
                        ]} 
                    />
                </div>

                <button 
                    onClick={handlePredict}
                    className="w-full mt-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-bold text-xl text-white hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition"
                >
                    Analyze Heart Health
                </button>
            </div>
        </motion.div>
    );
};
export default InputPage;