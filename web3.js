const contractAddress = "0x345c42B4af736ac60C79B1A395cdb6B85a469255"; 

let provider;
let signer;
let contract;

const btnConnect = document.getElementById('btnConnect');

async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            const walletAddress = accounts[0];

            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: '0xaa36a7' }], 
                });
                console.log("Berhasil mengunci jaringan ke Sepolia Testnet.");
            } catch (switchError) {
                if (switchError.code === 4902) {
                    try {
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [{
                                chainId: '0xaa36a7',
                                chainName: 'Sepolia Testnet',
                                rpcUrls: ['https://rpc.ankr.com/eth_sepolia'],
                                nativeCurrency: { name: 'Sepolia ETH', symbol: 'SepETH', decimals: 18 },
                                blockExplorerUrls: ['https://sepolia.etherscan.io']
                            }]
                        });
                    } catch (addError) {
                        console.error("Gagal menambahkan jaringan Sepolia:", addError);
                    }
                } else {
                    console.error("Gagal berpindah jaringan:", switchError);
                }
            }

            provider = new ethers.BrowserProvider(window.ethereum);
            signer = await provider.getSigner();
            contract = new ethers.Contract(contractAddress, contractABI, signer);

            if (btnConnect) {
                btnConnect.innerHTML = `<i class="bi bi-wallet2 me-2"></i>${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`;
                btnConnect.className = "btn btn-success fw-bold px-3"; 
            }
            
            console.log("MetaMask & Contract Berhasil Terinisialisasi.");
        } catch (error) {
            console.error("Koneksi dompet dibatalkan pengguna", error);
        }
    } else {
        alert('MetaMask belum terinstal! Silakan pasang ekstensi MetaMask terlebih dahulu.');
    }
}

async function checkConnection() {
    if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
            connectWallet();
        }
    }
}

if (btnConnect) {
    btnConnect.addEventListener('click', connectWallet);
}

window.addEventListener('load', checkConnection);

async function issueCertificate(event) {
    if (event) event.preventDefault(); 

    const recipientInput = document.getElementById('walletPenerima');
    const nameInput = document.getElementById('namaLengkap');
    const eventInput = document.getElementById('namaKegiatan');
    const dateInput = document.getElementById('tanggalKegiatan');

    if (!recipientInput || !nameInput || !eventInput || !dateInput) {
        return;
    }

    const recipient = recipientInput.value;
    const name = nameInput.value;
    const eventName = eventInput.value;
    const eventDate = dateInput.value;

    const tokenURI = "ipfs://bafkreidfzewvtmcbly7kyqbvbnqxvbvly6ha5nes22qe75jdq4bb6cugre";

    if (!contract) {
        alert("Silakan hubungkan wallet MetaMask kamu terlebih dahulu!");
        return;
    }

    try {
        console.log("Memulai transaksi...");
        alert("Konfirmasi muncul di MetaMask. Mohon tunggu...");

        const tx = await contract.mintCertificate(
            recipient,
            tokenURI,
            name,
            eventName,
            eventDate
        );

        await tx.wait();
        alert("Selamat! Sertifikat NFT Berhasil Diterbitkan!");
    } catch (error) {
        console.error("Gagal minting:", error);
        alert("Transaksi gagal atau dibatalkan.");
    }
}

window.addEventListener('load', () => {
    const formPenerbitan = document.getElementById('formMinting');
    if (formPenerbitan) {
        formPenerbitan.addEventListener('submit', issueCertificate);
    }
});

async function verifyCertificate() {
    const tokenIDInput = document.getElementById('tokenIDInput');
    const resultContainer = document.getElementById('resultContainer');
    
    const outNama = document.getElementById('outNama');
    const outKegiatan = document.getElementById('outKegiatan');
    const outTanggal = document.getElementById('outTanggal');

    const outGambar = document.querySelector('#resultContainer img');

    if (!tokenIDInput || !resultContainer) return;

    const tokenID = tokenIDInput.value;

    if (!tokenID) {
        alert('Silakan masukkan Token ID terlebih dahulu.');
        return;
    }

    if (!contract) {
        alert('Silakan hubungkan wallet MetaMask kamu terlebih dahulu!');
        return;
    }

    try {
        console.log("Mencari Token ID: " + tokenID);
        const certData = await contract.getCertificate(tokenID); 

        if (certData && certData[0]) {
            outNama.innerText = certData[0];
            outKegiatan.innerText = certData[1];
            outTanggal.innerText = certData[2];

            let tokenURI = "ipfs://bafkreidfzewvtmcbly7kyqbvbnqxvbvly6ha5nes22qe75jdq4bb6cugre"; 

            if (tokenURI.startsWith("ipfs://")) {
                tokenURI = tokenURI.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
            }

            if (outGambar) {
                outGambar.src = tokenURI;
            }

            resultContainer.style.display = 'block';
        } else {
            alert('Data sertifikat tidak ditemukan atau belum diterbitkan.');
        }

    } catch (error) {
        console.error("Gagal melakukan verifikasi:", error);
        alert('Token ID tidak ditemukan di blockchain. Periksa kembali angka yang dimasukkan.');
        resultContainer.style.display = 'none';
    }
}

window.addEventListener('load', () => {
    const btnCek = document.getElementById('btnCek');
    if (btnCek) {
        btnCek.addEventListener('click', verifyCertificate);
    }
});