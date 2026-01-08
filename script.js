// Variabel untuk menyimpan status antrian secara lokal
        let selectedService = 'bpjs'; // Default service
        let lastQueueNumbers = {}; // State untuk menyimpan nomor antrian terakhir

        // Kunci untuk localStorage
        const STORAGE_KEY = 'mpp_queue_data';

        // Peta Layanan
        const SERVICE_MAP = {
            'bpjs': { name: 'BPJS', prefix: 'B', icon: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' },
            'dispenda': { name: 'DISPENDA', prefix: 'D', icon: 'M16.5 12c-2.48 0-4.5 2.02-4.5 4.5s2.02 4.5 4.5 4.5 4.5-2.02 4.5-4.5-2.02-4.5-4.5-4.5zm-5.5 0c0 2.21-1.79 4-4 4s-4-1.79-4-4 1.79-4 4-4 4 1.79 4 4z' },
            'ktp': { name: 'PEMBUATAN KTP', prefix: 'K', icon: 'M2 4h18c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H2c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm0 2v12h18V6H2z' },
            'imb': { name: 'PERIZINAN IMB', prefix: 'I', icon: 'M19 19H5V5h14v14zm-4-2H7v-2h8v2zm0-4H7v-2h8v2zm-2-4H7V7h6v2z' },
            'samsat': { name: 'SAMSAT', prefix: 'S', icon: 'M3 13h18c1.1 0 2-.9 2-2V3c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2zm18-2H3V3h18v8z' }
        };

        // --- Fungsi Helper UI ---

        /** Menampilkan pesan di modal kustom (pengganti alert()) */
        const showMessage = (title, content) => {
            document.getElementById('message-title').textContent = title;
            document.getElementById('message-content').textContent = content;
            document.getElementById('message-area').classList.remove('hidden');
            document.getElementById('message-area').classList.add('flex');
        };

        /** Menutup modal pesan */
        document.getElementById('close-message').addEventListener('click', () => {
            document.getElementById('message-area').classList.remove('flex');
            document.getElementById('message-area').classList.add('hidden');
        });

        /** Memformat angka menjadi string 3 digit (e.g., 9 -> "009") */
        const formatQueueNumber = (num) => {
            return String(num).padStart(3, '0');
        };

        /** Memperbarui tampilan nomor antrian di layar */
        const updateDisplay = (serviceId) => {
            const prefix = SERVICE_MAP[serviceId].prefix;
            // Gunakan nomor dari state lokal
            const lastNum = lastQueueNumbers[serviceId] || 0;
            
            document.getElementById('counter-name').textContent = SERVICE_MAP[serviceId].name;
            document.getElementById('current-queue-number').textContent = `${prefix}-${formatQueueNumber(lastNum)}`;
            
            // Perbarui status tombol aktif
            document.querySelectorAll('.service-button').forEach(btn => {
                const svg = btn.querySelector('svg path');
                btn.classList.remove('active', 'bg-blue-600', 'text-white', 'shadow-blue-300');
                btn.classList.add('bg-white', 'text-gray-700', 'hover:bg-gray-100');
                svg.parentElement.classList.remove('text-white');
                svg.parentElement.classList.add('text-blue-500');

                if (btn.dataset.serviceId === serviceId) {
                    btn.classList.add('active', 'bg-blue-600', 'text-white', 'shadow-blue-300');
                    btn.classList.remove('bg-white', 'text-gray-700', 'hover:bg-gray-100');
                    svg.parentElement.classList.add('text-white');
                    svg.parentElement.classList.remove('text-blue-500');
                }
            });
        };

        // --- Operasi localStorage ---
        
        /** Memuat data antrian dari localStorage, jika tidak ada, inisialisasi dengan 0 */
        const loadQueueNumbersFromStorage = () => {
            try {
                const storedData = localStorage.getItem(STORAGE_KEY);
                if (storedData) {
                    lastQueueNumbers = JSON.parse(storedData);
                    // Pastikan semua layanan yang baru ditambahkan juga ada di state
                    Object.keys(SERVICE_MAP).forEach(id => {
                        if (typeof lastQueueNumbers[id] !== 'number') {
                            lastQueueNumbers[id] = 0;
                        }
                    });
                } else {
                    // Inisialisasi awal jika data belum ada
                    Object.keys(SERVICE_MAP).forEach(id => {
                        lastQueueNumbers[id] = 0;
                    });
                }
            } catch (e) {
                console.error("Gagal memuat dari localStorage:", e);
                // Reset ke nilai default jika terjadi kesalahan
                Object.keys(SERVICE_MAP).forEach(id => {
                    lastQueueNumbers[id] = 0;
                });
            }
        };

        /** Menyimpan data antrian ke localStorage */
        const saveQueueNumbersToStorage = () => {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(lastQueueNumbers));
            } catch (e) {
                console.error("Gagal menyimpan ke localStorage:", e);
                showMessage("Kesalahan Penyimpanan", "Gagal menyimpan nomor antrian Anda ke penyimpanan lokal browser.");
            }
        };


        // --- Fungsi Pengambilan Antrian ---

        const handleTakeQueue = async () => {
            const button = document.getElementById('take-queue-button');
            button.disabled = true;
            
            const serviceId = selectedService;
            const currentLastNumber = lastQueueNumbers[serviceId] || 0;
            const newNumber = currentLastNumber + 1;

            try {
                // 1. Perbarui state lokal
                lastQueueNumbers[serviceId] = newNumber;

                // 2. Simpan ke localStorage
                saveQueueNumbersToStorage();

                // 3. Perbarui tampilan (simulasi real-time)
                updateDisplay(serviceId);

                const formattedNumber = `${SERVICE_MAP[serviceId].prefix}-${formatQueueNumber(newNumber)}`;

                // Tampilkan pesan sukses ke pengguna
                showMessage(
                    "Nomor Antrian Anda",
                    `Anda telah mengambil nomor antrian untuk layanan ${SERVICE_MAP[serviceId].name}.\n\nNomor Antrian: ${formattedNumber}`
                );

            } catch (error) {
                console.error("Error taking queue number:", error);
                showMessage("Kesalahan Sistem", `Gagal mengambil nomor antrian. Silakan coba lagi. (${error.message})`);
            } finally {
                // Beri sedikit jeda visual sebelum mengaktifkan tombol kembali
                setTimeout(() => {
                    button.disabled = false;
                }, 500);
            }
        };

        // --- Inisialisasi UI & Event Listeners ---

        const initializeUI = () => {
            // 1. Tampilkan Tanggal Hari Ini
            const dateElement = document.getElementById('current-date');
            const today = new Date();
            const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
            dateElement.textContent = today.toLocaleDateString('id-ID', options).replace(/\//g, '-'); // Format dd-mm-yyyy

            // 2. Muat data awal dari storage
            loadQueueNumbersFromStorage();

            // 3. Generate Tombol Layanan
            const serviceContainer = document.getElementById('service-container');
            Object.keys(SERVICE_MAP).forEach(id => {
                const service = SERVICE_MAP[id];
                const isActive = id === selectedService;
                
                const button = document.createElement('button');
                button.dataset.serviceId = id;
                // Kelas awal (akan diperbarui oleh updateDisplay)
                button.className = `service-button flex flex-col items-center justify-center p-3 md:p-4 rounded-xl shadow-lg transition duration-150 transform hover:scale-[1.03] text-sm md:text-base font-semibold border border-gray-200 bg-white text-gray-700 hover:bg-gray-100`;
                
                button.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mb-1 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="${service.icon}" />
                    </svg>
                    <span>${service.name}</span>
                `;

                button.addEventListener('click', () => {
                    selectedService = id;
                    updateDisplay(id);
                });
                
                serviceContainer.appendChild(button);
            });
            
            // 4. Tambahkan Listener untuk Tombol Ambil Antrian
            document.getElementById('take-queue-button').addEventListener('click', handleTakeQueue);

            // 5. Perbarui tampilan awal setelah tombol dibuat
            updateDisplay(selectedService);
        };

        // --- Start App ---
        window.onload = initializeUI;