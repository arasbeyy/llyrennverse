const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static('.'));

let beklemeOdalari = {};

io.on('connection', (socket) => {
    console.log('Yeni bir oyuncu bağlandı:', socket.id);

    socket.on('eslesmeAra', (data) => {
        const { oyun, isim } = data;
        socket.secilenOyun = oyun;
        socket.oyuncuIsmi = isim;

        if (!beklemeOdalari[oyun]) beklemeOdalari[oyun] = [];

        // ÖNEMLİ DÜZELTME: Bu oyuncu zaten kuyrukta varsa, önceden temizle (Kendisiyle eşleşmeyi önler)
        beklemeOdalari[oyun] = beklemeOdalari[oyun].filter(s => s.id !== socket.id);

        if (beklemeOdalari[oyun].length > 0) {
            const rakipSocket = beklemeOdalari[oyun].shift();
            const odaAdi = `oda_${socket.id}_${rakipSocket.id}`;
            
            socket.join(odaAdi);
            rakipSocket.join(odaAdi);

            socket.mevcutOda = odaAdi;
            rakipSocket.mevcutOda = odaAdi;

            socket.emit('eslesmeBulundu', { rakip: rakipSocket.oyuncuIsmi, odaAdi });
            rakipSocket.emit('eslesmeBulundu', { rakip: socket.oyuncuIsmi, odaAdi });
        } else {
            beklemeOdalari[oyun].push(socket);
        }
    });

    socket.on('mesajGonder', (data) => {
        if (socket.mevcutOda) {
            io.to(socket.mevcutOda).emit('yeniMesaj', { gonderen: socket.oyuncuIsmi, mesaj: data.mesaj });
        }
    });

    socket.on('disconnect', () => {
        if (socket.secilenOyun && beklemeOdalari[socket.secilenOyun]) {
            beklemeOdalari[socket.secilenOyun] = beklemeOdalari[socket.secilenOyun].filter(s => s.id !== socket.id);
        }
    });
});

server.listen(3000, () => console.log('🚀 Sunucu hazır! http://localhost:3000'));