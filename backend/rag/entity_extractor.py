# AION Intelligence - Entity Extraction for Knowledge Graph
# Prepared for spaCy / NLTK Integration

class EntityExtractor:
    def __init__(self):
        self.ready = True

    def extract_entities(self, text: str):
        """Extract nodes and edges for Visual Knowledge Graph"""
        
        # Mock NER logic
        nodes = []
        edges = []
        
        lower_text = text.lower()
        if "database" in lower_text or "garuda" in lower_text or "dataset" in lower_text:
            nodes.append({"id": "Garuda_V1", "label": "Database"})
            nodes.append({"id": "JSONL_Parser", "label": "Component"})
            edges.append({"source": "Garuda_V1", "target": "JSONL_Parser", "relation": "menggunakan"})
            
        if "frontend" in lower_text or "ui" in lower_text or "canvas" in lower_text:
            nodes.append({"id": "Vanilla_JS", "label": "Framework"})
            nodes.append({"id": "AION_GUI", "label": "Interface"})
            edges.append({"source": "AION_GUI", "target": "Vanilla_JS", "relation": "dibangun_dengan"})
            
        if len(nodes) == 0:
            nodes.append({"id": "Konsep_Utama", "label": "Topik Umum"})
            
        return {
            "nodes": nodes,
            "edges": edges
        }
