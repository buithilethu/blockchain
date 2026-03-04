const crypto = require('crypto');
const fs = require('fs');

console.log('=== THỰC HÀNH: CHỮ KÝ SỐ VÀ XÁC THỰC ===');

// Bước 1: Tạo cặp khóa RSA
console.log('\nBƯỚC 1: TẠO CẶP KHÓA RSA');

const { generateKeyPairSync } = crypto;

const { publicKey, privateKey } = generateKeyPairSync(
    'rsa',
    {
        modulusLength: 2048, // Độ dài của khóa
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        },
    }
);

console.log('Public Key (có thể chia sẻ): ');
console.log(publicKey + "\n");

console.log('Private Key (không được chia sẻ): ');
console.log(privateKey + "\n");

// Bước 2: Tạo chữ ký cho một thông điệp
console.log('\nBƯỚC 2: KÝ MỘT THÔNG ĐIỆP');

const message = "Tôi, Bùi Thị Lệ Thu, chuyển 100 BTC cho Khoa";

// Khởi tạo đối tượng ký với thuật toán SHA-256
const signer = crypto.createSign('sha256');
signer.update(message);

// Dùng Private Key để tạo chữ ký
const signature = signer.sign(privateKey, 'hex');

console.log('Thông điệp: ' + message);
console.log('Chữ ký: ' + signature);

// --- BƯỚC 3: XÁC MINH CHỮ KÝ (Phía người nhận) ---
console.log('\nBƯỚC 3: XÁC MINH CHỮ KÝ (phía người nhận)');

const verifier = crypto.createVerify('sha256');
verifier.update(message);
const isValid = verifier.verify(publicKey, signature, 'hex');

console.log('Kết quả xác minh: ' + (isValid ? "Hợp lệ" : "Không hợp lệ"));

// --- BƯỚC 4: THỬ GIẢ MẠO THÔNG ĐIỆP ---
console.log('\nBƯỚC 4: THỬ GIẢ MẠO THÔNG ĐIỆP');

const fakeMessage = "Tôi, Bùi Thị Lệ Thu, chuyển 100 BTC cho Khoa"; // Sửa 100 thành 1000
const verifierFake = crypto.createVerify('sha256');
verifierFake.update(fakeMessage);
const isFakeValid = verifierFake.verify(publicKey, signature, 'hex');

console.log('Thông điệp giả: "' + fakeMessage + '"');
console.log('Kết quả xác minh: ' + (isFakeValid ? "Hợp lệ" : "Không hợp lệ"));

// --- BƯỚC 5: THỬ XÁC THỰC VỚI KHÓA CÔNG KHAI SAI ---
console.log('\nBƯỚC 5: TRY VERIFY VỚI KHÓA CÔNG KHAI SAI');

const { publicKey: publicKey2 } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

const verifierWrongKey = crypto.createVerify('sha256');
verifierWrongKey.update(message);
const isWrongKeyValid = verifierWrongKey.verify(publicKey2, signature, 'hex');

console.log('Public key khác: ' + publicKey2);
console.log('Thông điệp: ' + message);
console.log('Kết quả xác minh: ' + (isWrongKeyValid ? "Hợp lệ" : "Không hợp lệ"));
