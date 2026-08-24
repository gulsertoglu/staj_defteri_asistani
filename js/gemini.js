// ==============================================
// Gemini AI API Integration
// ==============================================

// Default prompt template
const PROMPT_TEMPLATE = `Sen bir staj defteri asistanısın. Aşağıdaki ham notları profesyonel bir staj defteri formatına dönüştür.

Kurallar:
- Resmi ve profesyonel dil kullan
- Tarih ve gün bilgisini otomatik ekle
- Madde madde düzenle
- Teknik terimleri koru
- Çıktı sadece staj defteri formatında olmalı, başka açıklama ekleme

HAM NOTLAR:
{input}`;

// ==============================================
// Gemini API Call
// ==============================================
async function transformWithGemini(inputText, apiKey) {
    if (!apiKey) {
        throw new Error('Gemini API anahtarı ayarlanmamış. Lütfen Ayarlar sayfasından API anahtarınızı girin.');
    }

    if (!inputText || inputText.trim() === '') {
        throw new Error('Dönüştürülecek metin bulunamadı.');
    }

    const prompt = PROMPT_TEMPLATE.replace('{input}', inputText);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const requestBody = {
        contents: [{
            parts: [{
                text: prompt
            }]
        }],
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
            topP: 0.8,
            topK: 40
        }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API hatası: ${response.status}`);
        }

        const data = await response.json();

        if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
            throw new Error('Geçersiz API yanıtı.');
        }

        return data.candidates[0].content.parts[0].text;

    } catch (error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            throw new Error('Ağ hatası. İnternet bağlantınızı ve API anahtarınızı kontrol edin.');
        }
        throw error;
    }
}

// ==============================================
// API Key Management (localStorage)
// ==============================================
function getGeminiApiKey() {
    return localStorage.getItem('gemini_api_key') || '';
}

function setGeminiApiKey(key) {
    localStorage.setItem('gemini_api_key', key);
}

function hasGeminiApiKey() {
    return !!getGeminiApiKey();
}
