class BubbleChart {
    constructor() {
        this.margin = { top: 50, right: 50, bottom: 70, left: 70 };
        this.tooltip = null;
        this.simulation = null;
        this.data = [];
        this.setupChart();
        this.setupControls();
        this.generateData(40);
    }
    
    setupChart() {
        const container = d3.select('#bubbleChart');
        const containerRect = container.node().getBoundingClientRect();
        
        this.width = containerRect.width - this.margin.left - this.margin.right;
        this.height = 400 - this.margin.top - this.margin.bottom;
        
        this.svg = container
            .attr('width', containerRect.width)
            .attr('height', 400);
            
        this.g = this.svg.append('g')
            .attr('transform', `translate(${this.margin.left},${this.margin.top})`);
            
        this.xScale = d3.scaleLinear()
            .domain([0, 1])
            .range([0, this.width]);
            
        this.yScale = d3.scaleLinear()
            .domain([0, 1])
            .range([this.height, 0]);
            
        // Vibrant colors for dark theme
        this.colorScale = d3.scaleOrdinal(['#4a69bd', '#00d2d3', '#6c5ce7', '#ee5a24']);
        
        this.radiusScale = d3.scaleSqrt()
            .range([10, 60]);
            
        // Define patterns for each category
        const defs = this.svg.append('defs');
        
        // Pattern 1: Diagonal lines (blue)
        const pattern1 = defs.append('pattern')
            .attr('id', 'pattern-0')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        pattern1.append('rect')
            .attr('width', 8)
            .attr('height', 8)
            .attr('fill', '#4a69bd');
        pattern1.append('path')
            .attr('d', 'M0,8 L8,0')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 1.5);
            
        // Pattern 2: Dots (orange)
        const pattern2 = defs.append('pattern')
            .attr('id', 'pattern-1')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        pattern2.append('rect')
            .attr('width', 8)
            .attr('height', 8)
            .attr('fill', '#00d2d3');
        pattern2.append('circle')
            .attr('cx', 4)
            .attr('cy', 4)
            .attr('r', 1.5)
            .attr('fill', '#ffffff');
            
        // Pattern 3: Horizontal lines (green)
        const pattern3 = defs.append('pattern')
            .attr('id', 'pattern-2')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        pattern3.append('rect')
            .attr('width', 8)
            .attr('height', 8)
            .attr('fill', '#6c5ce7');
        pattern3.append('line')
            .attr('x1', 0)
            .attr('y1', 4)
            .attr('x2', 8)
            .attr('y2', 4)
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 1.5);
            
        // Pattern 4: Cross hatch (red)
        const pattern4 = defs.append('pattern')
            .attr('id', 'pattern-3')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('width', 8)
            .attr('height', 8);
        pattern4.append('rect')
            .attr('width', 8)
            .attr('height', 8)
            .attr('fill', '#ee5a24');
        pattern4.append('path')
            .attr('d', 'M0,0 L8,8 M0,8 L8,0')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 1);
            
        this.g.append('g')
            .attr('class', 'x-axis axis')
            .attr('transform', `translate(0,${this.height})`)
            .call(d3.axisBottom(this.xScale).tickFormat(d => d3.format('.0%')(d)));
            
        this.g.append('text')
            .attr('class', 'axis-label')
            .attr('x', this.width / 2)
            .attr('y', this.height + 50)
            .style('text-anchor', 'middle')
            .text('X Position (%)');
            
        this.tooltip = d3.select('body').append('div')
            .attr('class', 'tooltip');
    }
    
    setupControls() {
        const controls = [
            { id: 'xForceStrength', event: this.updateSimulation.bind(this) },
            { id: 'yForceStrength', event: this.updateSimulation.bind(this) },
            { id: 'collisionStrength', event: this.updateSimulation.bind(this) }
        ];
        
        controls.forEach(control => {
            const element = document.getElementById(control.id);
            const valueSpan = document.getElementById(control.id + 'Value');
            
            element.addEventListener('input', (e) => {
                valueSpan.textContent = e.target.value;
                control.event();
            });
        });
        
        const datasetSizeElement = document.getElementById('datasetSize');
        const datasetSizeValue = document.getElementById('datasetSizeValue');
        
        if (datasetSizeElement && datasetSizeValue) {
            datasetSizeElement.addEventListener('input', (e) => {
                const size = parseInt(e.target.value);
                datasetSizeValue.textContent = size;
                this.generateData(size);
            });
        }
        
        const maxBubbleSizeElement = document.getElementById('maxBubbleSize');
        const maxBubbleSizeValue = document.getElementById('maxBubbleSizeValue');
        
        if (maxBubbleSizeElement && maxBubbleSizeValue) {
            maxBubbleSizeElement.addEventListener('input', (e) => {
                const maxSize = parseInt(e.target.value);
                maxBubbleSizeValue.textContent = maxSize;
                this.radiusScale.range([10, maxSize]);
                this.updateVisualization();
            });
        }
        
        document.getElementById('resetDefaults').addEventListener('click', () => {
            this.resetControls();
        });
    }
    
    generateData(count) {
        console.log('Generating data for', count, 'bubbles');
        const categories = ['Category A', 'Category B', 'Category C', 'Category D'];
        this.data = [];
        
        for (let i = 0; i < count; i++) {
            this.data.push({
                id: `item-${i}`,
                name: `Bubble ${i + 1}`,
                category: categories[Math.floor(Math.random() * categories.length)],
                magnitude: Math.random() * 100 + 10,
                percentage: Math.random()
            });
        }
        
        const magnitudes = this.data.map(d => d.magnitude);
        this.radiusScale.domain([d3.min(magnitudes), d3.max(magnitudes)]);
        
        this.updateVisualization();
    }
    
    updateVisualization() {
        const bubbles = this.g.selectAll('.bubble')
            .data(this.data, d => d.id);
            
        bubbles.exit()
            .transition()
            .duration(500)
            .attr('r', 0)
            .remove();
            
        const bubblesEnter = bubbles.enter()
            .append('circle')
            .attr('class', 'bubble')
            .attr('r', 0)
            .attr('cx', d => this.xScale(d.percentage))
            .attr('cy', this.height / 2)
            .attr('fill', (d) => {
                const categoryIndex = ['Category A', 'Category B', 'Category C', 'Category D'].indexOf(d.category);
                const patternIndex = categoryIndex === -1 ? 0 : categoryIndex;
                return `url(#pattern-${patternIndex})`;
            })
            .attr('fill-opacity', 1);
            
        const allBubbles = bubblesEnter.merge(bubbles);
        
        // Update fill for existing bubbles immediately (not in transition)
        allBubbles
            .attr('fill', (d) => {
                const categoryIndex = ['Category A', 'Category B', 'Category C', 'Category D'].indexOf(d.category);
                const patternIndex = categoryIndex === -1 ? 0 : categoryIndex;
                return `url(#pattern-${patternIndex})`;
            });
            
        // Then transition size and position
        allBubbles
            .transition()
            .duration(750)
            .attr('r', d => this.radiusScale(d.magnitude))
            .attr('cx', d => this.xScale(d.percentage))
            .attr('cy', this.height / 2);
            
        allBubbles
            .on('mouseover', (event, d) => {
                this.tooltip
                    .style('opacity', 1)
                    .html(`
                        <strong>${d.name}</strong><br/>
                        Size: ${d.magnitude.toFixed(1)}<br/>
                        X Position: ${(d.percentage * 100).toFixed(1)}%
                    `);
            })
            .on('mousemove', (event) => {
                this.tooltip
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 10) + 'px');
            })
            .on('mouseout', () => {
                this.tooltip.style('opacity', 0);
            });
            
        this.nodes = allBubbles.nodes().map((node, i) => {
            const datum = d3.select(node).datum();
            return {
                id: datum.id,
                radius: this.radiusScale(datum.magnitude),
                x: this.xScale(datum.percentage),
                y: this.height / 2,
                targetX: this.xScale(datum.percentage),
                targetY: this.height / 2,
                node: node,
                datum: datum
            };
        });
        
        this.createSimulation();
    }
    
    createSimulation() {
        const collisionStrength = parseFloat(document.getElementById('collisionStrength').value);
        const xForceStrength = parseFloat(document.getElementById('xForceStrength').value);
        const yForceStrength = parseFloat(document.getElementById('yForceStrength').value);
        
        if (this.simulation) {
            this.simulation.stop();
        }
        
        this.simulation = d3.forceSimulation(this.nodes)
            .force('x', d3.forceX(d => d.targetX).strength(xForceStrength))
            .force('y', d3.forceY(d => d.targetY).strength(yForceStrength))
            .force('charge', d3.forceManyBody().strength(-30))
            .force('collision', d3.forceCollide()
                .radius(d => d.radius * collisionStrength)
                .iterations(1))
            .alphaDecay(0.02)
            .velocityDecay(0.4);
            
        this.simulation.on('tick', () => {
            d3.selectAll('.bubble')
                .attr('cx', (d) => {
                    const node = this.nodes.find(n => n.id === d.id);
                    return node ? node.x : 0;
                })
                .attr('cy', (d) => {
                    const node = this.nodes.find(n => n.id === d.id);
                    return node ? node.y : this.height / 2;
                });
        });
        
        const drag = d3.drag()
            .on('start', (event, d) => {
                if (!event.active) this.simulation.alphaTarget(0.3).restart();
                const node = this.nodes.find(n => n.id === d.id);
                node.fx = node.x;
                node.fy = node.y;
            })
            .on('drag', (event, d) => {
                const node = this.nodes.find(n => n.id === d.id);
                node.fx = event.x;
                node.fy = event.y;
            })
            .on('end', (event, d) => {
                if (!event.active) this.simulation.alphaTarget(0);
                const node = this.nodes.find(n => n.id === d.id);
                node.fx = null;
                node.fy = null;
            });
            
        d3.selectAll('.bubble').call(drag);
    }
    
    updateSimulation() {
        if (this.simulation) {
            const collisionStrength = parseFloat(document.getElementById('collisionStrength').value);
            const xForceStrength = parseFloat(document.getElementById('xForceStrength').value);
            const yForceStrength = parseFloat(document.getElementById('yForceStrength').value);
            
            this.simulation
                .force('x', d3.forceX(d => d.targetX).strength(xForceStrength))
                .force('y', d3.forceY(d => d.targetY).strength(yForceStrength))
                .force('collision', d3.forceCollide()
                    .radius(d => d.radius * collisionStrength)
                    .iterations(1));
                
            this.simulation.alpha(1).restart();
        }
    }
    
    restartSimulation() {
        if (this.simulation) {
            this.simulation.alpha(1).restart();
        }
    }
    
    resetControls() {
        const defaults = {
            xForceStrength: 0.5,
            yForceStrength: 0.1,
            collisionStrength: 1,
            maxBubbleSize: 60,
            datasetSize: 40
        };
        
        Object.entries(defaults).forEach(([id, value]) => {
            const element = document.getElementById(id);
            const valueSpan = document.getElementById(id + 'Value');
            element.value = value;
            valueSpan.textContent = value;
        });
        
        this.generateData(defaults.datasetSize);
        this.updateSimulation();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BubbleChart();
});