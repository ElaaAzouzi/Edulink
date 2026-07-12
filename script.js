document.addEventListener('DOMContentLoaded', () => {

    // --- STICKY NAV SCROLL STYLING ---
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- HAMBURGER MENU TOGGLE ---
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navLinksWrapper = document.getElementById('navLinks');

    hamburgerBtn.addEventListener('click', () => {
        const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
        hamburgerBtn.setAttribute('aria-expanded', !isExpanded);
        hamburgerBtn.classList.toggle('active');
        navLinksWrapper.classList.toggle('active');
    });

    // Close mobile menu on clicking any navigation link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburgerBtn.setAttribute('aria-expanded', 'false');
            hamburgerBtn.classList.remove('active');
            navLinksWrapper.classList.remove('active');
        });
    });

    // --- INTERACTIVE FEATURE SWITCHER (HOW IT WORKS) ---
    const stepCards = document.querySelectorAll('.step-toggle-card');
    const screenPanels = document.querySelectorAll('.screen-content');

    stepCards.forEach(card => {
        card.addEventListener('click', () => {
            const stepNum = card.getAttribute('data-step');

            // Deactivate all step toggles
            stepCards.forEach(c => c.classList.remove('active'));
            // Activate clicked toggle
            card.classList.add('active');

            // Hide all mock screen panels
            screenPanels.forEach(panel => panel.classList.remove('active'));
            // Show matched panel
            const targetPanel = document.getElementById(`screen-panel-${stepNum}`);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });

    // --- NAVBAR ACTIVE STATES ON SCROLL ---
    const sections = document.querySelectorAll('section[id]');
    const navScrollObserverOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px',
        threshold: 0
    };

    const navScrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const targetId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${targetId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, navScrollObserverOptions);

    sections.forEach(section => {
        navScrollObserver.observe(section);
    });

    // --- FADE-IN SCROLL ANIMATIONS OBSERVER ---
    const fadeObserverOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.15
    };

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, fadeObserverOptions);

    // Apply observer to problem cards, switcher elements, pricing, and contact panels
    const animElements = document.querySelectorAll(
        '.problem-card, .step-toggle-card, .screen-frame, .audience-box, .price-tier-card, .sdg-card-item, .faq-item, .contact-left-panel, .form-card'
    );
    animElements.forEach(el => {
        // Add style properties dynamically
        el.classList.add('fade-in-up');
        fadeObserver.observe(el);
    });

    // --- CONTACT FORM VALIDATION ---
    const contactForm = document.getElementById('contactForm');
    const formSuccessAlert = document.getElementById('formSuccess');

    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            let isFormValid = true;

            const nameInput = document.getElementById('formName');
            const emailInput = document.getElementById('formEmail');
            const messageInput = document.getElementById('formMessage');

            // Reset field states
            [nameInput, emailInput, messageInput].forEach(input => {
                input.parentElement.classList.remove('invalid');
            });

            // Validate Name
            if (nameInput.value.trim() === '') {
                nameInput.parentElement.classList.add('invalid');
                isFormValid = false;
            }

            // Validate Email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value.trim())) {
                emailInput.parentElement.classList.add('invalid');
                isFormValid = false;
            }

            // Validate Message
            if (messageInput.value.trim() === '') {
                messageInput.parentElement.classList.add('invalid');
                isFormValid = false;
            }

            if (isFormValid) {
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                const originalBtnText = submitBtn.innerText;
                submitBtn.innerText = 'Sending...';
                submitBtn.disabled = true;

                const formData = new FormData();
                formData.append('access_key', contactForm.querySelector('input[name="access_key"]').value);
                formData.append('subject', contactForm.querySelector('input[name="subject"]').value);
                formData.append('name', nameInput.value.trim());
                formData.append('email', emailInput.value.trim());
                formData.append('message', messageInput.value.trim());

                // Perform direct API POST to Web3Forms
                fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json'
                    },
                    body: formData
                })
                .then(async (response) => {
                    let jsonRes = await response.json();
                    if (response.status == 200) {
                        if (formSuccessAlert) {
                            formSuccessAlert.style.display = 'block';
                            formSuccessAlert.querySelector('h4').innerText = 'Message Sent Successfully!';
                            formSuccessAlert.querySelector('p').innerText = 'Thank you for reaching out to the Edulink team. We will get back to you shortly.';
                        }
                        contactForm.reset();
                    } else {
                        console.log(response);
                        alert(jsonRes.message || 'Something went wrong. Please try again.');
                    }
                })
                .catch(error => {
                    console.log(error);
                    alert('Network error. Please check your internet connection and try again.');
                })
                .finally(() => {
                    submitBtn.innerText = originalBtnText;
                    submitBtn.disabled = false;
                    setTimeout(() => {
                        if (formSuccessAlert) {
                            formSuccessAlert.style.display = 'none';
                        }
                    }, 5000);
                });
            }
        });
    }

    // --- AUTH: SIGN UP / LOG IN MODAL ---
    initAuth();
});

// =====================================================================
// AUTH: Sign Up / Log In modal
//
// Frontend-only demo: accounts are stored in localStorage under the key
// 'edulink_users' and the active session under 'edulink_session'.
// Swap createAccount(), logIn(), and getSession() for real API calls
// once a backend is available — the UI/flow stays the same.
// =====================================================================
function initAuth() {
    const overlay = document.getElementById('authOverlay');
    const modal = overlay ? overlay.querySelector('.auth-modal') : null;
    const closeBtn = document.getElementById('authClose');
    const tabSignup = document.getElementById('tabSignup');
    const tabLogin = document.getElementById('tabLogin');
    const panelSignup = document.getElementById('panel-signup');
    const panelLogin = document.getElementById('panel-login');
    const panelSuccess = document.getElementById('panel-success');
    const roleToggle = document.getElementById('signupRoleToggle');
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');
    const signupAlert = document.getElementById('signupAlert');
    const loginAlert = document.getElementById('loginAlert');
    const navActions = document.getElementById('navActions');

    if (!overlay || !modal) return;

    let selectedRole = 'student';

    // ---- open / close ----
    document.querySelectorAll('[data-auth-open]').forEach(trigger => {
        trigger.addEventListener('click', () => {
            openAuth(trigger.getAttribute('data-auth-open'));
        });
    });

    closeBtn.addEventListener('click', closeAuth);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeAuth();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeAuth();
    });

    function openAuth(tab) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        switchTab(tab === 'login' ? 'login' : 'signup');
    }

    function closeAuth() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // ---- tabs ----
    tabSignup.addEventListener('click', () => switchTab('signup'));
    tabLogin.addEventListener('click', () => switchTab('login'));

    document.querySelectorAll('[data-switch]').forEach(link => {
        link.addEventListener('click', () => switchTab(link.getAttribute('data-switch')));
    });

    function switchTab(tab) {
        const isSignup = tab === 'signup';
        tabSignup.classList.toggle('active', isSignup);
        tabLogin.classList.toggle('active', !isSignup);
        panelSignup.classList.toggle('active', isSignup);
        panelLogin.classList.toggle('active', !isSignup);
        panelSuccess.classList.remove('active');
        hideAuthAlert(signupAlert);
        hideAuthAlert(loginAlert);
    }

    // ---- role toggle (student / tutor) ----
    if (roleToggle) {
        roleToggle.querySelectorAll('.role-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                roleToggle.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                selectedRole = btn.getAttribute('data-role');
            });
        });
    }

    // ---- sign up ----
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        hideAuthAlert(signupAlert);

        const name = document.getElementById('suName');
        const email = document.getElementById('suEmail');
        const school = document.getElementById('suSchool');
        const password = document.getElementById('suPassword');
        const confirm = document.getElementById('suPasswordConfirm');

        let valid = true;
        valid = validateAuthField(name, name.value.trim().length > 1) && valid;
        valid = validateAuthField(email, isValidAuthEmail(email.value.trim())) && valid;
        valid = validateAuthField(school, school.value.trim().length > 1) && valid;
        valid = validateAuthField(password, password.value.length >= 8) && valid;
        valid = validateAuthField(confirm, confirm.value === password.value && confirm.value.length > 0) && valid;

        if (!valid) return;

        const result = createAccount({
            name: name.value.trim(),
            email: email.value.trim().toLowerCase(),
            school: school.value.trim(),
            password: password.value,
            role: selectedRole,
        });

        if (!result.ok) {
            showAuthAlert(signupAlert, result.message);
            return;
        }

        showAuthSuccess(panelSignup, panelLogin, panelSuccess,
            'Welcome to Edulink!',
            `You're signed up as a ${selectedRole === 'teacher' ? 'tutor/teacher' : 'student'}, ${result.user.name.split(' ')[0]}.`);
        signupForm.reset();
        updateNavForSession(result.user, navActions);
        setTimeout(closeAuth, 1600);
    });

    // ---- log in ----
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        hideAuthAlert(loginAlert);

        const email = document.getElementById('liEmail');
        const password = document.getElementById('liPassword');

        let valid = true;
        valid = validateAuthField(email, isValidAuthEmail(email.value.trim())) && valid;
        valid = validateAuthField(password, password.value.length > 0) && valid;

        if (!valid) return;

        const result = logIn(email.value.trim().toLowerCase(), password.value);

        if (!result.ok) {
            showAuthAlert(loginAlert, result.message);
            return;
        }

        showAuthSuccess(panelSignup, panelLogin, panelSuccess,
            'Welcome back!',
            `Good to see you again, ${result.user.name.split(' ')[0]}.`);
        loginForm.reset();
        updateNavForSession(result.user, navActions);
        setTimeout(closeAuth, 1600);
    });

    // ---- restore existing session on page load ----
    const existingSession = getSession();
    if (existingSession) {
        updateNavForSession(existingSession, navActions);
    }
}

function showAuthSuccess(panelSignup, panelLogin, panelSuccess, title, text) {
    panelSignup.classList.remove('active');
    panelLogin.classList.remove('active');
    panelSuccess.classList.add('active');
    document.getElementById('authSuccessTitle').textContent = title;
    document.getElementById('authSuccessText').textContent = text;
}

function showAuthAlert(el, message) {
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
}

function hideAuthAlert(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.remove('show');
}

function validateAuthField(input, isValid) {
    const group = input.closest('.form-group');
    if (!group) return isValid;
    group.classList.toggle('invalid', !isValid);
    return isValid;
}

function isValidAuthEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// ---------------------------------------------------------------------
// Local "backend" — swap these three functions for real API calls
// ---------------------------------------------------------------------
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem('edulink_users')) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem('edulink_users', JSON.stringify(users));
}

function createAccount({ name, email, school, password, role }) {
    const users = getUsers();
    if (users.some(u => u.email === email)) {
        return { ok: false, message: 'An account with this email already exists.' };
    }
    const user = { name, email, school, password, role, joined: new Date().toISOString() };
    users.push(user);
    saveUsers(users);
    setSession(user);
    return { ok: true, user };
}

function logIn(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email === email);
    if (!user || user.password !== password) {
        return { ok: false, message: 'Incorrect email or password.' };
    }
    setSession(user);
    return { ok: true, user };
}

function setSession(user) {
    localStorage.setItem('edulink_session', JSON.stringify({
        name: user.name, email: user.email, role: user.role,
    }));
}

function getSession() {
    try {
        return JSON.parse(localStorage.getItem('edulink_session'));
    } catch {
        return null;
    }
}

function clearSession() {
    localStorage.removeItem('edulink_session');
}

// ---------------------------------------------------------------------
// Swap the nav "Log In / Get Started" buttons for a signed-in user chip
// ---------------------------------------------------------------------
function updateNavForSession(user, navActions) {
    if (!navActions) return;

    let chip = document.getElementById('userChip');
    const authButtons = navActions.querySelectorAll('[data-auth-open]');

    authButtons.forEach(btn => { btn.style.display = 'none'; });

    if (!chip) {
        chip = document.createElement('div');
        chip.id = 'userChip';
        chip.className = 'user-chip show';
        chip.innerHTML = `
            <span class="user-chip-avatar">${user.name.charAt(0).toUpperCase()}</span>
            <span class="user-chip-name">${user.name.split(' ')[0]}</span>
            <button type="button" class="user-chip-logout">Log out</button>
        `;
        navActions.appendChild(chip);

        chip.querySelector('.user-chip-logout').addEventListener('click', () => {
            clearSession();
            chip.classList.remove('show');
            chip.remove();
            authButtons.forEach(btn => { btn.style.display = ''; });
        });
    } else {
        chip.querySelector('.user-chip-avatar').textContent = user.name.charAt(0).toUpperCase();
        chip.querySelector('.user-chip-name').textContent = user.name.split(' ')[0];
        chip.classList.add('show');
    }
}