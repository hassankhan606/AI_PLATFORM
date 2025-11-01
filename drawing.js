// js/drawing.js
import { showNotification, createConfetti, formatDate } from './ui-helpers.js';

export class DrawingManager {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.currentTool = 'brush';
        this.currentColor = '#000000';
        this.brushSize = 5;
        this.eraserSize = 20;
        this.drawingHistory = [];
        this.historyIndex = -1;
        this.maxHistorySize = 20;
        this.isTouchDevice = 'ontouchstart' in window;
        this.drawingSession = {
            startTime: null,
            strokeCount: 0,
            colorsUsed: new Set()
        };
    }

    init(app) {
        console.log('🎨 Initializing Ultimate Drawing Board...');
        this.app = app;
        this.initializeCanvas();
        this.setupEventListeners();
        this.createEnhancedToolbar();
        this.loadSavedDrawing();
        this.startNewSession();
        
        showNotification('Ultimate drawing board ready! 🎨', 'success');
    }

    initializeCanvas() {
        this.canvas = document.getElementById('drawing-canvas');
        if (!this.canvas) {
            console.error('❌ Drawing canvas not found!');
            this.createCanvasElement();
            return;
        }

        this.setCanvasSize();
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvasStyle();
        this.clearCanvas(false);
    }

    createCanvasElement() {
        const container = document.querySelector('.canvas-container');
        if (!container) return;

        this.canvas = document.createElement('canvas');
        this.canvas.id = 'drawing-canvas';
        this.canvas.width = 800;
        this.canvas.height = 500;
        container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
    }

    setCanvasSize() {
        const container = this.canvas.parentElement;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;
        
        this.ctx.scale(dpr, dpr);
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
    }

    setupCanvasStyle() {
        this.canvas.style.cssText = `
            border: 2px solid #e0e0e0;
            border-radius: 12px;
            cursor: crosshair;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            background: #ffffff;
            touch-action: none;
        `;
    }

    createEnhancedToolbar() {
        const toolbar = document.querySelector('.drawing-toolbar');
        if (!toolbar) return;

        // Enhanced toolbar with more tools
        toolbar.innerHTML = `
            <div class="tool-group">
                <label>Tools:</label>
                <div class="tool-buttons">
                    <button class="drawing-btn active" data-tool="brush" title="Brush">
                        <i class="fas fa-paint-brush"></i>
                    </button>
                    <button class="drawing-btn" data-tool="eraser" title="Eraser">
                        <i class="fas fa-eraser"></i>
                    </button>
                    <button class="drawing-btn" data-tool="line" title="Line">
                        <i class="fas fa-minus"></i>
                    </button>
                    <button class="drawing-btn" data-tool="rectangle" title="Rectangle">
                        <i class="fas fa-square"></i>
                    </button>
                    <button class="drawing-btn" data-tool="circle" title="Circle">
                        <i class="fas fa-circle"></i>
                    </button>
                </div>
            </div>
            
            <div class="tool-group">
                <label>Color:</label>
                <input type="color" id="drawing-color" value="${this.currentColor}" title="Select Color">
                <div class="color-palette">
                    ${this.getColorPalette().map(color => `
                        <button class="color-swatch" style="background: ${color}" data-color="${color}" title="${color}"></button>
                    `).join('')}
                </div>
            </div>
            
            <div class="tool-group">
                <label>Brush Size: <span id="brush-size-value">${this.brushSize}px</span></label>
                <input type="range" id="brush-size" min="1" max="50" value="${this.brushSize}" 
                       class="brush-slider" title="Adjust Brush Size">
            </div>
            
            <div class="tool-group">
                <label>Actions:</label>
                <div class="action-buttons">
                    <button id="undo-drawing" class="action-btn" title="Undo (Ctrl+Z)" disabled>
                        <i class="fas fa-undo"></i>
                    </button>
                    <button id="redo-drawing" class="action-btn" title="Redo (Ctrl+Y)" disabled>
                        <i class="fas fa-redo"></i>
                    </button>
                    <button id="clear-canvas" class="action-btn" title="Clear Canvas">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button id="save-drawing" class="action-btn primary" title="Save Drawing (Ctrl+S)">
                        <i class="fas fa-save"></i>
                    </button>
                    <button id="export-drawing" class="action-btn" title="Export as PNG">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </div>
            
            <div class="tool-group">
                <label>Background:</label>
                <select id="background-color" title="Canvas Background">
                    <option value="#ffffff">White</option>
                    <option value="#f8f9fa">Light Gray</option>
                    <option value="#000000">Black</option>
                    <option value="#1e3a8a">Dark Blue</option>
                    <option value="#f0f8ff">Alice Blue</option>
                </select>
            </div>
        `;

        this.setupToolbarHandlers();
    }

    getColorPalette() {
        return [
            '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00',
            '#ff00ff', '#00ffff', '#ff9500', '#8e44ad', '#2ecc71',
            '#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#1abc9c'
        ];
    }

    setupToolbarHandlers() {
        // Tool selection
        document.querySelectorAll('.drawing-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.setTool(btn.getAttribute('data-tool'));
                document.querySelectorAll('.drawing-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // Color selection
        const colorPicker = document.getElementById('drawing-color');
        colorPicker.addEventListener('input', (e) => {
            this.currentColor = e.target.value;
            this.updateColorPreview();
        });

        // Color palette
        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.addEventListener('click', (e) => {
                this.currentColor = e.target.getAttribute('data-color');
                colorPicker.value = this.currentColor;
                this.updateColorPreview();
            });
        });

        // Brush size
        const brushSlider = document.getElementById('brush-size');
        brushSlider.addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            document.getElementById('brush-size-value').textContent = `${this.brushSize}px`;
            this.updateBrushPreview();
        });

        // Background color
        const bgSelect = document.getElementById('background-color');
        bgSelect.addEventListener('change', (e) => {
            this.setBackgroundColor(e.target.value);
        });

        // Action buttons
        document.getElementById('undo-drawing').addEventListener('click', () => this.undo());
        document.getElementById('redo-drawing').addEventListener('click', () => this.redo());
        document.getElementById('clear-canvas').addEventListener('click', () => this.clearCanvas());
        document.getElementById('save-drawing').addEventListener('click', () => this.saveDrawing());
        document.getElementById('export-drawing').addEventListener('click', () => this.exportDrawing());
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));

        // Touch events
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));

        // Keyboard shortcuts
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));

        // Window resize
        window.addEventListener('resize', this.handleResize.bind(this));
    }

    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'z':
                    e.preventDefault();
                    this.undo();
                    break;
                case 'y':
                    e.preventDefault();
                    this.redo();
                    break;
                case 's':
                    e.preventDefault();
                    this.saveDrawing();
                    break;
            }
        }

        // Tool shortcuts
        if (!e.ctrlKey && !e.metaKey) {
            switch (e.key) {
                case 'b': this.setTool('brush'); break;
                case 'e': this.setTool('eraser'); break;
                case 'l': this.setTool('line'); break;
                case 'r': this.setTool('rectangle'); break;
                case 'c': this.setTool('circle'); break;
            }
        }
    }

    handleResize() {
        const currentImage = this.exportDrawing();
        this.setCanvasSize();
        
        const img = new Image();
        img.onload = () => {
            this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
        };
        img.src = currentImage;
    }

    setTool(tool) {
        this.currentTool = tool;
        this.updateCursor();
        this.updateToolPreview();
        
        showNotification(`Selected: ${tool.charAt(0).toUpperCase() + tool.slice(1)}`, 'info');
    }

    updateCursor() {
        const cursors = {
            brush: 'crosshair',
            eraser: 'cell',
            line: 'crosshair',
            rectangle: 'crosshair',
            circle: 'crosshair'
        };
        this.canvas.style.cursor = cursors[this.currentTool] || 'crosshair';
    }

    updateToolPreview() {
        // Update UI to show current tool
        const toolIndicator = document.getElementById('current-tool');
        if (toolIndicator) {
            toolIndicator.textContent = this.currentTool.charAt(0).toUpperCase() + this.currentTool.slice(1);
        }
    }

    updateColorPreview() {
        const colorPreview = document.getElementById('current-color');
        if (colorPreview) {
            colorPreview.style.backgroundColor = this.currentColor;
        }
    }

    updateBrushPreview() {
        const brushPreview = document.getElementById('brush-preview');
        if (brushPreview) {
            brushPreview.style.width = `${this.brushSize}px`;
            brushPreview.style.height = `${this.brushSize}px`;
        }
    }

    startDrawing(e) {
        e.preventDefault();
        this.isDrawing = true;
        [this.lastX, this.lastY] = this.getCoordinates(e);
        
        this.drawingSession.strokeCount++;
        this.drawingSession.colorsUsed.add(this.currentColor);
        
        // For shape tools, store start position
        if (this.isShapeTool()) {
            this.shapeStartX = this.lastX;
            this.shapeStartY = this.lastY;
        } else {
            this.saveState();
        }
    }

    draw(e) {
        e.preventDefault();
        if (!this.isDrawing) return;

        const [x, y] = this.getCoordinates(e);

        if (this.isShapeTool()) {
            this.drawShape(x, y);
        } else {
            this.drawFreehand(x, y);
        }

        [this.lastX, this.lastY] = [x, y];
    }

    drawFreehand(x, y) {
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
        this.ctx.lineWidth = this.currentTool === 'eraser' ? this.eraserSize : this.brushSize;
        this.ctx.strokeStyle = this.currentTool === 'eraser' ? '#ffffff' : this.currentColor;
        this.ctx.globalCompositeOperation = this.currentTool === 'eraser' ? 'destination-out' : 'source-over';

        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }

    drawShape(x, y) {
        // Redraw canvas to show temporary shape
        this.restoreState(this.historyIndex);
        
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.brushSize;
        this.ctx.setLineDash(this.currentTool === 'line' ? [5, 5] : []);
        
        this.ctx.beginPath();
        
        switch (this.currentTool) {
            case 'line':
                this.ctx.moveTo(this.shapeStartX, this.shapeStartY);
                this.ctx.lineTo(x, y);
                break;
            case 'rectangle':
                this.ctx.rect(
                    this.shapeStartX, 
                    this.shapeStartY, 
                    x - this.shapeStartX, 
                    y - this.shapeStartY
                );
                break;
            case 'circle':
                const radius = Math.sqrt(
                    Math.pow(x - this.shapeStartX, 2) + 
                    Math.pow(y - this.shapeStartY, 2)
                );
                this.ctx.arc(this.shapeStartX, this.shapeStartY, radius, 0, 2 * Math.PI);
                break;
        }
        
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    stopDrawing() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.ctx.beginPath();
            
            // Finalize shape if we were drawing one
            if (this.isShapeTool()) {
                this.saveState();
            }
        }
    }

    isShapeTool() {
        return ['line', 'rectangle', 'circle'].includes(this.currentTool);
    }

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.startDrawing(touch);
    }

    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.draw(touch);
    }

    getCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        
        return [
            (clientX - rect.left) * scaleX,
            (clientY - rect.top) * scaleY
        ];
    }

    saveState() {
        // Remove future states if we're not at the end
        if (this.historyIndex < this.drawingHistory.length - 1) {
            this.drawingHistory = this.drawingHistory.slice(0, this.historyIndex + 1);
        }

        this.drawingHistory.push(this.canvas.toDataURL());
        
        // Limit history size
        if (this.drawingHistory.length > this.maxHistorySize) {
            this.drawingHistory.shift();
        }
        
        this.historyIndex = this.drawingHistory.length - 1;
        this.updateUndoRedoButtons();
    }

    restoreState(index = this.historyIndex) {
        if (index < 0 || index >= this.drawingHistory.length) return;
        
        const img = new Image();
        img.onload = () => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(img, 0, 0);
        };
        img.src = this.drawingHistory[index];
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.restoreState(this.historyIndex);
            this.updateUndoRedoButtons();
            showNotification('Undo', 'info');
        }
    }

    redo() {
        if (this.historyIndex < this.drawingHistory.length - 1) {
            this.historyIndex++;
            this.restoreState(this.historyIndex);
            this.updateUndoRedoButtons();
            showNotification('Redo', 'info');
        }
    }

    updateUndoRedoButtons() {
        const undoBtn = document.getElementById('undo-drawing');
        const redoBtn = document.getElementById('redo-drawing');
        
        if (undoBtn) undoBtn.disabled = this.historyIndex <= 0;
        if (redoBtn) redoBtn.disabled = this.historyIndex >= this.drawingHistory.length - 1;
    }

    clearCanvas(showConfirmation = true) {
        if (showConfirmation && !confirm('Clear the entire drawing?')) {
            return;
        }

        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.saveState();
        this.startNewSession();
        
        if (showConfirmation) {
            showNotification('Canvas cleared! 🧹', 'info');
        }
    }

    setBackgroundColor(color) {
        const currentState = this.exportDrawing();
        this.ctx.fillStyle = color;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        const img = new Image();
        img.onload = () => {
            this.ctx.drawImage(img, 0, 0);
            this.saveState();
        };
        img.src = currentState;
    }

    saveDrawing() {
        try {
            const dataURL = this.canvas.toDataURL('image/png');
            const timestamp = new Date().toISOString().split('T')[0];
            const filename = `eduai-drawing-${timestamp}-${Date.now()}.png`;
            
            this.saveToLocalStorage(dataURL);
            this.exportImage(dataURL, filename);
            
            createConfetti();
            showNotification('🎨 Drawing saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving drawing:', error);
            showNotification('Error saving drawing', 'error');
        }
    }

    exportDrawing() {
        const dataURL = this.canvas.toDataURL('image/png');
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `eduai-export-${timestamp}-${Date.now()}.png`;
        this.exportImage(dataURL, filename);
    }

    exportImage(dataURL, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataURL;
        link.click();
    }

    saveToLocalStorage(dataURL) {
        const drawings = JSON.parse(localStorage.getItem('eduai_drawings') || '{}');
        if (!drawings[this.app.currentUser]) {
            drawings[this.app.currentUser] = [];
        }
        
        const drawingData = {
            id: Date.now().toString(),
            dataURL: dataURL,
            timestamp: new Date().toISOString(),
            tool: this.currentTool,
            color: this.currentColor,
            brushSize: this.brushSize,
            session: this.drawingSession
        };
        
        drawings[this.app.currentUser].push(drawingData);
        
        // Keep only last 25 drawings
        if (drawings[this.app.currentUser].length > 25) {
            drawings[this.app.currentUser].shift();
        }
        
        localStorage.setItem('eduai_drawings', JSON.stringify(drawings));
    }

    loadSavedDrawing() {
        const drawings = JSON.parse(localStorage.getItem('eduai_drawings') || '{}');
        const userDrawings = drawings[this.app.currentUser] || [];
        
        if (userDrawings.length > 0) {
            // Show drawing gallery
            this.showDrawingGallery(userDrawings);
        }
    }

    showDrawingGallery(drawings) {
        const gallery = document.querySelector('.drawing-gallery');
        if (!gallery) return;

        gallery.innerHTML = `
            <h3>Your Recent Drawings</h3>
            <div class="gallery-grid">
                ${drawings.slice(-6).reverse().map(drawing => `
                    <div class="gallery-item" data-id="${drawing.id}">
                        <img src="${drawing.dataURL}" alt="Drawing from ${formatDate(drawing.timestamp)}">
                        <div class="gallery-overlay">
                            <button class="load-drawing" data-id="${drawing.id}" title="Load this drawing">
                                <i class="fas fa-upload"></i>
                            </button>
                            <button class="delete-drawing" data-id="${drawing.id}" title="Delete this drawing">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        // Add gallery handlers
        document.querySelectorAll('.load-drawing').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const drawingId = e.target.closest('.load-drawing').getAttribute('data-id');
                this.loadDrawingById(drawingId);
            });
        });

        document.querySelectorAll('.delete-drawing').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const drawingId = e.target.closest('.delete-drawing').getAttribute('data-id');
                this.deleteDrawingById(drawingId);
            });
        });
    }

    loadDrawingById(drawingId) {
        const drawings = JSON.parse(localStorage.getItem('eduai_drawings') || '{}');
        const userDrawings = drawings[this.app.currentUser] || [];
        const drawing = userDrawings.find(d => d.id === drawingId);
        
        if (drawing) {
            const img = new Image();
            img.onload = () => {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                this.ctx.drawImage(img, 0, 0);
                this.saveState();
            };
            img.src = drawing.dataURL;
            showNotification('Drawing loaded! 🎨', 'success');
        }
    }

    deleteDrawingById(drawingId) {
        if (!confirm('Delete this drawing?')) return;
        
        const drawings = JSON.parse(localStorage.getItem('eduai_drawings') || '{}');
        if (drawings[this.app.currentUser]) {
            drawings[this.app.currentUser] = drawings[this.app.currentUser].filter(d => d.id !== drawingId);
            localStorage.setItem('eduai_drawings', JSON.stringify(drawings));
            this.loadSavedDrawing(); // Refresh gallery
            showNotification('Drawing deleted', 'info');
        }
    }

    startNewSession() {
        this.drawingSession = {
            startTime: new Date(),
            strokeCount: 0,
            colorsUsed: new Set()
        };
    }

    getSessionStats() {
        const duration = new Date() - this.drawingSession.startTime;
        return {
            duration: formatTime(Math.floor(duration / 1000)),
            strokeCount: this.drawingSession.strokeCount,
            colorsUsed: this.drawingSession.colorsUsed.size
        };
    }

    // Public methods
    getDrawingData() {
        return {
            dataURL: this.canvas.toDataURL('image/png'),
            stats: this.getSessionStats(),
            toolsUsed: [this.currentTool],
            timestamp: new Date().toISOString()
        };
    }

    setBrushSize(size) {
        this.brushSize = Math.max(1, Math.min(50, size));
        const slider = document.getElementById('brush-size');
        if (slider) {
            slider.value = this.brushSize;
            document.getElementById('brush-size-value').textContent = `${this.brushSize}px`;
        }
    }

    setColor(color) {
        this.currentColor = color;
        const colorPicker = document.getElementById('drawing-color');
        if (colorPicker) {
            colorPicker.value = color;
        }
        this.updateColorPreview();
    }
}

// Initialize drawing manager
let drawingManager = null;

export function initDrawing(app) {
    drawingManager = new DrawingManager();
    drawingManager.init(app);
    return drawingManager;
}

export function getDrawingManager() {
    return drawingManager;
}