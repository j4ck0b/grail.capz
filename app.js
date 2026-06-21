document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       0. Core Cap Customization State & Constants
       ========================================================================== */
    const state = {
        style: 'fitted',       // fitted, snapback, trucker
        color: 'baby_blue',    // baby_blue, denim_black, acid_wash, sand_cream
        colorHex: '#70d6ff',
        addons: {
            pearls: false,
            piercing: false,
            distressing: false
        },
        text: '',
        font: 'varsity',       // varsity, gothic, script
        threadColor: 'white',  // white, silver, black, gold
        threadHex: '#ffffff'
    };

    const basePrices = {
        fitted: 149,
        snapback: 129,
        trucker: 139
    };

    const addonPrices = {
        pearls: 40,
        piercing: 25,
        distressing: 15
    };

    const colorHexes = {
        baby_blue: '#70d6ff',
        denim_black: '#252525', // Deep black fabric tint
        acid_wash: '#535c68',   // Faded gray fabric tint
        sand_cream: '#eae3d2'   // Warm cream corduroy fabric tint
    };

    const threadHexes = {
        white: '#ffffff',
        silver: '#c0c0c0',
        black: '#111111',
        gold: '#ffd700'
    };

    /* ==========================================================================
       1. Scroll-Driven Photo Cross-Fading (Showcase)
       ========================================================================== */
    const rotationCanvas = document.getElementById('rotation-canvas');
    if (rotationCanvas) {
        const ctx = rotationCanvas.getContext('2d');
        const showcaseSection = document.getElementById('showcase');
        
        // Photoshoot frames
        const framePaths = [
            'assets/cap_left.png',
            'assets/cap_front_left.png',
            'assets/cap_front.png',
            'assets/cap_front_right.png',
            'assets/cap_back_right.png'
        ];
        
        const images = [];
        let loadedCount = 0;
        
        function resizeCanvas() {
            rotationCanvas.width = 472;
            rotationCanvas.height = 630;
            renderShowcase(0.5); // Render middle frame (front view) initially
        }
        
        framePaths.forEach((path, index) => {
            const img = new Image();
            img.src = path;
            img.onload = () => {
                loadedCount++;
                if (loadedCount === framePaths.length) {
                    resizeCanvas();
                    window.addEventListener('resize', resizeCanvas);
                    window.addEventListener('scroll', handleScroll);
                }
            };
            images[index] = img;
        });
        
        function renderShowcase(progress) {
            if (images.length < framePaths.length) return;
            
            ctx.clearRect(0, 0, rotationCanvas.width, rotationCanvas.height);
            
            // Map progress [0, 1] to frame index float [0, 4]
            const frameFloat = progress * (images.length - 1);
            const index1 = Math.floor(frameFloat);
            const index2 = Math.min(images.length - 1, index1 + 1);
            const fraction = frameFloat - index1;
            
            // Blend images on canvas using globalAlpha
            ctx.globalAlpha = 1 - fraction;
            ctx.drawImage(images[index1], 0, 0, rotationCanvas.width, rotationCanvas.height);
            
            if (index1 !== index2) {
                ctx.globalAlpha = fraction;
                ctx.drawImage(images[index2], 0, 0, rotationCanvas.width, rotationCanvas.height);
            }
            
            ctx.globalAlpha = 1.0; // Reset
        }
        
        const textBlocks = [
            { el: document.getElementById('block-1'), start: 0.05, end: 0.35 },
            { el: document.getElementById('block-2'), start: 0.35, end: 0.65 },
            { el: document.getElementById('block-3'), start: 0.65, end: 0.95 }
        ];
        
        function handleScroll() {
            const rect = showcaseSection.getBoundingClientRect();
            const scrollStart = rect.top + window.scrollY;
            const scrollRange = rect.height - window.innerHeight;
            
            if (scrollRange <= 0) return;
            
            let t = (window.scrollY - scrollStart) / scrollRange;
            t = Math.max(0, Math.min(1, t));
            
            renderShowcase(t);
            
            textBlocks.forEach(block => {
                if (block.el) {
                    if (t >= block.start && t <= block.end) {
                        block.el.classList.add('active');
                    } else {
                        block.el.classList.remove('active');
                    }
                }
            });
        }
    }

    /* ==========================================================================
       2. Hybrid Customizer Canvas (Photo Tinting + Canvas Overlays)
       ========================================================================== */
    const customizerCanvas = document.getElementById('customizer-canvas');
    if (customizerCanvas) {
        const ctxCustom = customizerCanvas.getContext('2d');
        const customPriceEl = document.getElementById('custom-price');
        
        // Load photoshoot base and transparent cutout mask
        const baseCapImg = new Image();
        baseCapImg.src = 'assets/cap_front.png';
        
        const maskCapImg = new Image();
        maskCapImg.src = 'assets/trans_cap_front.png';
        
        let assetsLoaded = 0;
        function onAssetLoad() {
            assetsLoaded++;
            if (assetsLoaded === 2) {
                drawCustomCap();
            }
        }
        
        baseCapImg.onload = onAssetLoad;
        maskCapImg.onload = onAssetLoad;
        
        // Hybrid draw function
        function drawCustomCap() {
            if (assetsLoaded < 2) return;
            
            ctxCustom.clearRect(0, 0, customizerCanvas.width, customizerCanvas.height);
            
            // 1. Draw original photo with grass background
            ctxCustom.drawImage(baseCapImg, 0, 0, customizerCanvas.width, customizerCanvas.height);
            
            // 2. Tint cap if it's NOT the default baby blue
            if (state.color !== 'baby_blue') {
                const offCanvas = document.createElement('canvas');
                offCanvas.width = customizerCanvas.width;
                offCanvas.height = customizerCanvas.height;
                const offCtx = offCanvas.getContext('2d');
                
                // Draw transparent cutout cap in grayscale
                offCtx.filter = 'grayscale(100%) contrast(105%) brightness(100%)';
                offCtx.drawImage(maskCapImg, 0, 0, offCanvas.width, offCanvas.height);
                offCtx.filter = 'none';
                
                // Color multiplication layer
                offCtx.globalCompositeOperation = 'multiply';
                offCtx.fillStyle = state.colorHex;
                offCtx.fillRect(0, 0, offCanvas.width, offCanvas.height);
                
                // Re-clip to cap boundary
                offCtx.globalCompositeOperation = 'destination-in';
                offCtx.drawImage(maskCapImg, 0, 0, offCanvas.width, offCanvas.height);
                offCtx.globalCompositeOperation = 'source-over';
                
                // Draw tinted cap over the original blue cap in the photo
                ctxCustom.drawImage(offCanvas, 0, 0);
            }
            
            // 3. Restore the original Gold Sticker (so it stays shiny gold)
            ctxCustom.save();
            ctxCustom.beginPath();
            ctxCustom.arc(227, 390, 36, 0, Math.PI * 2);
            ctxCustom.clip();
            ctxCustom.drawImage(baseCapImg, 0, 0, customizerCanvas.width, customizerCanvas.height);
            ctxCustom.restore();
            
            // 4. Handle style: if snapback or trucker, or custom text is typed, cover the original NY logo
            const hideLogo = (state.style !== 'fitted') || (state.text.length > 0);
            if (hideLogo) {
                // Copy clean fabric patch from the left panel and draw it over the NY logo
                ctxCustom.drawImage(
                    customizerCanvas, 
                    140, 265, 55, 55, // Source (clean fabric on cap)
                    206, 255, 55, 55  // Destination (NY logo spot)
                );
            }
            
            // 5. Draw Custom Text (Embroidery) if entered
            if (state.text) {
                drawEmbroideryText(state.text, state.font, state.threadHex);
            }
            
            // 6. Draw 3D Pearls
            if (state.addons.pearls) {
                drawPearls();
            }
            
            // 7. Draw Visor Piercing Rings
            if (state.addons.piercing) {
                drawPiercings();
            }
            
            updatePrice();
        }
        
        // Draw curved embroidery text
        function drawEmbroideryText(text, font, threadHex) {
            ctxCustom.save();
            
            let fontStyle = 'bold 30px monospace';
            let textY = 275;
            
            if (font === 'varsity') {
                fontStyle = 'bold 32px "Courier New", Courier, monospace';
            } else if (font === 'gothic') {
                fontStyle = 'bold 28px Georgia, serif';
            } else if (font === 'script') {
                fontStyle = 'bold 36px cursive';
                textY = 270;
            }
            
            ctxCustom.font = fontStyle;
            ctxCustom.textAlign = 'center';
            ctxCustom.textBaseline = 'middle';
            
            // Background thread shadow
            ctxCustom.strokeStyle = 'rgba(0,0,0,0.55)';
            ctxCustom.lineWidth = 6;
            ctxCustom.strokeText(text.toUpperCase(), 233, textY);
            
            // Stitch fill
            ctxCustom.fillStyle = threadHex;
            ctxCustom.fillText(text.toUpperCase(), 233, textY);
            
            // Thin inner line
            ctxCustom.strokeStyle = threadHex;
            ctxCustom.lineWidth = 1.5;
            ctxCustom.strokeText(text.toUpperCase(), 233, textY);
            
            ctxCustom.restore();
        }
        
        // Draw 3D glossy pearls
        function drawPearls() {
            const pearlCoords = [
                // Visor border
                {x: 165, y: 395, r: 4.5},
                {x: 190, y: 412, r: 4.5},
                {x: 216, y: 423, r: 5},
                {x: 242, y: 423, r: 5},
                {x: 268, y: 412, r: 4.5},
                {x: 293, y: 395, r: 4.5},
                
                // Left & Right front panels
                {x: 145, y: 285, r: 4},
                {x: 155, y: 285, r: 3.5},
                {x: 135, y: 285, r: 3.5},
                {x: 145, y: 275, r: 3.5},
                {x: 145, y: 295, r: 3.5},
                
                {x: 315, y: 285, r: 4},
                {x: 325, y: 285, r: 3.5},
                {x: 305, y: 285, r: 3.5},
                {x: 315, y: 275, r: 3.5},
                {x: 315, y: 295, r: 3.5},
                
                // Button
                {x: 233, y: 154, r: 6}
            ];
            
            pearlCoords.forEach(pearl => {
                ctxCustom.save();
                
                ctxCustom.shadowColor = 'rgba(0, 0, 0, 0.4)';
                ctxCustom.shadowBlur = 3;
                ctxCustom.shadowOffsetX = 1;
                ctxCustom.shadowOffsetY = 2;
                
                ctxCustom.beginPath();
                ctxCustom.arc(pearl.x, pearl.y, pearl.r, 0, Math.PI * 2);
                ctxCustom.fillStyle = '#f6f5f0';
                ctxCustom.fill();
                
                ctxCustom.shadowColor = 'transparent';
                
                // Gloss radial gradient
                const grad = ctxCustom.createRadialGradient(
                    pearl.x - pearl.r * 0.35, pearl.y - pearl.r * 0.35, pearl.r * 0.1,
                    pearl.x, pearl.y, pearl.r
                );
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.3, '#fcfbf7');
                grad.addColorStop(0.7, '#dfdacd');
                grad.addColorStop(1, '#a6a090');
                
                ctxCustom.beginPath();
                ctxCustom.arc(pearl.x, pearl.y, pearl.r, 0, Math.PI * 2);
                ctxCustom.fillStyle = grad;
                ctxCustom.fill();
                
                ctxCustom.restore();
            });
        }
        
        // Draw steel piercing rings
        function drawPiercings() {
            const rings = [
                {cx: 132, cy: 372, rx: 7, ry: 4, rot: 0.6},
                {cx: 141, cy: 381, rx: 7, ry: 4, rot: 0.6},
                {cx: 151, cy: 390, rx: 7, ry: 4, rot: 0.6}
            ];
            
            rings.forEach(ring => {
                ctxCustom.save();
                ctxCustom.translate(ring.cx, ring.cy);
                ctxCustom.rotate(ring.rot);
                
                ctxCustom.shadowColor = 'rgba(0, 0, 0, 0.45)';
                ctxCustom.shadowBlur = 2;
                ctxCustom.shadowOffsetY = 1.5;
                
                ctxCustom.beginPath();
                ctxCustom.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
                
                const grad = ctxCustom.createLinearGradient(-ring.rx, -ring.ry, ring.rx, ring.ry);
                grad.addColorStop(0, '#e0e0e0');
                grad.addColorStop(0.3, '#ffffff');
                grad.addColorStop(0.5, '#888888');
                grad.addColorStop(1, '#555555');
                
                ctxCustom.strokeStyle = grad;
                ctxCustom.lineWidth = 2.2;
                ctxCustom.stroke();
                
                ctxCustom.restore();
            });
        }
        
        function updatePrice() {
            let total = basePrices[state.style];
            
            Object.keys(state.addons).forEach(addon => {
                if (state.addons[addon]) {
                    total += addonPrices[addon];
                }
            });
            
            if (state.text) {
                total += 30; // Embroidery cost
            }
            
            customPriceEl.textContent = `${total} PLN`;
        }

        /* --- Panel Control Interactions --- */
        
        // Tab switching
        const tabBtns = document.querySelectorAll('.tab-btn');
        const panels = document.querySelectorAll('.control-panel');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.getAttribute('data-tab');
                
                tabBtns.forEach(b => b.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(`panel-${targetTab}`).classList.add('active');
            });
        });

        // Toggle options (Style, Color, Font, Thread)
        setupOptionSelector('#style-options .option-card', 'data-style', (val) => {
            state.style = val;
            drawCustomCap();
        });
        
        setupOptionSelector('#color-options .option-card', 'data-color', (val, card) => {
            state.color = val;
            state.colorHex = colorHexes[val];
            drawCustomCap();
        });
        
        setupOptionSelector('#font-options .option-card', 'data-font', (val) => {
            state.font = val;
            drawCustomCap();
        });
        
        setupOptionSelector('#thread-options .option-card', 'data-thread', (val, card) => {
            state.threadColor = val;
            state.threadHex = threadHexes[val];
            drawCustomCap();
        });

        // Checkboxes (Addons)
        const addonItems = document.querySelectorAll('#addon-options .checkbox-item');
        addonItems.forEach(item => {
            item.addEventListener('click', () => {
                const addon = item.getAttribute('data-addon');
                item.classList.toggle('active');
                state.addons[addon] = item.classList.contains('active');
                drawCustomCap();
            });
        });

        // Text input for embroidery
        const textInput = document.getElementById('embroidery-text');
        textInput.addEventListener('input', (e) => {
            state.text = e.target.value.trim();
            drawCustomCap();
        });

        function setupOptionSelector(selector, attrName, callback) {
            const cards = document.querySelectorAll(selector);
            cards.forEach(card => {
                card.addEventListener('click', () => {
                    cards.forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    const val = card.getAttribute(attrName);
                    callback(val, card);
                });
            });
        }

        // WhatsApp Form ordering
        const form = document.getElementById('customizer-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const userName = document.getElementById('user-name').value.trim();
            const userPhone = document.getElementById('user-phone').value.trim();
            const userEmail = document.getElementById('user-email').value.trim();
            const userNotes = document.getElementById('user-notes').value.trim();
            
            const styleLabel = state.style.toUpperCase();
            const colorLabel = state.color.replace('_', ' ').toUpperCase();
            
            const selectedAddons = [];
            if (state.addons.pearls) selectedAddons.push('Białe Perełki');
            if (state.addons.piercing) selectedAddons.push('Metalowy Piercing');
            if (state.addons.distressing) selectedAddons.push('Efekt Przetarcia');
            const addonsText = selectedAddons.length > 0 ? selectedAddons.join(', ') : 'Brak';
            
            const embroideryText = state.text ? `Tak (${state.text.toUpperCase()}, czcionka: ${state.font.toUpperCase()}, nitka: ${state.threadColor.toUpperCase()})` : 'Brak';
            const price = customPriceEl.textContent;
            
            const waMessage = `Cześć Grail.caps! Chcę zamówić customową czapkę:%0A%0A` +
                              `*Specyfikacja projektu:*%0A` +
                              `- Typ bazy: ${styleLabel}%0A` +
                              `- Kolor bazy: ${colorLabel}%0A` +
                              `- Dodatki ręczne: ${addonsText}%0A` +
                              `- Haft: ${embroideryText}%0A` +
                              `- Wycena projektu: ${price}%0A%0A` +
                              `*Dane kontaktowe:*%0A` +
                              `- Klient: ${userName}%0A` +
                              `- Telefon: ${userPhone}%0A` +
                              `- Email: ${userEmail}%0A` +
                              `- Notatka: ${userNotes || 'Brak'}%0A%0A` +
                              `Proszę o kontakt w celu potwierdzenia zamówienia!`;
            
            const waUrl = `https://wa.me/48500600700?text=${waMessage}`;
            
            const submitBtn = document.getElementById('submit-project-btn');
            submitBtn.textContent = 'Trwa wysyłanie...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert(`Dziękujemy ${userName}! Twój formularz został przygotowany. Otwieram aplikację WhatsApp...`);
                window.open(waUrl, '_blank');
                
                submitBtn.textContent = 'Zamów przez WhatsApp';
                submitBtn.disabled = false;
                form.reset();
                
                // Clear state
                state.text = '';
                textInput.value = '';
                addonItems.forEach(item => {
                    item.classList.remove('active');
                    const addon = item.getAttribute('data-addon');
                    state.addons[addon] = false;
                });
                drawCustomCap();
            }, 1000);
        });
    }
});
