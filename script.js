document.addEventListener('DOMContentLoaded', () => {
    // --- SELECCIÓN DE ELEMENTOS GLOBALES Y MENÚ ---
    const menuBtn = document.getElementById('menu-btn');
    const navMenu = document.getElementById('nav-menu');

    // --- SELECCIÓN DE ELEMENTOS: MODAL BANCA EN LÍNEA ---
    const bancaBtn = document.getElementById('banca-btn');
    const bancaModal = document.getElementById('banca-modal');
    const closeModal = document.getElementById('close-modal');
    const loginView = document.getElementById('login-view');
    const dashboardView = document.getElementById('dashboard-view');
    const receiptView = document.getElementById('receipt-view');

    // Formularios y validación interna
    const loginForm = document.getElementById('login-form');
    const transferForm = document.getElementById('transfer-form');
    const passwordInput = document.getElementById('password');
    const passValidator = document.getElementById('pass-validator');
    const loginSubmitBtn = document.getElementById('login-submit-btn');
    const systemAlert = document.getElementById('system-alert');

    // Datos dinámicos del cliente
    const userDisplay = document.getElementById('user-display');
    const accountBalance = document.getElementById('account-balance');
    const transactionList = document.getElementById('transaction-list');

    // --- SELECCIÓN DE ELEMENTOS: SIMULADOR DE PLAZO FIJO ---
    const openSimBtn = document.getElementById('open-sim-btn');
    const simuladorModal = document.getElementById('simulador-modal');
    const closeSimModal = document.getElementById('close-sim-modal');
    const simulatorForm = document.getElementById('simulator-form');
    const simResults = document.getElementById('sim-results');

    // --- SELECCIÓN DE ELEMENTOS: PANEL DEL CAJERO ---
    const cajeroForm = document.getElementById('cajero-action-form');
    const cajeroAlert = document.getElementById('cajero-alert');
    const cajeroBalanceView = document.getElementById('cajero-balance-view');

    // --- ESTADO FINANCIERO CENTRAL (Sincronizado de forma reactiva) ---
    let saldoActual = parseFloat(localStorage.getItem('banca_saldo')) || 1450.00;
    let usuarioActivo = localStorage.getItem('banca_usuario') || "Ciudadano";

    // Inicializar vistas con los datos guardados en el almacenamiento del navegador
    function actualizarVistasDeSaldo() {
        if (accountBalance) accountBalance.textContent = `$${saldoActual.toFixed(2)}`;
        if (cajeroBalanceView) cajeroBalanceView.textContent = `$${saldoActual.toFixed(2)}`;
    }
    actualizarVistasDeSaldo();

    // --- FUNCIÓN: SISTEMA DE ALERTAS DINÁMICAS EN PANTALLA ---
    function mostrarAlerta(elemento, mensaje, tipo = "error") {
        if (!elemento) return;
        elemento.textContent = mensaje;
        elemento.className = `alert-banner ${tipo}`;
        elemento.classList.remove('hidden');
        setTimeout(() => { elemento.classList.add('hidden'); }, 5000);
    }

    // --- 1. MENÚ DE NAVEGACIÓN MÓVIL RESPONSIVO ---
    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            menuBtn.innerHTML = navMenu.classList.contains('active') ? '✕' : '☰';
        });
    }

    // --- 2. CONTROLADORES DE MODALES (Banca y Simulador) ---
    if (bancaBtn) {
        bancaBtn.addEventListener('click', () => { bancaModal.style.display = 'flex'; });
    }
    if (closeModal) {
        closeModal.addEventListener('click', () => { bancaModal.style.display = 'none'; });
    }
    if (openSimBtn) {
        openSimBtn.addEventListener('click', () => { simuladorModal.style.display = 'flex'; });
    }
    if (closeSimModal) {
        closeSimModal.addEventListener('click', () => { 
            simuladorModal.style.display = 'none';
            if(simulatorForm) simulatorForm.reset();
            if(simResults) simResults.classList.add('hidden');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === bancaModal) bancaModal.style.display = 'none';
        if (e.target === simuladorModal) simuladorModal.style.display = 'none';
    });

    // --- 3. VALIDADOR DE CONTRASEÑA SEGURA EN TIEMPO REAL ---
    if (passwordInput && passValidator && loginSubmitBtn) {
        passwordInput.addEventListener('input', () => {
            const val = passwordInput.value;
            const tieneSuficienteLargo = val.length >= 8;
            const tieneNumero = /\d/.test(val);
            const tieneMayuscula = /[A-Z]/.test(val);

            if (tieneSuficienteLargo && tieneNumero && tieneMayuscula) {
                passValidator.textContent = "🔒 Formato de seguridad válido.";
                passValidator.className = "pass-hint valid";
                loginSubmitBtn.disabled = false;
            } else {
                passValidator.textContent = "❌ Requiere: 8 caracteres, 1 número y 1 mayúscula.";
                passValidator.className = "pass-hint invalid";
                loginSubmitBtn.disabled = true;
            }
        });
    }

    // --- 4. ACCESO SEGURO (LOGIN SIMULADO) ---
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            usuarioActivo = document.getElementById('username').value || "Ciudadano";
            localStorage.setItem('banca_usuario', usuarioActivo);
            
            if (userDisplay) userDisplay.textContent = usuarioActivo;
            actualizarVistasDeSaldo();

            loginView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
            mostrarAlerta(systemAlert, "Sesión ciudadana iniciada con éxito.", "success");
        });
    }

    // --- 5. TRANSFERENCIA BANCARIA Y RECIBO DIGITAL PDF ---
    if (transferForm) {
        transferForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const cuentaDestino = document.getElementById('dest-account').value;
            const monto = parseFloat(document.getElementById('transfer-amount').value);

            if (monto > saldoActual) {
                mostrarAlerta(systemAlert, "Error: Fondos insuficientes en la cuenta pública de ahorro.", "error");
                return;
            }

            saldoActual -= monto;
            localStorage.setItem('banca_saldo', saldoActual);
            actualizarVistasDeSaldo();

            if (transactionList) {
                const nuevoItem = document.createElement('li');
                nuevoItem.innerHTML = `<span>A cta ${cuentaDestino}</span> <span class="txt-red">-$${monto.toFixed(2)}</span>`;
                transactionList.insertBefore(nuevoItem, transactionList.firstChild);
            }

            document.getElementById('r-date').textContent = new Date().toLocaleString();
            document.getElementById('r-origin').textContent = `${usuarioActivo} (Cta Digital)`;
            document.getElementById('r-dest').textContent = cuentaDestino;
            document.getElementById('r-amount').textContent = `$${monto.toFixed(2)}`;

            dashboardView.classList.add('hidden');
            receiptView.classList.remove('hidden');
            transferForm.reset();
        });
    }

    const downloadBtn = document.getElementById('download-pdf-btn');
    const backDashBtn = document.getElementById('back-dash-btn');
    const logoutBtn = document.getElementById('logout-btn');

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => { window.print(); });
    }
    if (backDashBtn) {
        backDashBtn.addEventListener('click', () => {
            receiptView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
        });
    }
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (loginForm) loginForm.reset();
            if (passValidator) {
                passValidator.textContent = "Debe tener al menos 8 caracteres, 1 número y 1 mayúscula.";
                passValidator.className = "pass-hint";
            }
            if (loginSubmitBtn) loginSubmitBtn.disabled = true;
            dashboardView.classList.add('hidden');
            loginView.classList.remove('hidden');
        });
    }

    // --- 6. MOTOR ALGORÍTMICO: SIMULADOR DE PLAZO FIJO ---
    if (simulatorForm) {
        simulatorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const montoInversion = parseFloat(document.getElementById('sim-amount').value);
            const dias = parseInt(document.getElementById('sim-days').value);
            
            const tasaAnual = 0.04;
            const interesGanado = (montoInversion * tasaAnual * dias) / 365;
            const montoTotal = montoInversion + interesGanado;

            document.getElementById('res-interest').textContent = `$${interesGanado.toFixed(2)}`;
            document.getElementById('res-total').textContent = `$${montoTotal.toFixed(2)}`;
            if (simResults) simResults.classList.remove('hidden');
        });
    }

    // --- 7. MÓDULO INTERACTIVO: PANEL DEL CAJERO (ADMINISTRACIÓN) ---
    if (cajeroForm) {
        cajeroForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const ciudadano = document.getElementById('cajero-user').value;
            const montoInyeccion = parseFloat(document.getElementById('cajero-amount').value);

            saldoActual += montoInyeccion;
            localStorage.setItem('banca_saldo', saldoActual);
            actualizarVistasDeSaldo();

            cajeroForm.reset();
            mostrarAlerta(cajeroAlert, `Operación Exitosa: Se inyectaron $${montoInyeccion.toFixed(2)} a la cuenta de ${ciudadano}.`, "success");
        });
    }
});
