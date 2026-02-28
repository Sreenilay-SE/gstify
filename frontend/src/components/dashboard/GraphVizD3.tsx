import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface GraphVizProps {
    data: {
        nodes: any[];
        links: any[];
    };
    reconciliationDetails?: any[];
    onNodeClick: (node: any) => void;
}

const GraphVizD3: React.FC<GraphVizProps> = ({ data, reconciliationDetails, onNodeClick }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current || !data.nodes.length) return;

        // Clear previous SVG
        d3.select(containerRef.current).selectAll('*').remove();

        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;

        const svg = d3.select(containerRef.current)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%')
            .call(d3.zoom().on('zoom', (e) => {
                g.attr('transform', e.transform);
            }) as any)
            .append('g');

        // Create copy of data for d3 mutation
        const nodes = data.nodes.map(d => ({ ...d }));
        const links = data.links.map(d => ({ ...d }));

        const simulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id((d: any) => d.id).distance(100))
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collide', d3.forceCollide().radius(30));

        const g = svg.append('g');

        // Create lookup for invoice details
        const invoiceDetails = new Map();
        if (reconciliationDetails) {
            reconciliationDetails.forEach(d => invoiceDetails.set(d.invoice_id, d));
        }

        const getLinkColor = (d: any) => {
            const rel = d.relationship;
            const sourceId = typeof d.source === 'object' ? d.source.id : d.source;
            const targetId = typeof d.target === 'object' ? d.target.id : d.target;

            let invId = null;
            if (rel === 'HAS_IRN' || rel === 'REPORTED_IN' || rel === 'CLAIMED_IN' || rel === 'LINKED_TO') {
                invId = sourceId;
            } else if (rel === 'ISSUES' || rel === 'RECEIVES') {
                invId = targetId;
            }

            if (invId) {
                const detail = invoiceDetails.get(invId);
                if (detail && detail.validation_status === 'Flagged') {
                    const m = detail.mismatches || [];
                    if (rel === 'HAS_IRN' && m.includes('FAKE_IRN')) return '#EF4444'; // Red
                    if (rel === 'REPORTED_IN' && (m.includes('MISSING_GSTR1') || m.includes('GSTR1_SHORT_REPORTED'))) return '#EF4444';
                    if (rel === 'CLAIMED_IN' && m.includes('EXCESS_ITC_CLAIMED')) return '#EF4444';
                    if (rel === 'LINKED_TO' && m.includes('INVALID_EWAYBILL')) return '#EF4444';
                }

                // If it's related to an invoice but hasn't failed a specific check above, and we have recon details, color it green
                if (invoiceDetails.size > 0) {
                    return '#22C55E'; // Green
                }
            }

            // Also color FILED relationship (GSTR3B)
            if (rel === 'FILED') {
                return '#22C55E';
            }

            return '#94A3B8'; // Fallback Gray
        };

        const getLinkDash = (d: any) => {
            return getLinkColor(d) === '#EF4444' ? '5,5' : 'none';
        };

        // Links
        const link = g.append('g')
            .attr('stroke-opacity', 0.6)
            .selectAll('line')
            .data(links)
            .join('line')
            .attr('stroke', getLinkColor)
            .attr('stroke-width', (d: any) => getLinkColor(d) === '#EF4444' ? 3 : 2)
            .attr('stroke-dasharray', getLinkDash);

        // Nodes
        const node = g.append('g')
            .selectAll('g')
            .data(nodes)
            .join('g')
            .call(d3.drag()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended) as any);

        node.append('circle')
            .attr('r', (d: any) => {
                if (d.label === 'Invoice') return 16;
                if (d.label === 'Taxpayer') return 20;
                return 12;
            })
            .attr('fill', (d: any) => {
                if (d.label === 'Taxpayer') return '#1E293B';
                if (d.label === 'Invoice') return '#0066FF';
                if (d.label === 'GSTR1') return '#00C853';
                if (d.label === 'GSTR2B') return '#00C853';
                if (d.label === 'GSTR3B') return '#00C853';
                if (d.label === 'IRN') return '#FF6B00';
                if (d.label === 'EWayBill') return '#FF6B00';
                return '#CBD5E1';
            })
            .attr('stroke', '#fff')
            .attr('stroke-width', 2);

        node.append('text')
            .text((d: any) => d.label === 'Taxpayer' ? d.name?.substring(0, 10) : d.id.substring(0, 10))
            .attr('x', 15)
            .attr('y', 4)
            .style('font-size', '10px')
            .style('font-family', 'sans-serif')
            .style('fill', '#475569');

        node.on('click', (_event, d) => {
            onNodeClick(d);
        });

        node.on('mouseover', function () {
            d3.select(this).select('circle').attr('stroke', '#0F172A').attr('stroke-width', 3);
            d3.select(this).style('cursor', 'pointer');
        }).on('mouseout', function () {
            d3.select(this).select('circle').attr('stroke', '#fff').attr('stroke-width', 2);
        });

        simulation.on('tick', () => {
            link
                .attr('x1', (d: any) => d.source.x)
                .attr('y1', (d: any) => d.source.y)
                .attr('x2', (d: any) => d.target.x)
                .attr('y2', (d: any) => d.target.y);

            node
                .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
        });

        function dragstarted(event: any, d: any) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event: any, d: any) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event: any, d: any) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }

        return () => {
            simulation.stop();
        };
    }, [data, onNodeClick]);

    return <div ref={containerRef} className="w-full h-full min-h-[400px]" />;
};

export default GraphVizD3;
