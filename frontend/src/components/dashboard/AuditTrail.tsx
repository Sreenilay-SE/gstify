import { AlertCircle, CheckCircle2, AlertTriangle, FileText, Link as LinkIcon } from 'lucide-react';

function AuditTrail({ detail }: { detail: any }) {
    if (!detail) return null;

    const isValid = detail.validation_status === 'Valid';
    const riskColor = detail.risk_level === 'Critical' ? 'text-red-600 bg-red-50 border-red-200' :
        detail.risk_level === 'High' ? 'text-orange-600 bg-orange-50 border-orange-200' :
            'text-yellow-600 bg-yellow-50 border-yellow-200';

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                        <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-800 text-sm">Invoice Analysis</h4>
                        <span className="text-xs text-slate-500 font-mono">{detail.invoice_id}</span>
                    </div>
                </div>
                {isValid ? (
                    <span className="flex items-center space-x-1 text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded-md">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Compliant</span>
                    </span>
                ) : (
                    <span className={`flex items-center space-x-1 text-xs font-semibold px-2 py-1 border rounded-md ${riskColor}`}>
                        <AlertTriangle className="w-3 h-3" />
                        <span>{detail.risk_level} Risk</span>
                    </span>
                )}
            </div>

            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                <h5 className="text-xs font-semibold uppercase text-slate-500 mb-2">AI Explainability</h5>
                <p className="text-sm text-slate-700 leading-relaxed">
                    {detail.explanation}
                </p>
            </div>

            {!isValid && detail.mismatches && detail.mismatches.length > 0 && (
                <div>
                    <h5 className="text-xs font-semibold uppercase text-slate-500 mb-2 mt-4">Detected Anomalies</h5>
                    <ul className="space-y-2">
                        {detail.mismatches.map((m: string, i: number) => (
                            <li key={i} className="flex items-start space-x-2 text-sm bg-red-50/50 p-2 rounded-md border border-red-100">
                                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                <span className="text-slate-700 font-medium">{m.replace(/_/g, ' ')}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {!isValid && detail.potential_leakage > 0 && (
                <div className="mt-4 p-3 bg-slate-800 text-white rounded-lg flex justify-between items-center shadow-sm">
                    <span className="text-sm font-medium text-slate-300">Potential ITC Leakage</span>
                    <span className="font-bold">₹{detail.potential_leakage.toLocaleString('en-IN')}</span>
                </div>
            )}

            {detail.blockchain_hash && (
                <div className="mt-4 p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg shadow-sm">
                    <div className="flex items-center space-x-2 mb-1">
                        <LinkIcon className="w-4 h-4 text-indigo-500" />
                        <span className="text-xs font-semibold uppercase text-indigo-700 tracking-wider">Blockchain Immutable Hash</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-600 break-all bg-white p-2 rounded border border-indigo-100">
                        {detail.blockchain_hash}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AuditTrail;
