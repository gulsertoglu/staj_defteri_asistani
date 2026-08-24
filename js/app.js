// ==============================================
// Main Application Logic
// ==============================================

// ==============================================
// DOM Elements
// ==============================================
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const outputPlaceholder = document.getElementById('output-placeholder');
const btnAiTransform = document.getElementById('btn-ai-transform');
const aiBtnText = document.getElementById('ai-btn-text');
const aiLoading = document.getElementById('ai-loading');
const btnCopyOutput = document.getElementById('btn-copy-output');
const btnDownloadDropdown = document.getElementById('btn-download-dropdown');
const downloadMenu = document.getElementById('download-menu');
const btnDownloadInput = document.getElementById('btn-download-input');
const apiKeyWarning = document.getElementById('api-key-warning');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// ==============================================
// Initialize
// ==============================================
document.addEventListener('DOMContentLoaded', () => {
    // Check API key
    checkApiKey();

    // Setup event listeners
    setupEventListeners();
});

// ==============================================
// Check API Key
// ==============================================
function checkApiKey() {
    if (!hasGeminiApiKey()) {
        apiKeyWarning.classList.remove('hidden');
        btnAiTransform.disabled = true;
    } else {
        apiKeyWarning.classList.add('hidden');
        btnAiTransform.disabled = false;
    }
}

// ==============================================
// Setup Event Listeners
// ==============================================
function setupEventListeners() {
    // AI Transform Button
    if (btnAiTransform) {
        btnAiTransform.addEventListener('click', handleAiTransform);
    }

    // Copy Button
    if (btnCopyOutput) {
        btnCopyOutput.addEventListener('click', handleCopyOutput);
    }

    // Download Dropdown Toggle
    if (btnDownloadDropdown && downloadMenu) {
        btnDownloadDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
            downloadMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', () => {
            downloadMenu.classList.add('hidden');
        });
    }

    // Download Options
    const downloadOptions = document.querySelectorAll('.download-option');
    downloadOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const format = option.dataset.format;
            handleExport(format, outputText.textContent);
            downloadMenu.classList.add('hidden');
        });
    });

    // Download Input (TXT)
    if (btnDownloadInput) {
        btnDownloadInput.addEventListener('click', () => {
            const content = inputText.value;
            if (!content.trim()) {
                showToast('İndirilecek içerik yok.', 'error');
                return;
            }
            handleExport('txt', content);
        });
    }
}

// ==============================================
// Handle AI Transform
// ==============================================
async function handleAiTransform() {
    const input = inputText.value.trim();

    if (!input) {
        showToast('Lütfen dönüştürülecek metin girin.', 'error');
        return;
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
        showToast('Lütfen önce Ayarlar sayfasından API anahtarınızı girin.', 'error');
        return;
    }

    // Show loading state
    btnAiTransform.disabled = true;
    aiBtnText.textContent = 'Dönüştürülüyor...';
    aiLoading.classList.remove('hidden');

    try {
        const result = await transformWithGemini(input, apiKey);

        // Display result
        outputText.textContent = result;
        outputText.classList.remove('hidden');
        outputPlaceholder.classList.add('hidden');

        // Enable download buttons
        btnDownloadDropdown.disabled = false;

        // Save to Firestore
        await createLog(input, result, 'success');

        showToast('Metin başarıyla dönüştürüldü!', 'success');

    } catch (error) {
        console.error('Transform error:', error);
        showToast(error.message || 'Dönüştürme sırasında hata oluştu.', 'error');

        // Log error to Firestore
        try {
            await createLog(input, error.message, 'error');
        } catch (logError) {
            console.error('Error logging failed:', logError);
        }
    } finally {
        // Reset button state
        btnAiTransform.disabled = !hasGeminiApiKey();
        aiBtnText.textContent = 'AI ile Dönüştür';
        aiLoading.classList.add('hidden');
    }
}

// ==============================================
// Handle Copy Output
// ==============================================
async function handleCopyOutput() {
    const content = outputText.textContent;

    if (!content) {
        showToast('Kopyalanacak içerik yok.', 'error');
        return;
    }

    try {
        await navigator.clipboard.writeText(content);
        showToast('Panoya kopyalandı!', 'success');
    } catch (error) {
        console.error('Copy error:', error);
        showToast('Kopyalama sırasında hata oluştu.', 'error');
    }
}

// ==============================================
// Toast Notification
// ==============================================
function showToast(message, type = 'info') {
    if (!toast || !toastMessage) return;

    // Set message
    toastMessage.textContent = message;

    // Set color based on type
    const colors = {
        success: 'bg-green-500 text-white',
        error: 'bg-red-500 text-white',
        info: 'bg-gray-800 text-white',
        warning: 'bg-amber-500 text-white'
    };

    toast.className = `fixed bottom-6 right-6 px-4 py-3 rounded-lg shadow-lg transition-all duration-300 z-50 ${colors[type] || colors.info}`;

    // Show
    setTimeout(() => {
        toast.classList.remove('translate-y-20', 'opacity-0');
    }, 10);

    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

// Make showToast global
window.showToast = showToast;
