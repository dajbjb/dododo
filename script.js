/**
 * Kingdom - Background Logic
 * Generates floating hearts for the 'Tech & Love' vibe.
 */

function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart');

    // Randomize Position
    heart.style.left = Math.random() * 100 + "vw";

    // Randomize Animation Duration (Speed)
    const duration = Math.random() * 5 + 5; // 5s to 10s
    heart.style.animationDuration = duration + "s";

    // Randomize Size
    heart.style.opacity = Math.random() * 0.5 + 0.1;

    const bg = document.getElementById('love-background');
    if (bg) bg.appendChild(heart);

    // Remove after animation
    setTimeout(() => {
        heart.remove();
    }, duration * 1000);
}

// Generate hearts periodically
setInterval(createHeart, 800);

/**
 * Navigation Logic
 */
const navItems = document.querySelectorAll('.nav-item');
const indicator = document.querySelector('.nav-indicator');
const views = document.querySelectorAll('.view');

function moveIndicator(el) {
    if (!el || !indicator) return;
    const rect = el.getBoundingClientRect();
    const navBar = document.querySelector('.glass-nav');
    if (!navBar) return;
    const navRect = navBar.getBoundingClientRect();
    const x = rect.left - navRect.left;
    indicator.style.transform = `translateX(${x}px)`;
}

// Initial position
setTimeout(() => {
    const activeItem = document.querySelector('.nav-item.active');
    if (activeItem) moveIndicator(activeItem);
}, 100);

// Update position on resize
window.addEventListener('resize', () => {
    const activeItem = document.querySelector('.nav-item.active');
    if (activeItem) moveIndicator(activeItem);
});

navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        moveIndicator(item);

        const target = item.getAttribute('data-tab');
        views.forEach(v => {
            v.classList.remove('active');
            if (v.id === target) v.classList.add('active');
        });
    });
});

/**
 * Home Section Logic (Boutique Header)
 */
function updateClock() {
    const now = new Date();
    const hour = now.getHours();

    const hours = String(hour).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    const clockElement = document.getElementById('digital-clock');
    if (clockElement) {
        clockElement.textContent = `${hours}:${minutes}`;
    }

    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('en-US', options).toUpperCase();
    const dateElement = document.getElementById('digital-date');
    if (dateElement) {
        dateElement.textContent = dateString;
    }

    const ambientLight = document.getElementById('ambient-light');
    if (ambientLight) {
        if (hour >= 6 && hour < 18) {
            ambientLight.classList.add('day');
            ambientLight.classList.remove('night');
        } else {
            ambientLight.classList.add('night');
            ambientLight.classList.remove('day');
        }
    }
}

setInterval(updateClock, 1000);
updateClock();

/**
 * Gallery & Memories Logic - PERSISTENCE & COMPRESSION
 */
let memories = JSON.parse(localStorage.getItem('kingdom_memories')) || [];

// Add Sample Data if empty
if (memories.length === 0) {
    const samples = [
        {
            id: 1704540000001,
            text: "ערב רומנטי בלתי נשכח מתחת לאור הנרות. הטעמים, המוזיקה והאווירה היו פשוט מושלמים.",
            themeColor: 'rgba(224, 191, 184, 0.4)',
            isCollapsed: false,
            images: [
                { src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80", frame: 'frame-classic-gold', filter: 'ai-filter-0' },
                { src: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80", frame: 'frame-modern-glass', filter: 'ai-filter-1' }
            ]
        },
        {
            id: 1704540000002,
            text: "השקיעה הכי יפה שראינו בשנה האחרונה. רגע של שקט מול עוצמתו של הים.",
            themeColor: 'rgba(242, 210, 189, 0.4)',
            isCollapsed: true,
            images: [
                { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80", frame: 'frame-polaroid', filter: 'ai-filter-2' }
            ]
        },
        {
            id: 1704540000003,
            text: "זמן יצירה וריכוז. הממלכה הטכנולוגית שלי במיטבה.",
            themeColor: 'rgba(44, 62, 80, 0.4)',
            isCollapsed: true,
            images: [
                { src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", frame: 'frame-minimal-rose', filter: 'ai-filter-0' },
                { src: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80", frame: 'frame-modern-glass', filter: 'ai-filter-3' }
            ]
        },
        {
            id: 1704540000004,
            text: "טיול בוקר ביער הקסום. האוויר נקי והנשימה עמוקה.",
            themeColor: 'rgba(76, 161, 175, 0.4)',
            isCollapsed: true,
            images: [
                { src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80", frame: 'frame-classic-gold', filter: 'ai-filter-2' }
            ]
        }
    ];
    memories = samples;
    localStorage.setItem('kingdom_memories', JSON.stringify(memories));
}

let currentDraftImages = [];

function syncStorage() {
    try {
        localStorage.setItem('kingdom_memories', JSON.stringify(memories));
    } catch (e) {
        console.error("Storage limit reached.");
    }
}

/**
 * AI Image Compression Logic
 * Ensures images load fast and don't break LocalStorage limits.
 */
async function compressImage(base64Str, maxWidth = 800) {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Str;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const scale = maxWidth / img.width;
            if (scale < 1) {
                canvas.width = maxWidth;
                canvas.height = img.height * scale;
            } else {
                canvas.width = img.width;
                canvas.height = img.height;
            }
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
    });
}

const galleryUpload = document.getElementById('gallery-upload');
const reorderList = document.getElementById('reorder-list');
const previewArea = document.getElementById('create-preview-area');
const saveImagesBtn = document.getElementById('save-images-btn');
const textModal = document.getElementById('text-modal');
const galleryText = document.getElementById('gallery-text');
const charCount = document.getElementById('char-count');
const confirmPostBtn = document.getElementById('confirm-post');
const cancelPostBtn = document.getElementById('cancel-post');
const memoriesList = document.getElementById('memories-list');

// 1. Image Selection & Preview
if (galleryUpload) {
    galleryUpload.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files).slice(0, 5 - currentDraftImages.length);
        const aiLoader = document.getElementById('ai-loader');
        if (aiLoader) aiLoader.style.display = 'flex';

        for (const file of files) {
            const reader = new FileReader();
            const rawData = await new Promise(r => {
                reader.onload = (ev) => r(ev.target.result);
                reader.readAsDataURL(file);
            });
            const compressed = await compressImage(rawData);
            currentDraftImages.push(compressed);
        }

        if (aiLoader) aiLoader.style.display = 'none';
        renderDraftPreview();
        if (previewArea) previewArea.style.display = 'block';
    });
}

function renderDraftPreview() {
    if (!reorderList) return;
    reorderList.innerHTML = '';
    currentDraftImages.forEach((imgSrc, index) => {
        const div = document.createElement('div');
        div.className = 'reorder-item';
        div.draggable = true;
        div.innerHTML = `<img src="${imgSrc}"><button class="delete-img-btn" onclick="removeDraftImage(${index})"><i class="fa-solid fa-xmark"></i></button>`;
        div.addEventListener('dragstart', () => div.classList.add('dragging'));
        div.addEventListener('dragend', () => div.classList.remove('dragging'));
        reorderList.appendChild(div);
    });
}

window.removeDraftImage = (index) => {
    currentDraftImages.splice(index, 1);
    if (currentDraftImages.length === 0 && previewArea) previewArea.style.display = 'none';
    renderDraftPreview();
};

// 2. Drag to Reorder
if (reorderList) {
    reorderList.addEventListener('dragover', (e) => {
        e.preventDefault();
        const draggingItem = document.querySelector('.dragging');
        const siblings = [...reorderList.querySelectorAll('.reorder-item:not(.dragging)')];
        let nextSibling = siblings.find(sib => e.clientY <= sib.getBoundingClientRect().top + sib.getBoundingClientRect().height / 2);
        reorderList.insertBefore(draggingItem, nextSibling);
        currentDraftImages = [...reorderList.querySelectorAll('.reorder-item img')].map(img => img.src);
    });
}

// 3. Save Logic
if (saveImagesBtn) saveImagesBtn.addEventListener('click', () => { if (textModal) textModal.style.display = 'flex'; });
if (galleryText && charCount) galleryText.addEventListener('input', (e) => charCount.textContent = e.target.value.length);
if (cancelPostBtn) cancelPostBtn.addEventListener('click', () => { if (textModal) textModal.style.display = 'none'; });

if (confirmPostBtn) {
    confirmPostBtn.addEventListener('click', () => {
        const aiLoader = document.getElementById('ai-loader');
        if (aiLoader) aiLoader.style.display = 'flex';

        setTimeout(() => {
            const frameStyles = ['frame-classic-gold', 'frame-polaroid', 'frame-modern-glass', 'frame-minimal-rose'];
            const themeColors = ['rgba(224, 191, 184, 0.4)', 'rgba(242, 210, 189, 0.4)', 'rgba(44, 62, 80, 0.4)', 'rgba(76, 161, 175, 0.4)'];

            const newMemory = {
                id: Date.now(),
                images: currentDraftImages.map((img, idx) => ({
                    src: img,
                    frame: frameStyles[Math.floor(Math.random() * frameStyles.length)],
                    filter: `ai-filter-${idx % 4}`
                })),
                text: galleryText.value,
                themeColor: themeColors[Math.floor(Math.random() * themeColors.length)],
                isCollapsed: false
            };
            memories.unshift(newMemory);
            syncStorage();
            currentDraftImages = [];
            if (galleryText) galleryText.value = '';
            if (previewArea) previewArea.style.display = 'none';
            if (textModal) textModal.style.display = 'none';
            if (aiLoader) aiLoader.style.display = 'none';
            renderMemories();
            const viewTab = document.querySelector('[data-gallery-tab="view"]');
            if (viewTab) viewTab.click();
        }, 1500);
    });
}

function renderMemories() {
    if (!memoriesList) return;
    memoriesList.innerHTML = memories.length === 0 ? `<div class="gallery-placeholder"><i class="fa-solid fa-wand-sparkles"></i><p>הזיכרונות שלכם יופיעו כאן</p></div>` : '';

    memories.forEach(memory => {
        const item = document.createElement('div');
        item.className = `memory-item ${memory.isCollapsed ? 'collapsed' : ''}`;
        item.innerHTML = `
            <div class="memory-theme-overlay" style="background: ${memory.themeColor}"></div>
            <div class="memory-header" style="padding:0 20px; display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center; flex:1; overflow:hidden;">
                   <span class="memory-date" style="color:rgba(255,255,255,0.3); font-size:0.75rem; font-family:'Montserrat'; letter-spacing:2px; flex-shrink:0;">
                        ${new Date(memory.id).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                    <div class="collapsed-preview-text" style="margin-right:15px; flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                        ${memory.text || 'זיכרון ללא כותרת'}
                    </div>
                </div>
                <div class="memory-actions">
                    <button class="action-btn toggle-btn" onclick="toggleExpand(${memory.id})" title="הגדל/הקטן"><i class="fa-solid ${memory.isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'}"></i></button>
                    <button class="action-btn" onclick="editMemoryText(${memory.id})" title="ערוך טקסט"><i class="fa-solid fa-pen-nib"></i></button>
                    <button class="action-btn delete" onclick="deleteMemory(${memory.id})" title="מחק זיכרון"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            </div>
            <div class="memory-content">
                <div class="memory-images">
                    ${memory.images.map((imgObj, idx) => `
                        <div class="memory-img-wrapper ${imgObj.frame}">
                            <img src="${imgObj.src}" class="ai-styled-img ${imgObj.filter}">
                            <button class="delete-img-btn" onclick="deleteImageFromMemory(${memory.id}, ${idx})"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                    `).join('')}
                    ${memory.text ? `<div class="memory-img-wrapper frame-text-card"><div class="text-frame-content">${memory.text}</div></div>` : ''}
                    <button class="add-img-btn" onclick="addImageToMemoryPrompt(${memory.id})"><i class="fa-solid fa-sparkles"></i> AI: הוסף רגע נוסף לזיכרון</button>
                </div>
            </div>`;
        memoriesList.appendChild(item);
    });
}

window.toggleExpand = (id) => {
    const mem = memories.find(m => m.id === id);
    if (mem) { mem.isCollapsed = !mem.isCollapsed; syncStorage(); renderMemories(); }
};

window.deleteMemory = (id) => {
    if (confirm('מחק זיכרון?')) { memories = memories.filter(m => m.id !== id); syncStorage(); renderMemories(); }
};

window.editMemoryText = (id) => {
    const mem = memories.find(m => m.id === id);
    const t = prompt('ערוך טקסט:', mem.text);
    if (t !== null) { mem.text = t; syncStorage(); renderMemories(); }
};

window.deleteImageFromMemory = (memId, imgIdx) => {
    const mem = memories.find(m => m.id === memId);
    if (mem && mem.images.length > 1) { mem.images.splice(imgIdx, 1); syncStorage(); renderMemories(); }
    else if (mem) window.deleteMemory(memId);
};

window.addImageToMemoryPrompt = (id) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const aiLoader = document.getElementById('ai-loader');
            if (aiLoader) aiLoader.style.display = 'flex';
            const reader = new FileReader();
            const rawData = await new Promise(r => {
                reader.onload = (ev) => r(ev.target.result);
                reader.readAsDataURL(file);
            });
            const compressed = await compressImage(rawData);
            const mem = memories.find(m => m.id === id);
            if (mem.images.length < 5) {
                mem.images.push({ src: compressed, frame: 'frame-modern-glass', filter: 'ai-filter-0' });
                syncStorage(); renderMemories();
            }
            if (aiLoader) aiLoader.style.display = 'none';
        }
    };
    i.click();
};

/**
 * Gallery Tab Logic
 */
const galleryTabs = document.querySelectorAll('.gallery-tab');
const galleryContents = document.querySelectorAll('.gallery-content');
const galleryIndicator = document.querySelector('.gallery-tab-indicator');

galleryTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
        galleryTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        if (galleryIndicator) galleryIndicator.style.transform = `translateX(${index * 100}%)`;
        const target = tab.getAttribute('data-gallery-tab');
        galleryContents.forEach(c => {
            c.classList.remove('active');
            if (c.id === `gallery-${target}`) c.classList.add('active');
        });
        if (target === 'view') renderMemories();
    });
});

document.addEventListener('DOMContentLoaded', renderMemories);
