// ==============================================
// Firebase Firestore Operations
// ==============================================

const db = firebase.firestore();

// ==============================================
// Log Entry Structure
// ==============================================
/*
logs/{logId}
├── inputText: string
├── outputText: string
├── createdAt: Timestamp
└── status: "success" | "error"
*/

// ==============================================
// Create Log Entry
// ==============================================
async function createLog(inputText, outputText, status = 'success') {
    if (!currentUser) {
        throw new Error('Kullanıcı girişi yapılmamış.');
    }

    const logData = {
        inputText: inputText,
        outputText: outputText,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        status: status
    };

    try {
        const docRef = await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .add(logData);

        console.log('Log created:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('Error creating log:', error);
        throw error;
    }
}

// ==============================================
// Read Logs (with pagination)
// ==============================================
async function getLogs(limitCount = 50) {
    if (!currentUser) {
        throw new Error('Kullanıcı girişi yapılmamış.');
    }

    try {
        const snapshot = await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .orderBy('createdAt', 'desc')
            .limit(limitCount)
            .get();

        const logs = [];
        snapshot.forEach((doc) => {
            logs.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return logs;
    } catch (error) {
        console.error('Error getting logs:', error);
        throw error;
    }
}

// ==============================================
// Read Single Log
// ==============================================
async function getLog(logId) {
    if (!currentUser) {
        throw new Error('Kullanıcı girişi yapılmamış.');
    }

    try {
        const docRef = await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .doc(logId)
            .get();

        if (!docRef.exists) {
            throw new Error('Log bulunamadı.');
        }

        return {
            id: docRef.id,
            ...docRef.data()
        };
    } catch (error) {
        console.error('Error getting log:', error);
        throw error;
    }
}

// ==============================================
// Delete Log
// ==============================================
async function deleteLog(logId) {
    if (!currentUser) {
        throw new Error('Kullanıcı girişi yapılmamış.');
    }

    try {
        await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .doc(logId)
            .delete();

        console.log('Log deleted:', logId);
    } catch (error) {
        console.error('Error deleting log:', error);
        throw error;
    }
}

// ==============================================
// Get Statistics
// ==============================================
async function getStats() {
    if (!currentUser) {
        throw new Error('Kullanıcı girişi yapılmamış.');
    }

    try {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Total count
        const totalSnapshot = await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .get();

        // This month count
        const monthSnapshot = await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .where('createdAt', '>=', firstDayOfMonth)
            .get();

        // Get last log
        const lastLogSnapshot = await db.collection('users')
            .doc(currentUser.uid)
            .collection('logs')
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get();

        let lastLog = null;
        lastLogSnapshot.forEach((doc) => {
            lastLog = { id: doc.id, ...doc.data() };
        });

        return {
            totalCount: totalSnapshot.size,
            monthCount: monthSnapshot.size,
            lastLog: lastLog
        };
    } catch (error) {
        console.error('Error getting stats:', error);
        throw error;
    }
}

// ==============================================
// Real-time Logs Listener
// ==============================================
function listenToLogs(callback) {
    if (!currentUser) {
        console.warn('No user logged in');
        return () => {};
    }

    return db.collection('users')
        .doc(currentUser.uid)
        .collection('logs')
        .orderBy('createdAt', 'desc')
        .limit(100)
        .onSnapshot((snapshot) => {
            const logs = [];
            snapshot.forEach((doc) => {
                logs.push({ id: doc.id, ...doc.data() });
            });
            callback(logs);
        }, (error) => {
            console.error('Listen error:', error);
        });
}

// ==============================================
// Firestore Error Handler
// ==============================================
function getFirestoreErrorMessage(code) {
    const messages = {
        'permission-denied': 'Bu işlem için yetkiniz yok.',
        'not-found': 'Kayıt bulunamadı.',
        'already-exists': 'Bu kayıt zaten mevcut.',
        'resource-exhausted': 'İşlem sınırına ulaşıldı.',
        'network-error': 'Ağ hatası. İnternet bağlantınızı kontrol edin.'
    };
    return messages[code] || 'Bir veritabanı hatası oluştu.';
}
