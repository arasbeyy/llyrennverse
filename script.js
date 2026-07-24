const socket = io();

const buton = document.getElementById("eslesmeButonu");
const sonucAlani = document.getElementById("sonuc");
const oyunSecimi = document.getElementById("oyunSecimi");
const oyuncuAdiInput = document.getElementById("oyuncuAdi");

// Eşleşme Bul Butonuna Basıldığında
buton.addEventListener("click", function() {
    const secilenOyun = oyunSecimi.value;
    const isim = oyuncuAdiInput.value || "Bilinmeyen Oyuncu";

    // Butonu geçici olarak kilitle (Üst üste tıklanmasın)
    buton.disabled = true;
    buton.style.opacity = "0.5";
    buton.style.cursor = "not-allowed";

    sonucAlani.innerHTML = `<p style='color: #00f2fe; font-weight: bold;'>🔍 Başka bir gerçek oyuncu aranıyor...</p>`;

    socket.emit("eslesmeAra", { oyun: secilenOyun, isim: isim });
});

// Eşleşme Sağlandığında
socket.on("eslesmeBulundu", function(data) {
    // Eşleşme bulundu, butonu tekrar eski haline getirebiliriz
    buton.disabled = false;
    buton.style.opacity = "1";
    buton.style.cursor = "pointer";

    sonucAlani.innerHTML = `
        <div class="oyuncu-karti">
            <p style="color: #00ff88; font-weight: bold; margin: 0;">🎉 RAKİP BULUNDU: ${data.rakip}</p>
            
            <div id="chatKutusu" style="height: 150px; overflow-y: auto; background: rgba(0,0,0,0.5); margin: 15px 0; padding: 10px; border-radius: 6px; text-align: left;"></div>

            <div style="display: flex; gap: 8px;">
                <input type="text" id="mesajInput" placeholder="Mesajını yaz..." style="flex: 1;">
                <button id="gonderButon" style="width: auto; padding: 8px 15px;">Gönder</button>
            </div>
        </div>
    `;

    // Mesaj Gönderme Fonksiyonu
    document.getElementById("gonderButon").addEventListener("click", function() {
        mesajGonder();
    });

    // Enter Tuşu ile Mesaj Gönderme
    document.getElementById("mesajInput").addEventListener("keypress", function(e) {
        if (e.key === 'Enter') {
            mesajGonder();
        }
    });
});

function mesajGonder() {
    const mesajInput = document.getElementById("mesajInput");
    const mesaj = mesajInput.value;
    if (mesaj.trim() !== "") {
        socket.emit("mesajGonder", { mesaj: mesaj });
        mesajInput.value = "";
    }
}

// Karşı Taraftan Mesaj Geldiğinde
socket.on("yeniMesaj", function(data) {
    const chatKutusu = document.getElementById("chatKutusu");
    if (chatKutusu) {
        chatKutusu.innerHTML += `<p style="margin: 4px 0; font-size: 14px;"><strong style="color: #00f2fe;">${data.gonderen}:</strong> ${data.mesaj}</p>`;
        chatKutusu.scrollTop = chatKutusu.scrollHeight;
    }
});