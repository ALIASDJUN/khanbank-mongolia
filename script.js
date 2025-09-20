/**
 * Khan Bank Mobile App - JavaScript adapté pour votre HTML
 * Solde initial : 900 000 000 MNT avec heure mongole
 */

// Configuration
const CONFIG = {
    INITIAL_BALANCE: 900000000,
    TIMEZONE: 'Asia/Ulaanbaatar'
};

// État de l'application (en mémoire, sans localStorage)
let accountData = {
    accountNumber: "MN50 0005 00 5018191771",
    balance: CONFIG.INITIAL_BALANCE,
    transactions: [
        {
            date: "2025.04.27",
            time: "17:20",
            description: "Ухаалаг мэдээ үйлчилгээний хураамж",
            amount: -50.00,
            type: "up",
            remainingBalance: CONFIG.INITIAL_BALANCE - 50.00
        },
        {
            date: "2025.04.27",
            time: "17:20",
            description: "QPay Payment",
            amount: -7800.00,
            type: "qr",
            remainingBalance: CONFIG.INITIAL_BALANCE - 7850.00
        }
    ]
};

/**
 * Initialisation de l'application au chargement de la page
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Khan Bank App initialized');
    updateAccountData();
    setupEventListeners();
    showPage('homePage');
});

/**
 * Configuration des écouteurs d'événements
 */
function setupEventListeners() {
    // Navigation bottom
    setupBottomNavigation();
    
    // Boutons d'action
    setupActionButtons();
    
    // Champs interactifs
    setupInteractiveFields();
    
    // Boutons de retour
    setupBackButtons();
}

/**
 * Configuration de la navigation du bas
 */
function setupBottomNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            // Réinitialiser tous les états actifs
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Activer l'élément cliqué
            this.classList.add('active');
            
            // Navigation par index
            switch(index) {
                case 0: // Home
                    showPage('homePage');
                    break;
                case 1: // QPay
                    showPage('qpayPage');
                    break;
                case 2: // Transfer
                    showPage('transactionPage');
                    break;
            }
        });
    });
}

/**
 * Configuration des boutons d'action
 */
function setupActionButtons() {
    // Bouton continuer
    const continueButton = document.querySelector('.continue-button');
    if (continueButton) {
        continueButton.addEventListener('click', processTransfer);
    }

    // Boutons d'action sur la page de confirmation
    const primaryButton = document.querySelector('.action-btn.primary');
    if (primaryButton) {
        primaryButton.addEventListener('click', () => showPage('homePage'));
    }
}

/**
 * Configuration des champs interactifs
 */
function setupInteractiveFields() {
    // Champ montant
    const amountField = document.querySelector('.amount');
    if (amountField) {
        amountField.addEventListener('click', function() {
            showAmountInput(this);
        });
    }

    // QR Code QPay
    const qrCode = document.querySelector('.qr-code');
    if (qrCode) {
        qrCode.addEventListener('click', processQPayPayment);
    }
}

/**
 * Configuration des boutons de retour
 */
function setupBackButtons() {
    const backButtons = document.querySelectorAll('.back-button');
    backButtons.forEach(button => {
        button.addEventListener('click', () => showPage('homePage'));
    });
}

/**
 * Affichage d'une page spécifique
 */
function showPage(pageId) {
    // Masquer toutes les pages
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
    });

    // Afficher la page sélectionnée
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
        
        // Actions spécifiques par page
        handlePageDisplay(pageId);
    }
}

/**
 * Actions spécifiques lors de l'affichage d'une page
 */
function handlePageDisplay(pageId) {
    switch(pageId) {
        case 'homePage':
            updateHomePageData();
            break;
        case 'transactionPage':
            resetTransferForm();
            break;
        case 'confirmationPage':
            updateConfirmationDisplay();
            break;
    }
}

/**
 * Mise à jour des données du compte
 */
function updateAccountData() {
    // Calculer le solde réel basé sur les transactions
    let calculatedBalance = CONFIG.INITIAL_BALANCE;
    accountData.transactions.forEach(transaction => {
        calculatedBalance += transaction.amount;
    });
    
    // Si différence, utiliser le solde calculé
    if (Math.abs(accountData.balance - calculatedBalance) > 0.01) {
        accountData.balance = calculatedBalance;
    }
}

/**
 * Mise à jour de la page d'accueil
 */
function updateHomePageData() {
    updateBalanceDisplay();
    updateTransactionsList();
}

/**
 * Mise à jour de l'affichage du solde
 */
function updateBalanceDisplay() {
    // Solde principal sur la carte de compte
    const balanceElement = document.querySelector('.account-balance .balance');
    if (balanceElement) {
        balanceElement.textContent = formatAmount(accountData.balance);
    }

    // Solde sur la page de transaction
    const transactionBalance = document.querySelector('.account-select .balance');
    if (transactionBalance) {
        transactionBalance.textContent = `${formatAmount(accountData.balance)} ₮`;
    }
}

/**
 * Mise à jour de la liste des transactions
 */
function updateTransactionsList() {
    const transactionList = document.querySelector('.transaction-list');
    if (!transactionList) return;

    transactionList.innerHTML = '';

    // Grouper les transactions par date
    const transactionsByDate = groupTransactionsByDate();
    const sortedDates = Object.keys(transactionsByDate).sort().reverse();

    sortedDates.forEach(date => {
        // Créer l'en-tête de date
        const dateHeader = document.createElement('div');
        dateHeader.className = 'transaction-date';
        dateHeader.textContent = date;
        transactionList.appendChild(dateHeader);

        // Ajouter les transactions pour cette date
        transactionsByDate[date].forEach(transaction => {
            const transactionElement = createTransactionElement(transaction);
            transactionList.appendChild(transactionElement);
        });
    });
}

/**
 * Groupement des transactions par date
 */
function groupTransactionsByDate() {
    return accountData.transactions.reduce((groups, transaction) => {
        const date = transaction.date;
        if (!groups[date]) groups[date] = [];
        groups[date].push(transaction);
        return groups;
    }, {});
}

/**
 * Création d'un élément de transaction
 */
function createTransactionElement(transaction) {
    const transactionItem = document.createElement('div');
    transactionItem.className = 'transaction-item';

    const iconClass = transaction.type === 'qr' ? 'qrcode' : 'arrow-up';
    const amountClass = transaction.amount < 0 ? 'negative' : 'positive';
    const amountPrefix = transaction.amount < 0 ? '' : '+';

    transactionItem.innerHTML = `
        <div class="transaction-time">${escapeHtml(transaction.time)}</div>
        <div class="transaction-details">
            <div class="transaction-icon ${transaction.type}">
                <i class="fas fa-${iconClass}"></i>
            </div>
            <div class="transaction-info">
                <p class="transaction-description">${escapeHtml(transaction.description)}</p>
                <p class="transaction-remaining">Rem: ${formatAmount(transaction.remainingBalance)}</p>
            </div>
        </div>
        <div class="transaction-amount ${amountClass}">
            ${amountPrefix}${formatAmount(Math.abs(transaction.amount))}
        </div>
    `;

    return transactionItem;
}

/**
 * Réinitialisation du formulaire de transfert
 */
function resetTransferForm() {
    // Réinitialiser le montant
    const amountElement = document.querySelector('.amount');
    if (amountElement) {
        amountElement.textContent = '0.00';
    }

    // Réinitialiser les champs de saisie
    const inputFields = document.querySelectorAll('.input-field input');
    inputFields.forEach(input => {
        input.value = '';
    });

    // Mettre à jour le solde affiché
    updateBalanceDisplay();
}

/**
 * Affichage de la saisie de montant
 */
function showAmountInput(amountElement) {
    const currentAmount = amountElement.textContent || '0.00';
    const newAmount = prompt("Entrez le montant:", currentAmount.replace(/,/g, ''));
    
    if (newAmount !== null && !isNaN(parseFloat(newAmount)) && parseFloat(newAmount) >= 0) {
        amountElement.textContent = formatAmount(parseFloat(newAmount));
    }
}

/**
 * Traitement du transfert
 */
function processTransfer() {
    try {
        const transferData = getTransferData();
        
        if (!validateTransferData(transferData)) {
            return;
        }

        executeTransfer(transferData);
        showPage('confirmationPage');
        
    } catch (error) {
        console.error('Erreur lors du transfert:', error);
        showError('Erreur lors du traitement du transfert');
    }
}

/**
 * Récupération des données du transfert
 */
function getTransferData() {
    const amountText = document.querySelector('.amount')?.textContent || '0.00';
    const amount = parseFloat(amountText.replace(/,/g, ''));
    
    return {
        amount: amount,
        recipientAccount: document.querySelector('input[placeholder="Enter account number"]')?.value?.trim() || '',
        recipientName: document.querySelector('input[placeholder="Enter recipient name"]')?.value?.trim() || '',
        description: document.querySelector('input[placeholder="Enter transaction description"]')?.value?.trim() || 'Transfer'
    };
}

/**
 * Validation des données de transfert
 */
function validateTransferData({ amount, recipientAccount, recipientName }) {
    if (!recipientAccount) {
        showError("Veuillez entrer le numéro de compte du destinataire.");
        return false;
    }

    if (!recipientName) {
        showError("Veuillez entrer le nom du destinataire.");
        return false;
    }

    if (amount <= 0 || isNaN(amount)) {
        showError("Veuillez entrer un montant valide supérieur à 0.");
        return false;
    }

    if (accountData.balance < amount) {
        showError("Solde insuffisant pour effectuer cette transaction.");
        return false;
    }

    return true;
}

/**
 * Exécution du transfert
 */
function executeTransfer({ amount, recipientAccount, recipientName, description }) {
    const transferAmount = -amount; // Négatif pour débit
    const newBalance = accountData.balance + transferAmount;
    const mongolDate = getMongolianDate();

    const newTransaction = {
        date: formatDateFromMongolian(mongolDate),
        time: formatTimeFromMongolian(mongolDate),
        description: description,
        amount: transferAmount,
        type: "up",
        remainingBalance: newBalance
    };

    // Ajouter la transaction
    accountData.transactions.unshift(newTransaction);
    accountData.balance = newBalance;

    // Mettre à jour la page de confirmation
    updateConfirmationPage(amount, recipientName, recipientAccount, description);
}

/**
 * Mise à jour de la page de confirmation
 */
function updateConfirmationPage(amount, recipientName, recipientAccount, description) {
    const mongolDate = getMongolianDate();
    
    // Montant de succès
    const successAmount = document.querySelector('.success-amount');
    if (successAmount) {
        successAmount.textContent = `${formatAmount(amount)} MNT`;
    }

    // Date et heure
    const dateTimeElement = document.querySelector('.transaction-date-time');
    if (dateTimeElement) {
        const formattedDate = formatDateSlashFromMongolian(mongolDate);
        const formattedTime = formatTimeFromMongolian(mongolDate);
        dateTimeElement.textContent = `${formattedDate} ${formattedTime} (UTC+8)`;
    }

    // Détails de la transaction
    updateTransactionDetails(recipientName, recipientAccount, description);
}

/**
 * Mise à jour des détails de transaction
 */
function updateTransactionDetails(recipientName, recipientAccount, description) {
    const detailRows = document.querySelectorAll('.detail-row');
    
    // Solde restant
    if (detailRows[0]) {
        const balanceValue = detailRows[0].querySelector('.detail-value');
        if (balanceValue) {
            balanceValue.innerHTML = `${formatAmount(accountData.balance)} ₮ <i class="fas fa-eye"></i>`;
        }
    }

    // Destinataire
    if (detailRows[1]) {
        const recipientValue = detailRows[1].querySelector('.detail-value');
        if (recipientValue) {
            const truncatedName = truncateText(recipientName, 10);
            recipientValue.innerHTML = `${escapeHtml(truncatedName)} <span class="currency-badge small">₮</span>`;
        }
    }

    // Compte destinataire
    if (detailRows[2]) {
        const accountLabel = detailRows[2].querySelector('.detail-label');
        if (accountLabel) {
            accountLabel.textContent = recipientAccount;
        }
    }

    // Description
    if (detailRows[3]) {
        const descValue = detailRows[3].querySelector('.detail-value');
        if (descValue) {
            descValue.textContent = description;
        }
    }
}

/**
 * Mise à jour de l'affichage de confirmation
 */
function updateConfirmationDisplay() {
    // Mettre à jour le solde si nécessaire
    updateBalanceDisplay();
}

/**
 * Traitement du paiement QPay
 */
function processQPayPayment() {
    try {
        const amount = prompt("Entrez le montant du paiement QPay:", "0.00");
        
        if (amount === null || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
            return;
        }

        const paymentAmount = parseFloat(amount);

        if (accountData.balance < paymentAmount) {
            showError("Solde insuffisant pour effectuer ce paiement.");
            return;
        }

        executeQPayPayment(paymentAmount);
        showSuccess("Paiement QPay effectué avec succès!");
        showPage('homePage');
        
    } catch (error) {
        console.error('Erreur QPay:', error);
        showError('Erreur lors du paiement QPay');
    }
}

/**
 * Exécution du paiement QPay
 */
function executeQPayPayment(amount) {
    const paymentAmount = -amount; // Négatif pour débit
    const newBalance = accountData.balance + paymentAmount;
    const mongolDate = getMongolianDate();

    const newTransaction = {
        date: formatDateFromMongolian(mongolDate),
        time: formatTimeFromMongolian(mongolDate),
        description: "QPay Payment",
        amount: paymentAmount,
        type: "qr",
        remainingBalance: newBalance
    };

    accountData.transactions.unshift(newTransaction);
    accountData.balance = newBalance;
}

// =================== FONCTIONS UTILITAIRES ===================

/**
 * Obtention de la date/heure en heure mongole
 */
function getMongolianDate() {
    const mongolTime = new Date().toLocaleString("en-CA", {
        timeZone: CONFIG.TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    const [datePart, timePart] = mongolTime.split(', ');
    const [year, month, day] = datePart.split('-');
    const [hour, minute] = timePart.split(':');
    
    return {
        year: parseInt(year),
        month: parseInt(month),
        day: parseInt(day),
        hour: parseInt(hour),
        minute: parseInt(minute)
    };
}

/**
 * Formatage de la date (YYYY.MM.DD)
 */
function formatDateFromMongolian(mongolDate) {
    const year = mongolDate.year;
    const month = String(mongolDate.month).padStart(2, '0');
    const day = String(mongolDate.day).padStart(2, '0');
    return `${year}.${month}.${day}`;
}

/**
 * Formatage de la date avec slash (YYYY/MM/DD)
 */
function formatDateSlashFromMongolian(mongolDate) {
    const year = mongolDate.year;
    const month = String(mongolDate.month).padStart(2, '0');
    const day = String(mongolDate.day).padStart(2, '0');
    return `${year}/${month}/${day}`;
}

/**
 * Formatage de l'heure (HH:MM)
 */
function formatTimeFromMongolian(mongolDate) {
    const hours = String(mongolDate.hour).padStart(2, '0');
    const minutes = String(mongolDate.minute).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/**
 * Formatage des montants avec séparateurs
 */
function formatAmount(amount) {
    return Math.abs(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

/**
 * Troncature de texte
 */
function truncateText(text, maxLength) {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

/**
 * Échappement HTML pour la sécurité
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Affichage d'un message d'erreur
 */
function showError(message) {
    alert(`❌ ${message}`);
}

/**
 * Affichage d'un message de succès
 */
function showSuccess(message) {
    alert(`✅ ${message}`);
}

// =================== FONCTIONS DE DÉBOGAGE ===================

/**
 * Réinitialisation des données (pour débogage)
 */
function resetData() {
    if (confirm("Êtes-vous sûr de vouloir réinitialiser toutes les données?")) {
        accountData.balance = CONFIG.INITIAL_BALANCE;
        accountData.transactions = [
            {
                date: "2025.04.27",
                time: "17:20",
                description: "Ухаалаг мэдээ үйлчилгээний хураамж",
                amount: -50.00,
                type: "up",
                remainingBalance: CONFIG.INITIAL_BALANCE - 50.00
            },
            {
                date: "2025.04.27",
                time: "17:20",
                description: "QPay Payment",
                amount: -7800.00,
                type: "qr",
                remainingBalance: CONFIG.INITIAL_BALANCE - 7850.00
            }
        ];
        
        updateHomePageData();
        showSuccess("Données réinitialisées avec succès!");
        showPage('homePage');
    }
}

/**
 * Affichage des informations de débogage
 */
function debugInfo() {
    console.log('=== KHAN BANK DEBUG INFO ===');
    console.log('Balance:', formatAmount(accountData.balance), 'MNT');
    console.log('Transactions:', accountData.transactions.length);
    console.log('Mongolian Time:', getMongolianDate());
    console.log('Account Data:', accountData);
}