// This event listener now adds a 2-second delay before hiding the loading screen.
document.addEventListener('DOMContentLoaded', function() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        // Wait for 2 seconds before fading out the loading screen
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            // After the fade-out transition, hide the element completely
            setTimeout(() => loadingScreen.style.display = 'none', 300); // 300ms for CSS transition
        }, 2000); // 2000ms (2 seconds) delay
    }
});

document.addEventListener('DOMContentLoaded', () => {

    // --- LocalStorage seat statuses integration ---
    const SEAT_STATUSES_KEY = 'seatStatuses';
    function getSeatStatuses() {
        try {
            const raw = localStorage.getItem(SEAT_STATUSES_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) { return null; }
    }

    // --- Mobile Navigation Logic ---
    const hamburgerMenu = document.getElementById('hamburger-menu');
    const navLinksWrapper = document.getElementById('nav-links-wrapper');
    const navCloseBtn = document.getElementById('nav-close-btn');
    const navLinks = document.querySelectorAll('.nav-item');

    const openNav = () => navLinksWrapper.classList.add('active');
    const closeNav = () => navLinksWrapper.classList.remove('active');

    if (hamburgerMenu && navLinksWrapper && navCloseBtn) {
        hamburgerMenu.addEventListener('click', openNav);
        navCloseBtn.addEventListener('click', closeNav);
        
        // Close nav when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', closeNav);
        });
    }

    // --- Slider Logic ---
    const slider = document.querySelector('.slider');
    if (slider) {
        const slides = document.querySelectorAll('.slide');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        const dotsContainer = document.querySelector('.dots-container');
        let currentIndex = 0;
        let slideInterval;
        slides.forEach((_, i) => { const dot = document.createElement('div'); dot.classList.add('dot'); if (i === 0) dot.classList.add('active'); dot.addEventListener('click', () => goToSlide(i)); dotsContainer.appendChild(dot); });
        const dots = document.querySelectorAll('.dot');
        const updateDots = () => { dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex)); };
        const goToSlide = (index) => { currentIndex = (index + slides.length) % slides.length; slider.style.transform = `translateX(-${currentIndex * 100}%)`; updateDots(); resetInterval(); };
        const resetInterval = () => { clearInterval(slideInterval); slideInterval = setInterval(() => goToSlide(currentIndex + 1), 5000); };
        prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
        nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
        resetInterval();
    }

    // No additional date picker functionality needed; rely on native date input

    // --- Ticket Price Calculation Logic ---
    const pickupLocation = document.getElementById('pickup-location');
    const dropoffLocation = document.getElementById('dropoff-location');
    const priceDisplayWrapper = document.getElementById('price-display-wrapper');
    const priceDisplay = document.getElementById('ticket-price');
    const ticketPrices = { 'Lahore-Faisalabad': 1800, 'Faisalabad-Lahore': 1800, 'Lahore-Islamabad': 3600, 'Islamabad-Lahore': 3600 ,  };
    function updateTicketPrice() {
        const pickup = pickupLocation.value;
        const dropoff = dropoffLocation.value;
        priceDisplayWrapper.style.display = 'none';
        if (pickup && dropoff && pickup !== dropoff) {
            const routeKey = `${pickup}-${dropoff}`;
            const price = ticketPrices[routeKey];
            if (price) {
                priceDisplay.innerHTML = `Rs. ${price.toLocaleString()}`;
                priceDisplayWrapper.style.display = 'flex';
            } else {
                priceDisplay.innerHTML = '<span>Route not available</span>';
                priceDisplayWrapper.style.display = 'flex';
            }
        }
    }
    if (pickupLocation && dropoffLocation) {
        pickupLocation.addEventListener('change', updateTicketPrice);
        dropoffLocation.addEventListener('change', updateTicketPrice);
    }

    // --- Seat Booking & Inquiry Logic ---
    const seatMap = document.querySelector('.seat-map');
    const seatSelectDropdown = document.getElementById('seat-select');
    const checkStatusBtn = document.getElementById('check-status-btn');
    const inquiryPopup = document.getElementById('inquiry-popup');
    const inquiryCloseBtn = document.getElementById('inquiry-close');
    const inquiryListContent = document.getElementById('inquiry-list-content');
    let bookedSeatsData = JSON.parse(localStorage.getItem('bookedSeats')) || {};

    function applySeatStatusesFromStorage() {
        const statuses = getSeatStatuses();
        if (!statuses) return;
        document.querySelectorAll('.seat:not(.driver)').forEach(seat => {
            const seatId = seat.dataset.seatId;
            const status = statuses[seatId];
            seat.classList.remove('booked', 'available', 'selected');
            if (status === 'booked') {
                seat.classList.add('booked');
            } else if (status === 'blocked') {
                seat.classList.add('booked');
                seat.style.pointerEvents = 'none';
                seat.title = 'Blocked';
            } else {
                seat.classList.add('available');
                seat.style.pointerEvents = '';
                seat.removeAttribute('title');
            }
        });
    }

    const renderSeatMap = () => {
        // If admin has published statuses, prefer those; otherwise use bookedSeatsData
        const statuses = getSeatStatuses();
        if (statuses) {
            applySeatStatusesFromStorage();
            return;
        }
        document.querySelectorAll('.seat:not(.driver)').forEach(seat => {
            const seatId = seat.dataset.seatId;
            seat.classList.remove('booked', 'available', 'selected');
            if (bookedSeatsData[seatId]) { seat.classList.add('booked'); } else { seat.classList.add('available'); }
        });
    };

    if (seatMap) {
        seatMap.addEventListener('click', (e) => {
            const seat = e.target;
            if (seat.classList.contains('available')) {
                const currentSelected = document.querySelector('.seat.selected');
                if (currentSelected) { currentSelected.classList.remove('selected'); currentSelected.classList.add('available'); }
                seat.classList.remove('available');
                seat.classList.add('selected');
                seatSelectDropdown.value = seat.dataset.seatId;
            } else if (seat.classList.contains('selected')) {
                seat.classList.remove('selected');
                seat.classList.add('available');
                seatSelectDropdown.value = "";
            }
        });
    }
    if (seatSelectDropdown) {
        seatSelectDropdown.addEventListener('change', () => {
            const seatId = seatSelectDropdown.value;
            const currentSelected = document.querySelector('.seat.selected');
            if (currentSelected) { currentSelected.classList.remove('selected'); currentSelected.classList.add('available'); }
            if (seatId) {
                const newSeatToSelect = document.querySelector(`.seat[data-seat-id="${seatId}"]`);
                if (newSeatToSelect && newSeatToSelect.classList.contains('available')) { newSeatToSelect.classList.remove('available'); newSeatToSelect.classList.add('selected'); }
            }
        });
    }

    // --- Form Validation Functions (Simplified) ---
    function validateEmail(email) {
        // Basic email validation
        if (!email) return true; // Email is optional
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function validateName(name) {
        // Name should not be empty and should have at least 2 characters
        return name && name.trim().length >= 2;
    }

    function showFormError(message) {
        // Remove any existing error messages
        const existingErrors = document.querySelectorAll('.form-error');
        existingErrors.forEach(error => error.remove());

        // Create and show new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error';
        errorDiv.style.cssText = `
            background: #fee2e2;
            color: #dc2626;
            padding: 12px;
            border-radius: 6px;
            margin: 16px 0;
            border: 1px solid #fecaca;
            font-weight: 500;
        `;
        errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        
        // Insert error message at the top of the form
        const formHeader = bookingForm.querySelector('.form-header');
        if (formHeader) {
            formHeader.parentNode.insertBefore(errorDiv, formHeader.nextSibling);
        } else {
            bookingForm.insertBefore(errorDiv, bookingForm.firstChild);
        }

        // Scroll to error message
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // --- Booking Form Popup Logic ---
    const bookingForm = document.querySelector('.booking-form');
    const confirmationPopup = document.getElementById('confirmation-popup');
    if (bookingForm && confirmationPopup) {
        const closePopupButton = document.getElementById('popup-close');
        const showPopup = () => confirmationPopup.classList.add('is-visible');
        const closePopup = () => confirmationPopup.classList.remove('is-visible');
        
        // Input filtering for CNIC and Contact Number (digits only)
        const cnicInput = document.getElementById('cnic');
        const phoneInput = document.getElementById('contact-number');

        if (cnicInput) {
            cnicInput.addEventListener('input', function(e) {
                // Keep only digits
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }

        if (phoneInput) {
            phoneInput.addEventListener('input', function(e) {
                // Keep only digits
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }

        bookingForm.addEventListener('submit', (event) => {
            event.preventDefault();
            
            // Get form values
            const selectedSeat = document.querySelector('.seat.selected');
            const fullName = document.getElementById('full-name').value.trim();
            const cnic = document.getElementById('cnic').value;
            const contact = document.getElementById('contact-number').value;
            const email = (document.getElementById('email') && document.getElementById('email').value.trim()) || '';
            const pickup = document.getElementById('pickup-location').value;
            const drop = document.getElementById('dropoff-location').value;
            const date = document.getElementById('booking-date').value;
            const time = document.getElementById('time-slot').value;
            const seatId = selectedSeat ? selectedSeat.dataset.seatId : '';

            // Validate form (excluding CNIC and Contact Number strict validation)
            if (!selectedSeat) {
                showFormError('Please select an available seat from the seat map.');
                return;
            }

            if (!validateName(fullName)) {
                showFormError('Please enter a valid full name (minimum 2 characters).');
                return;
            }

            // No validation for CNIC or Contact Number here as requested

            if (!validateEmail(email)) {
                showFormError('Please enter a valid email address or leave it empty.');
                return;
            }

            if (!pickup || !drop || pickup === drop) {
                showFormError('Please select different pickup and drop-off locations.');
                return;
            }

            if (!date) {
                showFormError('Please select a booking date.');
                return;
            }

            if (!time) {
                showFormError('Please select a time slot.');
                return;
            }

            // All critical validations passed - proceed with booking
            // Persist local user-side seat booking
            bookedSeatsData[seatId] = { name: fullName };
            localStorage.setItem('bookedSeats', JSON.stringify(bookedSeatsData));

            // Append a booking record for the admin panel
            const bookingsKey = 'admin_bookings';
            const existingBookings = JSON.parse(localStorage.getItem(bookingsKey)) || [];
            const newBookingId = 'B' + Date.now().toString().slice(-8);
            const newBooking = {
                id: newBookingId,
                name: fullName,
                cnic: cnic, 
                contact: contact, 
                pickup: pickup,
                drop: drop,
                date: date,
                time: time,
                seat: seatId,
                status: 'pending',
                email: email
            };
            existingBookings.push(newBooking);
            localStorage.setItem(bookingsKey, JSON.stringify(existingBookings));
            
            renderSeatMap();
            showPopup();
            bookingForm.reset();
            if (priceDisplayWrapper) priceDisplayWrapper.style.display = 'none';
            
            // Clear any error messages
            const existingErrors = document.querySelectorAll('.form-error');
            existingErrors.forEach(error => error.remove());
        });
        closePopupButton.addEventListener('click', closePopup);
        confirmationPopup.querySelector('.popup-overlay').addEventListener('click', closePopup);
    }

    // --- Inquiry Popup Logic ---
    const checkStatusBtnEl = document.getElementById('check-status-btn');
    if (checkStatusBtnEl && inquiryPopup) {
        const showInquiryPopup = () => {
            bookedSeatsData = JSON.parse(localStorage.getItem('bookedSeats')) || {};
            inquiryListContent.innerHTML = '';
            for (let i = 1; i <= 5; i++) {
                const seatId = i.toString();
                const statuses = getSeatStatuses();
                const statusFromAdmin = statuses ? statuses[seatId] : null;
                const booking = bookedSeatsData[seatId];
                const li = document.createElement('li');
                if (statusFromAdmin === 'booked' || booking) { li.innerHTML = `<span>Seat ${seatId}</span><span class="status booked">Booked</span>`; }
                else if (statusFromAdmin === 'blocked') { li.innerHTML = `<span>Seat ${seatId}</span><span class="status booked">Blocked</span>`; }
                else { li.innerHTML = `<span>Seat ${seatId}</span><span class="status available">Available</span>`; }
                inquiryListContent.appendChild(li);
            }
            inquiryPopup.classList.add('is-visible');
        };
        const closeInquiryPopup = () => inquiryPopup.classList.remove('is-visible');
        checkStatusBtnEl.addEventListener('click', showInquiryPopup);
        inquiryCloseBtn.addEventListener('click', closeInquiryPopup);
        inquiryPopup.querySelector('.popup-overlay').addEventListener('click', closeInquiryPopup);
    }
    
    // --- Scroll Animation Logic for Timeline ---
    const animatedItems = document.querySelectorAll('.timeline-item');
    if (animatedItems.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });
        animatedItems.forEach(item => {
            observer.observe(item);
        });
    }

    // --- Back to Top Button Logic ---
    const backToTopButton = document.getElementById('back-to-top-btn');
    if (backToTopButton) {
        window.onscroll = function() {
            if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
                backToTopButton.style.display = "block";
            } else {
                backToTopButton.style.display = "none";
            }
        };
        backToTopButton.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- Storage Event: reflect admin changes in real-time ---
    window.addEventListener('storage', (e) => {
        if (e.key === SEAT_STATUSES_KEY) {
            renderSeatMap();
        }
    });

    // --- Dark Mode Toggle Logic ---
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const currentTheme = localStorage.getItem('theme') || 'light';

    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    darkModeToggle.addEventListener('click', () => {
        const isDarkMode = document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        darkModeToggle.innerHTML = isDarkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // --- Sticky Navigation Logic ---
    const mainNavbar = document.getElementById('main-navbar');
    const navbarHeight = mainNavbar.offsetHeight;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            mainNavbar.classList.add('sticky');
            document.body.style.paddingTop = navbarHeight + 'px';
        } else {
            mainNavbar.classList.remove('sticky');
            document.body.style.paddingTop = '0';
        }
    });

    // --- Initial render ---
    renderSeatMap();
});