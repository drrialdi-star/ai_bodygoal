document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const chatBox = document.getElementById('chat-box');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const typingIndicator = document.getElementById('typing-indicator');
    
    // BMI Elements
    const weightInput = document.getElementById('weight');
    const heightInput = document.getElementById('height');
    const calcBmiBtn = document.getElementById('calc-bmi-btn');
    const bmiResult = document.getElementById('bmi-result');
    const bmiScoreDisplay = document.getElementById('bmi-score');
    const bmiCategoryDisplay = document.getElementById('bmi-category');

    // Chat Logic
    function appendMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');
        
        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');
        
        // Parse basic markdown-like bold text (e.g. **text**)
        let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Parse new lines
        formattedText = formattedText.replace(/\n/g, '<br>');
        
        contentDiv.innerHTML = formattedText;
        messageDiv.appendChild(contentDiv);
        
        chatBox.appendChild(messageDiv);
        scrollToBottom();
    }

    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function showTyping() {
        chatBox.appendChild(typingIndicator); // Move to bottom
        typingIndicator.classList.remove('hidden');
        scrollToBottom();
    }

    function hideTyping() {
        typingIndicator.classList.add('hidden');
    }

    // Groq API Logic
    async function getGroqResponse(userText, apiKey) {
        if (apiKey === "PASTE_GROQ_API_KEY_DISINI") {
            return "Silakan masukkan Groq API Key Anda ke dalam file script.js terlebih dahulu.";
        }
        
        try {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        {
                            role: "system",
                            content: "Kamu adalah FitBot, seorang AI Personal Trainer profesional yang ahli dalam menurunkan berat badan, olahraga, nutrisi, dan jadwal diet. Jawab pertanyaan dengan ramah, berikan emoji yang sesuai, dan gunakan bahasa Indonesia yang santai tapi profesional."
                        },
                        {
                            role: "user",
                            content: userText
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 1024
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.log("Groq Error Response:", errorData);
                const errorMsg = errorData.error?.message || "Unknown Error";
                throw new Error(`API Error: ${response.status} - ${errorMsg}`);
            }

            const data = await response.json();
            if (data.choices && data.choices.length > 0) {
                return data.choices[0].message.content;
            } else {
                return "Maaf, saya tidak bisa memproses permintaan itu saat ini.";
            }
        } catch (error) {
            console.error("Groq API Error:", error);
            return `Maaf, terjadi kesalahan saat menghubungi server AI. Detail error: ${error.message}`;
        }
    }

    async function processUserMessage(message) {
        if (!message.trim()) return;
        
        const apiKey = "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";
        
        appendMessage(message, 'user');
        chatInput.value = '';
        
        showTyping();
        
        const responseText = await getGroqResponse(message, apiKey);
        
        hideTyping();
        appendMessage(responseText, 'bot');
    }

    // Event Listeners for Chat
    sendBtn.addEventListener('click', () => {
        processUserMessage(chatInput.value);
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            processUserMessage(chatInput.value);
        }
    });

    // Make suggestion function global so it can be called from onclick attributes in HTML
    window.sendSuggestion = function(text) {
        processUserMessage(text);
    };

    // BMI Calculator Logic
    calcBmiBtn.addEventListener('click', () => {
        const weight = parseFloat(weightInput.value);
        const heightCm = parseFloat(heightInput.value);
        
        if (isNaN(weight) || isNaN(heightCm) || weight <= 0 || heightCm <= 0) {
            alert("Mohon masukkan angka berat dan tinggi badan yang valid.");
            return;
        }

        const heightM = heightCm / 100;
        const bmi = weight / (heightM * heightM);
        const roundedBmi = bmi.toFixed(1);
        
        let category = '';
        let color = '';

        if (bmi < 18.5) {
            category = 'Kurus (Kekurangan berat badan)';
            color = '#38bdf8'; // Blue
        } else if (bmi >= 18.5 && bmi < 24.9) {
            category = 'Normal (Ideal)';
            color = '#22c55e'; // Green
        } else if (bmi >= 25 && bmi < 29.9) {
            category = 'Kelebihan berat badan';
            color = '#f59e0b'; // Yellow/Orange
        } else {
            category = 'Obesitas';
            color = '#ef4444'; // Red
        }

        bmiScoreDisplay.textContent = roundedBmi;
        bmiScoreDisplay.style.color = color;
        bmiCategoryDisplay.textContent = category;
        
        bmiResult.classList.remove('hidden');
    });
});
