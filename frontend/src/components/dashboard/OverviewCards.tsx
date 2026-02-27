import { AlertTriangle, CheckCircle, IndianRupee, FileText } from 'lucide-react';

function OverviewCards({ summary }: { summary: any }) {
    if (!summary) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Invoices</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">{summary.total_invoices}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-blue-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Mismatches</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">{summary.total_mismatches}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-orange-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Critical Breaks</p>
                        <p className="text-3xl font-bold text-red-600 mt-2">{summary.critical_mismatches}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Potential ITC Leakage</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">
                            ₹{summary.total_potential_leakage.toLocaleString('en-IN')}
                        </p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
                        <IndianRupee className="w-6 h-6 text-green-600" />
                    </div>
                </div>
            </div>

        </div>
    );
}

export default OverviewCards;
