/**
 * AION Interactive Canvas & Visualization Module.
 * Manages the drawing, rendering, and interaction logic of SVG Knowledge Graphs,
 * Reasoning Trees, and drawing interfaces.
 */

class AIONCanvasController {
    constructor() {
        this.svgNS = "http://www.w3.org/2000/svg";
        this.nodes = [];
        this.links = [];
        this.draggedNode = null;
        this.panX = 0;
        this.panY = 0;
        this.zoom = 1;
    }

    /**
     * Initialize the full interactive Knowledge Graph using D3.js Force-Directed Graph
     */
    initKnowledgeGraph(containerId, data) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        
        // Cek jika d3 belum dimuat
        if (typeof d3 === 'undefined') {
            container.innerHTML = '<div style="color:red; padding:20px;">D3.js library not loaded! Pastikan ada koneksi internet atau gunakan file lokal.</div>';
            return;
        }

        const width = container.clientWidth || 800;
        const height = container.clientHeight || 600;

        this.nodes = JSON.parse(JSON.stringify(data.nodes));
        this.links = JSON.parse(JSON.stringify(data.links));

        const svg = d3.select(container).append("svg")
            .attr("width", "100%")
            .attr("height", "100%")
            .attr("viewBox", [0, 0, width, height])
            .style("cursor", "grab");

        this.svgElement = svg.node();

        const viewport = svg.append("g").attr("id", "viewport-group");
        this.viewportElement = viewport.node();

        // Setup Zoom and Pan using D3
        const zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on("zoom", (event) => {
                viewport.attr("transform", event.transform);
            });
        svg.call(zoom);

        // Configure Force Simulation (Fisika D3)
        const simulation = d3.forceSimulation(this.nodes)
            .force("link", d3.forceLink(this.links).id(d => d.id).distance(120))
            .force("charge", d3.forceManyBody().strength(-400))
            .force("center", d3.forceCenter(width / 2, height / 2))
            .force("collide", d3.forceCollide().radius(40));

        // Render Links
        const link = viewport.append("g")
            .attr("stroke", "var(--border-glow)")
            .attr("stroke-opacity", 0.6)
            .selectAll("line")
            .data(this.links)
            .join("line")
            .attr("stroke-width", 1.5)
            .attr("class", "graph-link")
            .attr("id", d => `link-${d.source.id}-${d.target.id}`);

        // Render Nodes
        const node = viewport.append("g")
            .selectAll("g")
            .data(this.nodes)
            .join("g")
            .attr("class", "graph-node")
            .attr("id", d => `node-${d.id}`)
            .call(this.drag(simulation));

        // Node Main Circle
        node.append("circle")
            .attr("r", d => d.group === 'core' ? 22 : 15)
            .attr("fill", d => this.getColor(d.group))
            .attr("fill-opacity", 0.2)
            .attr("stroke", d => this.getColor(d.group))
            .attr("stroke-width", 2);

        // Node Inner Dot
        node.append("circle")
            .attr("r", 4)
            .attr("fill", d => this.getColor(d.group));

        // Node Label
        node.append("text")
            .attr("y", d => d.group === 'core' ? 35 : 28)
            .attr("text-anchor", "middle")
            .attr("fill", "var(--text-primary)")
            .attr("font-family", "var(--font-primary)")
            .attr("font-size", "10px")
            .attr("font-weight", d => d.group === 'core' ? "700" : "500")
            .text(d => d.label);

        // Interactions (Hover & Click)
        node.on("mouseenter", (event, d) => this.highlightConnectionsD3(d.id, true))
            .on("mouseleave", (event, d) => this.highlightConnectionsD3(d.id, false))
            .on("click", (event, d) => {
                const customEvent = new CustomEvent('aion-node-selected', { detail: d });
                document.dispatchEvent(customEvent);
            });

        // Tick function to update positions every frame
        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);

            node
                .attr("transform", d => `translate(${d.x},${d.y})`);
        });
    }

    /**
     * Helper to get CSS variable color based on group
     */
    getColor(group) {
        if (group === 'creative') return "var(--accent-creative)";
        if (group === 'visual') return "var(--accent-secondary)";
        if (group === 'integration') return "#f59e0b"; // Gold
        if (group === 'dataset') return "#10b981"; // Emerald
        return "var(--accent-primary)";
    }

    /**
     * Highlight connected links on hover
     */
    highlightConnectionsD3(nodeId, highlight) {
        d3.selectAll(".graph-link").classed("active", false);
        if (highlight) {
            d3.selectAll(".graph-link").filter(d => d.source.id === nodeId || d.target.id === nodeId)
              .classed("active", true);
        }
    }

    /**
     * D3 Drag Behavior
     */
    drag(simulation) {
        function dragstarted(event) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
            d3.select(this).style("cursor", "grabbing");
        }
        
        function dragged(event) {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
        }
        
        function dragended(event) {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
            d3.select(this).style("cursor", "grab");
        }
        
        return d3.drag()
            .on("start", dragstarted)
            .on("drag", dragged)
            .on("end", dragended);
    }

    /**
     * Draw static mini graph in sidebar right
     */
    drawMiniGraph(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = `
            <svg width="100%" height="100%" viewBox="0 0 200 120">
                <!-- Lines -->
                <line x1="100" y1="60" x2="50" y2="30" stroke="var(--border-glow)" stroke-width="1.5" />
                <line x1="100" y1="60" x2="150" y2="30" stroke="var(--border-glow)" stroke-width="1.5" />
                <line x1="100" y1="60" x2="100" y2="100" stroke="var(--border-glow)" stroke-width="1.5" />
                
                <!-- Nodes -->
                <circle cx="100" cy="60" r="10" fill="var(--accent-primary)" fill-opacity="0.3" stroke="var(--accent-primary)" stroke-width="1.5" />
                <circle cx="50" cy="30" r="8" fill="var(--accent-secondary)" fill-opacity="0.3" stroke="var(--accent-secondary)" stroke-width="1.5" />
                <circle cx="150" cy="30" r="8" fill="var(--accent-creative)" fill-opacity="0.3" stroke="var(--accent-creative)" stroke-width="1.5" />
                <circle cx="100" cy="100" r="8" fill="#f59e0b" fill-opacity="0.3" stroke="#f59e0b" stroke-width="1.5" />
                
                <!-- Labels -->
                <text x="100" y="64" font-size="6" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-primary)" font-weight="bold">AION</text>
                <text x="50" y="20" font-size="6" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-primary)">Gemini</text>
                <text x="150" y="20" font-size="6" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-primary)">Kling</text>
                <text x="100" y="112" font-size="6" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-primary)">DeepSeek</text>
            </svg>
        `;
    }

    /**
     * Setup a drawing canvas sketchpad
     */
    initSketchPad(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let drawing = false;

        // Set matching resolution
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = rect.width;
            canvas.height = rect.height;
            // Draw background
            ctx.fillStyle = 'transparent';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };
        
        window.addEventListener('resize', resize);
        resize();

        canvas.addEventListener('mousedown', (e) => {
            drawing = true;
            ctx.beginPath();
            ctx.moveTo(e.offsetX, e.offsetY);
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent-primary').trim();
        });

        canvas.addEventListener('mousemove', (e) => {
            if (!drawing) return;
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
        });

        canvas.addEventListener('mouseup', () => drawing = false);
        canvas.addEventListener('mouseleave', () => drawing = false);

        // Save reference for clearing
        this.sketchCtx = ctx;
        this.sketchCanvas = canvas;
    }

    clearSketch() {
        if (this.sketchCtx && this.sketchCanvas) {
            this.sketchCtx.clearRect(0, 0, this.sketchCanvas.width, this.sketchCanvas.height);
        }
    }
}

window.AIONCanvas = new AIONCanvasController();
