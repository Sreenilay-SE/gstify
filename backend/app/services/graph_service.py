import networkx as nx
import pandas as pd
from typing import Dict, Any, List

class GraphService:
    def __init__(self):
        self.g = nx.DiGraph()

    def clear(self):
        self.g.clear()

    def add_node(self, node_id: str, label: str, properties: Dict[str, Any] = None):
        if properties is None:
            properties = {}
        properties['label'] = label
        self.g.add_node(node_id, **properties)

    def add_edge(self, source: str, target: str, relationship: str, properties: Dict[str, Any] = None):
        if properties is None:
            properties = {}
        properties['relationship'] = relationship
        self.g.add_edge(source, target, **properties)

    def get_node(self, node_id: str):
        if self.g.has_node(node_id):
            return self.g.nodes[node_id]
        return None

    def get_graph_data_for_viz(self):
        nodes = []
        for n, data in self.g.nodes(data=True):
            node_data = {"id": n, **data}
            nodes.append(node_data)
            
        links = []
        for u, v, data in self.g.edges(data=True):
            links.append({"source": u, "target": v, **data})
            
        return {"nodes": nodes, "links": links}

# Global singleton
graph_db = GraphService()

def get_db():
    return graph_db
