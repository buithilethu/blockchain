// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract SimpleNFT is ERC721 {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    mapping(uint => address) public creators;

    constructor() ERC721("MyNFT", "MNFT") {}

    // --- ĐÃ SỬA Ở ĐÂY ---
    // Đổi tên tham số từ 'tokenURI' thành '_tokenURI' để tránh trùng tên hàm
    function mint(address to, string memory _tokenURI) public returns (uint) {
        _tokenIdCounter.increment();
        uint tokenId = _tokenIdCounter.current();

        _safeMint(to, tokenId);
        
        creators[tokenId] = to;
        
        // Cập nhật biến mới đổi tên vào đây
        _setTokenURI(tokenId, _tokenURI);

        return tokenId;
    }

    mapping(uint => string) private _tokenURIs;

    function _setTokenURI(uint tokenId, string memory _tokenURI) internal {
        // Lưu ý: Tùy version OpenZeppelin, nếu báo lỗi _ownerOf thì đổi thành ownerOf(tokenId) hoặc _requireMinted(tokenId)
        require(ownerOf(tokenId) != address(0), "URI set of nonexistent token"); 
        _tokenURIs[tokenId] = _tokenURI;
    }

    function tokenURI(uint tokenId) public view override returns (string memory) {
        // Lưu ý: check xem token có tồn tại không trước khi trả về (best practice)
        require(ownerOf(tokenId) != address(0), "ERC721Metadata: URI query for nonexistent token");
        return _tokenURIs[tokenId];
    }
}