

function VendorTable({ vendors }: { vendors: any[] }) {
    if (!vendors || vendors.length === 0) return <div className="p-4 text-center text-slate-500">No vendor data available.</div>;

    const sortedVendors = [...vendors].sort((a, b) => a.compliance_score - b.compliance_score);

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
                <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b">
                    <tr>
                        <th className="px-6 py-4 font-medium">Vendor / GSTIN</th>
                        <th className="px-6 py-4 font-medium">Invoices Issued</th>
                        <th className="px-6 py-4 font-medium">Mismatches</th>
                        <th className="px-6 py-4 font-medium">Compliance Score</th>
                        <th className="px-6 py-4 font-medium">Risk Flag</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {sortedVendors.map((vendor, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                                <div className="font-semibold text-slate-800">{vendor.name}</div>
                                <div className="text-xs text-slate-500 font-mono mt-1">{vendor.gstin}</div>
                            </td>
                            <td className="px-6 py-4">{vendor.invoices_issued}</td>
                            <td className="px-6 py-4 font-medium">{vendor.mismatches}</td>
                            <td className="px-6 py-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-full bg-slate-200 rounded-full h-2">
                                        <div
                                            className={`h-2 rounded-full ${vendor.compliance_score < 50 ? 'bg-red-500'
                                                : vendor.compliance_score < 80 ? 'bg-orange-500'
                                                    : 'bg-green-500'
                                                }`}
                                            style={{ width: `${vendor.compliance_score}%` }}>
                                        </div>
                                    </div>
                                    <span className="text-xs font-bold">{Math.round(vendor.compliance_score)}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-md ${vendor.risk_flag === 'High Risk' ? 'bg-red-100 text-red-700'
                                    : vendor.risk_flag === 'Medium Risk' ? 'bg-orange-100 text-orange-700'
                                        : 'bg-green-100 text-green-700'
                                    }`}>
                                    {vendor.risk_flag}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default VendorTable;
