import React from 'react';
import { Filter, X } from 'lucide-react';

const VendorFilterSidebar = ({ filters, setFilters, isOpen, onClose }) => {
    const categories = ['IT Services', 'Logistics', 'Raw Materials', 'Office Supplies', 'Manufacturing'];
    const riskLevels = ['Low', 'Medium', 'High', 'Critical'];

    const handleCategoryChange = (category) => {
        const newCategories = filters.categories.includes(category)
            ? filters.categories.filter(c => c !== category)
            : [...filters.categories, category];
        setFilters({ ...filters, categories: newCategories });
    };

    const handleRiskChange = (risk) => {
        const newRisks = filters.riskLevels.includes(risk)
            ? filters.riskLevels.filter(r => r !== risk)
            : [...filters.riskLevels, risk];
        setFilters({ ...filters, riskLevels: newRisks });
    };

    return (
        <div className={`fixed inset-y-0 right-0 w-80 bg-[#0a0a0a] border-l border-white/10 transform transition-transform duration-300 z-50 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="p-6 h-full overflow-y-auto">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Filter size={20} className="text-blue-400" /> Filters
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {/* Categories */}
                <div className="mb-8">
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Categories</h4>
                    <div className="space-y-3">
                        {categories.map(category => (
                            <label key={category} className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${filters.categories.includes(category) ? 'bg-blue-500 border-blue-500' : 'border-gray-600 group-hover:border-gray-400'}`}>
                                    {filters.categories.includes(category) && <X size={14} className="text-white" />}
                                </div>
                                <span className={`text-sm ${filters.categories.includes(category) ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>
                                    {category}
                                </span>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={filters.categories.includes(category)}
                                    onChange={() => handleCategoryChange(category)}
                                />
                            </label>
                        ))}
                    </div>
                </div>

                {/* Risk Level */}
                <div className="mb-8">
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Risk Level</h4>
                    <div className="space-y-3">
                        {riskLevels.map(risk => (
                            <label key={risk} className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${filters.riskLevels.includes(risk) ? 'bg-blue-500 border-blue-500' : 'border-gray-600 group-hover:border-gray-400'}`}>
                                    {filters.riskLevels.includes(risk) && <X size={14} className="text-white" />}
                                </div>
                                <span className={`text-sm ${filters.riskLevels.includes(risk) ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'}`}>
                                    {risk} Risk
                                </span>
                                <input
                                    type="checkbox"
                                    className="hidden"
                                    checked={filters.riskLevels.includes(risk)}
                                    onChange={() => handleRiskChange(risk)}
                                />
                            </label>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="pt-6 border-t border-white/10">
                    <button
                        onClick={() => setFilters({ categories: [], riskLevels: [] })}
                        className="w-full py-3 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-all mb-3 font-medium"
                    >
                        Reset Filters
                    </button>
                    <button
                        onClick={onClose}
                        className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-all shadow-lg shadow-blue-600/20"
                    >
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VendorFilterSidebar;
