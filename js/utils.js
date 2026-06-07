// escapeHTML ve yardımcı güvenlik fonksiyonları tek yerden yönetilir

const Security = Object.freeze({
    escapeHTML(str) {
        if (!str) return '';
        // Sadece < ve > değil, tırnak işaretlerini de (&quot; ve &#39; olarak) güvenli hale getiriyoruz
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
});