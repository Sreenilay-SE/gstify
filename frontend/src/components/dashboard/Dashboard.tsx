import { useEffect, useState } from 'react';
import axios from 'axios';
import OverviewCards from './OverviewCards';
import GraphVizD3 from './GraphVizD3';
import VendorTable from './VendorTable';
import AuditTrail from './AuditTrail';

function Dashboard() {
    const [data, setData] = useState({ summary: null, details: [] });
    const [graphData, setGraphData] = useState({ nodes: [], links: [] });
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [reconRes, graphRes, vendorRes] = await Promise.all([
                axios.get('/api/reconcile'),
                axios.get('/api/graph'),
                axios.get('/api/vendors')
            ]);
            setData(reconRes.data);
            setGraphData(graphRes.data);
            setVendors(vendorRes.data);
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <OverviewCards summary={data.summary} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[500px]">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                        <h3 className="font-semibold text-slate-800">Knowledge Graph Topology</h3>
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">{graphData.nodes.length} Nodes</span>
                    </div>
                    <div className="flex-1 bg-slate-50/50">
                        <GraphVizD3
                            data={graphData}
                            reconciliationDetails={data.details}
                            onNodeClick={(node) => {
                                if (node.label === 'Invoice') {
                                    const detail = data.details.find((d: any) => d.invoice_id === node.id);
                                    if (detail) setSelectedInvoice(detail);
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[500px]">
                    <div className="p-4 border-b border-slate-100 bg-slate-50">
                        <h3 className="font-semibold text-slate-800">Intelligent Audit Trail</h3>
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto">
                        {selectedInvoice ? (
                            <AuditTrail detail={selectedInvoice} />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm">
                                <p>Select an Invoice node in the graph</p>
                                <p>to view its audit trail.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50">
                    <h3 className="font-semibold text-slate-800">Vendor Compliance Risk</h3>
                </div>
                <VendorTable vendors={vendors} />
            </div>

        </div>
    );
}

export default Dashboard;
