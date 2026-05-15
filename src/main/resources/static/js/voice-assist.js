/** Voice commands — English + Hindi with clear on-screen + spoken replies */
const VoiceAssist = (() => {
    const $ = id => document.getElementById(id);
    let recognition = null;
    let listening = false;
    let lang = localStorage.getItem('shaktisafe-voice-lang') || 'hi';
    let lastHeard = '';

    const UI = {
        hi: {
            idle: 'माइक दबाएँ और बोलें',
            listening: 'सुन रही हूँ… अब बोलें',
            micDenied: 'माइक की अनुमति दें',
            unsupported: 'Chrome या Edge इस्तेमाल करें',
            placeholder: 'आपकी आवाज़ यहाँ दिखेगी…'
        },
        en: {
            idle: 'Tap microphone and speak',
            listening: 'Listening… speak now',
            micDenied: 'Allow microphone access',
            unsupported: 'Use Chrome or Edge for voice',
            placeholder: 'Your speech will appear here…'
        }
    };

    const ANSWERS = {
        help: {
            hi: 'मैं मदद कर सकती हूँ। बोलें: "SOS", "हेल्पलाइन", "संपर्क जोड़ना", या "पुलिस"। नीचे बटन भी दबा सकते हैं।',
            en: 'I can help. Say: SOS, helpline, add contact, or police. You can also tap the buttons below.'
        },
        contacts: {
            hi: 'संपर्क जोड़ने के लिए: पहले लॉगिन करें। फिर Contacts में नाम, 10 अंकों का मोबाइल और ईमेल भरें। Add contact दबाएँ। SOS पर उन्हें अलर्ट मिलेगा।',
            en: 'To add a contact: sign in first. Open Contacts, enter name, 10-digit mobile, and email. Tap Add contact. They get alerts when you send SOS.'
        },
        sos: {
            hi: 'SOS के लिए लॉगिन करें और Emergency SOS बटन 3 सेकंड दबाए रखें। आपका लाइव लोकेशन संपर्कों को जाएगा।',
            en: 'For SOS: sign in, then hold the Emergency SOS button for 3 seconds. Your live location goes to your contacts.'
        },
        police: {
            hi: 'पुलिस आपात नंबर: 100। तुरंत कॉल करें अगर खतरा हो।',
            en: 'Police emergency number: 100. Call immediately if you are in danger.'
        },
        helpline: {
            hi: 'महिला हेल्पलाइन: 1091 (24 घंटे)। एम्बुलेंस: 108। राष्ट्रीय: 112।',
            en: 'Women helpline: 1091 (24 hours). Ambulance: 108. National emergency: 112.'
        },
        ambulance: {
            hi: 'एम्बुलेंस: 108।',
            en: 'Ambulance: 108.'
        },
        chat: {
            hi: 'चैट खोल रही हूँ — वहाँ और सवाल पूछ सकते हैं।',
            en: 'Opening chat — you can ask more questions there.'
        },
        unknown: {
            hi: 'समझ नहीं आया। बोलें: "मदद", "SOS", "संपर्क जोड़ना", या "हेल्पलाइन"।',
            en: 'I did not understand. Try: help, SOS, add contact, or helpline.'
        }
    };

    function t(key) {
        return UI[lang]?.[key] || UI.en[key];
    }

    function answer(action) {
        const pack = ANSWERS[action] || ANSWERS.unknown;
        const text = pack[lang] || pack.en;
        const replyEl = $('voiceReply');
        if (replyEl) {
            replyEl.textContent = text;
            replyEl.classList.add('show');
        }
        speak(text);
        return text;
    }

    function setStatus(text, type) {
        const el = $('voiceStatus');
        if (!el) return;
        el.textContent = text;
        el.className = 'voice-status' + (type ? ' ' + type : '');
    }

    function setTranscript(text) {
        const el = $('voiceTranscript');
        if (el) el.textContent = text || t('placeholder');
    }

    function speak(text) {
        if (!window.speechSynthesis || !text) return;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        u.rate = 0.9;
        speechSynthesis.cancel();
        setTimeout(() => speechSynthesis.speak(u), 50);
    }

    /** Smarter matching — natural phrases like "help me add contact" */
    function matchCommand(transcript) {
        const raw = transcript.toLowerCase().trim();
        if (!raw) return null;

        const has = (...words) => words.some(w => raw.includes(w));

        if (has('sos', 'panic', 'emergency', 'bachao', 'बचाओ', 'आपात', 'bachao', 'save me', 'help me now')) {
            return 'sos';
        }
        if (has('contact', 'contacts', 'संपर्क', 'sampark', 'रिश्तेदार', 'add contact', 'adding contact',
            'add number', 'phone number', 'जोड़', 'jodna', 'jodo', 'number add', 'emergency contact')) {
            return 'contacts';
        }
        if (has('helpline', '1091', 'women helpline', 'महिला', 'हेल्पलाइन', 'helpline number')) {
            return 'helpline';
        }
        if (has('police', 'पुलिस', '100', 'call police')) {
            return 'police';
        }
        if (has('ambulance', '108', 'एम्बुलेंस', 'hospital')) {
            return 'ambulance';
        }
        if (has('chat', 'चैट', 'shakti', 'bot', 'talk')) {
            return 'chat';
        }
        if (has('help', 'मदद', 'madad', 'सहायता', 'help me', 'how to', 'kaise', 'कैसे', 'guide', 'assist')) {
            return 'help';
        }
        return null;
    }

    function processTranscript(transcript) {
        if (!transcript || !transcript.trim()) return;
        const text = transcript.trim();
        setTranscript(text);
        lastHeard = text;

        const action = matchCommand(text);
        setStatus(lang === 'hi' ? 'समझा और जवाब दे रही हूँ…' : 'Got it — replying…', 'active');

        switch (action) {
            case 'help':
                answer('help');
                break;
            case 'contacts':
                answer('contacts');
                document.getElementById('contactsSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                if (typeof Chatbot !== 'undefined') {
                    Chatbot.toggle(true);
                    setTimeout(() => Chatbot.send(lang === 'hi' ? 'संपर्क कैसे जोड़ें?' : 'How to add contacts?'), 400);
                }
                break;
            case 'sos':
                answer('sos');
                document.getElementById('sosSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                if (window.ShaktiApp?.triggerSos) {
                    window.ShaktiApp.triggerSos();
                } else {
                    document.getElementById('sosBtn')?.click();
                }
                break;
            case 'police':
                answer('police');
                break;
            case 'helpline':
                answer('helpline');
                break;
            case 'ambulance':
                answer('ambulance');
                break;
            case 'chat':
                answer('chat');
                if (typeof Chatbot !== 'undefined') Chatbot.toggle(true);
                break;
            default:
                answer('unknown');
                if (typeof Chatbot !== 'undefined') {
                    Chatbot.toggle(true);
                    setTimeout(() => Chatbot.send(text), 300);
                }
        }

        setStatus(lang === 'hi' ? 'फिर बोलने के लिए माइक दबाएँ' : 'Tap mic to speak again', '');
    }

    function setListening(on) {
        listening = on;
        $('voiceBtn')?.classList.toggle('listening', on);
        $('voiceBtnRing')?.classList.toggle('listening', on);
        setStatus(on ? t('listening') : t('idle'), on ? 'active' : '');
    }

    function applyLang(newLang) {
        lang = newLang === 'en' ? 'en' : 'hi';
        localStorage.setItem('shaktisafe-voice-lang', lang);
        if (recognition) recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        document.querySelectorAll('[data-voice-lang]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.voiceLang === lang);
        });
        setTranscript('');
        const r = $('voiceReply');
        if (r) { r.textContent = '—'; r.classList.remove('show'); }
        setStatus(t('idle'), '');
    }

    function start() {
        if (!recognition) {
            setStatus(t('unsupported'), 'error');
            return;
        }
        if (listening) {
            recognition.stop();
            return;
        }
        lastHeard = '';
        try {
            recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
            recognition.start();
        } catch {
            setStatus(lang === 'hi' ? 'माइक शुरू नहीं हो सका — फिर दबाएँ' : 'Could not start mic — tap again', 'error');
        }
    }

    function init() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const btn = $('voiceBtn');

        if (!SpeechRecognition) {
            btn?.classList.add('unsupported');
            setStatus(t('unsupported'), 'error');
            return;
        }

        recognition = new SpeechRecognition();
        recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.maxAlternatives = 3;

        let finalText = '';
        let silenceTimer = null;

        function scheduleProcess() {
            clearTimeout(silenceTimer);
            silenceTimer = setTimeout(() => {
                if (finalText.trim()) {
                    processTranscript(finalText);
                    finalText = '';
                }
                if (listening) {
                    try { recognition.stop(); } catch { /* ignore */ }
                }
            }, 900);
        }

        recognition.onstart = () => {
            finalText = '';
            setListening(true);
        };

        recognition.onend = () => {
            setListening(false);
            clearTimeout(silenceTimer);
            if (finalText.trim()) {
                processTranscript(finalText);
                finalText = '';
            }
        };

        recognition.onerror = (e) => {
            if (e.error === 'not-allowed') setStatus(t('micDenied'), 'error');
            else if (e.error === 'no-speech') {
                setStatus(lang === 'hi' ? 'आवाज़ नहीं सुनी — फिर बोलें' : 'No speech heard — try again', 'error');
            } else if (e.error !== 'aborted') {
                setStatus(lang === 'hi' ? 'फिर कोशिश करें' : 'Try again', 'error');
            }
            setListening(false);
        };

        recognition.onresult = (e) => {
            let interim = '';
            let latestFinal = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const tx = e.results[i][0].transcript;
                if (e.results[i].isFinal) {
                    latestFinal += tx;
                } else {
                    interim += tx;
                }
            }
            if (latestFinal) {
                finalText += (finalText ? ' ' : '') + latestFinal.trim();
            }
            setTranscript(finalText || interim || t('placeholder'));
            if (finalText) scheduleProcess();
        };

        btn?.addEventListener('click', start);

        document.querySelectorAll('[data-voice-lang]').forEach(b => {
            b.addEventListener('click', () => applyLang(b.dataset.voiceLang));
        });

        document.querySelectorAll('[data-voice-cmd]').forEach(chip => {
            chip.addEventListener('click', () => {
                processTranscript(chip.dataset.voiceCmd);
            });
        });

        applyLang(lang);
    }

    return { init, start, setLang: applyLang, process: processTranscript };
})();
