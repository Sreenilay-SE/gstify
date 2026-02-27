import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { X, UploadCloud, FileType } from 'lucide-react';

export default function UploadModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [files, setFiles] = useState<File[]>([]);
    const [uploading, setUploading] = useState(false);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            setFiles((prev) => [...prev, ...selectedFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            toast.error("Please select at least one Excel file.");
            return;
        }

        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        setUploading(true);
        try {
            await axios.post('/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success("Files successfully uploaded and processed!");
            setTimeout(() => {
                onClose();
                window.location.reload();
            }, 1500);
        } catch (error) {
            console.error(error);
            toast.error("An error occurred during upload.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
                    <h2 className="text-lg font-semibold text-slate-800">Upload Data Files</h2>
                    <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-md transition-colors text-slate-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors relative cursor-pointer">
                        <input
                            type="file"
                            multiple
                            accept=".xlsx, .xls"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <UploadCloud className="w-10 h-10 text-primary mb-3" />
                        <p className="text-sm font-medium text-slate-700">Click or drag Excel files here</p>
                        <p className="text-xs text-slate-500 mt-1">Supports Taxpayer, Invoice, GSTR1, GSTR2B, GSTR3B, EWayBill, IRN</p>
                    </div>

                    {files.length > 0 && (
                        <div className="mt-4 max-h-40 overflow-y-auto space-y-2">
                            {files.map((file, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2 border border-slate-200 rounded-md bg-white">
                                    <div className="flex items-center space-x-3 overflow-hidden">
                                        <FileType className="w-5 h-5 text-green-600 flex-shrink-0" />
                                        <span className="text-sm text-slate-700 truncate">{file.name}</span>
                                    </div>
                                    <button onClick={() => removeFile(idx)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end space-x-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpload}
                        disabled={uploading || files.length === 0}
                        className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50 flex items-center shadow-sm"
                    >
                        {uploading ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Processing...
                            </>
                        ) : "Upload & Reconcile"}
                    </button>
                </div>
            </div>
        </div>
    );
}
