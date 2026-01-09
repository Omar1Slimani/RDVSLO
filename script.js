        // ==================== تهيئة التطبيق ====================
        document.addEventListener('deviceready', onDeviceReady, false);
        
        function onDeviceReady() {
            console.log('Cordova is ready!');
            // يمكن إضافة أي تهيئة خاصة بـ Cordova هنا
        }
        
        let clients = {};
        let openCards = {};

        // ==================== الوظائف الأساسية ====================
        function loadClients() {
            const saved = localStorage.getItem('clientsData');
            if (saved) {
                clients = JSON.parse(saved);
                const savedOpenCards = localStorage.getItem('openCards');
                if (savedOpenCards) {
                    openCards = JSON.parse(savedOpenCards);
                }
                renderClients();
            }
        }

        function saveClients() {
            localStorage.setItem('clientsData', JSON.stringify(clients));
            localStorage.setItem('openCards', JSON.stringify(openCards));
            showSaveIndicator();
        }

        function showSaveIndicator() {
            const indicator = document.getElementById('saveIndicator');
            indicator.classList.add('show');
            setTimeout(() => {
                indicator.classList.remove('show');
            }, 2000);
        }

        function addClient() {
            const nd = document.getElementById('newClientND').value.trim();
            if (!nd) {
                alert('Veuillez entrer un ND');
                return;
            }
            if (clients[nd]) {
                alert('Ce client existe déjà');
                return;
            }

            clients[nd] = {
                nd: nd,
                nom: '',
                service: 'NON',
                type: 'NON',
                ivr: 'NON',
                injTime: '',
                callTime: '',
                rdvTime: '',
                pdya: 'NON',
                contact: '',
                anal: '',
                profile: 'NON',
                acs: 'NON',
                motif: 'NON',
                commentaire: ''
            };

            openCards[nd] = true;
            saveClients();
            renderClients();
            document.getElementById('newClientND').value = '';
        }

        function deleteClient(nd) {
            if (confirm(`Voulez-vous vraiment supprimer le client ${nd} ?`)) {
                delete clients[nd];
                delete openCards[nd];
                saveClients();
                renderClients();
            }
        }

        function toggleClient(nd) {
            openCards[nd] = !openCards[nd];
            const details = document.getElementById(`details-${nd}`);
            if (openCards[nd]) {
                details.classList.add('open');
            } else {
                details.classList.remove('open');
            }
            saveClients();
        }

        // ==================== وظائف التوقيت ====================
        function calculateCallTime(nd) {
            const injTime = document.getElementById(`injTime-${nd}`).value;
            if (injTime) {
                const [hours, minutes] = injTime.split(':');
                const date = new Date();
                date.setHours(parseInt(hours), parseInt(minutes));
                date.setHours(date.getHours() + 1);
                
                const callTime = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
                document.getElementById(`callTime-${nd}`).textContent = callTime;
                clients[nd].callTime = callTime;
                renderClients();
            } else {
                document.getElementById(`callTime-${nd}`).textContent = '--:--';
                clients[nd].callTime = '';
            }
            saveClients();
        }

        function copyPhone(nd) {
            const phone = document.getElementById(`contact-${nd}`).value;
            if (phone) {
                navigator.clipboard.writeText(phone).then(() => {
                    alert('Numéro copié !');
                });
            }
        }

        function updateClient(nd, field, value) {
            clients[nd][field] = value;
            saveClients();
            
            if (field === 'ivr' || field === 'pdya') {
                updateClientHeaderColor(nd);
            }
            
            if (field === 'service' || field === 'acs') {
                updateSelectColor(nd, field, value);
            }
            
            if (field === 'ivr' || field === 'rdvTime' || field === 'injTime' || field === 'callTime') {
                renderClients();
            }
            
            if (field === 'ivr') {
                openCards[nd] = true;
                const details = document.getElementById(`details-${nd}`);
                if (details) {
                    details.classList.add('open');
                }
            }
        }

        function updateIVR(nd, value) {
            clients[nd].ivr = value;
            openCards[nd] = true;
            saveClients();
            updateClientHeaderColor(nd);
            toggleInjRdv(nd);
            renderClients();
            
            const details = document.getElementById(`details-${nd}`);
            if (details) {
                details.classList.add('open');
            }
        }

        // ==================== وظائف التنسيق ====================
        function updateClientHeaderColor(nd) {
            const header = document.querySelector(`#header-${nd}`);
            if (!header) return;
            
            const client = clients[nd];
            header.classList.remove('ivr-ok', 'ivr-inj', 'ivr-rdv', 'pdya-close', 'pdya-open');
            
            if (client.ivr === 'OK') {
                header.classList.add('ivr-ok');
            } else if (client.ivr === 'inj') {
                header.classList.add('ivr-inj');
            } else if (client.ivr === 'RDV') {
                header.classList.add('ivr-rdv');
            }
            
            if (client.pdya === 'Close') {
                header.classList.add('pdya-close');
            } else if (client.pdya === 'Open') {
                header.classList.add('pdya-open');
            }
        }

        function updateSelectColor(nd, field, value) {
            const selectElement = document.getElementById(`${field}-${nd}`);
            if (!selectElement) return;
            
            selectElement.classList.remove('colored-select');
            selectElement.style.backgroundColor = '';
            selectElement.style.color = '';
            
            if (field === 'service') {
                switch(value) {
                    case 'NON':
                        selectElement.style.backgroundColor = '#cccccc';
                        selectElement.style.color = '#333';
                        break;
                    case 'MARMAT':
                        selectElement.style.backgroundColor = '#ff8c42';
                        selectElement.style.color = 'white';
                        break;
                    case 'WANA':
                        selectElement.style.backgroundColor = '#7b00ff';
                        selectElement.style.color = 'white';
                        break;
                    case 'IAM':
                        selectElement.style.backgroundColor = '#ff0000';
                        selectElement.style.color = 'white';
                        break;
                }
            } else if (field === 'acs') {
                switch(value) {
                    case 'UP':
                        selectElement.style.backgroundColor = '#4CAF50';
                        selectElement.style.color = 'white';
                        break;
                    case 'Down':
                        selectElement.style.backgroundColor = '#ff0000';
                        selectElement.style.color = 'white';
                        break;
                    default:
                        selectElement.style.backgroundColor = '';
                        selectElement.style.color = '';
                }
            }
            
            if (value !== 'NON') {
                selectElement.classList.add('colored-select');
            }
        }

        function getTimeDisplay(nd) {
            const client = clients[nd];
            let timeDisplay = '';
            
            if (client.ivr === 'inj' && client.callTime) {
                timeDisplay = `
                    <div class="time-badge inj">
                        <span>⏰</span>
                        <span>Appel: ${client.callTime}</span>
                    </div>
                `;
            } else if (client.ivr === 'RDV' && client.rdvTime) {
                timeDisplay = `
                    <div class="time-badge rdv">
                        <span>📅</span>
                        <span>RDV: ${client.rdvTime}</span>
                    </div>
                `;
            } else if (client.ivr === 'inj' && client.injTime) {
                timeDisplay = `
                    <div class="time-badge inj">
                        <span>⏰</span>
                        <span>Inj: ${client.injTime}</span>
                    </div>
                `;
            }
            
            return timeDisplay;
        }

        // ==================== البحث ====================
        document.getElementById('searchInput').addEventListener('input', function(e) {
            const search = e.target.value.toLowerCase();
            renderClients(search);
        });

        // ==================== عرض العملاء ====================
        function renderClients(searchTerm = '') {
            const container = document.getElementById('clientsList');
            container.innerHTML = '';

            const filteredClients = Object.values(clients).filter(client => 
                client.nd.toLowerCase().includes(searchTerm) ||
                (client.nom && client.nom.toLowerCase().includes(searchTerm))
            );

            filteredClients.forEach(client => {
                const timeDisplay = getTimeDisplay(client.nd);
                const isOpen = openCards[client.nd] || false;
                
                const card = document.createElement('div');
                card.className = 'client-card';
                card.innerHTML = `
                    <div class="client-header" id="header-${client.nd}" onclick="toggleClient('${client.nd}')">
                        <div class="client-info-container">
                            <div class="client-main-info">
                                <div class="client-nd">ND: ${client.nd}${client.nom ? ' - ' + client.nom : ''}</div>
                                <div class="client-basic-info">
                                    <div class="service-badge service-${client.service}">${client.service}</div>
                                    <div class="type-badge type-${client.type}">${client.type}</div>
                                </div>
                            </div>
                            ${timeDisplay ? `
                            <div class="client-time-info">
                                ${timeDisplay}
                            </div>
                            ` : ''}
                        </div>
                        <div class="client-actions">
                            <button class="btn-icon" onclick="event.stopPropagation(); deleteClient('${client.nd}')" title="Supprimer">🗑️</button>
                        </div>
                    </div>
                    <div class="client-details ${isOpen ? 'open' : ''}" id="details-${client.nd}">
                        <div class="client-form">
                            <div class="form-group">
                                <label>Nom du Client</label>
                                <input type="text" id="nom-${client.nd}" value="${client.nom || ''}" 
                                       placeholder="Ex: Mohamed Ali"
                                       onchange="updateClient('${client.nd}', 'nom', this.value); renderClients()">
                            </div>

                            <div class="three-col-group">
                                <div class="form-group">
                                    <label>Service</label>
                                    <select id="service-${client.nd}" onchange="updateClient('${client.nd}', 'service', this.value); renderClients()">
                                        <option value="NON" ${client.service === 'NON' ? 'selected' : ''}>NON</option>
                                        <option value="MARMAT" ${client.service === 'MARMAT' ? 'selected' : ''}>MARMAT</option>
                                        <option value="WANA" ${client.service === 'WANA' ? 'selected' : ''}>WANA</option>
                                        <option value="IAM" ${client.service === 'IAM' ? 'selected' : ''}>IAM</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Type</label>
                                    <select id="type-${client.nd}" onchange="updateClient('${client.nd}', 'type', this.value); renderClients()">
                                        <option value="NON" ${client.type === 'NON' ? 'selected' : ''}>NON</option>
                                        <option value="GPON" ${client.type === 'GPON' ? 'selected' : ''}>GPON</option>
                                        <option value="RTC" ${client.type === 'RTC' ? 'selected' : ''}>RTC</option>
                                        <option value="VOIP" ${client.type === 'VOIP' ? 'selected' : ''}>VOIP</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>IVR</label>
                                    <select id="ivr-${client.nd}" onchange="updateIVR('${client.nd}', this.value); toggleInjRdv('${client.nd}')">
                                        <option value="NON" ${client.ivr === 'NON' ? 'selected' : ''}>NON</option>
                                        <option value="OK" ${client.ivr === 'OK' ? 'selected' : ''}>OK</option>
                                        <option value="inj" ${client.ivr === 'inj' ? 'selected' : ''}>Injoignable (inj)</option>
                                        <option value="RDV" ${client.ivr === 'RDV' ? 'selected' : ''}>RDV</option>
                                    </select>
                                </div>
                            </div>

                            <div class="form-group ${client.ivr === 'inj' ? '' : 'hidden'}" id="injGroup-${client.nd}">
                                <label>Temps Injoignable</label>
                                <div class="inline-group">
                                    <div class="form-group">
                                        <input type="text" id="injTime-${client.nd}" value="${client.injTime}" 
                                               placeholder="Ex: 14:30"
                                               onchange="updateClient('${client.nd}', 'injTime', this.value); calculateCallTime('${client.nd}')">
                                    </div>
                                    <div class="form-group">
                                        <label>Heure d'appel (+ 1h)</label>
                                        <div class="time-display" id="callTime-${client.nd}">${client.callTime || '--:--'}</div>
                                    </div>
                                </div>
                            </div>

                            <div class="form-group ${client.ivr === 'RDV' ? '' : 'hidden'}" id="rdvGroup-${client.nd}">
                                <label>Heure RDV</label>
                                <input type="text" id="rdvTime-${client.nd}" value="${client.rdvTime}" 
                                       placeholder="Ex: 16:00"
                                       onchange="updateClient('${client.nd}', 'rdvTime', this.value)">
                            </div>

                            <div class="form-group">
                                <label>PDYA</label>
                                <select id="pdya-${client.nd}" onchange="updateClient('${client.nd}', 'pdya', this.value)">
                                    <option value="NON" ${client.pdya === 'NON' ? 'selected' : ''}>NON</option>
                                    <option value="Open" ${client.pdya === 'Open' ? 'selected' : ''}>Open</option>
                                    <option value="Close" ${client.pdya === 'Close' ? 'selected' : ''}>Close</option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label>Contact</label>
                                <div class="inline-group">
                                    <div class="form-group">
                                        <input type="tel" id="contact-${client.nd}" value="${client.contact}" 
                                               placeholder="Numéro de téléphone"
                                               onchange="updateClient('${client.nd}', 'contact', this.value)">
                                    </div>
                                    <button class="copy-btn" onclick="copyPhone('${client.nd}')">📋 Copier</button>
                                </div>
                            </div>

                            <div class="three-col-group">
                                <div class="form-group">
                                    <label>Analyseur</label>
                                    <input type="text" id="anal-${client.nd}" value="${client.anal}" 
                                           placeholder="Ex: 17/18"
                                           onchange="updateClient('${client.nd}', 'anal', this.value)">
                                </div>
                                <div class="form-group">
                                    <label>Profile</label>
                                    <select id="profile-${client.nd}" onchange="updateClient('${client.nd}', 'profile', this.value)">
                                        <option value="NON" ${client.profile === 'NON' ? 'selected' : ''}>NON</option>
                                        <option value="12M" ${client.profile === '12M' ? 'selected' : ''}>12M</option>
                                        <option value="20M" ${client.profile === '20M' ? 'selected' : ''}>20M</option>
                                        <option value="100M" ${client.profile === '100M' ? 'selected' : ''}>100M</option>
                                        <option value="200M" ${client.profile === '200M' ? 'selected' : ''}>200M</option>
                                        <option value="500M" ${client.profile === '500M' ? 'selected' : ''}>500M</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>ACS</label>
                                    <select id="acs-${client.nd}" onchange="updateClient('${client.nd}', 'acs', this.value)">
                                        <option value="NON" ${client.acs === 'NON' ? 'selected' : ''}>NON</option>
                                        <option value="UP" ${client.acs === 'UP' ? 'selected' : ''}>UP</option>
                                        <option value="Down" ${client.acs === 'Down' ? 'selected' : ''}>Down</option>
                                    </select>
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Motif</label>
                                <select id="motif-${client.nd}" onchange="updateClient('${client.nd}', 'motif', this.value)">
                                    <option value="NON" ${client.motif === 'NON' ? 'selected' : ''}>NON</option>
                                    <option value="Borne oxydée" ${client.motif === 'Borne oxydée' ? 'selected' : ''}>Borne oxydée</option>
                                    <option value="RJ11" ${client.motif === 'RJ11' ? 'selected' : ''}>RJ11</option>
                                    <option value="Bien connecté" ${client.motif === 'Bien connecté' ? 'selected' : ''}>Bien connecté</option>
                                    <option value="Lenteur" ${client.motif === 'Lenteur' ? 'selected' : ''}>Lenteur</option>
                                    <option value="Microcoupure" ${client.motif === 'Microcoupure' ? 'selected' : ''}>Microcoupure</option>
                                    <option value="Interocoupure" ${client.motif === 'Interocoupure' ? 'selected' : ''}>Interocoupure</option>
                                    <option value="@ rouge" ${client.motif === '@ rouge' ? 'selected' : ''}>@ rouge</option>
                                    <option value="Mac corrigé" ${client.motif === 'Mac corrigé' ? 'selected' : ''}>Mac corrigé</option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label>Commentaire</label>
                                <textarea id="commentaire-${client.nd}" 
                                          onchange="updateClient('${client.nd}', 'commentaire', this.value)"
                                          placeholder="Votre commentaire personnel...">${client.commentaire}</textarea>
                            </div>
                        </div>
                    </div>
                `;
                container.appendChild(card);
                
                updateClientHeaderColor(client.nd);
                updateSelectColor(client.nd, 'service', client.service);
                updateSelectColor(client.nd, 'acs', client.acs);
            });
        }

        function toggleInjRdv(nd) {
            const ivr = document.getElementById(`ivr-${nd}`).value;
            const injGroup = document.getElementById(`injGroup-${nd}`);
            const rdvGroup = document.getElementById(`rdvGroup-${nd}`);

            if (ivr === 'inj') {
                injGroup.classList.remove('hidden');
                rdvGroup.classList.add('hidden');
            } else if (ivr === 'RDV') {
                rdvGroup.classList.remove('hidden');
                injGroup.classList.add('hidden');
            } else {
                injGroup.classList.add('hidden');
                rdvGroup.classList.add('hidden');
            }
        }

        // ==================== وظائف Excel مع Cordova ====================
        
        // دالة مساعدة لتحويل String إلى ArrayBuffer
        function s2ab(s) {
            const buf = new ArrayBuffer(s.length);
            const view = new Uint8Array(buf);
            for (let i = 0; i < s.length; i++) {
                view[i] = s.charCodeAt(i) & 0xFF;
            }
            return buf;
        }

        // دالة مساعدة لمعالجة بيانات Excel
        function processExcelData(data, isBinary) {
            try {
                const workbook = XLSX.read(data, { type: isBinary ? 'binary' : 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                
                if (jsonData.length < 2) {
                    alert('Le fichier Excel est vide ou ne contient pas de données');
                    return;
                }
                
                const headers = jsonData[0].map(h => h ? h.toString().trim() : '');
                let importedCount = 0;
                let updatedCount = 0;
                
                for (let i = 1; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    const ndIndex = headers.findIndex(h => h && h.toLowerCase().includes('nd'));
                    
                    if (ndIndex === -1 || !row[ndIndex]) continue;
                    
                    const nd = row[ndIndex].toString().trim();
                    if (!nd) continue;
                    
                    if (!clients[nd]) {
                        clients[nd] = {
                            nd: nd,
                            nom: '',
                            service: 'NON',
                            type: 'NON',
                            ivr: 'NON',
                            injTime: '',
                            callTime: '',
                            rdvTime: '',
                            pdya: 'NON',
                            contact: '',
                            anal: '',
                            profile: 'NON',
                            acs: 'NON',
                            motif: 'NON',
                            commentaire: ''
                        };
                        importedCount++;
                    } else {
                        updatedCount++;
                    }
                    
                    const fieldMapping = {
                        'nom': ['nom', 'name', 'client', 'nom du client', 'nom client'],
                        'service': ['service'],
                        'type': ['type'],
                        'ivr': ['ivr'],
                        'injTime': ['injoignable', 'injtime', 'temps injoignable'],
                        'rdvTime': ['rdv', 'rdvtime', 'heure rdv', 'rendez-vous'],
                        'pdya': ['pdya'],
                        'contact': ['contact', 'phone', 'téléphone', 'numéro'],
                        'anal': ['anal', 'analyseur', 'analyzer'],
                        'profile': ['profile', 'profil'],
                        'acs': ['acs'],
                        'motif': ['motif', 'raison', 'cause'],
                        'commentaire': ['commentaire', 'comment', 'notes']
                    };
                    
                    Object.keys(fieldMapping).forEach(field => {
                        const possibleHeaders = fieldMapping[field];
                        for (const header of possibleHeaders) {
                            const headerIndex = headers.findIndex(h => 
                                h && h.toLowerCase().includes(header.toLowerCase()));
                            
                            if (headerIndex !== -1 && row[headerIndex]) {
                                const value = row[headerIndex].toString().trim();
                                if (value) {
                                    clients[nd][field] = value;
                                    break;
                                }
                            }
                        }
                    });
                    
                    openCards[nd] = true;
                }
                
                saveClients();
                renderClients();
                alert(`Import terminé!\n${importedCount} nouveaux clients ajoutés\n${updatedCount} clients mis à jour`);
                
            } catch (error) {
                console.error('Erreur lors de l\'import:', error);
                alert('Erreur lors de l\'import du fichier Excel. Vérifiez le format du fichier.');
            }
        }

        // ==================== استيراد Excel ====================
        function importExcel() {
            if (window.cordova) {
                // استخدام Cordova
                importWithCordova();
            } else {
                // نسخة الويب
                importWebVersion();
            }
        }

        function importWithCordova() {
            if (cordova.platformId === 'android') {
                // طلب إذن القراءة للأندرويد
                if (cordova.plugins && cordova.plugins.permissions) {
                    cordova.plugins.permissions.requestPermission(
                        cordova.plugins.permissions.READ_EXTERNAL_STORAGE,
                        function(status) {
                            if (status.hasPermission) {
                                openCordovaFilePicker();
                            } else {
                                alert('Permission refusée pour accéder aux fichiers');
                            }
                        },
                        function(error) {
                            alert('Erreur de permission: ' + error);
                        }
                    );
                } else {
                    openCordovaFilePicker();
                }
            } else {
                openCordovaFilePicker();
            }
        }

        function openCordovaFilePicker() {
            if (cordova.plugins && cordova.plugins.fileChooser) {
                cordova.plugins.fileChooser.open({
                    mimeTypes: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,.xlsx,.xls,.csv'
                }, function(uri) {
                    processCordovaFile(uri);
                }, function(error) {
                    console.error('File chooser error:', error);
                    openNativeFileInput();
                });
            } else {
                openNativeFileInput();
            }
        }

        function processCordovaFile(fileUri) {
            window.resolveLocalFileSystemURL(fileUri, function(fileEntry) {
                fileEntry.file(function(file) {
                    const reader = new FileReader();
                    reader.onloadend = function(e) {
                        processExcelData(e.target.result, false);
                    };
                    reader.onerror = function(error) {
                        alert('Erreur de lecture du fichier: ' + error);
                    };
                    reader.readAsArrayBuffer(file);
                }, function(error) {
                    alert('Erreur d\'accès au fichier: ' + error.code);
                });
            }, function(error) {
                alert('Erreur de résolution du fichier: ' + error.code);
            });
        }

        function openNativeFileInput() {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.xlsx,.xls,.csv';
            fileInput.style.display = 'none';
            document.body.appendChild(fileInput);
            
            fileInput.onchange = function(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        processExcelData(e.target.result, false);
                    };
                    reader.readAsArrayBuffer(file);
                }
                document.body.removeChild(fileInput);
            };
            
            fileInput.click();
        }

        function importWebVersion() {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.xlsx,.xls,.csv';
            fileInput.style.display = 'none';
            document.body.appendChild(fileInput);
            
            fileInput.onchange = function(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        processExcelData(e.target.result, false);
                    };
                    reader.readAsArrayBuffer(file);
                }
                document.body.removeChild(fileInput);
            };
            
            fileInput.click();
        }

        // ==================== تصدير Excel ====================
        function exportExcel() {
            if (Object.keys(clients).length === 0) {
                alert('Aucun client à exporter');
                return;
            }
            
            try {
                const dataArray = [];
                const headers = [
                    'ND',
                    'Nom du Client', 
                    'Service',
                    'Type',
                    'IVR',
                    'Temps Injoignable',
                    'Heure d\'appel',
                    'Heure RDV',
                    'PDYA',
                    'Contact',
                    'Analyseur',
                    'Profile',
                    'ACS',
                    'Motif',
                    'Commentaire'
                ];
                dataArray.push(headers);
                
                Object.values(clients).forEach(client => {
                    const row = [
                        client.nd,
                        client.nom,
                        client.service,
                        client.type,
                        client.ivr,
                        client.injTime,
                        client.callTime,
                        client.rdvTime,
                        client.pdya,
                        client.contact,
                        client.anal,
                        client.profile,
                        client.acs,
                        client.motif,
                        client.commentaire
                    ];
                    dataArray.push(row);
                });
                
                const worksheet = XLSX.utils.aoa_to_sheet(dataArray);
                const colWidths = [
                    { wch: 15 }, { wch: 20 }, { wch: 10 }, { wch: 10 },
                    { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 12 },
                    { wch: 10 }, { wch: 15 }, { wch: 12 }, { wch: 10 },
                    { wch: 8 }, { wch: 15 }, { wch: 30 }
                ];
                worksheet['!cols'] = colWidths;
                
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Clients');
                
                if (window.cordova) {
                    exportWithCordova(workbook);
                } else {
                    exportWebVersion(workbook);
                }
                
            } catch (error) {
                console.error('Erreur lors de l\'export:', error);
                alert('Erreur lors de l\'export des données');
            }
        }

        function exportWithCordova(workbook) {
            const excelData = XLSX.write(workbook, { 
                bookType: 'xlsx', 
                type: 'binary' 
            });
            
            const blob = new Blob(
                [s2ab(excelData)], 
                { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
            );
            
            const date = new Date();
            const dateStr = date.toISOString().split('T')[0];
            const fileName = `clients_${dateStr}.xlsx`;
            
            if (cordova.platformId === 'android') {
                if (cordova.plugins && cordova.plugins.permissions) {
                    cordova.plugins.permissions.requestPermission(
                        cordova.plugins.permissions.WRITE_EXTERNAL_STORAGE,
                        function(status) {
                            if (status.hasPermission) {
                                saveAndroidFile(blob, fileName);
                            } else {
                                saveWithFileSaver(blob, fileName);
                            }
                        },
                        function(error) {
                            saveWithFileSaver(blob, fileName);
                        }
                    );
                } else {
                    saveWithFileSaver(blob, fileName);
                }
            } else {
                saveWithFileSaver(blob, fileName);
            }
        }

        function saveAndroidFile(blob, fileName) {
            if (cordova.file && cordova.file.externalRootDirectory) {
                const downloadsPath = cordova.file.externalRootDirectory + 'Download/';
                
                window.resolveLocalFileSystemURL(downloadsPath, function(dirEntry) {
                    dirEntry.getFile(fileName, { create: true }, function(fileEntry) {
                        fileEntry.createWriter(function(fileWriter) {
                            fileWriter.onwriteend = function() {
                                alert(`Export réussi!\nFichier: ${fileName}\nDossier: Download/`);
                            };
                            
                            fileWriter.onerror = function(e) {
                                console.error('Write error:', e);
                                saveWithFileSaver(blob, fileName);
                            };
                            
                            fileWriter.write(blob);
                        }, function(error) {
                            console.error('Create writer error:', error);
                            saveWithFileSaver(blob, fileName);
                        });
                    }, function(error) {
                        console.error('Get file error:', error);
                        saveWithFileSaver(blob, fileName);
                    });
                }, function(error) {
                    console.error('Resolve directory error:', error);
                    saveWithFileSaver(blob, fileName);
                });
            } else {
                saveWithFileSaver(blob, fileName);
            }
        }

        function saveWithFileSaver(blob, fileName) {
            if (window.saveAs) {
                saveAs(blob, fileName);
                alert(`Export réussi!\nFichier téléchargé: ${fileName}`);
            } else {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    alert(`Export réussi!\nFichier téléchargé: ${fileName}`);
                }, 100);
            }
        }

        function exportWebVersion(workbook) {
            const date = new Date();
            const dateStr = date.toISOString().split('T')[0];
            const fileName = `clients_${dateStr}.xlsx`;
            XLSX.writeFile(workbook, fileName);
            alert(`Export réussi!\nFichier téléchargé: ${fileName}`);
        }

        // ==================== التهيئة ====================
        loadClients();

        // تهيئة Cordova إذا كان موجوداً
        if (window.cordova) {
            document.addEventListener('deviceready', function() {
                console.log('Cordova est prêt');
                // يمكن إضافة أي تهيئة إضافية هنا
            }, false);
        }
