// Supabase Configuration
const supabaseUrl = 'https://qrdjlydtrymnyxxoxvnc.supabase.co';
// The user provided KEY is used here
const supabaseKey = 'sb_publishable_9B05ZJ3HXlo_JyFA3oPtkA_DzX6Z4Nz';
const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

// DOM Elements
const createNav = document.querySelector('a[href="#create"]');
const galleryNav = document.querySelector('a[href="#gallery"]');
const createSection = document.getElementById('create');
const gallerySection = document.getElementById('gallery');
const form = document.getElementById('poster-form');
const promptInput = document.getElementById('prompt-input');
const resultContainer = document.getElementById('result-container');
const loadingState = document.getElementById('loading-state');
const posterResult = document.getElementById('poster-result');
const generatedImage = document.getElementById('generated-image');
const downloadBtn = document.getElementById('download-btn');
const shareBtn = document.getElementById('share-btn');
const galleryGrid = document.getElementById('gallery-grid');

// Current App State
let currentPrompt = '';
let currentImageUrl = '';

// Navigation Logic
createNav.addEventListener('click', (e) => {
    e.preventDefault();
    createNav.classList.add('active');
    galleryNav.classList.remove('active');
    createSection.classList.remove('hidden');
    gallerySection.classList.add('hidden');
});

galleryNav.addEventListener('click', (e) => {
    e.preventDefault();
    galleryNav.classList.add('active');
    createNav.classList.remove('active');
    gallerySection.classList.remove('hidden');
    createSection.classList.add('hidden');
    loadGallery();
});

// Generate Poster Logic
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    currentPrompt = promptInput.value.trim();
    if (!currentPrompt) return;
    
    // UI Updates
    resultContainer.classList.remove('hidden');
    loadingState.classList.remove('hidden');
    posterResult.classList.add('hidden');
    
    try {
        // We use Pollinations AI for free, fast, high-quality image generation based on prompts
        // We append a random seed to avoid browser caching of the same prompt
        const seed = Math.floor(Math.random() * 100000);
        const encodedPrompt = encodeURIComponent(`${currentPrompt}, cinematic, highly detailed, professional masterpiece, 8k resolution`);
        const imageUrl = `https://pollinations.ai/p/${encodedPrompt}?width=800&height=1200&seed=${seed}&model=flux`;
        
        // Preload image before showing
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            currentImageUrl = imageUrl;
            generatedImage.src = imageUrl;
            
            // Show result
            loadingState.classList.add('hidden');
            posterResult.classList.remove('hidden');
            
            // Auto-save to Supabase in the background
            saveToSupabase(currentPrompt, currentImageUrl, false);
        };
        
        img.onerror = () => {
            alert('Failed to generate image. Please try another prompt.');
            loadingState.classList.add('hidden');
        };
        
        img.src = imageUrl;
        
    } catch (error) {
        console.error("Error generating poster:", error);
        alert('An error occurred during generation.');
        loadingState.classList.add('hidden');
    }
});

// Save to Supabase DB (Table: posters -> prompt, image_url, created_at)
async function saveToSupabase(prompt, imageUrl, showNotification = false) {
    try {
        const { data, error } = await supabase
            .from('posters')
            .insert([
                { prompt: prompt, image_url: imageUrl }
            ]);
            
        if (error) {
            console.warn("Supabase Save Error (maybe table 'posters' doesn't exist or RLS is blocked):", error);
            if (showNotification) alert('Error saving to gallery. Please make sure the Supabase table "posters" exists with RLS disabled for inserts.');
            return;
        }
        
        if (showNotification) {
            const originalText = shareBtn.innerHTML;
            shareBtn.innerHTML = '<i class="ti ti-check"></i> Saved!';
            setTimeout(() => shareBtn.innerHTML = originalText, 2000);
        }
    } catch (error) {
        console.error("Error saving to db:", error);
    }
}

// Manual Save Button
shareBtn.addEventListener('click', () => {
    if (currentPrompt && currentImageUrl) {
        saveToSupabase(currentPrompt, currentImageUrl, true);
    }
});

// Download Button Logic
downloadBtn.addEventListener('click', async () => {
    if (!currentImageUrl) return;
    try {
        const response = await fetch(currentImageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `LuminaPoster-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Error downloading image:", error);
        alert('Could not download image directly due to CORS. You can right-click and "Save Image As".');
    }
});

// Load Gallery from Supabase
async function loadGallery() {
    galleryGrid.innerHTML = '<div class="loader gallery-loader"></div>';
    
    try {
        const { data, error } = await supabase
            .from('posters')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20);
            
        if (error) {
            console.warn("Error fetching gallery:", error);
            galleryGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: rgba(255,0,0,0.1); border-radius: 12px;">
                    <i class="ti ti-alert-circle" style="font-size: 3rem; color: #ff4757; margin-bottom: 1rem; display: block;"></i>
                    <h3>Could not load gallery</h3>
                    <p style="color: #a0a5b8; margin-top: 0.5rem;">Please ensure the Supabase 'posters' table exists with columns: id, prompt, image_url, created_at.</p>
                </div>
            `;
            return;
        }
        
        if (!data || data.length === 0) {
            galleryGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                    <i class="ti ti-photo" style="font-size: 3rem; color: #4a4f63; margin-bottom: 1rem; display: block;"></i>
                    <h3>Gallery is empty</h3>
                    <p style="color: #a0a5b8; margin-top: 0.5rem;">Be the first to generate and save a striking poster!</p>
                </div>
            `;
            return;
        }
        
        // Render Gallery Items
        galleryGrid.innerHTML = '';
        data.forEach(item => {
            const date = new Date(item.created_at || Date.now()).toLocaleDateString();
            const el = document.createElement('div');
            el.className = 'gallery-item fade-in';
            el.innerHTML = `
                <img src="${item.image_url}" alt="${item.prompt}" loading="lazy" crossorigin="anonymous">
                <div class="gallery-item-overlay">
                    <p>${item.prompt}</p>
                    <span class="gallery-item-date">${date}</span>
                </div>
            `;
            
            // Allow clicking to preview/download
            el.addEventListener('click', () => {
                promptInput.value = item.prompt;
                createNav.click(); // Switch to create tab
                currentImageUrl = item.image_url;
                currentPrompt = item.prompt;
                generatedImage.src = currentImageUrl;
                resultContainer.classList.remove('hidden');
                loadingState.classList.add('hidden');
                posterResult.classList.remove('hidden');
            });
            
            galleryGrid.appendChild(el);
        });
        
    } catch (error) {
        console.error("Failed to load gallery:", error);
    }
}
