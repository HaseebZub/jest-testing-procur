// import React, { useState } from 'react';
// import {
//     ArrowRight,
//     ArrowLeft,
//     Save,
//     X,
//     Plus,
//     Trash2,
//     Calendar,
//     FileText,
//     Package,
//     CheckCircle
// } from 'lucide-react';

// export default function RFQCreationWizard({ onComplete, onCancel }) {
//     const [step, setStep] = useState(1);
//     const [formData, setFormData] = useState({
//         title: '',
//         dueDate: '',
//         priority: 'Medium',
//         description: '',
//         items: [
//             { id: 1, name: '', quantity: 1, unit: 'pcs', targetPrice: '' }
//         ]
//     });

//     console.log('RFQCreationWizard rendered - Step:', step);

//     const updateFormData = (field, value) => {
//         setFormData(prev => ({ ...prev, [field]: value }));
//     };

//     const updateItem = (id, field, value) => {
//         setFormData(prev => ({
//             ...prev,
//             items: prev.items.map(item =>
//                 item.id === id ? { ...item, [field]: value } : item
//             )
//         }));
//     };

//     const addItem = () => {
//         setFormData(prev => ({
//             ...prev,
//             items: [
//                 ...prev.items,
//                 { id: Date.now(), name: '', quantity: 1, unit: 'pcs', targetPrice: '' }
//             ]
//         }));
//     };

//     const removeItem = (id) => {
//         if (formData.items.length === 1) return;
//         setFormData(prev => ({
//             ...prev,
//             items: prev.items.filter(item => item.id !== id)
//         }));
//     };

//     const handleNext = () => {
//         if (step < 3) setStep(step + 1);
//     };

//     const handleBack = () => {
//         if (step > 1) setStep(step - 1);
//     };

//     const handleSubmit = () => {
//         // Add timestamp and ID
//         const finalData = {
//             ...formData,
//             id: `RFQ-${Math.floor(Math.random() * 10000)}`,
//             createdAt: new Date().toISOString(),
//             status: 'Open'
//         };
//         onComplete(finalData);
//     };

//     return (
//         <div className="glass-card p-6 animate-in fade-in zoom-in duration-300" style={{ 
//             backgroundColor: '#1a1a2e', 
//             border: '2px solid #3b82f6',
//             borderRadius: '16px',
//             boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)',
//             minHeight: '600px'
//         }}>
//             {/* Header */}
//             <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
//                 <div>
//                     <h2 className="text-2xl font-bold text-white" style={{ color: '#ffffff' }}>Create New RFQ</h2>
//                     <p className="text-gray-400 text-sm" style={{ color: '#9ca3af' }}>Step {step} of 3</p>
//                 </div>
//                 <button onClick={onCancel} className="text-gray-400 hover:text-white transition-colors">
//                     <X size={24} />
//                 </button>
//             </div>

//             {/* Progress Steps */}
//             <div className="flex items-center justify-center mb-8">
//                 <div className={`flex items-center ${step >= 1 ? 'text-blue-400' : 'text-gray-600'}`} style={{ color: step >= 1 ? '#3b82f6' : '#6b7280' }}>
//                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 1 ? 'border-blue-400 bg-blue-400/20' : 'border-gray-600'}`} style={{ borderColor: step >= 1 ? '#3b82f6' : '#6b7280', backgroundColor: step >= 1 ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: '#ffffff' }}>1</div>
//                     <span className="ml-2 font-medium">Details</span>
//                 </div>
//                 <div className={`w-16 h-0.5 mx-4 ${step >= 2 ? 'bg-blue-400' : 'bg-gray-700'}`} style={{ backgroundColor: step >= 2 ? '#3b82f6' : '#374151' }} />
//                 <div className={`flex items-center ${step >= 2 ? 'text-blue-400' : 'text-gray-600'}`} style={{ color: step >= 2 ? '#3b82f6' : '#6b7280' }}>
//                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 2 ? 'border-blue-400 bg-blue-400/20' : 'border-gray-600'}`} style={{ borderColor: step >= 2 ? '#3b82f6' : '#6b7280', backgroundColor: step >= 2 ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: '#ffffff' }}>2</div>
//                     <span className="ml-2 font-medium">Items</span>
//                 </div>
//                 <div className={`w-16 h-0.5 mx-4 ${step >= 3 ? 'bg-blue-400' : 'bg-gray-700'}`} style={{ backgroundColor: step >= 3 ? '#3b82f6' : '#374151' }} />
//                 <div className={`flex items-center ${step >= 3 ? 'text-blue-400' : 'text-gray-600'}`} style={{ color: step >= 3 ? '#3b82f6' : '#6b7280' }}>
//                     <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${step >= 3 ? 'border-blue-400 bg-blue-400/20' : 'border-gray-600'}`} style={{ borderColor: step >= 3 ? '#3b82f6' : '#6b7280', backgroundColor: step >= 3 ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: '#ffffff' }}>3</div>
//                     <span className="ml-2 font-medium">Review</span>
//                 </div>
//             </div>

//             {/* Step Content */}
//             <div className="min-h-[300px]" style={{ color: '#ffffff' }}>
//                 {step === 1 && (
//                     <div className="space-y-4 animate-in slide-in-from-right duration-300">
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-400 mb-1" style={{ color: '#9ca3af' }}>RFQ Title</label>
//                                 <div className="relative">
//                                     <FileText className="absolute left-3 top-3 text-gray-500" size={18} />
//                                     <input
//                                         type="text"
//                                         className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
//                                         style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', color: '#ffffff' }}
//                                         placeholder="e.g., Q4 Office Supplies"
//                                         value={formData.title}
//                                         onChange={(e) => updateFormData('title', e.target.value)}
//                                     />
//                                 </div>
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-400 mb-1" style={{ color: '#9ca3af' }}>Due Date</label>
//                                 <div className="relative">
//                                     <Calendar className="absolute left-3 top-3 text-gray-500" size={18} />
//                                     <input
//                                         type="date"
//                                         className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
//                                         style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', color: '#ffffff', colorScheme: 'dark' }}
//                                         value={formData.dueDate}
//                                         onChange={(e) => updateFormData('dueDate', e.target.value)}
//                                     />
//                                 </div>
//                             </div>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-400 mb-1" style={{ color: '#9ca3af' }}>Priority</label>
//                             <select
//                                 className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-blue-500 transition-colors"
//                                 style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', color: '#ffffff' }}
//                                 value={formData.priority}
//                                 onChange={(e) => updateFormData('priority', e.target.value)}
//                             >
//                                 <option value="Low" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Low</option>
//                                 <option value="Medium" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Medium</option>
//                                 <option value="High" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>High</option>
//                                 <option value="Critical" style={{ backgroundColor: '#1a1a1a', color: '#ffffff' }}>Critical</option>
//                             </select>
//                         </div>
//                         <div>
//                             <label className="block text-sm font-medium text-gray-400 mb-1" style={{ color: '#9ca3af' }}>Description</label>
//                             <textarea
//                                 className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:border-blue-500 transition-colors h-32 resize-none"
//                                 style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', color: '#ffffff' }}
//                                 placeholder="Provide detailed requirements..."
//                                 value={formData.description}
//                                 onChange={(e) => updateFormData('description', e.target.value)}
//                             />
//                         </div>
//                     </div>
//                 )}

//                 {step === 2 && (
//                     <div className="space-y-4 animate-in slide-in-from-right duration-300">
//                         <div className="flex justify-between items-center mb-2">
//                             <h3 className="text-lg font-semibold text-white">Line Items</h3>
//                             <button
//                                 onClick={addItem}
//                                 className="text-sm bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-500/30 transition-colors flex items-center gap-1"
//                             >
//                                 <Plus size={16} /> Add Item
//                             </button>
//                         </div>

//                         <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
//                             {formData.items.map((item, index) => (
//                                 <div key={item.id} className="bg-white/5 border border-white/10 rounded-lg p-4 flex gap-4 items-start group">
//                                     <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
//                                         <div className="md:col-span-2">
//                                             <label className="text-xs text-gray-500 mb-1 block">Item Name</label>
//                                             <input
//                                                 type="text"
//                                                 className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
//                                                 placeholder="Item name"
//                                                 value={item.name}
//                                                 onChange={(e) => updateItem(item.id, 'name', e.target.value)}
//                                             />
//                                         </div>
//                                         <div>
//                                             <label className="text-xs text-gray-500 mb-1 block">Quantity</label>
//                                             <div className="flex">
//                                                 <input
//                                                     type="number"
//                                                     className="w-2/3 bg-black/40 border border-white/10 rounded-l px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
//                                                     value={item.quantity}
//                                                     onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
//                                                 />
//                                                 <input
//                                                     type="text"
//                                                     className="w-1/3 bg-black/40 border-y border-r border-white/10 rounded-r px-2 py-2 text-sm text-gray-400 text-center outline-none"
//                                                     value={item.unit}
//                                                     onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
//                                                 />
//                                             </div>
//                                         </div>
//                                         <div>
//                                             <label className="text-xs text-gray-500 mb-1 block">Target Price</label>
//                                             <input
//                                                 type="number"
//                                                 className="w-full bg-black/40 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
//                                                 placeholder="0.00"
//                                                 value={item.targetPrice}
//                                                 onChange={(e) => updateItem(item.id, 'targetPrice', e.target.value)}
//                                             />
//                                         </div>
//                                     </div>
//                                     <button
//                                         onClick={() => removeItem(item.id)}
//                                         className="mt-6 text-red-400/50 hover:text-red-400 transition-colors p-1"
//                                         disabled={formData.items.length === 1}
//                                     >
//                                         <Trash2 size={18} />
//                                     </button>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 )}

//                 {step === 3 && (
//                     <div className="space-y-6 animate-in slide-in-from-right duration-300">
//                         <div className="bg-white/5 border border-white/10 rounded-lg p-6">
//                             <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
//                                 <CheckCircle className="text-green-400" size={20} /> Summary
//                             </h3>

//                             <div className="grid grid-cols-2 gap-6 mb-6">
//                                 <div>
//                                     <p className="text-sm text-gray-500">Title</p>
//                                     <p className="text-white font-medium">{formData.title || 'Untitled RFQ'}</p>
//                                 </div>
//                                 <div>
//                                     <p className="text-sm text-gray-500">Due Date</p>
//                                     <p className="text-white font-medium">{formData.dueDate || 'Not set'}</p>
//                                 </div>
//                                 <div>
//                                     <p className="text-sm text-gray-500">Priority</p>
//                                     <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${formData.priority === 'High' || formData.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
//                                             formData.priority === 'Medium' ? 'bg-amber-500/20 text-amber-400' :
//                                                 'bg-blue-500/20 text-blue-400'
//                                         }`}>
//                                         {formData.priority}
//                                     </span>
//                                 </div>
//                                 <div>
//                                     <p className="text-sm text-gray-500">Total Items</p>
//                                     <p className="text-white font-medium">{formData.items.length}</p>
//                                 </div>
//                             </div>

//                             <div className="border-t border-white/10 pt-4">
//                                 <p className="text-sm text-gray-500 mb-2">Description</p>
//                                 <p className="text-gray-300 text-sm">{formData.description || 'No description provided.'}</p>
//                             </div>
//                         </div>

//                         <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 flex items-start gap-3">
//                             <Package className="text-blue-400 mt-1" size={20} />
//                             <div>
//                                 <p className="text-blue-200 font-medium text-sm">Ready to Publish?</p>
//                                 <p className="text-blue-300/70 text-xs mt-1">
//                                     Once published, this RFQ will be visible to eligible vendors. You can still edit it until the first bid is received.
//                                 </p>
//                             </div>
//                         </div>
//                     </div>
//                 )}
//             </div>

//             {/* Footer Actions */}
//             <div className="flex justify-between items-center mt-8 pt-4 border-t border-white/10" style={{ borderTopColor: 'rgba(255, 255, 255, 0.2)' }}>
//                 <button
//                     onClick={handleBack}
//                     className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${step === 1 ? 'invisible' : 'text-gray-400 hover:text-white hover:bg-white/5'
//                         }`}
//                     style={{ color: step === 1 ? 'transparent' : '#9ca3af' }}
//                 >
//                     <ArrowLeft size={16} /> Back
//                 </button>

//                 <div className="flex gap-3">
//                     <button
//                         onClick={onCancel}
//                         className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
//                         style={{ color: '#9ca3af', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
//                     >
//                         Cancel
//                     </button>
//                     {step < 3 ? (
//                         <button
//                             onClick={handleNext}
//                             className="btn-primary flex items-center gap-2"
//                             style={{ backgroundColor: '#3b82f6', color: '#ffffff', padding: '8px 24px', borderRadius: '8px', fontWeight: '600' }}
//                         >
//                             Next Step <ArrowRight size={16} />
//                         </button>
//                     ) : (
//                         <button
//                             onClick={handleSubmit}
//                             className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-lg shadow-emerald-500/20"
//                             style={{ backgroundColor: '#10b981', color: '#ffffff' }}
//                         >
//                             <Save size={16} /> Publish RFQ
//                         </button>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// }
