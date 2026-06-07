const AppConfig = Object.freeze({
    API_BASE: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://127.0.0.1:8000'
        : 'https://api.nowflow.com'   // ← üretim domain'ini buraya yaz
});