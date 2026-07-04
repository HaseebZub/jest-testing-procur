import React, { useState } from 'react';
import { X, FileText, Eye, Download } from 'lucide-react';

const VendorNotesModal = ({ isOpen, onClose, vendor }) => {
    const [notes, setNotes] = useState('');
    const [notesList, setNotesList] = useState([
        { id: 1, date: '2024-02-10', author: 'John Doe', note: 'Vendor provided excellent service on last order.' },
        { id: 2, date: '2024-02-05', author: 'Jane Smith', note: 'Negotiated 5% discount on bulk orders.' }
    ]);

    const handleAddNote = () => {
        if (notes.trim()) {
            const newNote = {
                id: notesList.length + 1,
                date: new Date().toISOString().split('T')[0],
                author: 'Current User',
                note: notes
            };
            setNotesList([newNote, ...notesList]);
            setNotes('');
        }
    };

    if (!isOpen || !vendor) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-2xl max-h-[80vh] overflow-hidden animate-in fade-in zoom-in duration-300">
                {/* Header */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                                <FileText size={24} className="text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Vendor Notes</h3>
                                <p className="text-sm text-gray-400">{vendor.name}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(80vh-200px)]">
                    {/* Add Note */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-400 mb-2">Add New Note</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 min-h-[100px]"
                            placeholder="Enter your note here..."
                        />
                        <button
                            onClick={handleAddNote}
                            className="mt-3 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-all font-medium"
                        >
                            Add Note
                        </button>
                    </div>

                    {/* Notes List */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-bold text-gray-400 uppercase">Previous Notes</h4>
                        {notesList.map((note) => (
                            <div key={note.id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-bold text-white">{note.author}</span>
                                    <span className="text-xs text-gray-500">{note.date}</span>
                                </div>
                                <p className="text-sm text-gray-300">{note.note}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10">
                    <button onClick={onClose} className="w-full px-4 py-2 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VendorNotesModal;
