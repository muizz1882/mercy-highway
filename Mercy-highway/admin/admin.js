// --- Admin Login with Session Storage ---
const loginScreen = document.getElementById('login-screen');
const adminPanel = document.getElementById('admin-panel');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const LOGGED_IN_KEY = 'admin_logged_in';
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'info@mercyhighway.com'; // **IMPORTANT: In a real application, never store credentials like this. Use server-side authentication.**

function showPanel() {
    loginScreen.style.display = 'none';
    adminPanel.style.display = 'flex';
    sessionStorage.setItem(LOGGED_IN_KEY, '1');
    updateDashboard(); // Ensure dashboard stats are updated on login
    renderBookings();
    renderSeats();
}

function showLogin() {
    loginScreen.style.display = 'flex';
    adminPanel.style.display = 'none';
    sessionStorage.removeItem(LOGGED_IN_KEY);
    // Clear login fields on logout for security/UX
    document.getElementById('admin-username').value = '';
    document.getElementById('admin-password').value = '';
    if (loginError) loginError.textContent = ''; // Clear any previous errors
}

// Check session storage on page load
if (sessionStorage.getItem(LOGGED_IN_KEY)) {
    showPanel();
} else {
    showLogin();
}

// --- Enhanced Login with Loading State ---
loginForm.onsubmit = function(e) {
    e.preventDefault();
    const user = document.getElementById('admin-username').value;
    const pass = document.getElementById('admin-password').value;
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    
    // Show loading state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Logging in...';
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    
    // Simulate login process
    setTimeout(() => {
        if (user === ADMIN_USER && pass === ADMIN_PASS) {
            showPanel();
            loginError.textContent = '';
            showNotification('Login successful!', 'success');
        } else {
            loginError.textContent = 'Invalid username or password.';
            showNotification('Invalid credentials. Please try again.', 'error');
        }
        
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
    }, 1000); // Simulate network delay
};

// --- Enhanced Logout with Confirmation ---
document.getElementById('logout-btn').onclick = function(e) {
    e.preventDefault(); // Prevent default link behavior
    showConfirmationModal(
        'Are you sure you want to logout?',
        function() {
            showLogin();
            showNotification('Logged out successfully.', 'info');
        }
    );
};

// --- Show/Hide Password ---
(function() {
    const toggle = document.getElementById('toggle-password');
    const pwd = document.getElementById('admin-password');
    if (!toggle || !pwd) return; // Exit if elements not found
    toggle.addEventListener('click', function() {
        const visible = pwd.type === 'text';
        pwd.type = visible ? 'password' : 'text';
        toggle.innerHTML = visible ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });
})();

// --- Sidebar Navigation ---
const sidebarLinks = document.querySelectorAll('.sidebar-link'); // Renamed to avoid conflict
const sections = {
    dashboard: document.getElementById('dashboard-section'),
    bookings: document.getElementById('bookings-section'),
    seats: document.getElementById('seats-section'),
    notifications: document.getElementById('notifications-section')
};

sidebarLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        // Remove active class from all links
        sidebarLinks.forEach(l => l.classList.remove('active'));
        // Add active class to the clicked link
        link.classList.add('active');
        
        // Hide all sections
        Object.values(sections).forEach(sec => sec.style.display = 'none');
        
        // Show the target section
        const sectionId = link.dataset.section;
        if (sectionId && sections[sectionId]) {
            sections[sectionId].style.display = 'block';
        }

        // Hide mobile menu on link click (if open)
        if (document.querySelector('.sidebar.active')) {
            document.querySelector('.sidebar').classList.remove('active');
        }
    });
});

// Show dashboard by default when the panel loads
if (adminPanel.style.display === 'flex') {
    sections.dashboard.style.display = 'block';
}


// --- Data Management ---
const SEAT_STATUSES_KEY = 'seatStatuses';
let bookings = JSON.parse(localStorage.getItem('admin_bookings')) || [];

// Initialize seats array - now only 5 seats
let seats = Array.from({length: 5}, (_, i) => ({ id: `${i + 1}`, status: 'available' }));


function saveBookings() {
    localStorage.setItem('admin_bookings', JSON.stringify(bookings));
}

function persistSeatStatuses() {
    const map = {};
    seats.forEach(s => { map[s.id] = s.status; });
    localStorage.setItem(SEAT_STATUSES_KEY, JSON.stringify(map));
}

function loadSeatStatuses() {
    try {
        const raw = localStorage.getItem(SEAT_STATUSES_KEY);
        if (raw) {
            const stored = JSON.parse(raw);
            // Update existing seats with stored statuses, add new ones if present
            // Filter to only include the 5 configured seats
            seats = seats.map(s => ({ id: s.id, status: stored[s.id] || s.status }));
            
            // If there were seats stored beyond the 5, they are ignored for display
            // but the `stored` object might contain them. We ensure our `seats` array
            // only reflects the intended 5 seats, merging statuses if available.

            // Sort seats by ID for consistent display
            seats.sort((a, b) => parseInt(a.id) - parseInt(b.id));
            return;
        }
        // Fallback: derive from user-side bookedSeats if available and no admin seats are stored
        const userBookedRaw = localStorage.getItem('bookedSeats');
        if (userBookedRaw) {
            const booked = JSON.parse(userBookedRaw);
            // Only update statuses for our 5 seats based on user bookings
            seats = seats.map(s => ({ id: s.id, status: booked[s.id] ? 'booked' : 'available' }));
            persistSeatStatuses(); // Save these derived statuses for admin
            return;
        }
        // Persist defaults if nothing stored
        persistSeatStatuses();
    } catch (e) {
        console.error("Error loading seat statuses:", e);
        persistSeatStatuses(); // Ensure we always have something valid
    }
}


// --- Dashboard Stats ---
function updateDashboard() {
    if (!document.getElementById('dashboard-section')) return; // Exit if dashboard is not rendered

    document.getElementById('total-bookings').textContent = bookings.length;
    const booked = seats.filter(s => s.status === 'booked').length;
    const available = seats.filter(s => s.status === 'available').length;
    document.getElementById('seats-booked').textContent = booked;
    document.getElementById('seats-available').textContent = available;
    
    // Today's bookings
    const today = new Date().toISOString().slice(0,10);
    const todays = bookings.filter(b => b.date === today).length;
    document.getElementById('todays-bookings').textContent = todays;
}

// --- Booking Management Table ---
function renderBookings() {
    const tbody = document.getElementById('bookings-table-body');
    if (!tbody) return; // Exit if bookings section is not rendered

    tbody.innerHTML = '';
    if (bookings.length === 0) {
        // Display an empty state message if no bookings
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `<td colspan="11" class="empty-state">
                                <i class="fas fa-info-circle"></i>
                                <h3>No Bookings Found</h3>
                                <p>There are no bookings to display at the moment.</p>
                              </td>`;
        tbody.appendChild(emptyRow);
        return;
    }

    bookings.forEach((b, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${b.id}</td>
            <td>${b.name}</td>
            <td>${b.cnic}</td>
            <td>${b.contact}</td>
            <td>${b.pickup}</td>
            <td>${b.drop}</td>
            <td>${b.date}</td>
            <td>${b.time}</td>
            <td>${b.seat}</td>
            <td class="status-${b.status}">${b.status.charAt(0).toUpperCase() + b.status.slice(1)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn action-approve" ${b.status==='approved'?'disabled':''} onclick="approveBooking(${idx})">Approve</button>
                    <button class="action-btn action-cancel" ${b.status==='cancelled'?'disabled':''} onclick="cancelBooking(${idx})">Cancel</button>
                    <button class="action-btn action-delete" onclick="deleteBooking(${idx})">Delete</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// --- Confirmation Modal ---
function showConfirmationModal(message, onConfirm, onCancel = () => {}) {
    const modal = document.createElement('div');
    modal.className = 'confirmation-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Confirm Action</h3>
            </div>
            <div class="modal-body">
                <p>${message}</p>
            </div>
            <div class="modal-actions">
                <button class="modal-btn modal-cancel">Cancel</button>
                <button class="modal-btn modal-confirm">Confirm</button>
            </div>
        </div>
    `;
    
    // Event listeners
    modal.querySelector('.modal-cancel').onclick = function() {
        document.body.removeChild(modal);
        onCancel();
    };
    
    modal.querySelector('.modal-confirm').onclick = function() {
        document.body.removeChild(modal);
        onConfirm();
    };
    
    document.body.appendChild(modal);
}

// --- Enhanced Booking Actions with Confirmation ---
window.approveBooking = function(idx) {
    const booking = bookings[idx];
    showConfirmationModal(
        `Are you sure you want to approve booking #${booking.id} for ${booking.name}?`,
        function() {
            bookings[idx].status = 'approved';
            // Mark seat as booked in admin seats, only if the seat ID exists within our 5 seats
            const seat = seats.find(s => s.id === bookings[idx].seat);
            if (seat) seat.status = 'booked';
            saveBookings();
            persistSeatStatuses(); // Save seat status change
            renderBookings();
            renderSeats();
            updateDashboard();
            showNotification('Booking approved successfully!', 'success');
        }
    );
};

window.cancelBooking = function(idx) {
    const booking = bookings[idx];
    showConfirmationModal(
        `Are you sure you want to cancel booking #${booking.id} for ${booking.name}?`,
        function() {
            bookings[idx].status = 'cancelled';
            // Mark seat as available in admin seats (unless it was blocked by admin)
            const seat = seats.find(s => s.id === bookings[idx].seat);
            if (seat && seat.status !== 'blocked') {
                seat.status = 'available';
            }
            saveBookings();
            persistSeatStatuses(); // Save seat status change
            renderBookings();
            renderSeats();
            updateDashboard();
            showNotification('Booking cancelled successfully!', 'success');
        }
    );
};

window.deleteBooking = function(idx) {
    const booking = bookings[idx];
    showConfirmationModal(
        `Are you sure you want to permanently delete booking #${booking.id} for ${booking.name}? This action cannot be undone.`,
        function() {
            try {
                const seatId = bookings[idx] && bookings[idx].seat;
                // Remove booking from list
                bookings.splice(idx, 1);
                saveBookings();
                
                // Free the seat in admin seats unless it is blocked, only if the seat ID exists within our 5 seats
                const seat = seats.find(s => s.id === seatId);
                if (seat && seat.status !== 'blocked') {
                    seat.status = 'available';
                }
                persistSeatStatuses(); // Save seat status change
                
                // Remove from user-side bookedSeats for consistency
                try {
                    const userBookedSeats = JSON.parse(localStorage.getItem('bookedSeats')) || {};
                    if (seatId && userBookedSeats[seatId]) {
                        delete userBookedSeats[seatId];
                        localStorage.setItem('bookedSeats', JSON.stringify(userBookedSeats));
                    }
                } catch (_) { /* no-op */ }
            } finally {
                renderBookings();
                renderSeats();
                updateDashboard();
                showNotification('Booking deleted successfully!', 'success');
            }
        }
    );
};

// --- Notification System ---
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger animation
    requestAnimationFrame(() => {
        notification.style.animation = 'slideInRight 0.3s ease forwards';
    });

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300); // Wait for slideOut animation to finish
    }, 3000); // Notification visible for 3 seconds
}


// --- Seat Availability Control ---
function renderSeats() {
    const map = document.getElementById('seat-map-admin');
    if (!map) return; // Exit if seat control section is not rendered

    map.innerHTML = '';

    if (seats.length === 0) {
        map.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <i class="fas fa-chair"></i>
                <h3>No Seats Configured</h3>
                <p>Add seats to manage their availability.</p>
            </div>
        `;
        return;
    }

    seats.forEach((s, idx) => {
        const div = document.createElement('div');
        div.className = `seat-admin ${s.status}`;
        div.textContent = `Seat ${s.id}`;
        const statusSpan = document.createElement('span'); // Use a different variable name
        statusSpan.className = 'seat-status';
        statusSpan.textContent = s.status.charAt(0).toUpperCase() + s.status.slice(1);
        div.appendChild(statusSpan);
        div.onclick = function() {
            // Visual selected highlight
            div.classList.add('selected');
            setTimeout(() => {
                div.classList.remove('selected'); // Remove highlight after a short delay
                // Cycle status: available -> booked -> blocked -> available
                if (s.status === 'available') s.status = 'booked';
                else if (s.status === 'booked') s.status = 'blocked';
                else s.status = 'available';
                persistSeatStatuses();
                renderSeats(); // Re-render to show updated status
                updateDashboard();
            }, 120);
        };
        map.appendChild(div);
    });
}

// --- Notification & Mail (Mock) ---
const notificationForm = document.getElementById('notification-form');
const notificationStatus = document.getElementById('notification-status');
if (notificationForm) {
    notificationForm.onsubmit = function(e) {
        e.preventDefault();
        const email = document.getElementById('notify-email').value;
        const msg = document.getElementById('notify-message').value;
        
        // Show loading state for the button
        const sendBtn = notificationForm.querySelector('button[type="submit"]');
        const originalBtnText = sendBtn.textContent;
        sendBtn.textContent = 'Sending...';
        sendBtn.disabled = true;

        setTimeout(() => {
            notificationStatus.textContent = `Email sent to ${email}! (Mock)`;
            notificationStatus.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
            notificationStatus.style.color = 'var(--success-color)';
            notificationForm.reset();
            
            // Reset button state
            sendBtn.textContent = originalBtnText;
            sendBtn.disabled = false;

            setTimeout(() => notificationStatus.textContent = '', 3000); // Clear after 3 seconds
        }, 1000);
    };
}


// --- Company Mail (Mock + mailto fallback) ---
(function() {
    const companyForm = document.getElementById('company-mail-form');
    const companyStatus = document.getElementById('company-mail-status');
    if (!companyForm) return;

    companyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const subject = (document.getElementById('company-subject').value || '').trim();
        const message = (document.getElementById('company-message').value || '').trim();
        
        // Show loading state for the button
        const sendBtn = companyForm.querySelector('button[type="submit"]');
        const originalBtnText = sendBtn.textContent;
        sendBtn.textContent = 'Sending...';
        sendBtn.disabled = true;

        setTimeout(() => {
            // Mock success
            companyStatus.textContent = 'Email sent to info@mercyhighway.com! (Mock)';
            companyStatus.style.backgroundColor = 'rgba(37, 99, 235, 0.1)';
            companyStatus.style.color = 'var(--primary-color)';
            companyForm.reset();
            
            // Reset button state
            sendBtn.textContent = originalBtnText;
            sendBtn.disabled = false;

            setTimeout(() => companyStatus.textContent = '', 3000); // Clear after 3 seconds

            // mailto fallback (opens email client, might interrupt UX if not expected)
            // Consider if you want this to happen automatically or as a separate "Open in Email Client" button
            const mailto = `mailto:info@mercyhighway.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
            window.location.href = mailto; // This will trigger an attempt to open the user's mail client
        }, 1000);
    });
})();


// --- Mobile Menu Toggle ---
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const sidebar = document.querySelector('.sidebar');

if (mobileMenuToggle && sidebar) {
    mobileMenuToggle.addEventListener('click', function(e) {
        e.stopPropagation(); // Prevent click from bubbling to document and immediately closing
        sidebar.classList.toggle('active');
        // Adjust main-content margin if sidebar is toggled for larger screens that might use it
        // This is primarily for visual consistency if screen size changes while menu is open
        if (window.innerWidth > 640) {
            if (sidebar.classList.contains('active')) {
                document.querySelector('.main-content').style.marginLeft = '280px';
                document.querySelector('.main-content').style.width = 'calc(100% - 280px)';
            } else {
                document.querySelector('.main-content').style.marginLeft = '0';
                document.querySelector('.main-content').style.width = '100%';
            }
        }
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        // Only close if sidebar is active and click is outside sidebar and toggle
        if (sidebar.classList.contains('active') && !sidebar.contains(event.target) && !mobileMenuToggle.contains(event.target)) {
            sidebar.classList.remove('active');
        }
    });

    // Handle initial state and resize for mobile menu responsiveness
    function handleResize() {
        if (window.innerWidth > 640) {
            sidebar.classList.remove('active'); // Ensure sidebar is not 'active' class on larger screens
            document.querySelector('.main-content').style.marginLeft = '280px';
            document.querySelector('.main-content').style.width = 'calc(100% - 280px)';
        } else {
            document.querySelector('.main-content').style.marginLeft = '0';
            document.querySelector('.main-content').style.width = '100%';
        }
    }
    window.addEventListener('resize', handleResize);
    handleResize(); // Call on load
}

// --- Initial Render ---
// Ensure the admin panel is shown and content rendered only if logged in
if (sessionStorage.getItem(LOGGED_IN_KEY)) {
    loadSeatStatuses(); // Load seat statuses before rendering seats
    updateDashboard();
    renderBookings();
    renderSeats();
}


// --- Storage sync: refresh admin views when main site writes data ---
window.addEventListener('storage', (e) => {
    if (e.key === 'admin_bookings') {
        try {
            bookings = JSON.parse(e.newValue || '[]') || bookings;
        } catch (_) { /* no-op */ }
        renderBookings();
        updateDashboard();
    }
    if (e.key === 'seatStatuses') {
        loadSeatStatuses(); // Re-load to ensure latest state
        renderSeats();
        updateDashboard();
    }
    // Also consider 'bookedSeats' from user side if you want admin to react to user bookings in real-time
    if (e.key === 'bookedSeats') {
        loadSeatStatuses(); // This function already incorporates user-side bookedSeats
        renderSeats();
        updateDashboard();
    }
});

// Auto-logout on browser/tab close
// This listener fires when a session is *ending* or a page is *unloaded*.
// It's not perfectly reliable for all scenarios (e.g., browser crashes),
// but it's a common practice.
window.addEventListener('beforeunload', function() {
    // Only clear if it's a true close, not just navigation within the same site (though session storage handles that)
    // For a more robust solution, a server-side session management is required.
    // For client-side, sessionStorage is designed to clear on tab close.
    // Explicitly removing here ensures if you navigate away and come back quickly, it's still cleared.
    sessionStorage.removeItem(LOGGED_IN_KEY);
});