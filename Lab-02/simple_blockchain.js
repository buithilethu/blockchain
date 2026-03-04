const crypto = require("crypto");

// ===================================
// LỚPHASH (Hàm tiện ích)
// ===================================
function calculateHash(data) {
    return crypto.createHash('sha256')
        .update(JSON.stringify(data))
        .digest('hex');
}

// ===================================
// LỚP BLOCK (Khối blockchain)
// ===================================
class Block{
    constructor(index, timestamp, transactions, previousHash){
        this.index = index;
        this.timestamp = timestamp;
        this.transactions = transactions;
        this.previousHash = previousHash;
        this.nonce = 0; // Number used once -> sử dụng trong Proof of work
        this.hash = this.calculateHash();
    }

    // Tính hash của block hiện tại
    calculateHash(){
        const blockData = {
            index: this.index,
            timestamp: this.timestamp,
            transactions: this.transactions,
            previousHash: this.previousHash,
            nonce: this.nonce
        };
        return calculateHash(blockData);
    }
    mineBlock(difficulty){
        const target = '0'.repeat(difficulty);
        console.log(`... Mining block #${this.index} ... `);

        const startTime = Date.now();
    
        while(!this.hash.startsWith(target)){ 
            this.nonce++;
            this.hash = this.calculateHash();

            // In tiến độ mỗi 50000 lần thử
            if(this.nonce%50000===0){
                process.stdout.write(`\r Tried: ${this.nonce} nonces`);
            }
        }

        // Tìm ra được nonce thỏa mãn
        const endTime = Date.now();
        const timeTaken = endTime - startTime;
        console.log(`\r Block #${this.index} mined`);
        console.log(`    Nonce: ${this.nonce}`);
        console.log(`    Hash: ${this.hash}`);
        console.log(`    Time: ${timeTaken}ms\n`);
    }
}

// ===================================
// LỚP BLOCKCHAIN (Chuỗi khối)
// ===================================
class Blockchain{
    constructor(difficulty=2){
        this.chain = [];
        this.difficulty = difficulty;

        // Tạo Genesis Block (Khối đầu tiên)
        console.log('Creating Genesis Block ... \n');
        const genesisBlock = new Block(
            0,
            new Date('2024-01-01').toISOString(),
            ["Genesis Block - khởi đầu blockchain"],
            "0"
        );
        genesisBlock.mineBlock(this.difficulty);
this.chain.push(genesisBlock);
    }

    // Lấy block cuối cùng trong chain
    getLastestBlock(){
        return this.chain[this.chain.length-1];
    }

    // Thêm block mới vào blockchain
    addBlock(transactions){
        const newBlock = new Block(
            this.chain.length,
            new Date().toISOString(),
            transactions,
            this.getLastestBlock().hash
        );
        newBlock.mineBlock(this.difficulty);
        this.chain.push(newBlock);
        return newBlock;
    }

    // Kiểm tra blockchain có hợp lệ hay không?
    isChainValid(){
        console.log("\n --- VALIDATING BLOCKCHAIN --- \n");
        for(let i=1; i<this.chain.length; i++){
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i-1];

            // Kiểm tra hash của block hiện tại
            const recalculatedHash = currentBlock.calculateHash();
            if(currentBlock.hash!==recalculatedHash){
                console.log(` Block #${i}: Hash không khớp!`);
                console.log(`    Expected: ${recalculatedHash}`);
                console.log(`    Got:      ${currentBlock.hash}`);
                return false;
            }

            // Kiểm tra previousHash trỏ tới block trước
            if(currentBlock.previousHash!==previousBlock.hash){
                console.log(`    Block #${i}: Previous hash không khớp!`);
                console.log(`    Expected: ${previousBlock.hash}`);
                console.log(`    Got:      ${currentBlock.previousHash}`);
                return false;
            }

            // Hợp lệ
            console.log(`Block #${i}: Valid`);
        }
        console.log(`\n===== Blockchain hoàn toàn hợp lệ ====\n`);
        return true;
    }

    // Hiển thị blockchain
    displayChain(){
        console.log('\n' + '='.repeat(80));
        console.log('BLOCKCHAIN CHAIN');
        console.log('='.repeat(80) + '\n');

        this.chain.forEach((block, idx)=>{
            console.log(` 📦 Block #${block.index}`);
            console.log(`    Timestamp:    ${block.timestamp}`);
            console.log(`    Transactions: ${block.transactions.length}`);
            if (block.transactions.length > 0) {
                block.transactions.slice(0, 2).forEach(tx => {
                    console.log(`           - ${tx}`);
                });
                if (block.transactions.length > 2) {
                    console.log(`           ... (${block.transactions.length - 2} more)`);
                }
            }
            console.log(`    Previous Hash: ${block.previousHash}...`);
            console.log(`    Hash:          ${block.hash}...`);
console.log(`    Nonce:         ${block.nonce}`);
            console.log('');
        });
        console.log('='.repeat(80)+'\n');
    }
}

// ===================================
// THỰC HÀNH BLOCKCHAIN
// ===================================
console.log('='.repeat(100)+"\n");
console.log("XÂY DỰNG BLOCKCHAIN CƠ BẢN");
console.log('='.repeat(100)+"\n");

const blockchain = new Blockchain(2); // difficulty =2

// Thêm block 1
console.log("THÊM BLOCK 1");
blockchain.addBlock([
    "TX1: Thu -> A: 10 BTC",
    "TX2: Bui -> C: 5 BTC"
]);

// Thêm block 2
console.log("THÊM BLOCK 2");
blockchain.addBlock([
    "TX3: Anh -> Ngoc: 7 BTC",
    "TX4: Quan -> Thu: 3 BTC",
    "TX5: Ly -> Nguyen: 2 BTC"
]);

// Thêm block 3
console.log("THÊM BLOCK 3");
blockchain.addBlock([
    "TX6: Quynh -> Mai: 8 BTC"
]);

// Hiển thị blockchain
blockchain.displayChain();

// Kiểm tra tính hợp lệ
blockchain.isChainValid();

// CỐ TÌNH GIẢ MẠO NỘI DUNG
console.log("THỬ GIẢ MẠO NỘI DUNG");
console.log('Bước 1: Sửa transaction trong Block #1\n');
console.log(blockchain.chain[1].transactions[0]);
blockchain.chain[1].transactions[0] = blockchain.chain[1].transactions[0]+"AAAAA";
console.log(blockchain.chain[1].transactions[0]);

console.log('Bước 2: Kiểm tra blockchain lại\n');
const isValid = blockchain.isChainValid();
if (!isValid) {
    console.log('√ Sự thay đổi được phát hiện thành công!');
    console.log('√ Blockchain bảo vệ dữ liệu khỏi thay đổi không được phép!\n');
}

/*
Câu 6: Merkle Tree có lợi ích gì so với việc hash toàn bộ dữ liệu cùng lúc?
- Kiểm tra hiệu quả: Cho phép xác minh một giao dịch cụ thể có nằm trong block hay không mà 
không cần tải về hoặc hash lại toàn bộ dữ liệu của block. Việc này được thực hiện thông qua Merkle Path (chỉ cần một nhánh nhỏ của cây).
- Tiết kiệm tài nguyên: Giúp giảm băng thông và tăng tốc độ xử lý khi xác thực dữ liệu,
 đặc biệt hiệu quả trên các thiết bị có cấu hình yếu như điện thoại di động.
Câu 7: Nonce là gì? Tại sao cần Nonce?
-Khái niệm: Nonce (Number used once) là một số ngẫu nhiên hoặc một bộ đếm được thêm vào phần tiêu đề của block (block header).
- Lý do cần thiết: Dùng để thay đổi giá trị đầu ra Hash của block. Trong thuật toán Proof of Work, thợ đào phải thay đổi
Nonce liên tục để tìm ra mã Hash thỏa mãn độ khó của hệ thống (ví dụ: mã Hash phải bắt đầu bằng một số lượng số 0 nhất định). 
Nếu không có Nonce, dữ liệu block bị cố định dẫn đến Hash cũng cố định, khiến việc "đào" khối không thể thực hiện được.
Câu 8: Khi bạn sửa một block trong blockchain, điều gì sẽ xảy ra?
- Thay đổi mã Hash: Mã Hash của block bị sửa đổi sẽ thay đổi ngay lập tức.
- Đứt gãy liên kết: Vì block kế tiếp lưu trữ mã previousHash trỏ đến mã Hash cũ của block bị sửa, nên block kế tiếp sẽ trở nên không hợp lệ.
- Hiệu ứng dây chuyền: Sự đứt gãy này gây ra hiệu ứng lan truyền, làm hỏng toàn bộ tính hợp lệ 
của tất cả các block nằm phía sau block bị sửa đổi trong chuỗi.
Câu 9: Blockchain khác gì so với database truyền thống về tính bảo mật?
- Blockchain: Phi tập trung (không có máy chủ trung tâm), dữ liệu có tính bất biến (immutable) - rất khó sửa đổi 
trộm do cơ chế Hash liên kết chuỗi.
- Database truyền thống: Tập trung (Centralized), có người quản trị (Admin) nắm quyền tối cao, 
có thể chỉnh sửa hoặc xóa dữ liệu (CRUD) dễ dàng nếu bị lộ tài khoản Admin.
Câu 10: Nêu 3 ứng dụng thực tế của blockchain (ngoài tiền tệ điện tử) mà bạn biết hoặc tìm hiểu được.
- Y tế (Healthcare): Lưu trữ hồ sơ bệnh án bảo mật và thống nhất giữa các bệnh viện. 
Bệnh nhân toàn quyền kiểm soát và cấp quyền truy cập dữ liệu cá nhân cho bác sĩ.
- Bản quyền & Sở hữu trí tuệ: Giúp nghệ sĩ xác thực quyền sở hữu tác phẩm và 
nhận tiền tác quyền trực tiếp từ người dùng thông qua hợp đồng thông minh mà không cần trung gian.
- Định danh số (Digital Identity): Tạo ra hộ chiếu hoặc căn cước công dân điện tử duy nhất,
 giúp xác thực nhân thân nhanh chóng khi làm thủ tục hành chính mà không cần giấy tờ rườm rà.
*/